const db = require('../config/database');
const { esOtroUsuario } = require('../middleware/auth');

const FORBIDDEN = { message: 'No puedes acceder a los datos de otro usuario.' };

const allowedResources = new Set(['movements', 'budgets', 'goals', 'backups']);
const MAX_AMOUNT = 22000000000.22;
const AMOUNT_FIELDS = ['amount', 'monto', 'montoObjetivo', 'montoAhorrado'];

function assertResource(resource) {
    if (!allowedResources.has(resource)) throw new Error('Recurso no permitido.');
}

function assertAmountsWithinLimit(data) {
    for (const field of AMOUNT_FIELDS) {
        if (data[field] === undefined || data[field] === null || data[field] === '') continue;
        const value = Number(data[field]);
        if (!Number.isNaN(value) && value > MAX_AMOUNT) {
            throw new Error(`El monto no puede ser mayor a ${MAX_AMOUNT.toFixed(2)}.`);
        }
    }
}

exports.list = (req, res) => {
    try {
        assertResource(req.params.resource);
        if (esOtroUsuario(req, req.params.userId)) return res.status(403).json(FORBIDDEN);
        const rows = db
            .prepare(
                'SELECT id, data FROM app_data WHERE resource = ? AND user_id = ? ORDER BY updated_at DESC'
            )
            .all(req.params.resource, req.userId);
        res.json(rows.map(row => ({ ...JSON.parse(row.data), id: row.id })));
    } catch (error) {
        console.error(error);
        res.status(400).json({
            message: 'No se pudo completar la operación con tus datos. Inténtalo de nuevo.'
        });
    }
};

exports.save = (req, res) => {
    try {
        const resource = req.params.resource;
        assertResource(resource);
        const { userId: bodyUserId, id, ...data } = req.body;
        if (esOtroUsuario(req, bodyUserId)) return res.status(403).json(FORBIDDEN);
        if (!id) return res.status(400).json({ message: 'Falta el identificador.' });
        const userId = req.userId;
        const user = db.prepare('SELECT id FROM users WHERE id = ?').get(userId);
        if (!user)
            return res.status(401).json({
                message:
                    'Tu cuenta ya no existe en el servidor. Cierra sesión e inicia sesión nuevamente.'
            });
        assertAmountsWithinLimit(data);
        const serialized = JSON.stringify(data);
        const existing = db
            .prepare('SELECT id FROM app_data WHERE id = ? AND resource = ? AND user_id = ?')
            .get(id, resource, userId);
        if (existing) {
            db.prepare(
                'UPDATE app_data SET data = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ? AND resource = ? AND user_id = ?'
            ).run(serialized, id, resource, userId);
        } else {
            db.prepare(
                'INSERT INTO app_data (id, resource, user_id, data) VALUES (?, ?, ?, ?)'
            ).run(id, resource, userId, serialized);
        }
        res.status(existing ? 200 : 201).json({ id, ...data });
    } catch (error) {
        console.error(error);
        res.status(400).json({
            message: 'No se pudo completar la operación con tus datos. Inténtalo de nuevo.'
        });
    }
};

exports.remove = (req, res) => {
    try {
        assertResource(req.params.resource);
        if (esOtroUsuario(req, (req.body || {}).userId) || esOtroUsuario(req, req.query.userId))
            return res.status(403).json(FORBIDDEN);
        const result = db
            .prepare('DELETE FROM app_data WHERE id = ? AND resource = ? AND user_id = ?')
            .run(req.params.id, req.params.resource, req.userId);
        if (!result.changes) return res.status(404).json({ message: 'Registro no encontrado.' });
        res.json({ message: 'Registro eliminado.' });
    } catch (error) {
        console.error(error);
        res.status(400).json({
            message: 'No se pudo completar la operación con tus datos. Inténtalo de nuevo.'
        });
    }
};
