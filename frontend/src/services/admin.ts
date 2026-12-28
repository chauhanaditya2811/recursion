import 'server-only';
import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { isAdminCookie } from '@recursion/backend/admin-auth';

export async function requireAdminPage() {
  if (!isAdminCookie((await headers()).get('cookie'))) redirect('/admin/login');
}
