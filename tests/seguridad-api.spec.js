// Defecto 10: la API debe exigir un token de sesión y no dejar que un usuario
// lea, modifique o elimine los datos de otro.
import { test, expect } from '@playwright/test';

async function crearUsuario(request, nombre) {
    const email = `${nombre}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}@example.com`;
    const creado = await request.post('/api/users', {
        data: { name: nombre, email, password: '12345678' }
    });
    expect(creado.status()).toBe(201);
    const login = await request.post('/api/users/login', { data: { email, password: '12345678' } });
    expect(login.ok()).toBeTruthy();
    const user = await login.json();
    return { ...user, email, auth: { Authorization: `Bearer ${user.token}` } };
}

test('el inicio de sesión entrega un token y no la contraseña', async ({ request }) => {
    const ana = await crearUsuario(request, 'ana');
    expect(typeof ana.token).toBe('string');
    expect(ana.token.length).toBeGreaterThan(20);
    expect(ana.password).toBeUndefined();
});

test('sin token no se pueden leer ni escribir datos', async ({ request }) => {
    const ana = await crearUsuario(request, 'ana');
    expect((await request.get(`/api/data/movements/${ana.id}`)).status()).toBe(401);
    const escritura = await request.post('/api/data/movements', {
        data: { id: 'x1', userId: ana.id, type: 'expense', amount: 1000 }
    });
    expect(escritura.status()).toBe(401);
    expect((await request.delete(`/api/data/movements/x1?userId=${ana.id}`)).status()).toBe(401);
});

test('un token falso o alterado se rechaza', async ({ request }) => {
    const ana = await crearUsuario(request, 'ana');
    const [cuerpo, firma] = ana.token.split('.');
    const otroCuerpo = Buffer.from(
        JSON.stringify({ id: ana.id + 1, exp: Date.now() + 60000 })
    ).toString('base64url');
    for (const token of ['abc', `${otroCuerpo}.${firma}`, `${cuerpo}.firma-falsa`]) {
        const res = await request.get(`/api/data/movements/${ana.id}`, {
            headers: { Authorization: `Bearer ${token}` }
        });
        expect(res.status()).toBe(401);
    }
});

test('con su token el usuario guarda, lee y elimina sus datos', async ({ request }) => {
    const ana = await crearUsuario(request, 'ana');
    const guardar = await request.post('/api/data/movements', {
        headers: ana.auth,
        data: { id: 'm1', userId: ana.id, type: 'income', amount: 5000 }
    });
    expect(guardar.status()).toBe(201);
    const lista = await (
        await request.get(`/api/data/movements/${ana.id}`, { headers: ana.auth })
    ).json();
    expect(lista.map(m => m.id)).toContain('m1');
    expect((await request.delete('/api/data/movements/m1', { headers: ana.auth })).status()).toBe(
        200
    );
});

test('un usuario no puede tocar los datos de otro aunque conozca su identificador', async ({
    request
}) => {
    const ana = await crearUsuario(request, 'ana');
    const beto = await crearUsuario(request, 'beto');
    await request.post('/api/data/movements', {
        headers: ana.auth,
        data: { id: 'privado', userId: ana.id, type: 'income', amount: 7000 }
    });

    // Beto intenta leer, escribir y borrar con el identificador de Ana
    expect(
        (await request.get(`/api/data/movements/${ana.id}`, { headers: beto.auth })).status()
    ).toBe(403);
    const escritura = await request.post('/api/data/movements', {
        headers: beto.auth,
        data: { id: 'privado', userId: ana.id, type: 'expense', amount: 1 }
    });
    expect(escritura.status()).toBe(403);
    await request.delete(`/api/data/movements/privado?userId=${ana.id}`, { headers: beto.auth });

    // Los datos de Ana siguen intactos
    const lista = await (
        await request.get(`/api/data/movements/${ana.id}`, { headers: ana.auth })
    ).json();
    expect(lista).toHaveLength(1);
    expect(lista[0].amount).toBe(7000);
});

test('el token de una cuenta eliminada deja de funcionar', async ({ request }) => {
    const ana = await crearUsuario(request, 'ana');
    expect((await request.delete(`/api/users/${ana.id}`, { headers: ana.auth })).status()).toBe(
        200
    );
    expect(
        (await request.get(`/api/data/movements/${ana.id}`, { headers: ana.auth })).status()
    ).toBe(401);
    expect((await request.get('/api/users', { headers: ana.auth })).status()).toBe(401);
});

test('la API de usuarios no expone la lista ni permite cambiar otra cuenta', async ({
    request
}) => {
    const ana = await crearUsuario(request, 'ana');
    const beto = await crearUsuario(request, 'beto');

    expect((await request.get('/api/users')).status()).toBe(401);
    const visibles = await (await request.get('/api/users', { headers: beto.auth })).json();
    expect(visibles.map(u => u.email)).toEqual([beto.email]);

    expect(
        (await request.put(`/api/users/${ana.id}`, { data: { password: 'robada123' } })).status()
    ).toBe(401);
    expect(
        (
            await request.put(`/api/users/${ana.id}`, {
                headers: beto.auth,
                data: { password: 'robada123' }
            })
        ).status()
    ).toBe(403);
    expect((await request.delete(`/api/users/${ana.id}`)).status()).toBe(401);
    expect((await request.delete(`/api/users/${ana.id}`, { headers: beto.auth })).status()).toBe(
        403
    );

    // Ana todavía entra con su contraseña original
    const login = await request.post('/api/users/login', {
        data: { email: ana.email, password: '12345678' }
    });
    expect(login.ok()).toBeTruthy();
});
