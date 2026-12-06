/**
 * Pruebas unitarias de la validación de cuentas (node:test, sin dependencias).
 * Ejecutar: npm run test:unit
 */
const test = require('node:test');
const assert = require('node:assert/strict');
const { validarRegistro, validarActualizacion, validarInicioSesion } = require('../src/validation');

const valido = { name: 'Ana Pérez', email: 'ana@example.com', password: '12345678' };

test('un registro completo y correcto es válido', () => {
    assert.equal(validarRegistro(valido), null);
});

test('el registro exige nombre, correo y contraseña', () => {
    assert.equal(validarRegistro({}), 'El nombre es obligatorio.');
    assert.equal(validarRegistro({ ...valido, email: '' }), 'El correo es obligatorio.');
    assert.equal(
        validarRegistro({ ...valido, password: undefined }),
        'La contraseña es obligatoria.'
    );
});

test('el correo debe tener un formato válido (defecto 17)', () => {
    assert.equal(
        validarRegistro({ ...valido, email: 'no-es-correo' }),
        'El correo no tiene un formato válido.'
    );
    assert.equal(
        validarRegistro({ ...valido, email: 'ana@dominio' }),
        'El correo no tiene un formato válido.'
    );
});

test('el nombre no puede superar 80 caracteres (defecto 17)', () => {
    assert.match(validarRegistro({ ...valido, name: 'A'.repeat(5000) }), /más de 80 caracteres/);
    assert.equal(validarRegistro({ ...valido, name: 'A'.repeat(80) }), null);
});

test('la contraseña debe tener entre 8 y 72 caracteres', () => {
    assert.match(validarRegistro({ ...valido, password: '1234567' }), /entre 8 y 72/);
    assert.match(validarRegistro({ ...valido, password: 'x'.repeat(73) }), /entre 8 y 72/);
});

test('los datos que no son texto se rechazan', () => {
    assert.equal(validarRegistro({ ...valido, name: 123 }), 'El nombre es obligatorio.');
    assert.equal(validarRegistro({ ...valido, email: ['a@b.co'] }), 'El correo es obligatorio.');
});

test('al actualizar solo se validan los campos enviados', () => {
    assert.equal(validarActualizacion({ birthDate: '2000-01-01' }), null);
    assert.equal(validarActualizacion({ email: 'malo' }), 'El correo no tiene un formato válido.');
    assert.equal(validarActualizacion({ password: '' }), null);
});

test('iniciar sesión exige correo y contraseña como texto', () => {
    assert.equal(validarInicioSesion({ email: 'ana@example.com', password: 'x' }), null);
    assert.equal(validarInicioSesion({}), 'Ingresa el correo y la contraseña.');
});
