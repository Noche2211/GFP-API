/**
 * Configuración principal de Express.
 */

const express = require('express');
const cors = require('cors');
const path = require('path');

const usersRoutes = require('./routes/users.routes');
const dataRoutes = require('./routes/data.routes');

const app = express();

app.use(cors());
app.use(express.json());

/**
 * Ruta principal de usuarios.
 */
app.use('/api/users', usersRoutes);
app.use('/api/data', dataRoutes);

/**
 * Rutas de la API que no existen: respuesta en JSON, igual que el resto de la API.
 */
app.use('/api', (req, res) => res.status(404).json({ message: 'La ruta solicitada no existe.' }));

const frontendPath = path.join(__dirname, '../../frontend');
app.use(express.static(frontendPath));
app.get('/', (req, res) => res.sendFile(path.join(frontendPath, 'index.html')));

/**
 * Manejo central de errores: un JSON mal formado recibe un mensaje claro en JSON,
 * y cualquier otro error se registra en el servidor sin mostrar detalles técnicos.
 */
// eslint-disable-next-line no-unused-vars
app.use((error, req, res, next) => {
    if (error.type === 'entity.parse.failed') {
        return res
            .status(400)
            .json({ message: 'Los datos enviados no tienen un formato JSON válido.' });
    }
    console.error(error);
    res.status(error.status || 500).json({
        message: 'Ocurrió un error en el servidor. Inténtalo de nuevo.'
    });
});

module.exports = app;
