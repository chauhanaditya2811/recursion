import { RegistrationPage } from '@/screens/registration';
import { getFees } from '@recursion/backend/fees-service';
export const metadata = {title: 'Event registration'};
export default async function Page({searchParams}: {searchParams: Promise<{event?: string | string[]}>}) {
  const {event} = await searchParams;
  const initialEventId = typeof event === 'string' ? event : undefined;
  const fees = await getFees().catch(() => null);
  return <RegistrationPage initialEventId={initialEventId} key={initialEventId}
    submissionReady={process.env.REGISTRATION_ENABLED === 'true'} fees={fees}/>;
}
