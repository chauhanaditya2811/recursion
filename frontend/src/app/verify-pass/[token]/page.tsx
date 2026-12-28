import { notFound } from 'next/navigation';
import { findPass } from '@recursion/backend/pass-service';
import '@/screens/pass/pass.css';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Verify event pass', robots: { index: false, follow: false } };

export default async function VerifyPassPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const pass = await findPass(token, 'scan');
  if (!pass) notFound();
  const valid = pass.status === 'active';

  return <section className="pass-page pass-verification">
    <meta name="referrer" content="no-referrer" />
    <p className="pass-kicker">RECURSION ’27 × LUNOVA / PASS VERIFICATION</p>
    <div className="pass-verification-card" data-valid={valid}>
      <p className="pass-verification-eyebrow">{pass.number} · TEST MODE</p>
      <h1>{valid ? 'Test pass found.' : 'Pass revoked.'}</h1>
      <p>{valid ? 'The Test Mode payment is recorded. This preview pass is not valid for event entry.' : 'Do not admit the holder. Contact the organisers.'}</p>
      {valid && <dl>
        <div><dt>Pass holder</dt><dd>{pass.holder}</dd></div>
        <div><dt>Institution</dt><dd>{pass.institution}</dd></div>
        <div><dt>Allowed access</dt><dd>{pass.type === 'fest' ? 'All technical and non-technical events; no sports' : pass.eventName}</dd></div>
        {pass.teammates.length > 0 && <div><dt>Team roster</dt><dd>{[pass.holder, ...pass.teammates].join(', ')}</dd></div>}
      </dl>}
    </div>
    <p className="pass-note">This page checks the pass record. It does not record attendance or reserve a place in an event.</p>
  </section>;
}
