import 'server-only';
import { randomUUID } from 'node:crypto';
import { FEST_FEE_KEY } from '../../domain/fees';
import { getEventById } from '../../domain/events';
import { checkEventSelection, checkParticipantDetails } from '../../domain/registration-rules';
import type { RegistrationDraft } from '../../domain/registration-types';
import { getPool } from '../config/database';
import { hashApplicationToken, newApplicationToken, validApplicationToken } from './application-tokens';
import { passPath } from './pass.service';

export class ApplicationError extends Error {
  constructor(message: string, readonly status: number) { super(message); }
}

export type ApplicationRow = {
  id: string; event_id: string | null; affiliation: 'internal' | 'external';
  participant_name: string; email: string; institution: string; study_level: 'UG' | 'PG';
  team_size: number; teammate_names: string[]; student_id: string | null; teammate_ids: string[];
  status: 'submitted' | 'accepted' | 'rejected'; payment_status: 'unpaid' | 'pending' | 'paid';
  created_at: Date; reviewed_at: Date | null; review_note: string | null;
  identity_verified_at: Date | null;
};

export function applicationSummary(row: ApplicationRow, amountPaise?: number) {
  return {
    id: row.id, eventId: row.event_id, eventName: row.event_id ? getEventById(row.event_id)?.name ?? row.event_id : null,
    affiliation: row.affiliation, name: row.participant_name, email: row.email,
    college: row.institution, level: row.study_level, teamSize: row.team_size,
    teammates: row.teammate_names, studentId: row.student_id, teammateIds: row.teammate_ids,
    status: row.status, paymentStatus: row.payment_status,
    createdAt: row.created_at, reviewedAt: row.reviewed_at, reviewNote: row.review_note,
    identityVerifiedAt: row.identity_verified_at,
    amountPaise: amountPaise ?? null,
    passUrl: row.payment_status === 'paid' ? passPath(row.id) : null,
  };
}

export async function submitApplication(draft: RegistrationDraft) {
  const event = draft.affiliation === 'internal' ? getEventById(draft.eventId) : undefined;
  const issues = { ...checkEventSelection(draft, event), ...checkParticipantDetails(draft, event) };
  if (Object.keys(issues).length) throw new ApplicationError(Object.values(issues)[0], 422);
  if (event && (event.audience === 'tba' || event.minTeamSize === null || event.maxTeamSize === null)) {
    throw new ApplicationError('Applications for this sport are not open yet.', 422);
  }
  const token = newApplicationToken();
  const id = randomUUID();
  try {
    await getPool().query(
      `INSERT INTO registrations
        (id, event_id, affiliation, participant_name, email, institution, study_level,
         team_size, teammate_names, student_id, teammate_ids, application_token_hash,
         status, payment_status)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,'submitted','unpaid')`,
      [id, event?.id ?? null, draft.affiliation, draft.name, draft.email, draft.college,
       draft.level, draft.teamSize, draft.teammates, draft.affiliation === 'internal' ? draft.studentId : null,
       draft.affiliation === 'internal' ? draft.teammateIds : [], hashApplicationToken(token)],
    );
  } catch (error) {
    if (error && typeof error === 'object' && 'code' in error && error.code === '23505') {
      throw new ApplicationError('An application with this email already exists for this pass or event.', 409);
    }
    throw error;
  }
  return { id, applicationUrl: `/application/${token}` };
}

export async function findApplication(token: string) {
  if (!validApplicationToken(token)) return null;
  const result = await getPool().query<ApplicationRow>(
    'SELECT * FROM registrations WHERE application_token_hash = $1', [hashApplicationToken(token)],
  );
  return result.rows[0] ?? null;
}

export async function getApplicationStatus(token: string) {
  const row = await findApplication(token);
  if (!row) return null;
  const feeKey = row.event_id ?? FEST_FEE_KEY;
  const fees = await getPool().query<{ amount_paise: number }>(
    'SELECT amount_paise FROM registration_fees WHERE fee_key = $1', [feeKey],
  );
  return applicationSummary(row, fees.rows[0]?.amount_paise);
}

export async function listApplications(filters: { status?: string; search?: string; page: number }) {
  const status = ['submitted', 'accepted', 'rejected', 'paid'].includes(filters.status ?? '') ? filters.status! : 'all';
  const search = (filters.search ?? '').trim().slice(0, 100);
  const where = `WHERE ($1 = 'all' OR ($1 = 'paid' AND r.payment_status = 'paid')
       OR ($1 = 'accepted' AND r.status = 'accepted' AND r.payment_status <> 'paid')
       OR ($1 IN ('submitted', 'rejected') AND r.status = $1))
     AND ($2 = '' OR r.participant_name ILIKE '%' || $2 || '%' OR r.email ILIKE '%' || $2 || '%'
       OR r.id::text ILIKE $2 || '%')`;
  const pool = getPool();
  const [count, rows, stats] = await Promise.all([
    pool.query<{ count: number }>(`SELECT count(*)::int AS count FROM registrations r ${where}`, [status, search]),
    pool.query<ApplicationRow>(`SELECT r.* FROM registrations r ${where}
       ORDER BY r.created_at DESC, r.id DESC LIMIT 20 OFFSET $3`, [status, search, (filters.page - 1) * 20]),
    pool.query<{ total: number; review: number; approved: number; paid: number }>(
      `SELECT count(*)::int AS total,
         count(*) FILTER (WHERE status = 'submitted' AND payment_status <> 'paid')::int AS review,
         count(*) FILTER (WHERE status = 'accepted' AND payment_status <> 'paid')::int AS approved,
         count(*) FILTER (WHERE payment_status = 'paid')::int AS paid FROM registrations`,
    ),
  ]);
  return { rows: rows.rows.map(row => applicationSummary(row)), total: count.rows[0].count,
    stats: stats.rows[0], status, search, page: filters.page };
}

export async function getApplicationForAdmin(id: string) {
  if (!/^[0-9a-f-]{36}$/i.test(id)) return null;
  const result = await getPool().query<ApplicationRow & { amount_paise: number | null; razorpay_payment_id: string | null }>(
    `SELECT r.*, COALESCE(po.amount_paise, rf.amount_paise) AS amount_paise,
            po.razorpay_payment_id FROM registrations r
     LEFT JOIN payment_orders po ON po.registration_id = r.id
     LEFT JOIN registration_fees rf ON rf.fee_key = COALESCE(r.event_id, 'outside-fest')
     WHERE r.id = $1`, [id],
  );
  const row = result.rows[0];
  return row ? { ...applicationSummary(row, row.amount_paise ?? undefined), paymentId: row.razorpay_payment_id } : null;
}

export async function reviewApplication(id: string, decision: 'accepted' | 'rejected', note: string, verifiedIds: boolean) {
  if (!/^[0-9a-f-]{36}$/i.test(id)) throw new ApplicationError('Application not found.', 404);
  const client = await getPool().connect();
  try {
    await client.query('BEGIN');
    const found = await client.query<ApplicationRow>('SELECT * FROM registrations WHERE id = $1 FOR UPDATE', [id]);
    const row = found.rows[0];
    if (!row) throw new ApplicationError('Application not found.', 404);
    if (row.status !== 'submitted' || row.payment_status !== 'unpaid') {
      throw new ApplicationError('This application has already been reviewed.', 409);
    }
    if (decision === 'accepted') {
      if (row.affiliation === 'internal' && !verifiedIds) {
        throw new ApplicationError('Confirm that every university register number was checked.', 422);
      }
      if (row.affiliation === 'internal' && (!row.student_id || row.teammate_ids.length !== row.teammate_names.length || row.teammate_ids.some(id => !id))) {
        throw new ApplicationError('Every university participant needs a register number before approval.', 422);
      }
      const fee = await client.query<{ amount_paise: number }>(
        'SELECT amount_paise FROM registration_fees WHERE fee_key = $1', [row.event_id ?? FEST_FEE_KEY],
      );
      if (!fee.rows[0]?.amount_paise) throw new ApplicationError('Set a positive fee before approving this application.', 409);
    }
    await client.query(
      `UPDATE registrations SET status = $2, reviewed_at = now(), review_note = $3,
         identity_verified_at = CASE WHEN $2 = 'accepted' AND affiliation = 'internal' THEN now() ELSE NULL END
       WHERE id = $1`,
      [id, decision, note || null],
    );
    await client.query('COMMIT');
    return { status: decision };
  } catch (error) {
    await client.query('ROLLBACK').catch(() => {});
    throw error;
  } finally { client.release(); }
}
