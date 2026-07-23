import { User } from '../models/User.js';
import { ROLES } from '../config/constants.js';
import { env } from '../config/env.js';

// Idempotent safety net: guarantees a working admin login exists after a
// fresh deploy without requiring a manual seed step.
export async function ensureAdminUser() {
  const existing = await User.findOne({ username: env.ADMIN_USERNAME });
  if (existing) {
    if (existing.role !== ROLES.ADMIN) {
      existing.role = ROLES.ADMIN;
      await existing.save();
    }
    return existing;
  }

  const admin = await User.create({
    username: env.ADMIN_USERNAME,
    email: env.ADMIN_EMAIL,
    password: env.ADMIN_PASSWORD,
    role: ROLES.ADMIN,
  });

  console.log(`Seeded admin user "${admin.username}"`);
  return admin;
}

export default ensureAdminUser;
