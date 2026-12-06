const { Pool } = require('pg');
const fs = require('node:fs');
const path = require('node:path');
require('dotenv').config();

const databaseUrl = process.env.DATABASE_URL;
const poolConfig = databaseUrl
    ? {
        connectionString: (() => {
            const [base, query = ''] = databaseUrl.split('?');
            const params = new URLSearchParams(query);
            params.delete('sslmode');
            params.delete('sslrootcert');
            const remainingQuery = params.toString();
            return remainingQuery ? base + '?' + remainingQuery : base;
        })(),
        ssl: {
            ca: fs.readFileSync(path.resolve(__dirname, '../../../database/prod-ca-2021.crt'), 'utf8'),
            rejectUnauthorized: true,
        },
        options: '-c client_encoding=UTF8',
        max: 5,
        connectionTimeoutMillis: 5000,
    }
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