import 'server-only';
import { randomUUID } from 'node:crypto';
import type { PoolClient } from 'pg';
import { getEventById } from '../../domain/events';
import { getPool } from '../config/database';
import { createPassToken, hashPassToken, validPassToken } from './pass-tokens';

type PassRow = {
  id: string;
  registration_id: string;
  status: 'active' | 'revoked';
  issued_at: Date;
  event_id: string | null;
  affiliation: 'internal' | 'external';
  participant_name: string;
  institution: string;
  study_level: 'UG' | 'PG';
  team_size: number;
  teammate_names: string[];
  payment_status: string;
};

export function passNumber(id: string) {
  return `LNV-${id.replaceAll('-', '').slice(0, 12).toUpperCase()}`;
}

export async function issuePass(client: PoolClient, registrationId: string) {
  const display = createPassToken(registrationId, 'display');
  const scan = createPassToken(registrationId, 'scan');
  await client.query(
    `INSERT INTO event_passes (id, registration_id, display_token_hash, scan_token_hash)
     VALUES ($1, $2, $3, $4)
     ON CONFLICT (registration_id) DO NOTHING`,
    [randomUUID(), registrationId, hashPassToken(display), hashPassToken(scan)],
  );
}

export function passPath(registrationId: string) {
  return `/pass/${createPassToken(registrationId, 'display')}`;
}

export async function findPass(token: string, purpose: 'display' | 'scan') {
  if (!validPassToken(token)) return null;
  const column = purpose === 'display' ? 'display_token_hash' : 'scan_token_hash';
  const result = await getPool().query<PassRow>(
    `SELECT p.id, p.registration_id, p.status, p.issued_at,
            r.event_id, r.affiliation, r.participant_name, r.institution,
            r.study_level, r.team_size, r.teammate_names, r.payment_status
     FROM event_passes p JOIN registrations r ON r.id = p.registration_id
     WHERE p.${column} = $1`,
    [hashPassToken(token)],
  );
  const row = result.rows[0];
  if (!row || row.payment_status !== 'paid') return null;
  const event = row.event_id ? getEventById(row.event_id) : undefined;
  return {
    id: row.id,
    number: passNumber(row.id),
    status: row.status,
    issuedAt: row.issued_at,
    type: row.affiliation === 'external' ? 'fest' as const : 'sports' as const,
    holder: row.participant_name,
    institution: row.institution,
    studyLevel: row.study_level,
    teamSize: row.team_size,
    teammates: row.teammate_names,
    eventName: event?.name ?? null,
    eventId: row.event_id,
    scanToken: purpose === 'display' ? createPassToken(row.registration_id, 'scan') : null,
  };
}
