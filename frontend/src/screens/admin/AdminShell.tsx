import Link from 'next/link';
import { AdminLogout } from './AdminLogout';
import './admin.css';

export function AdminShell({ children, section }: { children: React.ReactNode; section: 'applications' | 'fees' }) {
  return <div className="admin-shell">
    <aside className="admin-sidebar">
      <div className="admin-identity"><span className="admin-identity-mark" aria-hidden="true">◐</span>
        <span><strong>RECURSION ’27</strong><small>MISSION CONTROL / LUNOVA</small></span></div>
      <p className="admin-nav-label">WORKSPACE</p>
      <nav aria-label="Admin navigation">
        <Link href="/admin/applications" aria-current={section === 'applications' ? 'page' : undefined}>◌ <span>Applications</span></Link>
        <Link href="/admin/fees" aria-current={section === 'fees' ? 'page' : undefined}>◌ <span>Events &amp; fees</span></Link>
      </nav>
      <div className="admin-sidebar-foot"><span>ORGANISER ACCESS</span><AdminLogout /></div>
    </aside>
    <div className="admin-main" id="admin-main">{children}</div>
  </div>;
}
