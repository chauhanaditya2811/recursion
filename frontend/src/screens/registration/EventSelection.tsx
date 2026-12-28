import { canRegisterForEvent } from '@recursion/backend/domain/registration-rules'
import { eventCategories, getEvents } from '@recursion/backend/domain/events'
import { Field, fieldAttributes } from './Field'
import type { FieldErrors, RegistrationDraft } from '@recursion/backend/domain/registration-types'

interface EventSelectionProps {
  draft: RegistrationDraft
  errors: FieldErrors
  onEventChange: (id: string) => void
}



export function EventSelection({ draft, errors, onEventChange }: EventSelectionProps) {
  const events = getEvents().filter((event) => canRegisterForEvent(draft.affiliation, event))
  return (
    <>
      <Field id="eventId" label="Event" error={errors.eventId}>
        <select {...fieldAttributes('eventId', errors.eventId)} value={draft.eventId} onChange={(e) => onEventChange(e.target.value)}>
          <option value="">Choose an event</option>
          {eventCategories.filter((category) => events.some((event) => event.category === category)).map((category) => (
            <optgroup key={category} label={category}>
              {events.filter((event) => event.category === category).map((event) => (
                <option key={event.id} value={event.id}>{event.name}</option>
              ))}
            </optgroup>
          ))}
        </select>
      </Field>

    </>
  )
}
