import type { FestivalEvent } from './events'
import type { DemoReceipt, RegistrationDraft } from '@/types/registration'

export function createRegistrationDraft(event?: FestivalEvent): RegistrationDraft {
  return {
    eventId: event?.id ?? '',
    affiliation: '',
    name: '',
    email: '',
    college: '',
    level: '',
    teamSize: event?.minTeamSize ?? 1,
    teammates: [],
  }
}

export function fillSampleDetails(draft: RegistrationDraft): RegistrationDraft {
  const sampleNames = ['Asha Rao', 'Dev Sen', 'Isha Das']
  return {
    ...draft,
    name: 'Ananya Kumar',
    email: 'ananya@example.com',
    college: 'Example College',
    level: 'UG',
    teammates: Array.from({ length: draft.teamSize - 1 }, (_, index) =>
      sampleNames[index] ?? 'Sample teammate ' + (index + 1)
    ),
  }
}

/** A preview receipt contains only the event and party size. */
export function createDemoReceipt(event: FestivalEvent, draft: RegistrationDraft): DemoReceipt {
  return {
    eventName: event.name,
    teamSize: event.minTeamSize === null || event.maxTeamSize === null ? null : draft.teamSize,
  }
}
