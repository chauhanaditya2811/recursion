import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { adminAuthReady, isAdminCookie } from '@recursion/backend/admin-auth';
import { AdminLoginForm } from '@/screens/admin/AdminLoginForm';
import '@/screens/admin/admin.css';

export const metadata = { title: 'Admin sign in', robots: { index: false, follow: false } };

export default async function AdminLoginPage() {
  if (isAdminCookie((await headers()).get('cookie'))) redirect('/admin/applications');
  return <section className="admin-login-page">
    <div className="admin-login-moon" aria-hidden="true" />
    <p className="admin-eyebrow">RECURSION ’27 × LUNOVA / ORGANISER ACCESS</p>
    <h1>Mission<br />control.</h1>
    <p>Review applications, approve students, and manage event fees from one place.</p>
    {adminAuthReady() ? <AdminLoginForm />
      : <p role="alert">Admin access is not configured. Set ADMIN_PASSWORD and ADMIN_SESSION_SECRET in backend/.env.</p>}
  </section>;
}
