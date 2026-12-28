import { getEvents } from './events';
import type { FestivalEvent } from './events';

export const FEST_FEE_KEY = 'outside-fest';
export const MAX_FEE_PAISE = 999_999_999;
export type FeeAmounts = Partial<Record<string, number>>;

export const sportsFeeEvents = getEvents().filter(event => event.category === 'Sports');
export const outsideFeeEvents = getEvents().filter(event => event.audience === 'external');

export function sportsFeeUnit(event: FestivalEvent) {
  return event.maxTeamSize === 1 ? 'Per participant' : 'Per team';
}

export function isFeeKey(key: string) {
  return key === FEST_FEE_KEY || sportsFeeEvents.some(event => event.id === key);
}

export function parseRupees(value: string): number | null {
  const match = /^(\d{1,7})(?:\.(\d{1,2}))?$/.exec(value.trim());
  if (!match) return null;
  const paise = Number(match[1]) * 100 + Number((match[2] ?? '').padEnd(2, '0'));
  return paise <= MAX_FEE_PAISE ? paise : null;
}

export function formatFee(paise: number) {
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(paise / 100);
}
