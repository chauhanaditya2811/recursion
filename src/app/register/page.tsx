import { RegistrationPage } from '@/features/registration';
export const metadata = {title: 'Demo registration'};
export default async function Page({searchParams}: {searchParams: Promise<{event?: string | string[]}>}) {
  const {event} = await searchParams;
  const initialEventId = typeof event === 'string' ? event : undefined;
  return <RegistrationPage initialEventId={initialEventId} key={initialEventId}/>;
}
