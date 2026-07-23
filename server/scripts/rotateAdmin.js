import crypto from 'node:crypto';
import { connectDatabase, disconnectDatabase } from '../config/db.js';
import { env } from '../config/env.js';
import { User } from '../models/User.js';
import { ROLES } from '../config/constants.js';

function makePassword(len = 20) {
  return crypto.randomBytes(len).toString('hex').slice(0, len);
}

async function main() {
  await connectDatabase();

  const newPassword = makePassword();
  let admin = await User.findOne({ username: env.ADMIN_USERNAME });

  if (!admin) {
    admin = await User.create({
      username: env.ADMIN_USERNAME,
      email: env.ADMIN_EMAIL,
      password: newPassword,
      role: ROLES.ADMIN,
    });
    console.log(`Created admin user "${admin.username}".`);
  } else {
    admin.password = newPassword;
    admin.role = ROLES.ADMIN;
    await admin.save();
    console.log(`Rotated password for admin user "${admin.username}".`);
  }

  console.log(`New password: ${newPassword}`);
  console.log('Store this password securely — it will not be shown again.');

  await disconnectDatabase();
  process.exit(0);
}

main().catch((error) => {
  console.error('Failed to rotate admin password:', error);
  process.exit(1);
});
