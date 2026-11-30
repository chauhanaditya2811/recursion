import { eventCategories, getEvents } from '../../services/events'
import { Field, fieldAttributes } from './Field'
import type { Affiliation, FieldErrors, RegistrationDraft } from '@/types/registration'

interface EventSelectionProps {
  draft: RegistrationDraft
  errors: FieldErrors
  onEventChange: (id: string) => void
  onAffiliationChange: (affiliation: Affiliation) => void
}

const events = getEvents()

export function EventSelection({ draft, errors, onEventChange, onAffiliationChange }: EventSelectionProps) {
  return (
    <>
      <Field id="eventId" label="Event" error={errors.eventId}>
        <select {...fieldAttributes('eventId', errors.eventId)} value={draft.eventId} onChange={(e) => onEventChange(e.target.value)}>
          <option value="">Choose an event</option>
          {eventCategories.map((category) => (
            <optgroup key={category} label={category}>
              {events.filter((event) => event.category === category).map((event) => (
                <option key={event.id} value={event.id}>{event.name}</option>
              ))}
            </optgroup>
          ))}
        </select>
      </Field>
      <fieldset className="reg-choices" aria-describedby={errors.affiliation ? 'affiliation-error' : undefined}>
        <legend>Where do you study?</legend>
        {([
          ['external', 'A visiting institution', 'I attend another college or university.'],
          ['internal', 'Pondicherry University', 'I am a student of the host university.'],
        ] as const).map(([value, title, hint]) => (
          <label key={value} className="reg-choice">
            <input type="radio" name="affiliation" value={value} checked={draft.affiliation === value} required
              id={value === 'external' ? 'affiliation' : 'affiliation-internal'}
              aria-invalid={errors.affiliation ? true : undefined}
              aria-describedby={errors.affiliation ? 'affiliation-error' : undefined}
              onChange={() => onAffiliationChange(value)} />
            <span><strong>{title}</strong><small>{hint}</small></span>
          </label>
        ))}
        {errors.affiliation && <span className="reg-error" id="affiliation-error">{errors.affiliation}</span>}
      </fieldset>
    </>
  )
}
