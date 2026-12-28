import { notFound } from 'next/navigation';
import { EventPage } from '@/screens/events';
import { getEventById, getEvents } from '@recursion/backend/domain/events';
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
