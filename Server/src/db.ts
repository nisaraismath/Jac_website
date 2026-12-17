import { Sequelize } from 'sequelize';

const databaseUrl = process.env.DATABASE_URL?.trim();
if (!databaseUrl) {
  throw new Error('DATABASE_URL is missing. Create Server/.env from Server/.env.example and set your PostgreSQL connection string.');
}

let parsedDatabaseUrl: URL;
try {
  parsedDatabaseUrl = new URL(databaseUrl);
  if (!['postgres:', 'postgresql:'].includes(parsedDatabaseUrl.protocol)) throw new Error('Unsupported protocol.');
} catch {
  throw new Error('DATABASE_URL must be a valid PostgreSQL URL, for example postgres://user:password@localhost:5432/jac_leads.');
}

const password = process.env.PGPASSWORD ?? decodeURIComponent(parsedDatabaseUrl.password);
if (!password) throw new Error('PostgreSQL password is missing. Set it in DATABASE_URL or PGPASSWORD in Server/.env.');

export const sequelize = new Sequelize(
  decodeURIComponent(parsedDatabaseUrl.pathname.replace(/^\//, '')),
  decodeURIComponent(parsedDatabaseUrl.username),
  password,
  {
    dialect: 'postgres',
    host: parsedDatabaseUrl.hostname,
    port: Number(parsedDatabaseUrl.port || 5432),
    logging: false,
    dialectOptions: process.env.PGSSL === 'true' ? { ssl: { require: true, rejectUnauthorized: false } } : undefined,
  },
);

export async function initializeDatabase() {
  await sequelize.authenticate();
  await import('./models/index.js');
  await sequelize.sync();
}
