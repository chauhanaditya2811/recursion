import type { FestivalEvent } from '../services/events'
import type { FieldErrors, RegistrationDraft } from '@/types/registration'

/** UI validation only. A live registration API must enforce the published rules itself. */
export function checkEventSelection(
  draft: RegistrationDraft,
  event: FestivalEvent | undefined,
): FieldErrors {
  const errors: FieldErrors = {}
  if (!event) errors.eventId = 'Choose an event to continue.'
  if (!draft.affiliation) {
    errors.affiliation = 'Select the institution you attend.'
  } else if (event?.audience === 'external' && draft.affiliation === 'internal') {
    errors.affiliation = 'This event is for visiting students. Choose a sports event or internal pre-event for Pondicherry University students.'
  } else if (event?.audience === 'internal' && draft.affiliation === 'external') {
    errors.affiliation = 'This event is for Pondicherry University students. Choose a main technical or non-technical event for visiting students.'
  }
  return errors
}

export function checkParticipantDetails(
  draft: RegistrationDraft,
  event: FestivalEvent,
): FieldErrors {
  const errors: FieldErrors = {}
  if (!draft.name.trim()) errors.name = 'Enter a sample participant name.'
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(draft.email.trim())) {
    errors.email = 'Enter an email address like student@example.com.'
  }
  if (draft.affiliation === 'external' && !draft.college.trim()) {
    errors.college = 'Enter the name of a college or university.'
  }
  if (!draft.level) errors.level = 'Choose undergraduate or postgraduate.'
  const { minTeamSize, maxTeamSize } = event
  if (minTeamSize !== null && maxTeamSize !== null) {
    if (!Number.isInteger(draft.teamSize) || draft.teamSize < minTeamSize || draft.teamSize > maxTeamSize) {
      errors.teamSize = 'Select a team size within the event limits.'
    } else {
      for (let index = 0; index < draft.teamSize - 1; index++) {
        if (!draft.teammates[index]?.trim()) {
          errors['teammate-' + index] = 'Enter a sample name for this teammate.'
        }
      }
    }
  }
  return errors
}
