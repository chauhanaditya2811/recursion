import type { FestivalEvent } from '@recursion/backend/domain/events'
import { Field, fieldAttributes } from './Field'
import type { FieldErrors, RegistrationDraft } from '@recursion/backend/domain/registration-types'

interface DetailProps {
  event?: FestivalEvent
  draft: RegistrationDraft
  errors: FieldErrors
  change: (patch: Partial<RegistrationDraft>) => void
  useSample?: () => void
}

export function ParticipantDetails({ event, draft, errors, change, useSample }: DetailProps) {
  const minTeamSize = draft.affiliation === 'external' ? 1 : event?.minTeamSize
  const maxTeamSize = draft.affiliation === 'external' ? 1 : event?.maxTeamSize
  const fixedRules = minTeamSize !== null && minTeamSize !== undefined && maxTeamSize !== null && maxTeamSize !== undefined
  const team = fixedRules && maxTeamSize > 1
  return (
    <>
      {useSample && <button type="button" className="reg-sample" onClick={useSample}>Fill with sample details ↗</button>}
      <div className="reg-fields-pair">
        <Field id="name" label={team ? 'Team lead’s name' : 'Participant name'} error={errors.name}>
          <input {...fieldAttributes('name', errors.name)} autoComplete="off" maxLength={100} value={draft.name}
            onChange={(e) => change({ name: e.target.value })} />
        </Field>
        <Field id="email" label="Email address" error={errors.email}>
          <input {...fieldAttributes('email', errors.email)} type="email" autoComplete="off" maxLength={254} value={draft.email}
            onChange={(e) => change({ email: e.target.value })} />
        </Field>
      </div>
      <div className="reg-fields-pair">
        {draft.affiliation === 'external' && (
          <Field id="college" label="College or university" error={errors.college}>
            <input {...fieldAttributes('college', errors.college)} autoComplete="off" maxLength={180} value={draft.college}
              onChange={(e) => change({ college: e.target.value })} />
          </Field>
        )}
        <Field id="level" label="Study level" error={errors.level}>
          <select {...fieldAttributes('level', errors.level)} value={draft.level}
            onChange={(e) => change({ level: e.target.value as RegistrationDraft['level'] })}>
            <option value="">Select a level</option><option value="UG">Undergraduate</option><option value="PG">Postgraduate</option>
          </select>
        </Field>
      </div>
      {draft.affiliation === 'internal' && <Field id="studentId" label="University register number" error={errors.studentId}>
        <input {...fieldAttributes('studentId', errors.studentId)} autoComplete="off" maxLength={30}
          value={draft.studentId} onChange={(e) => change({ studentId: e.target.value })} />
      </Field>}
      {team && (
        <fieldset className="reg-team">
          <legend>Team members</legend>
          <p className="reg-muted">Your team size includes the team lead.</p>
          {minTeamSize !== maxTeamSize && (
            <Field id="teamSize" label="Team size" error={errors.teamSize}>
              <select {...fieldAttributes('teamSize', errors.teamSize)} value={draft.teamSize}
                onChange={(e) => change({ teamSize: Number(e.target.value), teammates: [], teammateIds: [] })}>
                {Array.from({ length: maxTeamSize - minTeamSize + 1 }, (_, i) => (
                  <option key={i} value={minTeamSize + i}>{minTeamSize + i} students</option>
                ))}
              </select>
            </Field>
          )}
          {Array.from({ length: draft.teamSize - 1 }, (_, index) => {
            const id = 'teammate-' + index
            return (
              <Field key={id} id={id} label={'Teammate ' + (index + 1) + ' name'} error={errors[id]}>
                <input {...fieldAttributes(id, errors[id])} maxLength={100} autoComplete="off" value={draft.teammates[index] ?? ''}
                  onChange={(e) => {
                    const teammates = [...draft.teammates]
                    teammates[index] = e.target.value
                    change({ teammates })
                  }} />
                {draft.affiliation === 'internal' && <Field id={'teammateId-' + index}
                  label={'Teammate ' + (index + 1) + ' register number'} error={errors['teammateId-' + index]}>
                  <input {...fieldAttributes('teammateId-' + index, errors['teammateId-' + index])}
                    maxLength={30} autoComplete="off" value={draft.teammateIds[index] ?? ''}
                    onChange={(e) => {
                      const teammateIds = [...draft.teammateIds]
                      teammateIds[index] = e.target.value
                      change({ teammateIds })
                    }} />
                </Field>}
              </Field>
            )
          })}
        </fieldset>
      )}
      {!fixedRules && <p className="reg-notice">Team rules are being finalised. This preview includes the contact person only.</p>}
    </>
  )
}
