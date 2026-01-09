import express from 'express';
import { Pool } from 'pg';
import { setupGetRoutes } from './routes/getRoutes.mjs';

const app = express();

// Postgres connection pool
const pool = new Pool({
    user: 'admin',
    host: 'postgres',
    port: 5432,
    database: 'mydb',
    password: 'pass123'
});

pool.connect(
    (err) => {
        if (err) {
            console.error('Error connecting to the database:', err);
        } else {
            console.log('Connected to the database successfully.');
        }
    }
)

function message(status, code, message, result) {
    let reply = {
        status: status,
        code: code
    };

    if (status === 'error') {
        reply.err_message = message;
    } else if (status === 'success') {
        reply.data = result;
    }

    return reply;
}

setupGetRoutes(app, pool, message);

app.listen(8080,
    () =>
        console.log(
            'Server running on :8080'
        )
);
