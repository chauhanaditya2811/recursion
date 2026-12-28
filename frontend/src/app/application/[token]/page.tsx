import { notFound } from 'next/navigation';
import { getApplicationStatus } from '@recursion/backend/application-service';
import { paymentsReady } from '@recursion/backend/razorpay-config';
import { formatFee } from '@recursion/backend/domain/fees';
import { PaymentPanel } from '@/screens/application/PaymentPanel';
import { ApplicationLinkButton } from '@/screens/application/ApplicationLinkButton';
import '@/screens/application/application.css';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Application status', robots: { index: false, follow: false } };

export default async function ApplicationPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const application = await getApplicationStatus(token);
  if (!application) notFound();
  const paid = application.paymentStatus === 'paid';
  const approved = application.status === 'accepted';
  const rejected = application.status === 'rejected';
  const fee = application.amountPaise;

  return <section className="application-page">
    <meta name="referrer" content="no-referrer" />
    <div className="application-orbit" aria-hidden="true" />
    <div className="application-heading">
      <p className="reg-eyebrow">RECURSION ’27 × LUNOVA / APPLICATION</p>
      <h1>{paid ? 'Your pass is ready.' : rejected ? 'Application not approved.' : approved ? 'Approved. Your next move.' : 'In review.'}</h1>
      <p>{paid ? 'Payment is confirmed and your event pass has been issued.'
        : rejected ? 'The organisers reviewed your application. Read their note below.'
        : approved ? 'The organisers approved your application. Pay the current fee to receive your pass.'
        : 'Your application reached the organisers. Payment opens only after they approve it.'}</p>
    </div>
    <div className="application-grid">
      <article className="application-card">
        <div className="application-card-top"><span>APPLICATION / {application.id.slice(0, 8).toUpperCase()}</span>
          <strong data-status={paid ? 'paid' : application.status}>{paid ? 'Paid' : rejected ? 'Not approved' : approved ? 'Approved' : 'Awaiting review'}</strong></div>
        <h2>{application.affiliation === 'external' ? 'Lunova Fest Pass' : application.eventName}</h2>
        <dl>
          <div><dt>Applicant</dt><dd>{application.name}</dd></div>
          <div><dt>Institution</dt><dd>{application.college}</dd></div>
          <div><dt>Application type</dt><dd>{application.affiliation === 'external' ? 'Technical + non-technical events' : 'Pondicherry University sports'}</dd></div>
          <div><dt>Participants</dt><dd>{application.teamSize === 1 ? 'Individual' : `Team of ${application.teamSize}`}</dd></div>
          <div><dt>Payment</dt><dd>{paid ? 'Paid' : application.paymentStatus === 'pending' ? 'Order prepared' : 'Not paid'}</dd></div>
          <div><dt>Current fee</dt><dd>{fee && fee > 0 ? formatFee(fee) : 'Not set yet'}</dd></div>
        </dl>
        {rejected && <div className="application-review-note"><span>Organiser note</span><p>{application.reviewNote || 'Contact the organisers for details.'}</p></div>}
        {paid && application.passUrl && <a className="reg-primary" href={application.passUrl}>View event pass <span aria-hidden="true">↗</span></a>}
        {approved && !paid && fee && fee > 0 && <PaymentPanel token={token} amountPaise={fee} ready={paymentsReady()} />}
        {approved && !paid && (!fee || fee <= 0) && <p className="application-help">The fee is being updated. Refresh this page later to pay.</p>}
      </article>
      <aside className="application-side">
        <p className="application-side-eyebrow">WHAT HAPPENS NEXT</p>
        <ol>
          <li data-done="true"><span>01</span><div><strong>Application submitted</strong><p>Your details are saved in the review queue.</p></div></li>
          <li data-done={approved || paid}><span>02</span><div><strong>Organiser review</strong><p>University register numbers are checked for sports applicants.</p></div></li>
          <li data-done={paid}><span>03</span><div><strong>Payment & pass</strong><p>Payment opens after approval; a captured payment issues your pass.</p></div></li>
        </ol>
        <div className="application-side-actions"><ApplicationLinkButton /><a href={`/application/${token}`}>Refresh status ↗</a></div>
        <p className="application-private">Save this private link. Anyone with it can view your status; email updates are not configured yet.</p>
      </aside>
    </div>
  </section>;
}
