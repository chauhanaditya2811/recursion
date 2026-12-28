import type { FestivalEvent } from '@recursion/backend/domain/events'
import { formatFee } from '@recursion/backend/domain/fees'
import type { RegistrationDraft } from '@recursion/backend/domain/registration-types'

export function RegistrationReview({ event, draft, amountPaise }: {
  event?: FestivalEvent; draft: RegistrationDraft;
  amountPaise?: number
}) {
  const team = Boolean(event && event.maxTeamSize !== null && event.maxTeamSize > 1)
  const institution = draft.affiliation === 'internal' ? 'Pondicherry University' : draft.college
  return (
    <>
      <dl className="reg-review-list">
        <div><dt>{event ? 'Event' : 'Fest access'}</dt><dd>{event?.name ?? 'All technical and non-technical events'}</dd></div>
        <div><dt>{team ? 'Team lead' : 'Participant'}</dt><dd>{draft.name}</dd></div>
        <div><dt>Email</dt><dd>{draft.email}</dd></div>
        <div><dt>Institution</dt><dd>{institution}</dd></div>
        <div><dt>Study level</dt><dd>{draft.level === 'UG' ? 'Undergraduate' : 'Postgraduate'}</dd></div>
        {draft.affiliation === 'internal' && <div><dt>Register number</dt><dd>{draft.studentId}</dd></div>}
        {team && <div><dt>Teammates</dt><dd>{draft.teammates.slice(0, draft.teamSize - 1).join(', ')}</dd></div>}
        {team && draft.affiliation === 'internal' && <div><dt>Team register numbers</dt><dd>{draft.teammateIds.slice(0, draft.teamSize - 1).join(', ')}</dd></div>}
        {amountPaise !== undefined && <div><dt>Total payable</dt><dd>{formatFee(amountPaise)}</dd></div>}
      </dl>
      <p className="reg-notice">Submit for organiser review. Payment opens only after approval; this fee may change before payment.</p>
    </>
  )
}
