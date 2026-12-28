import { headers } from 'next/headers';
import { notFound } from 'next/navigation';
import QRCode from 'qrcode';
import { findPass } from '@recursion/backend/pass-service';
import { PrintPassButton } from '@/screens/pass/PrintPassButton';
import '@/screens/pass/pass.css';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Your event pass', robots: { index: false, follow: false } };

export default async function PassPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const pass = await findPass(token, 'display');
  if (!pass) notFound();

  const incoming = await headers();
  const host = incoming.get('host');
  const protocol = incoming.get('x-forwarded-proto')?.split(',')[0]?.trim() || 'http';
  const baseUrl = process.env.SITE_URL || (host && (protocol === 'http' || protocol === 'https') ? `${protocol}://${host}` : null);
  const verifyUrl = baseUrl && pass.scanToken ? new URL(`/verify-pass/${pass.scanToken}`, baseUrl).toString() : null;
  const qr = pass.status === 'active' && verifyUrl
    ? await QRCode.toDataURL(verifyUrl, { errorCorrectionLevel: 'M', margin: 2, width: 360,
      color: { dark: '#17131f', light: '#ffffff' } }) : null;

  return <section className="pass-page">
    <meta name="referrer" content="no-referrer" />
    <div className="pass-intro">
      <p className="pass-kicker">RECURSION ’27 × LUNOVA / OFFICIAL EVENT PASS</p>
      <h1>Your place<br />in orbit.</h1>
      <p>Test payment confirmed. Preview your pass on your phone or save a PDF copy.</p>
    </div>
    {pass.status !== 'active' && <p className="pass-revoked">This pass has been revoked. Contact the organisers before attending.</p>}
    <article className="pass-ticket" aria-label={`${pass.type === 'fest' ? 'Fest' : 'Sports'} event pass for ${pass.holder}`}>
      <div className="pass-main">
        <div className="pass-brand">RECURSION <span>’27</span> × LUNOVA</div>
        <div className="pass-orbit" aria-hidden="true" />
        <p className="pass-type">{pass.type === 'fest' ? 'OUTSIDE UNIVERSITIES / TECH + NON-TECH' : 'PONDICHERRY UNIVERSITY / SPORTS'}</p>
        <h2 className="pass-title">{pass.type === 'fest' ? 'FEST PASS' : 'SPORTS PASS'}</h2>
        <p className="pass-holder">{pass.holder}</p>
        <dl className="pass-meta">
          <div><dt className="pass-label">Institution</dt><dd>{pass.institution}</dd></div>
          <div><dt className="pass-label">Access</dt><dd>{pass.type === 'fest' ? 'All technical + non-technical events · no sports' : pass.eventName}</dd></div>
          <div><dt className="pass-label">Participants</dt><dd>{pass.teamSize === 1 ? 'Individual' : `Team of ${pass.teamSize}`}</dd></div>
          <div><dt className="pass-label">Pass number</dt><dd>{pass.number}</dd></div>
          {pass.teammates.length > 0 && <div className="pass-roster"><dt className="pass-label">Team roster</dt><dd>{[pass.holder, ...pass.teammates].join(' · ')}</dd></div>}
        </dl>
        <div className="pass-ticket-foot">PONDICHERRY UNIVERSITY · TEST MODE · PREVIEW ONLY · NOT VALID FOR ENTRY</div>
      </div>
      <aside className="pass-stub">
        {qr ? <img className="pass-qr" src={qr} alt="QR code for event pass verification" /> : <p>Verification QR unavailable.</p>}
        <p className="pass-scan-label">SCAN TO VERIFY<br />THIS PASS</p>
        <strong className="pass-code">{pass.number}</strong>
      </aside>
    </article>
    <div className="pass-actions"><PrintPassButton /><a className="pass-back" href="/events">Explore events ↗</a></div>
    <p className="pass-note">This link is private. Test Mode passes are previews and are not valid for event entry. Live passes will require a captured live payment and college ID verification.</p>
  </section>;
}
