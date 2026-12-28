import type { FestivalEvent } from '@recursion/backend/domain/events'
import { FEST_FEE_KEY, formatFee, sportsFeeUnit, type FeeAmounts } from '@recursion/backend/domain/fees'

export function FeeStep({ event, fees }: {
  event?: FestivalEvent
  fees: FeeAmounts | null
}) {
  const amount = fees?.[event?.id ?? FEST_FEE_KEY]
  const total = fees === null ? 'Fee currently unavailable' : amount === undefined ? 'To be announced' : formatFee(amount)
  return (
    <>
      <dl className="reg-review-list">
        <div><dt>Fee type</dt><dd>{event ? 'Sports event fee' : 'One fixed fest fee'}</dd></div>
        {event && <div><dt>Selected sport</dt><dd>{event.name}</dd></div>}
        <div><dt>Applies to</dt><dd>{event ? sportsFeeUnit(event) : 'Per student'}</dd></div>
        <div><dt>Total payable</dt><dd>{total}</dd></div>
      </dl>
      {!event && <p className="reg-notice">The fixed fest fee gives this student access to all technical and non-technical events. No event selection is required.</p>}
      <p className="reg-notice">This is the current fee. Submit your application first; payment opens after admin approval.</p>
    </>
  )
}
