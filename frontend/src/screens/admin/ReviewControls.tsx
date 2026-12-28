'use client';

import { useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';

export function ReviewControls({ id, internal }: { id: string; internal: boolean }) {
  const router = useRouter();
  const [note, setNote] = useState('');
  const [verifiedIds, setVerifiedIds] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  async function decide(decision: 'accepted' | 'rejected') {
    if (busy) return;
    if (decision === 'accepted' && internal && !verifiedIds) {
      setError('Confirm the university register numbers before approving.'); return;
    }
    if (decision === 'rejected' && !note.trim()) {
      setError('Add a reason before rejecting.'); return;
    }
    setBusy(true); setError(''); setSuccess('');
    try {
      const response = await fetch(`/api/admin/applications/${id}/review`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ decision, note: note.trim(), verifiedIds }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error ?? 'Review could not be saved.');
      setSuccess(decision === 'accepted' ? 'Application approved. Payment is now available to the student.' : 'Application rejected.');
      router.refresh();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Review could not be saved.');
    } finally { setBusy(false); }
  }

  function submit(event: FormEvent<HTMLFormElement>) { event.preventDefault(); void decide('accepted'); }
  return <form noValidate onSubmit={submit} className="admin-review-form" aria-busy={busy}>
    <h2>Decision desk</h2>
    <p>Review the submitted details before enabling payment. A positive fee must be set.</p>
    {internal && <label className="admin-check"><input type="checkbox" checked={verifiedIds}
      onChange={event => setVerifiedIds(event.target.checked)} />
      <span>I checked the lead and every teammate’s register number against an official university record or ID.</span></label>}
    <label htmlFor="review-note">Review note <span>{internal ? '(optional for approval)' : '(optional for approval, required to reject)'}</span></label>
    <textarea id="review-note" className="resize-none" rows={4} maxLength={1000} value={note}
      onChange={event => setNote(event.target.value)} placeholder="Add context for the applicant or the organiser team" />
    {error && <p className="admin-form-error" role="alert">{error}</p>}
    {success && <p className="admin-form-success" role="status">{success}</p>}
    <div className="admin-review-actions">
      <button className="admin-approve" type="submit" disabled={busy}>Approve &amp; enable payment →</button>
      <button className="admin-reject" type="button" disabled={busy} onClick={() => void decide('rejected')}>Reject application</button>
    </div>
  </form>;
}
