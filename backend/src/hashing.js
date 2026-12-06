/**
 * Cifrado de contraseñas con bcrypt en un grupo de hilos de trabajo (defecto 15).
 *
 * bcrypt.hashSync bloqueaba el servidor: mientras cifraba una contraseña no atendía a nadie.
 * La versión asíncrona de bcryptjs no bloquea, pero tarda el doble y no usa más núcleos.
 * Con hilos de trabajo, cada cifrado corre en paralelo en otro núcleo y el hilo principal
 * queda libre. Se mantiene bcrypt, así que las contraseñas ya guardadas siguen funcionando.
 */
const os = require('node:os');
const path = require('node:path');
const { Worker } = require('node:worker_threads');
const bcrypt = require('bcryptjs');

const TAMANO = Math.max(1, Math.min(4, (os.availableParallelism?.() || os.cpus().length) - 1));
const hilos = [];
const pendientes = new Map();
let siguienteId = 0;
let turno = 0;

function crearHilo() {
    const hilo = new Worker(path.join(__dirname, 'hashing.worker.js'));
    hilo.unref(); // sin tareas pendientes, el hilo no impide que el proceso termine
    hilo.on('message', ({ id, resultado, error }) => {
        const tarea = pendientes.get(id);
        if (!tarea) return;
        pendientes.delete(id);
        if (![...pendientes.values()].some(t => t.hilo === hilo)) hilo.unref();
        if (error) tarea.reject(new Error(error));
        else tarea.resolve(resultado);
    });
    hilo.on('error', error => {
        // Si un hilo falla, sus tareas pendientes terminan con error y se crea otro
        for (const [id, tarea] of pendientes) {
            if (tarea.hilo === hilo) {
                pendientes.delete(id);
                tarea.reject(error);
            }
        }
        hilos[hilos.indexOf(hilo)] = crearHilo();
    });
    return hilo;
}

function ejecutar(operacion, texto, valor) {
    if (!hilos.length) {
        try {
            for (let i = 0; i < TAMANO; i++) hilos.push(crearHilo());
        } catch {
            // Sin hilos disponibles: se usa la versión asíncrona de bcryptjs
            return operacion === 'cifrar'
                ? bcrypt.hash(texto, valor)
                : bcrypt.compare(texto, valor);
        }
    }
    const hilo = hilos[turno++ % hilos.length];
    const id = siguienteId++;
    return new Promise((resolve, reject) => {
        pendientes.set(id, { resolve, reject, hilo });
        hilo.ref(); // mientras haya una tarea pendiente, el proceso espera la respuesta
        hilo.postMessage({ id, operacion, texto, valor });
    });
}

/** Cifra una contraseña con bcrypt (costo 10) sin bloquear el servidor. */
const cifrarContrasena = contrasena => ejecutar('cifrar', contrasena, 10);

/** Compara una contraseña con su cifrado bcrypt sin bloquear el servidor. */
const compararContrasena = (contrasena, cifrado) => ejecutar('comparar', contrasena, cifrado);

module.exports = { cifrarContrasena, compararContrasena, TAMANO };
