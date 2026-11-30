import { notFound } from 'next/navigation';
import { EventPage } from '@/features/events';
import { getEventById, getEvents } from '@/services/events';
type EventRoute = { params: Promise<{ eventId: string }> };

export function generateStaticParams() {
  return getEvents().map(({ id }) => ({ eventId: id }));
}

export async function generateMetadata({ params }: EventRoute) {
  const { eventId } = await params;
  return { title: getEventById(eventId)?.name ?? 'Event not found' };
}

export default async function Page({ params }: EventRoute) {
  const { eventId } = await params;
  const event = getEventById(eventId);
  if (!event) notFound();
  return <EventPage event={event} />;
}
