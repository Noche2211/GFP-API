/**
 * Pruebas unitarias del cifrado de contraseñas en hilos de trabajo (defecto 15).
 * Ejecutar: npm run test:unit
 */
const test = require('node:test');
const assert = require('node:assert/strict');
const bcrypt = require('bcryptjs');
const { cifrarContrasena, compararContrasena } = require('../src/hashing');

test('una contraseña cifrada se reconoce y una distinta no', async () => {
    const cifrado = await cifrarContrasena('12345678');
    assert.match(cifrado, /^\$2[aby]\$10\$/);
    assert.equal(await compararContrasena('12345678', cifrado), true);
    assert.equal(await compararContrasena('otra-clave', cifrado), false);
});

test('las contraseñas guardadas antes del cambio siguen funcionando', async () => {
    const cifradoAnterior = bcrypt.hashSync('clave-antigua', 10);
    assert.equal(await compararContrasena('clave-antigua', cifradoAnterior), true);
});

test('varios cifrados simultáneos terminan bien y en paralelo', async () => {
    const inicio = performance.now();
    const cifrados = await Promise.all(
        Array.from({ length: 8 }, (_, i) => cifrarContrasena(`clave-${i}`))
    );
    const duracion = performance.now() - inicio;
    assert.equal(new Set(cifrados).size, 8);
    assert.equal(await compararContrasena('clave-3', cifrados[3]), true);
    // Uno a uno tardarían cerca de 8 × 100 ms; en paralelo deben tardar bastante menos
    assert.ok(duracion < 8 * 150, `tardó ${duracion.toFixed(0)} ms`);
});

test('un cifrado inválido no se acepta y no bloquea las siguientes tareas', async () => {
    assert.equal(await compararContrasena('x', 'no-es-un-cifrado'), false);
    assert.equal(typeof (await cifrarContrasena('despues-del-error')), 'string');
});
