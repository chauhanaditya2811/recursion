import type { FestivalEvent } from '../../services/events'
import type { RegistrationDraft } from '@/types/registration'

export function RegistrationReview({ event, draft }: { event: FestivalEvent; draft: RegistrationDraft }) {
  const team = event.maxTeamSize !== null && event.maxTeamSize > 1
  const institution = draft.affiliation === 'internal' ? 'Pondicherry University' : draft.college
  return (
    <>
      <dl className="reg-review-list">
        <div><dt>Event</dt><dd>{event.name}</dd></div>
        <div><dt>{team ? 'Team lead' : 'Participant'}</dt><dd>{draft.name}</dd></div>
        <div><dt>Email</dt><dd>{draft.email}</dd></div>
        <div><dt>Institution</dt><dd>{institution}</dd></div>
        <div><dt>Study level</dt><dd>{draft.level === 'UG' ? 'Undergraduate' : 'Postgraduate'}</dd></div>
        {team && <div><dt>Teammates</dt><dd>{draft.teammates.slice(0, draft.teamSize - 1).join(', ')}</dd></div>}
      </dl>
      <p className="reg-notice">Completing this preview clears your sample details. Live registration and payments will open separately.</p>
    </>
  )
}
