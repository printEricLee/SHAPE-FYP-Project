import express from 'express';
import { Pool } from 'pg';
import { setupGetRoutes } from './routes/getRoutes.mjs';
import { setupPostRoutes } from './routes/postRoutes.mjs';
import { setupPutRoutes } from './routes/putRoutes.mjs';
import { setupDeleteRoutes } from './routes/deleteRoutes.mjs';
import cors from 'cors';

const app = express();
app.use(express.json(), cors());

const pool = new Pool({
    user: 'postgres',
    host: 'postgres_db',
    port: 5432,
    database: 'mydatabase',
    password: 'postgres'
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
setupPostRoutes(app, pool, message);
setupPutRoutes(app, pool, message);
setupDeleteRoutes(app, pool, message);

app.listen(8080,
    () =>
        console.log(
            'Server running on :http://localhost:8080/'
        )
);
