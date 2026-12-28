import type { FestivalEvent } from './events'
import type { Affiliation, FieldErrors, RegistrationDraft } from './registration-types'

export function canRegisterForEvent(affiliation: Affiliation, event: FestivalEvent) {
  if (affiliation === 'internal') return event.category === 'Sports' && event.audience === 'internal'
  return false
}

/** Entry rules shared by the form and the registration API. */
export function checkEventSelection(
  draft: RegistrationDraft,
  event: FestivalEvent | undefined,
): FieldErrors {
  const errors: FieldErrors = {}
  if (!draft.affiliation) {
    errors.affiliation = 'Select the institution you attend.'
  } else if (draft.affiliation === 'internal') {
    if (!event) errors.eventId = 'Choose a sports event to continue.'
    else if (!canRegisterForEvent(draft.affiliation, event)) {
      errors.eventId = 'Pondicherry University students can register for sports events only.'
    }
  } else if (draft.eventId) {
    errors.eventId = 'Outside students register for the full fest without choosing an event.'
  }
  return errors
}

export function checkParticipantDetails(
  draft: RegistrationDraft,
  event?: FestivalEvent,
): FieldErrors {
  const errors: FieldErrors = {}
  if (!draft.name.trim()) errors.name = 'Enter a participant name.'
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(draft.email.trim())) {
    errors.email = 'Enter an email address like student@example.com.'
  }
  if (draft.affiliation === 'external' && !draft.college.trim()) {
    errors.college = 'Enter the name of a college or university.'
  }
  if (!draft.level) errors.level = 'Choose undergraduate or postgraduate.'
  if (draft.affiliation === 'internal') {
    if (!/^[A-Za-z0-9\-/]{4,30}$/.test(draft.studentId.trim())) {
      errors.studentId = 'Enter your university register number.'
    }
    for (let index = 0; index < draft.teamSize - 1; index++) {
      if (!/^[A-Za-z0-9\-/]{4,30}$/.test(draft.teammateIds[index]?.trim() ?? '')) {
        errors['teammateId-' + index] = 'Enter this teammate’s register number.'
      }
    }
  }
  const minTeamSize = draft.affiliation === 'external' ? 1 : event?.minTeamSize
  const maxTeamSize = draft.affiliation === 'external' ? 1 : event?.maxTeamSize
  if (draft.affiliation === 'external' && (draft.teamSize !== 1 || draft.teammates.length !== 0)) {
    errors.teamSize = 'The fest pass registers one student at a time.'
  }
  if (minTeamSize !== null && minTeamSize !== undefined && maxTeamSize !== null && maxTeamSize !== undefined) {
    if (!Number.isInteger(draft.teamSize) || draft.teamSize < minTeamSize || draft.teamSize > maxTeamSize) {
      errors.teamSize = 'Select a team size within the event limits.'
    } else {
      for (let index = 0; index < draft.teamSize - 1; index++) {
        if (!draft.teammates[index]?.trim()) {
          errors['teammate-' + index] = 'Enter a name for this teammate.'
        }
      }
    }
  }
  return errors
}
