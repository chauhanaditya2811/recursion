import Link from 'next/link';
import { listApplications } from '@recursion/backend/application-service';
import { requireAdminPage } from '@/services/admin';
import { AdminShell } from '@/screens/admin/AdminShell';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Application review', robots: { index: false, follow: false } };

type Search = { status?: string | string[]; q?: string | string[]; page?: string | string[] };

function pageUrl(status: string, search: string, page: number) {
  const params = new URLSearchParams();
  if (status !== 'all') params.set('status', status);
  if (search) params.set('q', search);
  if (page > 1) params.set('page', String(page));
  return `/admin/applications${params.size ? `?${params}` : ''}`;
}

export default async function ApplicationsPage({ searchParams }: { searchParams: Promise<Search> }) {
  await requireAdminPage();
  const raw = await searchParams;
  const status = typeof raw.status === 'string' ? raw.status : 'all';
  const search = typeof raw.q === 'string' ? raw.q : '';
  const requested = typeof raw.page === 'string' ? Number(raw.page) : 1;
  const page = Number.isInteger(requested) ? Math.max(1, Math.min(requested, 100000)) : 1;
  let data = await listApplications({ status, search, page });
  const lastPage = Math.max(1, Math.ceil(data.total / 20));
  if (page > lastPage) data = await listApplications({ status, search, page: lastPage });
  const currentPage = data.page;
  const tabs = [
    ['all', 'All applications'], ['submitted', 'Review queue'], ['accepted', 'Approved'],
    ['paid', 'Paid'], ['rejected', 'Rejected'],
  ] as const;

  return <AdminShell section="applications">
    <header className="admin-page-head"><div><p className="admin-eyebrow">APPLICATION OPERATIONS / 01</p>
      <h1>Review queue<span>.</span></h1>
      <p>Every submitted application lands here. Approve it before a student can pay.</p></div>
      <span className="admin-head-orbit" aria-hidden="true" /></header>
    <div className="admin-stat-row">
      <div><span>NEEDS REVIEW</span><strong>{data.stats.review}</strong><small>Awaiting organiser decision</small></div>
      <div><span>APPROVED</span><strong>{data.stats.approved}</strong><small>Payment now available</small></div>
      <div><span>PAID</span><strong>{data.stats.paid}</strong><small>Pass issued</small></div>
      <div><span>ALL</span><strong>{data.stats.total}</strong><small>Applications received</small></div>
    </div>
    <section className="admin-list-panel" aria-labelledby="applications-heading">
      <div className="admin-list-top"><div><p className="admin-eyebrow">LIVE REGISTER</p><h2 id="applications-heading">Applications</h2></div>
        <span>{data.total} result{data.total === 1 ? '' : 's'}</span></div>
      <nav className="admin-tabs" aria-label="Application status">
        {tabs.map(([value, label]) => <Link key={value} href={pageUrl(value, data.search, 1)}
          aria-current={data.status === value ? 'page' : undefined}>{label}</Link>)}
      </nav>
      <form className="admin-search" method="get" action="/admin/applications" role="search" noValidate>
        <input type="hidden" name="status" value={data.status} />
        <label htmlFor="application-search">Search name, email, or reference</label>
        <div><input id="application-search" name="q" defaultValue={data.search} maxLength={100}
          placeholder="Search applications…" /><button type="submit">Search →</button></div>
      </form>
      {data.rows.length ? <div className="admin-table-wrap"><table className="admin-table">
        <thead><tr><th scope="col">Applicant</th><th scope="col">Access</th><th scope="col">Submitted</th>
          <th scope="col">Review</th><th scope="col">Payment</th><th scope="col"><span className="sr-only">Open</span></th></tr></thead>
        <tbody>{data.rows.map(application => <tr key={application.id}>
          <td><strong>{application.name}</strong><small>{application.email}</small></td>
          <td>{application.affiliation === 'external' ? 'Fest Pass' : application.eventName}<small>{application.college}</small></td>
          <td>{new Date(application.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Asia/Kolkata' })}</td>
          <td><span className="admin-status" data-status={application.status}>{application.status === 'submitted' ? 'In review' : application.status === 'accepted' ? 'Approved' : 'Rejected'}</span></td>
          <td><span className="admin-status" data-status={application.paymentStatus}>{application.paymentStatus}</span></td>
          <td><Link className="admin-row-link" href={`/admin/applications/${application.id}`}>Review ↗</Link></td>
        </tr>)}</tbody></table></div> : <div className="admin-empty"><strong>{data.search ? 'No matching applications.' : 'No applications in this view yet.'}</strong>
          <p>{data.search ? 'Try another name or clear the search.' : 'New submissions appear here automatically.'}</p></div>}
      <div className="admin-pagination"><span>{data.total ? `${(currentPage - 1) * 20 + 1}–${Math.min(currentPage * 20, data.total)} of ${data.total}` : '0 of 0'}</span>
        <div>{currentPage > 1 && <Link href={pageUrl(data.status, data.search, currentPage - 1)}>← Previous</Link>}
          {currentPage < lastPage && <Link href={pageUrl(data.status, data.search, currentPage + 1)}>Next →</Link>}</div></div>
    </section>
  </AdminShell>;
}
