import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getApplicationForAdmin } from '@recursion/backend/application-service';
import { formatFee } from '@recursion/backend/domain/fees';
import { requireAdminPage } from '@/services/admin';
import { AdminShell } from '@/screens/admin/AdminShell';
import { ReviewControls } from '@/screens/admin/ReviewControls';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Review application', robots: { index: false, follow: false } };

export default async function ApplicationDetailPage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdminPage();
  const application = await getApplicationForAdmin((await params).id);
  if (!application) notFound();
  const internal = application.affiliation === 'internal';

  return <AdminShell section="applications">
    <div className="admin-detail-back"><Link href="/admin/applications">← All applications</Link></div>
    <header className="admin-detail-head"><p className="admin-eyebrow">APPLICATION / {application.id.slice(0, 8).toUpperCase()}</p>
      <h1>{application.name}<span>.</span></h1>
      <p>{internal ? application.eventName : 'All technical and non-technical events'} · {application.college}</p></header>
    <div className="admin-detail-grid">
      <section className="admin-detail-card"><p className="admin-eyebrow">APPLICATION FILE</p><h2>Submitted details</h2>
        <dl>
          <div><dt>Applicant</dt><dd>{application.name}</dd></div>
          <div><dt>Email</dt><dd>{application.email}</dd></div>
          <div><dt>Institution</dt><dd>{application.college}</dd></div>
          <div><dt>Study level</dt><dd>{application.level === 'UG' ? 'Undergraduate' : 'Postgraduate'}</dd></div>
          <div><dt>Access</dt><dd>{internal ? application.eventName : 'Fest Pass · technical + non-technical'}</dd></div>
          <div><dt>Participants</dt><dd>{application.teamSize === 1 ? 'Individual' : `Team of ${application.teamSize}`}</dd></div>
          {internal && <div><dt>Lead register number</dt><dd>{application.studentId || 'Not provided (legacy)'}</dd></div>}
          {application.teammates.map((name, index) => <div key={index}><dt>Teammate {index + 1}</dt><dd>{name}{internal && ` · ${application.teammateIds[index] || 'No register number'}`}</dd></div>)}
        </dl>
      </section>
      <div className="admin-detail-side">
        <section className="admin-detail-card"><p className="admin-eyebrow">DECISION & PAYMENT</p><h2>Current state</h2>
          <dl><div><dt>Review</dt><dd>{application.status === 'submitted' ? 'Awaiting review' : application.status === 'accepted' ? 'Approved' : 'Rejected'}</dd></div>
            <div><dt>Payment</dt><dd>{application.paymentStatus}</dd></div>
            <div><dt>Fee</dt><dd>{application.amountPaise ? formatFee(application.amountPaise) : 'Not set'}</dd></div>
            <div><dt>Submitted</dt><dd>{new Date(application.createdAt).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })} IST</dd></div>
            {application.reviewedAt && <div><dt>Reviewed</dt><dd>{new Date(application.reviewedAt).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })} IST</dd></div>}
            {application.paymentId && <div><dt>Payment reference</dt><dd>{application.paymentId}</dd></div>}</dl>
          {application.reviewNote && <p className="admin-review-existing">Review note: {application.reviewNote}</p>}
          {internal && application.identityVerifiedAt && <p className="admin-verified">University IDs marked checked during review.</p>}
          {application.passUrl && <Link className="admin-row-link" href={application.passUrl}>View issued pass ↗</Link>}
        </section>
        {application.status === 'submitted' && application.paymentStatus === 'unpaid' && <ReviewControls id={application.id} internal={internal} />}
      </div>
    </div>
  </AdminShell>;
}
