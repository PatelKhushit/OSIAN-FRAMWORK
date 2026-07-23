import 'dotenv/config';

function parseOrigins(value) {
  if (!value) return ['http://localhost:3000'];
  return value
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);
}

function requireEnv(names) {
  const missing = names.filter((name) => !process.env[name]);
  if (missing.length > 0) {
    throw new Error(`Missing required environment variable(s): ${missing.join(', ')}`);
  }
}

const NODE_ENV = process.env.NODE_ENV || 'development';
const IS_PRODUCTION = NODE_ENV === 'production';
const IS_TEST = NODE_ENV === 'test';

if (!IS_TEST) {
  requireEnv(['MONGODB_URI']);
}
if (IS_PRODUCTION) {
  requireEnv(['JWT_SECRET', 'ADMIN_PASSWORD']);
}

export const env = {
  NODE_ENV,
  IS_PRODUCTION,
  IS_TEST,
  HOST: process.env.HOST || '127.0.0.1',
  PORT: Number(process.env.PORT || 5001),
  MONGODB_URI: process.env.MONGODB_URI || '',
  MONGODB_DB: process.env.MONGODB_DB || 'blackvault',
  JWT_SECRET: process.env.JWT_SECRET || 'dev-only-insecure-secret-change-me',
  ACCESS_TOKEN_TTL_MINUTES: Number(process.env.ACCESS_TOKEN_TTL_MINUTES || 15),
  REFRESH_TOKEN_TTL_DAYS: Number(process.env.REFRESH_TOKEN_TTL_DAYS || 7),
  BCRYPT_ROUNDS: Number(process.env.BCRYPT_ROUNDS || 10),
  ADMIN_USERNAME: process.env.ADMIN_USERNAME || 'admin',
  ADMIN_EMAIL: process.env.ADMIN_EMAIL || 'admin@blackvault.local',
  ADMIN_PASSWORD: process.env.ADMIN_PASSWORD || 'admin123',
  FRONTEND_ORIGINS: parseOrigins(process.env.FRONTEND_ORIGIN),
  COOKIE_SAMESITE: process.env.COOKIE_SAMESITE || 'Lax',
};

export default env;
