/**
 * Hilo de trabajo que cifra y compara contraseñas con bcrypt.
 * Corre fuera del hilo principal para que el servidor siga atendiendo peticiones.
 */
const { parentPort } = require('node:worker_threads');
const bcrypt = require('bcryptjs');

parentPort.on('message', ({ id, operacion, texto, valor }) => {
    try {
        const resultado =
            operacion === 'cifrar'
                ? bcrypt.hashSync(texto, valor)
                : bcrypt.compareSync(texto, valor);
        parentPort.postMessage({ id, resultado });
    } catch (error) {
        parentPort.postMessage({ id, error: error.message });
    }
});
