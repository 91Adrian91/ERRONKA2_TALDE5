import { createHash, randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';
import { mkdirSync } from 'node:fs';
import { createServer } from 'node:http';
import { fileURLToPath } from 'node:url';
import { DatabaseSync } from 'node:sqlite';

const localDirectory = fileURLToPath(new URL('../.local/', import.meta.url));
const port = 3000;
const sessionLifetime = 15 * 60 * 1000;
const maxBalance = 100_000_000;
const usernamePattern = /^[a-z0-9_]{3,32}$/;
const requestIdPattern = /^[a-f0-9-]{36}$/;
const fallbackSalt = randomBytes(16);
const fallbackHash = randomBytes(64);

class RequestError extends Error {
    constructor(status, message) {
        super(message);
        this.status = status;
    }
}

function send(response, status, data) {
    response.writeHead(status, {
        'Content-Type': 'application/json; charset=utf-8',
        'Cache-Control': 'no-store',
        'X-Content-Type-Options': 'nosniff',
    });
    response.end(JSON.stringify(data));
}

async function readJson(request) {
    if (request.headers['content-type']?.split(';')[0].trim() !== 'application/json') {
        throw new RequestError(415, 'Se requiere JSON.');
    }
    const chunks = [];
    let size = 0;
    for await (const chunk of request.iterator({ destroyOnReturn: false })) {
        size += chunk.length;
        if (size > 4096) {
            request.resume();
            throw new RequestError(413, 'Solicitud demasiado grande.');
        }
        chunks.push(chunk);
    }
    try {
        const value = JSON.parse(Buffer.concat(chunks).toString('utf8'));
        if (!value || Array.isArray(value) || typeof value !== 'object') throw new SyntaxError();
        return value;
    } catch {
        throw new RequestError(400, 'JSON no válido.');
    }
}

function readCredentials(body) {
    const { username, password } = body;
    if (typeof username !== 'string' || !usernamePattern.test(username) ||
        typeof password !== 'string' || password.length < 12 || password.length > 128) {
        throw new RequestError(400, 'Usa un usuario de 3 a 32 caracteres y una contraseña de 12 a 128 caracteres.');
    }
    return { username, password };
}

function passwordHash(password, salt) {
    return scryptSync(password, salt, 64, { N: 32768, r: 8, p: 2, maxmem: 64 * 1024 * 1024 });
}

function digest(token) {
    return createHash('sha256').update(token).digest('hex');
}

function initDatabase(path) {
    const database = new DatabaseSync(path);
    database.exec(`
        PRAGMA foreign_keys = ON;
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY, username TEXT NOT NULL UNIQUE,
            salt BLOB NOT NULL, password_hash BLOB NOT NULL,
            balance INTEGER NOT NULL DEFAULT 10000 CHECK(balance BETWEEN 0 AND 100000000)
        ) STRICT;
        CREATE TABLE IF NOT EXISTS beneficiaries (
            owner INTEGER NOT NULL REFERENCES users(id),
            recipient INTEGER NOT NULL REFERENCES users(id),
            PRIMARY KEY(owner, recipient), CHECK(owner <> recipient)
        ) STRICT;
        CREATE TABLE IF NOT EXISTS transfers (
            id INTEGER PRIMARY KEY, sender INTEGER NOT NULL REFERENCES users(id),
            recipient INTEGER NOT NULL REFERENCES users(id),
            cents INTEGER NOT NULL CHECK(cents > 0), request_id TEXT NOT NULL,
            created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
            UNIQUE(sender, request_id), CHECK(sender <> recipient)
        ) STRICT;
    `);
    return database;
}

function transfer(database, userId, body) {
    const { recipient, cents, requestId } = body;
    if (typeof recipient !== 'string' || !usernamePattern.test(recipient) ||
        !Number.isSafeInteger(cents) || cents < 1 || cents > maxBalance ||
        typeof requestId !== 'string' || !requestIdPattern.test(requestId)) {
        throw new RequestError(400, 'Beneficiario, importe o identificador no válido.');
    }
    database.exec('BEGIN IMMEDIATE');
    try {
        const existing = database.prepare(`SELECT t.id, t.cents, u.username FROM transfers t
            JOIN users u ON u.id = t.recipient WHERE t.sender = ? AND t.request_id = ?`).get(userId, requestId);
        if (existing) {
            if (existing.cents !== cents || existing.username !== recipient) {
                throw new RequestError(409, 'El identificador corresponde a otra transferencia.');
            }
            database.exec('COMMIT');
            return existing.id;
        }
        const target = database.prepare(`SELECT u.id, u.balance FROM users u
            JOIN beneficiaries b ON b.recipient = u.id WHERE b.owner = ? AND u.username = ?`).get(userId, recipient);
        if (!target) throw new RequestError(404, 'Añade primero al beneficiario.');
        const debit = database.prepare('UPDATE users SET balance = balance - ? WHERE id = ? AND balance >= ?')
            .run(cents, userId, cents);
        if (!debit.changes) throw new RequestError(409, 'Saldo insuficiente.');
        if (target.balance + cents > maxBalance) throw new RequestError(409, 'El destinatario ha llegado a su límite.');
        database.prepare('UPDATE users SET balance = balance + ? WHERE id = ?').run(cents, target.id);
        const record = database.prepare('INSERT INTO transfers (sender, recipient, cents, request_id) VALUES (?, ?, ?, ?)')
            .run(userId, target.id, cents, requestId);
        database.exec('COMMIT');
        return Number(record.lastInsertRowid);
    } catch (error) {
        database.exec('ROLLBACK');
        throw error;
    }
}

export function createBankServer(path) {
    const database = initDatabase(path);
    const sessions = new Map();
    const limits = new Map();
    const server = createServer({ requestTimeout: 10000, headersTimeout: 5000 }, async (request, response) => {
        try {
            const expectedHost = `127.0.0.1:${server.address().port}`;
            if (request.headers.host !== expectedHost || request.headers.origin) {
                throw new RequestError(403, 'Solo se acepta la conexión local de la aplicación.');
            }
            const route = `${request.method} ${request.url}`;
            if (route === 'GET /api/health') return send(response, 200, { ok: true });

            const now = Date.now();
            if (route === 'POST /api/register' || route === 'POST /api/login') {
                const { username, password } = readCredentials(await readJson(request));
                for (const [address, limit] of limits) if (limit.expires <= now) limits.delete(address);
                const address = request.socket.remoteAddress;
                const limit = limits.get(address) ?? { count: 0, expires: now + 60_000 };
                if (limit.count >= 12) throw new RequestError(429, 'Espera un minuto antes de volver a intentarlo.');
                limit.count += 1;
                limits.set(address, limit);
                if (route === 'POST /api/register') {
                    const salt = randomBytes(16);
                    const insert = database.prepare('INSERT INTO users (username, salt, password_hash) VALUES (?, ?, ?) ON CONFLICT(username) DO NOTHING')
                        .run(username, salt, passwordHash(password, salt));
                    if (!insert.changes) throw new RequestError(409, 'El usuario ya existe.');
                    return send(response, 201, { message: 'Cuenta de demostración creada.' });
                }
                const user = database.prepare('SELECT id, salt, password_hash FROM users WHERE username = ?').get(username);
                const hash = passwordHash(password, user?.salt ?? fallbackSalt);
                if (!timingSafeEqual(hash, user?.password_hash ?? fallbackHash) || !user) {
                    throw new RequestError(401, 'Credenciales incorrectas.');
                }
                for (const [key, active] of sessions) {
                    if (active.expires <= now || active.userId === user.id) sessions.delete(key);
                }
                const token = randomBytes(32).toString('base64url');
                sessions.set(digest(token), { userId: user.id, expires: now + sessionLifetime });
                return send(response, 200, { token });
            }

            const authorization = /^Bearer ([A-Za-z0-9_-]{43})$/.exec(request.headers.authorization ?? '');
            const sessionKey = authorization ? digest(authorization[1]) : null;
            const session = sessions.get(sessionKey);
            if (!session || session.expires <= now) {
                sessions.delete(sessionKey);
                throw new RequestError(401, 'Inicia sesión de nuevo.');
            }
            const { userId } = session;
            switch (route) {
                case 'POST /api/logout':
                    sessions.delete(sessionKey);
                    return send(response, 200, { message: 'Sesión cerrada.' });
                case 'GET /api/account':
                    return send(response, 200, database.prepare('SELECT username, balance FROM users WHERE id = ?').get(userId));
                case 'GET /api/beneficiaries':
                    return send(response, 200, { beneficiaries: database.prepare(`SELECT u.username FROM beneficiaries b
                        JOIN users u ON u.id = b.recipient WHERE b.owner = ? ORDER BY u.username LIMIT 100`).all(userId) });
                case 'POST /api/beneficiaries': {
                    const { recipient } = await readJson(request);
                    if (typeof recipient !== 'string' || !usernamePattern.test(recipient)) {
                        throw new RequestError(400, 'Usuario no válido.');
                    }
                    const target = database.prepare('SELECT id FROM users WHERE username = ? AND id <> ?').get(recipient, userId);
                    if (!target) throw new RequestError(404, 'Beneficiario no encontrado.');
                    database.prepare('INSERT INTO beneficiaries (owner, recipient) VALUES (?, ?) ON CONFLICT DO NOTHING').run(userId, target.id);
                    return send(response, 200, { message: 'Beneficiario añadido.' });
                }
                case 'POST /api/transfers': {
                    const reference = transfer(database, userId, await readJson(request));
                    return send(response, 200, { message: `Transferencia registrada. Referencia ${reference}.` });
                }
                case 'GET /api/transfers':
                    return send(response, 200, { transfers: database.prepare(`SELECT t.id, s.username AS sender,
                        r.username AS recipient, t.cents, t.created_at FROM transfers t JOIN users s ON s.id = t.sender
                        JOIN users r ON r.id = t.recipient WHERE t.sender = ? OR t.recipient = ? ORDER BY t.id DESC LIMIT 50`)
                        .all(userId, userId) });
                default:
                    throw new RequestError(404, 'Ruta no encontrada.');
            }
        } catch (error) {
            if (!response.destroyed) {
                const status = error instanceof RequestError ? error.status : 500;
                send(response, status, { message: status === 500 ? 'Error interno.' : error.message });
            }
        }
    });
    server.on('close', () => database.close());
    return server;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
    const bindAddress = process.env.ARRUE_BANK_CONTAINER === '1' ? '0.0.0.0' : '127.0.0.1';
    mkdirSync(localDirectory, { recursive: true });
    createBankServer(`${localDirectory}/bank.sqlite3`).listen(port, bindAddress, () => {
        console.log(`API de demostración: http://127.0.0.1:${port}/api/health`);
    });
}
