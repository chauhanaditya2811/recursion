'use client';

export function AdminLogout() {
  return <button className="admin-logout" type="button" onClick={async () => {
    await fetch('/api/admin/session', { method: 'DELETE' });
    window.location.assign('/admin/login');
  }}>Sign out ↗</button>;
}
