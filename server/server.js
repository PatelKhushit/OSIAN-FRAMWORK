import { env } from './config/env.js';
import { connectDatabase } from './config/db.js';
import { ensureAdminUser } from './scripts/ensureAdminUser.js';
import app from './app.js';

async function start() {
  await connectDatabase();
  console.log(`Connected to MongoDB database "${env.MONGODB_DB}"`);

  await ensureAdminUser();

  app.listen(env.PORT, env.HOST, () => {
    console.log(`BlackVault API running on http://${env.HOST}:${env.PORT} [${env.NODE_ENV}]`);
  });
}

start().catch((error) => {
  console.error('Failed to start BlackVault API:', error);
  process.exit(1);
});
