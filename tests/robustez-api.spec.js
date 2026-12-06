// Pruebas de robustez de la API: entradas incorrectas (defectos 16, 17 y 18).
// Cada entrada se debe rechazar con un código 4xx y un mensaje claro en JSON.
import { test, expect } from '@playwright/test';

const unico = () => `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

async function esperarMensajeClaro(respuesta, codigo) {
    expect(respuesta.status()).toBe(codigo);
    expect(respuesta.headers()['content-type']).toContain('application/json');
    const { message } = await respuesta.json();
    expect(message).toBeTruthy();
    // Nunca debe llegar al usuario un mensaje técnico
    expect(message).not.toMatch(/Illegal arguments|SQLITE|constraint|undefined|stack/i);
    return message;
}

test('registro sin campos: mensaje claro, sin el error técnico de bcrypt', async ({ request }) => {
    const mensaje = await esperarMensajeClaro(await request.post('/api/users', { data: {} }), 400);
    expect(mensaje).toBe('El nombre es obligatorio.');
});

test('registro con un correo inválido se rechaza', async ({ request }) => {
    const respuesta = await request.post('/api/users', {
        data: { name: 'X', email: 'no-es-correo', password: '12345678' }
    });
    expect(await esperarMensajeClaro(respuesta, 400)).toBe('El correo no tiene un formato válido.');
});

test('registro con un nombre de 5.000 caracteres se rechaza', async ({ request }) => {
    const respuesta = await request.post('/api/users', {
        data: {
            name: 'A'.repeat(5000),
            email: `largo-${unico()}@example.com`,
            password: '12345678'
        }
    });
    expect(await esperarMensajeClaro(respuesta, 400)).toContain('más de 80 caracteres');
});

test('inicio de sesión con inyección SQL se rechaza', async ({ request }) => {
    const respuesta = await request.post('/api/users/login', {
        data: { email: "' OR '1'='1", password: "' OR '1'='1" }
    });
    expect(await esperarMensajeClaro(respuesta, 400)).toBe('Usuario o contraseña inválidos');
});

test('un JSON mal formado recibe un mensaje en JSON', async ({ request }) => {
    const respuesta = await request.post('/api/users/login', {
        headers: { 'Content-Type': 'application/json' },
        data: '{"email": '
    });
    expect(await esperarMensajeClaro(respuesta, 400)).toBe(
        'Los datos enviados no tienen un formato JSON válido.'
    );
});

test('un token falso en la API de datos responde 401', async ({ request }) => {
    const respuesta = await request.get('/api/data/movements/1', {
        headers: { Authorization: 'Bearer abc.def' }
    });
    await esperarMensajeClaro(respuesta, 401);
});

test('una ruta inexistente de la API responde 404 en JSON', async ({ request }) => {
    await esperarMensajeClaro(await request.get('/api/otra'), 404);
});

test('los errores de los datos que el usuario puede corregir conservan su mensaje', async ({
    request
}) => {
    const cuenta = await request.post('/api/users', {
        data: { name: 'Montos', email: `montos-${unico()}@example.com`, password: '12345678' }
    });
    const { id, token } = await cuenta.json();
    const headers = { Authorization: `Bearer ${token}` };

    const montoAlto = await request.post('/api/data/movements', {
        headers,
        data: { id: 'm-alto', userId: id, type: 'expense', amount: 99999999999 }
    });
    expect(await esperarMensajeClaro(montoAlto, 400)).toContain('El monto no puede ser mayor a');

    const recurso = await request.get(`/api/data/otra-cosa/${id}`, { headers });
    expect(await esperarMensajeClaro(recurso, 400)).toBe('Recurso no permitido.');
});

test('un registro válido sigue funcionando y el servidor responde después de las pruebas', async ({
    request
}) => {
    const creado = await request.post('/api/users', {
        data: { name: 'Robustez', email: `robustez-${unico()}@example.com`, password: '12345678' }
    });
    expect(creado.status()).toBe(201);
    expect((await request.get('/')).status()).toBe(200);
});
