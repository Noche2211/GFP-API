/**
 * Validación en el servidor de los datos de las cuentas.
 * El formulario del navegador también valida, pero cualquier persona puede llamar
 * a la API directamente, así que el servidor no puede confiar en esos datos.
 */
const LIMITES = { nombre: 80, correo: 120, contrasenaMin: 8, contrasenaMax: 72 };
const FORMATO_CORREO = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const esTexto = valor => typeof valor === 'string';

function validarNombre(nombre) {
    if (!esTexto(nombre) || !nombre.trim()) return 'El nombre es obligatorio.';
    if (nombre.trim().length > LIMITES.nombre) {
        return `El nombre no puede tener más de ${LIMITES.nombre} caracteres.`;
    }
    return null;
}

function validarCorreo(correo) {
    if (!esTexto(correo) || !correo.trim()) return 'El correo es obligatorio.';
    if (correo.trim().length > LIMITES.correo) {
        return `El correo no puede tener más de ${LIMITES.correo} caracteres.`;
    }
    if (!FORMATO_CORREO.test(correo.trim())) return 'El correo no tiene un formato válido.';
    return null;
}

function validarContrasena(contrasena) {
    if (!esTexto(contrasena) || !contrasena) return 'La contraseña es obligatoria.';
    // bcrypt solo usa los primeros 72 bytes de la contraseña
    if (
        contrasena.length < LIMITES.contrasenaMin ||
        Buffer.byteLength(contrasena) > LIMITES.contrasenaMax
    ) {
        return `La contraseña debe tener entre ${LIMITES.contrasenaMin} y ${LIMITES.contrasenaMax} caracteres.`;
    }
    return null;
}

/** Datos para crear una cuenta: los tres campos son obligatorios. */
function validarRegistro({ name, email, password } = {}) {
    return validarNombre(name) || validarCorreo(email) || validarContrasena(password);
}

/** Datos para actualizar una cuenta: solo se validan los campos que llegan. */
function validarActualizacion({ name, email, password } = {}) {
    if (name !== undefined) {
        const error = validarNombre(name);
        if (error) return error;
    }
    if (email !== undefined) {
        const error = validarCorreo(email);
        if (error) return error;
    }
    if (password !== undefined && password !== '') {
        const error = validarContrasena(password);
        if (error) return error;
    }
    return null;
}

/** Datos para iniciar sesión: solo se exige que lleguen como texto. */
function validarInicioSesion({ email, password } = {}) {
    if (!esTexto(email) || !email.trim() || !esTexto(password) || !password) {
        return 'Ingresa el correo y la contraseña.';
    }
    return null;
}

module.exports = { LIMITES, validarRegistro, validarActualizacion, validarInicioSesion };
