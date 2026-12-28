import { randomUUID } from 'node:crypto';
import { Client } from 'pg';
import { createPassToken, getPassSecret, hashPassToken } from '../src/services/pass-tokens.ts';

try { process.loadEnvFile(new URL('../.env', import.meta.url)); }
catch (error) { if (error.code !== 'ENOENT') throw error; }

if (!process.env.DATABASE_URL || !getPassSecret()) {
  console.error('Set DATABASE_URL and a 32-byte hex PASS_TOKEN_SECRET in backend/.env.');
  process.exit(1);
}

const client = new Client({ connectionString: process.env.DATABASE_URL, connectionTimeoutMillis: 5000 });
try {
  await client.connect();
  await client.query('BEGIN');
  const { rows } = await client.query('SELECT id FROM registrations WHERE payment_status = $1', ['paid']);
  let created = 0;
  for (const row of rows) {
    const displayHash = hashPassToken(createPassToken(row.id, 'display'));
    const scanHash = hashPassToken(createPassToken(row.id, 'scan'));
    const existing = await client.query('SELECT display_token_hash, scan_token_hash FROM event_passes WHERE registration_id = $1', [row.id]);
    if (existing.rows[0]) {
      if (existing.rows[0].display_token_hash !== displayHash || existing.rows[0].scan_token_hash !== scanHash) {
        throw new Error('An existing pass uses a different signing secret. Restore the original PASS_TOKEN_SECRET.');
      }
      continue;
    }
    const result = await client.query(
      `INSERT INTO event_passes (id, registration_id, display_token_hash, scan_token_hash)
       VALUES ($1, $2, $3, $4) ON CONFLICT (registration_id) DO NOTHING`,
      [randomUUID(), row.id, displayHash, scanHash],
    );
    created += result.rowCount ?? 0;
  }
  await client.query('COMMIT');
  console.log(`Issued ${created} passes for existing paid registrations.`);
} catch (error) {
  await client.query('ROLLBACK').catch(() => {});
  console.error('Pass backfill failed:', error.message);
  process.exitCode = 1;
} finally {
  await client.end();
}
