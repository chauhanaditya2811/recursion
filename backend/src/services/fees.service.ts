import 'server-only';
import { isFeeKey, type FeeAmounts } from '../../domain/fees';
import { getPool } from '../config/database';

export async function getFees(): Promise<FeeAmounts> {
  const { rows } = await getPool().query<{ fee_key: string; amount_paise: number }>(
    'SELECT fee_key, amount_paise FROM registration_fees',
  );
  return Object.fromEntries(rows.filter(row => isFeeKey(row.fee_key)).map(row => [row.fee_key, row.amount_paise]));
}

export async function saveFees(fees: { key: string; paise: number }[]) {
  await getPool().query(
    `INSERT INTO registration_fees (fee_key, amount_paise)
     SELECT * FROM unnest($1::text[], $2::integer[])
     ON CONFLICT (fee_key) DO UPDATE
       SET amount_paise = EXCLUDED.amount_paise, updated_at = now()`,
    [fees.map(fee => fee.key), fees.map(fee => fee.paise)],
  );
}
