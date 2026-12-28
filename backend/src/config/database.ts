import 'server-only';
import { Pool } from 'pg';

const state = globalThis as typeof globalThis & { recursionPool?: Pool };

export function getPool() {
  if (!process.env.DATABASE_URL) throw new Error('DATABASE_URL is required');
  if (!state.recursionPool) {
    state.recursionPool = new Pool({
      connectionString: process.env.DATABASE_URL,
      max: 5,
      connectionTimeoutMillis: 4000,
      statement_timeout: 5000,
    });
    state.recursionPool.on('error', (error) => console.error('PostgreSQL pool error:', error.name));
  }
  return state.recursionPool;
}
