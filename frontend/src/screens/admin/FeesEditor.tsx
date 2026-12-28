'use client';

import { useState, type FormEvent } from 'react';
import Link from 'next/link';
import {
  FEST_FEE_KEY, outsideFeeEvents, parseRupees, sportsFeeEvents, sportsFeeUnit, type FeeAmounts,
} from '@recursion/backend/domain/fees';
import '../registration/registration.css';
import './fees.css';

export function FeesEditor({ initialFees }: { initialFees: FeeAmounts }) {
  const [saved, setSaved] = useState(initialFees);
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [group, setGroup] = useState<'sports' | 'outside'>('sports');
  const [status, setStatus] = useState('');
  const [error, setError] = useState('');
  const [invalid, setInvalid] = useState<string>();
  const [saving, setSaving] = useState(false);
  const sports = group === 'sports';
  const fields = sports ? sportsFeeEvents.map(event => ({
    key: event.id, title: event.name, unit: sportsFeeUnit(event),
  })) : [{ key: FEST_FEE_KEY, title: 'Fixed fest fee', unit: 'Per student' }];

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving) return;
    const changes: FeeAmounts = {};
    for (const { key } of fields) {
      if (drafts[key] === undefined) continue;
      if (!drafts[key].trim() && saved[key] === undefined) continue;
      const amount = parseRupees(drafts[key]);
      if (amount === null) {
        setInvalid(key);
        setError('Enter a fee of ₹0 or more, with up to two decimal places.');
        document.getElementById(`fee-${key}`)?.focus();
        return;
      }
      if (amount !== saved[key]) changes[key] = amount;
    }
    setInvalid(undefined);
    setError('');
    setStatus('');
    if (!Object.keys(changes).length) {
      setStatus('No fee changes to save.');
      return;
    }
    setSaving(true);
    try {
      const response = await fetch('/api/admin/fees', {
        method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(changes),
      });
      if (!response.ok) throw new Error('Fee update failed');
      setSaved(previous => ({ ...previous, ...changes }));
      setStatus('Fees saved. Approved applicants see the current amount on their status page.');
    } catch {
      setError('Fees could not be saved. Your edits are still here. Try again.');
    } finally { setSaving(false); }
  }

  return (
    <section className="reg-page admin-fees">
      <header className="reg-intro">
        <p className="reg-eyebrow">Mission control / Pricing</p>
        <h1>Events &amp; Fees<span>.</span></h1>
        <p>Set the fee students see after approval. The registration form shows the current amount as a preview.</p>
      </header>
      <div className="fee-tabs" role="group" aria-label="Student group">
        <button type="button" disabled={saving} aria-pressed={sports} onClick={() => { setGroup('sports'); setError(''); setInvalid(undefined); setStatus(''); }}>Pondicherry University</button>
        <button type="button" disabled={saving} aria-pressed={!sports} onClick={() => { setGroup('outside'); setError(''); setInvalid(undefined); setStatus(''); }}>Outside universities</button>
      </div>
      <form noValidate onSubmit={submit} aria-busy={saving} className="fee-editor">
        <h2>{sports ? 'Sports event fees' : 'Outside student fee'}</h2>
        <p>{sports ? 'Set a fee for each sport.' : 'One fee covers the technical and non-technical events listed below.'}</p>
        {fields.map(({ key, title, unit }) => (
          <div className="fee-row" key={key}>
            <label htmlFor={`fee-${key}`}>{title}<span>{unit}</span></label>
            <div className="fee-input"><span aria-hidden="true">₹</span>
              <input id={`fee-${key}`} type="text" inputMode="decimal" maxLength={10}
                disabled={saving} aria-invalid={invalid === key || undefined}
                aria-describedby={invalid === key ? 'fee-error' : undefined}
                placeholder="Not set"
                value={drafts[key] ?? (saved[key] === undefined ? '' : (saved[key] / 100).toFixed(2))}
                onChange={event => {
                  const value = event.target.value;
                  setDrafts(current => ({ ...current, [key]: value }));
                  setInvalid(undefined); setError(''); setStatus('');
                }} />
            </div>
          </div>
        ))}
        {error && <p role="alert" id="fee-error" className="reg-error">{error}</p>}
        <p role="status">{status}</p>
        <div className="fee-actions">
          <button className="reg-primary" type="submit" disabled={saving}>{saving ? 'Saving fees…' : 'Save fees'}</button>
          <Link className="text-link" href="/register">Preview student registration</Link>
        </div>
      </form>
      {!sports && <details className="fee-events" open>
        <summary>Events covered by the fixed fee ({outsideFeeEvents.length})</summary>
        <ul>{outsideFeeEvents.map(event => <li key={event.id}>{event.name} <span>{event.category}</span></li>)}</ul>
      </details>}
    </section>
  );
}
