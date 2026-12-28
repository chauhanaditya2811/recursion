import { readFile, readdir } from 'node:fs/promises';
import { Client } from 'pg';

try {
  process.loadEnvFile(new URL('../.env', import.meta.url));
} catch (error) {
  if (error.code !== 'ENOENT') throw error;
}

if (!process.env.DATABASE_URL) {
  console.error('Set DATABASE_URL in backend/.env or in your shell.');
  process.exit(1);
}

const client = new Client({ connectionString: process.env.DATABASE_URL, connectionTimeoutMillis: 5000 });
try {
  await client.connect();
  await client.query('BEGIN');
  await client.query('SELECT pg_advisory_xact_lock(712027)');
  await client.query('CREATE TABLE IF NOT EXISTS schema_migrations (id text PRIMARY KEY, applied_at timestamptz NOT NULL DEFAULT now())');
  const directory = new URL('../db/migrations/', import.meta.url);
  const files = (await readdir(directory)).filter(file => /^\d+_\w+\.sql$/.test(file)).sort();
  const applied = [];
  for (const file of files) {
    const id = file.slice(0, -4);
    const result = await client.query('SELECT 1 FROM schema_migrations WHERE id = $1', [id]);
    if (result.rowCount) continue;
    await client.query(await readFile(new URL(file, directory), 'utf8'));
    await client.query('INSERT INTO schema_migrations (id) VALUES ($1)', [id]);
    applied.push(id);
  }
  await client.query('COMMIT');
  console.log(applied.length ? 'Applied migrations: ' + applied.join(', ') : 'Database schema is up to date.');
} catch (error) {
  console.error('Migration failed:', error.code ?? error.name);
  process.exitCode = 1;
} finally {
  await client.end();
}
