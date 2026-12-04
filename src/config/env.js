// Loads .env once and fails fast when a required key is missing.
require('dotenv').config({ quiet: true });

const nodeEnv = process.env.NODE_ENV || 'development';
const useTestUrl = nodeEnv === 'test' && Boolean(process.env.DATABASE_URL_TEST);
const rawDatabaseUrl = useTestUrl ? process.env.DATABASE_URL_TEST : process.env.DATABASE_URL;
const hasDatabaseUrl = Boolean(rawDatabaseUrl);
const dbKeys = hasDatabaseUrl ? [] : ['DB_HOST', 'DB_PORT', 'DB_NAME', 'DB_USER', 'DB_PASSWORD'];
const REQUIRED = [...dbKeys, 'HUB_API_KEY', 'JWT_SECRET'];
const missing = REQUIRED.filter((key) => !process.env[key]);

if (missing.length > 0) {
  throw new Error(
    `Missing required .env keys: ${missing.join(', ')}. ` +
      'Copy .env.example to .env and fill in your own values.'
  );
}

let parsedDatabaseUrl = null;
if (rawDatabaseUrl) {
  try {
    parsedDatabaseUrl = new URL(rawDatabaseUrl);
  } catch {
    throw new Error('DATABASE_URL must be a valid PostgreSQL connection URL.');
  }
  if (!['postgres:', 'postgresql:'].includes(parsedDatabaseUrl.protocol)) {
    throw new Error('DATABASE_URL must use the postgres or postgresql protocol.');
  }
}

const baseDbName = process.env.DB_NAME || (parsedDatabaseUrl ? decodeURIComponent(parsedDatabaseUrl.pathname.replace(/^\//, '')) : '');
const dbName = nodeEnv === 'test'
  ? (process.env.DB_NAME_TEST || (useTestUrl ? baseDbName : `${baseDbName}_test`))
  : baseDbName;

module.exports = {
  nodeEnv,
  port: Number(process.env.PORT) || 3001,
  bcryptRounds: Number(process.env.BCRYPT_ROUNDS) || 10,
  hubApiKey: process.env.HUB_API_KEY,
  corsOrigins: (process.env.CORS_ORIGINS || '').split(',').map((origin) => origin.trim()).filter(Boolean),
  jwt: {
    secret: process.env.JWT_SECRET,
    expiresIn: process.env.JWT_EXPIRES_IN || '1h',
  },
  db: {
    host: process.env.DB_HOST || parsedDatabaseUrl?.hostname,
    port: Number(process.env.DB_PORT || parsedDatabaseUrl?.port || 5432),
    name: dbName,
    user: process.env.DB_USER || (parsedDatabaseUrl ? decodeURIComponent(parsedDatabaseUrl.username) : undefined),
    password: process.env.DB_PASSWORD || (parsedDatabaseUrl ? decodeURIComponent(parsedDatabaseUrl.password) : undefined),
    ssl: process.env.DB_SSL === 'true',
  },
};
