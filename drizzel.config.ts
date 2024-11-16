import 'dotenv/config';

export default {
  schema: './db/schema.ts',
  out: './migrations',
  dialect: 'postgresql',
  dbCredentials: {
    host: process.env.POSTGRES_HOST || '127.0.0.1',
    port: Number(process.env.POSTGRES_PORT) || 5432,
    username: process.env.POSTGRES_USER || 'hpmentorn_user',
    password: process.env.POSTGRES_PASSWORD || 'hpadmin',
    database: process.env.POSTGRES_DB || 'hpmentorn',
    ssl: process.env.POSTGRES_SSL === 'true' || false,
  },
};
