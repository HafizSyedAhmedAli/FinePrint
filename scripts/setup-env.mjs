#!/usr/bin/env node
/**
 * Creates .env from .env.example with freshly generated secrets, so a new clone starts without
 * hand-editing: node scripts/setup-env.mjs
 *
 * It fills JWT_SECRET and DATA_ENCRYPTION_KEY with random values and keeps the rest of
 * .env.example as it is. It never overwrites an existing .env unless you pass --force
 * (which also makes any data already encrypted with the old key unreadable).
 *
 * Needs Node 20 or newer. No packages.
 */
import { randomBytes } from 'node:crypto';
import { existsSync } from 'node:fs';
import { readFile, writeFile } from 'node:fs/promises';

const force = process.argv.includes('--force');

if (existsSync('.env') && !force) {
  console.log('.env already exists, so nothing was changed. Use --force to replace it.');
  process.exit(0);
}
if (!existsSync('.env.example')) {
  console.error('.env.example not found. Run this from the repository root.');
  process.exit(1);
}

const secrets = {
  JWT_SECRET: randomBytes(48).toString('base64'),
  DATA_ENCRYPTION_KEY: randomBytes(32).toString('base64'),
};

const lines = (await readFile('.env.example', 'utf8')).split(/\r?\n/).map((line) => {
  const name = line.split('=')[0];
  return Object.hasOwn(secrets, name) ? `${name}=${secrets[name]}` : line;
});

await writeFile('.env', lines.join('\n'));
console.log('.env created with new JWT_SECRET and DATA_ENCRYPTION_KEY.');
console.log('Keep the encryption key: data saved with it cannot be read with a different one.');
