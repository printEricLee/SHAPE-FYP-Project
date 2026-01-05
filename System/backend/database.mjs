import mysql from 'mysql2/promise';

const conn = await mysql.createConnection(
    {
        host: 'localhost',
        user: 'root',
        password: '',
        database: ''
    }
);

console.log('DB connected');