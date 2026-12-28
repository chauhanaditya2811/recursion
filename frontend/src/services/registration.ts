import type { FestivalEvent } from '@recursion/backend/domain/events'
import type { RegistrationDraft } from '@recursion/backend/domain/registration-types'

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
    studentId: '',
    teammateIds: [],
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
    studentId: draft.affiliation === 'internal' ? 'PU20270001' : '',
    teammateIds: draft.affiliation === 'internal'
      ? Array.from({ length: draft.teamSize - 1 }, (_, index) => `PU2027000${index + 2}`) : [],
  }
}
