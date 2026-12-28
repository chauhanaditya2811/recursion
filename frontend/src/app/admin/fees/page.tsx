import { getFees } from '@recursion/backend/fees-service';
import { FeesEditor } from '@/screens/admin/FeesEditor';
import { AdminShell } from '@/screens/admin/AdminShell';
import { requireAdminPage } from '@/services/admin';

export const metadata = { title: 'Events & Fees' };
export const dynamic = 'force-dynamic';

export default async function Page() {
  await requireAdminPage();

  let fees;
  try { fees = await getFees(); } catch {
    return <AdminShell section="fees"><section className="reg-page"><h1>Events & Fees</h1>
      <p role="alert">Fees are unavailable. Check PostgreSQL and run the database migration, then reload.</p>
    </section></AdminShell>;
  }
  return <AdminShell section="fees"><FeesEditor initialFees={fees} /></AdminShell>;
}
