/**
 * Pruebas unitarias del token de sesión (node:test) con una base de datos en memoria.
 * Ejecutar: npm run test:unit
 */
process.env.DB_PATH = ':memory:';
process.env.SESSION_SECRET = 'clave-de-pruebas';

const test = require('node:test');
const assert = require('node:assert/strict');
const db = require('../src/config/database');
require('../src/database/init');
const { crearToken, requireAuth, esOtroUsuario } = require('../src/middleware/auth');

function crearUsuario(email) {
    return Number(
        db
            .prepare('INSERT INTO users (name, email, password) VALUES (?, ?, ?)')
            .run('Prueba', email, 'x').lastInsertRowid
    );
}

/** Ejecuta requireAuth con un token y devuelve el código de respuesta y el usuario. */
function autenticar(token) {
    const req = { headers: token ? { authorization: `Bearer ${token}` } : {} };
    let estado = 200;
    const res = { status: codigo => ((estado = codigo), { json: () => {} }) };
    requireAuth(req, res, () => {});
    return { estado, userId: req.userId };
}

test('un token válido identifica al usuario', () => {
    const id = crearUsuario('valido@example.com');
    assert.deepEqual(autenticar(crearToken(id)), { estado: 200, userId: id });
});

test('sin token o con un token falso la respuesta es 401', () => {
    assert.equal(autenticar('').estado, 401);
    assert.equal(autenticar('abc.def').estado, 401);
});

test('un token con la firma alterada se rechaza', () => {
    const token = crearToken(crearUsuario('firma@example.com'));
    const [cuerpo] = token.split('.');
    assert.equal(autenticar(`${cuerpo}.firmaFalsa`).estado, 401);
});

test('el token de una cuenta eliminada deja de servir aunque otra cuenta reciba su número (defecto 11)', () => {
    const id = crearUsuario('borrada@example.com');
    const token = crearToken(id);
    db.prepare('DELETE FROM users WHERE id = ?').run(id);
    db.prepare(
        "INSERT INTO users (id, name, email, password, created_at) VALUES (?, 'Otra', 'otra@example.com', 'x', '2030-01-01 00:00:00')"
    ).run(id);
    assert.equal(autenticar(token).estado, 401);
});

test('esOtroUsuario distingue el usuario autenticado de los demás', () => {
    const req = { userId: 5 };
    assert.equal(esOtroUsuario(req, '5'), false);
    assert.equal(esOtroUsuario(req, 6), true);
    assert.equal(esOtroUsuario(req, undefined), false);
});
