import { randomBytes } from 'crypto';
import fs from 'fs/promises';
import path from 'path';

async function fileExists(p) {
  try {
    await fs.access(p);
    return true;
  } catch {
    return false;
  }
}

function makePassword(len = 24) {
  // Generate a URL-safe, alphanumeric password
  const raw = randomBytes(Math.ceil(len * 3 / 4)).toString('base64');
  const cleaned = raw.replace(/[^a-zA-Z0-9]/g, 'A');
  return cleaned.slice(0, len);
}

async function main() {
  const cwd = process.cwd();
  const envExamplePath = path.join(cwd, '.env.example');
  const envPath = path.join(cwd, '.env');
  const gitignorePath = path.join(cwd, '.gitignore');

  const password = makePassword(32);

  // Read .env.example if available, else create minimal template
  let envContent = '';
  if (await fileExists(envExamplePath)) {
    envContent = await fs.readFile(envExamplePath, 'utf8');
  } else {
    envContent = 'MONGODB_URI=\nMONGODB_DB=blackvault\nJWT_SECRET=change-me\nPORT=5001\nHOST=127.0.0.1\nVITE_API_BASE=\nUSE_BCRYPT=true\nBCRYPT_ROUNDS=10\n';
  }

  // Replace or append ADMIN_PASSWORD
  const lines = envContent.split(/\r?\n/);
  let found = false;
  const out = lines.map((l) => {
    if (/^ADMIN_PASSWORD\s*=/.test(l)) {
      found = true;
      return `ADMIN_PASSWORD=${password}`;
    }
    return l;
  }).filter(Boolean);

  if (!found) out.push(`ADMIN_PASSWORD=${password}`);

  await fs.writeFile(envPath, out.join('\n') + '\n', { mode: 0o600 });

  // Ensure .gitignore contains .env
  let gi = '';
  if (await fileExists(gitignorePath)) {
    gi = await fs.readFile(gitignorePath, 'utf8');
  }
  const giLines = gi.split(/\r?\n/).filter(Boolean);
  if (!giLines.includes('.env')) {
    giLines.push('.env');
    await fs.writeFile(gitignorePath, giLines.join('\n') + '\n');
  }

  // Print the password exactly once
  console.log(password);
}

main().catch((err) => {
  console.error('Error generating admin .env:', err.message);
  process.exit(1);
});
