import { Suspense } from 'react';
import { EventsPage } from '@/features/events';
export const metadata = { title: 'Explore events' };

export default function Page() {
  return (
    <Suspense fallback={<p className="wrap page-loading" role="status">Loading events…</p>}>
      <EventsPage />
    </Suspense>
  );
}
