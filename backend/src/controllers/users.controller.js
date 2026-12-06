/**
 * users.controller.js
 * CRUD de usuarios (Versión Nativa)
 */
const db = require('../config/database');
const { cifrarContrasena, compararContrasena } = require('../hashing');
const { crearToken, esOtroUsuario } = require('../middleware/auth');
const { validarRegistro, validarActualizacion, validarInicioSesion } = require('../validation');

const FORBIDDEN = { message: 'No puedes modificar la cuenta de otro usuario.' };

/**
 * Traduce los errores a mensajes entendibles para el usuario. El correo duplicado
 * (restricción UNIQUE de users.email) tiene su propio mensaje; cualquier otro error
 * se registra en el servidor y el usuario recibe un mensaje general, nunca el técnico.
 */
function getUserErrorMessage(error) {
    if (String(error.message).includes('UNIQUE constraint failed: users.email')) {
        return 'Este correo ya está registrado.';
    }
    console.error(error);
    return 'No se pudo completar la operación. Inténtalo de nuevo.';
}

exports.createUser = async (req, res) => {
    try {
        const invalido = validarRegistro(req.body);
        if (invalido) return res.status(400).json({ message: invalido });

        const { name, email, password } = req.body;
        // El cifrado corre en otro hilo: el servidor sigue atendiendo peticiones mientras calcula
        const hashedPassword = await cifrarContrasena(password);

        const stmt = db.prepare('INSERT INTO users (name, email, password) VALUES (?, ?, ?)');
        const info = stmt.run(name.trim(), email.trim(), hashedPassword);

        res.status(201).json({
            message: 'Usuario creado correctamente',
            id: info.lastInsertRowid,
            token: crearToken(info.lastInsertRowid)
        });
    } catch (error) {
        res.status(400).json({ message: getUserErrorMessage(error) });
    }
};

exports.loginUser = async (req, res) => {
    try {
        const invalido = validarInicioSesion(req.body);
        if (invalido) return res.status(400).json({ message: invalido });

        const { email, password } = req.body;
        const stmt = db.prepare(
            'SELECT id, name, email, password, birth_date, gender FROM users WHERE email = ?'
        );
        const user = stmt.get(email.trim());

        if (!user) {
            return res.status(400).json({ message: 'Usuario o contraseña inválidos' });
        }

        const isValid = await compararContrasena(password, user.password);
        if (!isValid) {
            return res.status(400).json({ message: 'Usuario o contraseña inválidos' });
        }

        res.json({
            id: user.id,
            name: user.name,
            email: user.email,
            birthDate: user.birth_date,
            gender: user.gender,
            token: crearToken(user.id)
        });
    } catch (error) {
        res.status(500).json({ message: getUserErrorMessage(error) });
    }
};

exports.getUsers = (req, res) => {
    try {
        // Solo devuelve el usuario autenticado; la lista completa expondría los correos de todos
        const stmt = db.prepare('SELECT id, name, email, created_at FROM users WHERE id = ?');
        const rows = stmt.all(req.userId);
        res.json(rows);
    } catch (error) {
        res.status(500).json({ message: getUserErrorMessage(error) });
    }
};

exports.updateUser = async (req, res) => {
    try {
        const { id } = req.params;
        if (esOtroUsuario(req, id)) return res.status(403).json(FORBIDDEN);
        const invalido = validarActualizacion(req.body);
        if (invalido) return res.status(400).json({ message: invalido });
        const { name, email, password, birthDate, gender } = req.body;
        const updates = [];
        const params = [];

        if (name !== undefined && email !== undefined) {
            updates.push('name = ?', 'email = ?');
            params.push(name.trim(), email.trim());
        } else if (name !== undefined) {
            updates.push('name = ?');
            params.push(name.trim());
        } else if (email !== undefined) {
            updates.push('email = ?');
            params.push(email.trim());
        }

        if (password) {
            const hashedPassword = await cifrarContrasena(password);
            updates.push('password = ?');
            params.push(hashedPassword);
        }

        if (birthDate !== undefined) {
            updates.push('birth_date = ?');
            params.push(birthDate || null);
        }

        if (gender !== undefined) {
            updates.push('gender = ?');
            params.push(gender || null);
        }

        if (updates.length === 0) {
            return res
                .status(400)
                .json({ message: 'No se enviaron campos válidos para actualizar.' });
        }

        params.push(id);
        const stmt = db.prepare(`UPDATE users SET ${updates.join(', ')} WHERE id = ?`);
        stmt.run(...params);

        res.json({ message: 'Usuario actualizado correctamente' });
    } catch (error) {
        res.status(400).json({ message: getUserErrorMessage(error) });
    }
};

exports.deleteUser = (req, res) => {
    try {
        const { id } = req.params;
        if (esOtroUsuario(req, id)) return res.status(403).json(FORBIDDEN);
        const stmt = db.prepare('DELETE FROM users WHERE id = ?');
        stmt.run(id);

        res.json({ message: 'Usuario eliminado correctamente' });
    } catch (error) {
        res.status(400).json({ message: getUserErrorMessage(error) });
    }
};
