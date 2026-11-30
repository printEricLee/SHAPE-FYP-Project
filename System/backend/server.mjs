import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { Pool } from 'pg';
import { setupGetRoutes } from './routes/getRoutes.mjs';
import { setupPostRoutes } from './routes/postRoutes.mjs';
import { setupPutRoutes } from './routes/putRoutes.mjs';
import { setupDeleteRoutes } from './routes/deleteRoutes.mjs';

const PORT = Number(process.env.PORT) || 8080;

const app = express();
app.disable('x-powered-by');

// Allow a comma-separated list of origins, or every origin in development.
const corsOrigin = process.env.CORS_ORIGIN
    ? process.env.CORS_ORIGIN.split(',').map((origin) => origin.trim())
    : true;

app.use(cors({ origin: corsOrigin }));
app.use(express.json({ limit: '1mb' }));

const pool = new Pool({
    user: process.env.POSTGRES_USER || 'postgres',
    host: process.env.POSTGRES_HOST || 'postgres_db',
    port: Number(process.env.POSTGRES_PORT) || 5432,
    database: process.env.POSTGRES_DB || 'mydatabase',
    password: process.env.POSTGRES_PASSWORD || 'postgres',
    max: Number(process.env.PG_POOL_MAX) || 10,
    idleTimeoutMillis: 30_000,
    connectionTimeoutMillis: 10_000,
});

pool.on('error', (err) => {
    console.error('Unexpected PostgreSQL pool error:', err);
});

function message(status, code, message, result) {
    const reply = { status, code };

    if (status === 'error') {
        reply.err_message = message;
    } else if (status === 'success') {
        reply.data = result;
    }

    return reply;
}

setupGetRoutes(app, pool, message);
setupPostRoutes(app, pool, message);
setupPutRoutes(app, pool, message);
setupDeleteRoutes(app, pool, message);

// 404 handler for unknown routes.
app.use((req, res) => {
    res.status(404).json(message('error', 404, `Route not found: ${req.method} ${req.originalUrl}`));
});

// Central error handler (Express 5 forwards rejected async handlers here).
app.use((err, req, res, next) => {
    console.error('Unhandled request error:', err);
    if (res.headersSent) return next(err);
    res.status(500).json(message('error', 500, err?.message || 'Internal server error'));
});

async function start() {
    try {
        await pool.query('SELECT 1');
        console.log('Connected to the database successfully.');
    } catch (err) {
        // Keep serving so the health endpoint and Docker can report the problem.
        console.error('Error connecting to the database:', err.message);
    }

    const server = app.listen(PORT, () => {
        console.log(`Server running on http://localhost:${PORT}/`);
    });

    const shutdown = async (signal) => {
        console.log(`${signal} received, shutting down...`);
        server.close(async () => {
            try {
                await pool.end();
            } finally {
                process.exit(0);
            }
        });
        // Force exit if connections do not drain.
        setTimeout(() => process.exit(1), 10_000).unref();
    };

    process.on('SIGINT', () => shutdown('SIGINT'));
    process.on('SIGTERM', () => shutdown('SIGTERM'));
}

process.on('unhandledRejection', (reason) => {
    console.error('Unhandled promise rejection:', reason);
});

start();
