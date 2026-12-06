const { Pool } = require('pg');
require('dotenv').config();

const poolConfig = process.env.DATABASE_URL
    ? { connectionString: process.env.DATABASE_URL, options: '-c client_encoding=UTF8', max: 5, connectionTimeoutMillis: 5000 }
    : {
        host: process.env.DB_HOST,
        port: Number(process.env.DB_PORT),
        database: process.env.DB_NAME,
        user: process.env.DB_USER,
        password: process.env.DB_PASSWORD,
        options: '-c client_encoding=UTF8',
    };

const pool = new Pool(poolConfig);

pool.on('connect', () => console.log('PostgreSQL client connected'));
pool.on('error', error => console.error('Unexpected PostgreSQL error:', error));

module.exports = pool;
