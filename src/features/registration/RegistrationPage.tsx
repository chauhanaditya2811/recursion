'use client'

import { useRef, useState, type FormEvent } from 'react'
import { checkEventSelection, checkParticipantDetails } from '../../middleware/registration'
import { describeAudience, getEventById, type FestivalEvent } from '../../services/events'
import { createDemoReceipt, createRegistrationDraft, fillSampleDetails } from '../../services/registration'
import { EventSelection } from './EventSelection'
import { ParticipantDetails } from './ParticipantDetails'
import { RegistrationReview } from './RegistrationReview'
import type { DemoReceipt, FieldErrors, RegistrationDraft } from '@/types/registration'
import './registration.css'

const steps = ['Event', 'Participants', 'Review'] as const
const titles = ['Choose your event', 'Participant details', 'Review your registration']

function EventSummary({ event }: { event?: FestivalEvent }) {
  return (
    <aside className="reg-summary" aria-label="Selected event details">
      <div className="reg-pass-banner" aria-hidden="true"><span className="reg-moon" /></div>
      <div className="reg-pass-info">
        <span className="reg-eyebrow">{event?.category ?? 'RECURSION ’27'} / EVENT PASS</span>
        <h2>{event?.name ?? 'Your event pass'}</h2>
        {event ? (
          <dl>
            <div><dt>Proposed date</dt><dd>{event.date}</dd></div>
            <div><dt>Participation</dt><dd>{event.format}</dd></div>
            <div><dt>Eligibility</dt><dd>{describeAudience(event)}</dd></div>
            <div><dt>Fee</dt><dd>To be announced</dd></div>
          </dl>
        ) : <p>Choose an event to see its proposed date, participation format and eligibility.</p>}
        <span className="reg-ticket-stub">LUNOVA <span aria-hidden="true">✳</span> PONDICHERRY UNIVERSITY</span>
      </div>
    </aside>
  )
}

export function RegistrationPage({ initialEventId = '' }: { initialEventId?: string }) {
  const [draft, setDraft] = useState(() => createRegistrationDraft(getEventById(initialEventId)))
  const [step, setStep] = useState(0)
  const [errors, setErrors] = useState<FieldErrors>({})
  const [receipt, setReceipt] = useState<DemoReceipt | null>(null)
  const [sampleNotice, setSampleNotice] = useState('')
  const heading = useRef<HTMLHeadingElement>(null)
  const event = getEventById(draft.eventId)

  function nextFocus() {
    requestAnimationFrame(() => heading.current?.focus())
  }

  function moveTo(nextStep: number) {
    setErrors({})
    setSampleNotice('')
    setStep(nextStep)
    nextFocus()
  }

  function update(patch: Partial<RegistrationDraft>) {
    setDraft((current) => ({ ...current, ...patch }))
    setErrors((current) => {
      const next = { ...current }
      for (const key of Object.keys(patch)) delete next[key]
      if ('teammates' in patch) {
        patch.teammates?.forEach((name, index) => { if (name.trim()) delete next['teammate-' + index] })
      }
      return next
    })
    setSampleNotice('')
  }

  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const issues = step === 0 || !event ? checkEventSelection(draft, event) : checkParticipantDetails(draft, event)
    const firstInvalid = Object.keys(issues)[0]
    if (firstInvalid) {
      setErrors(issues)
      requestAnimationFrame(() => document.getElementById(firstInvalid)?.focus())
      return
    }
    if (!event) return
    if (step < 2) moveTo(step + 1)
    else {
      setReceipt(createDemoReceipt(event, draft))
      setDraft(createRegistrationDraft())
      nextFocus()
    }
  }

  if (receipt) {
    return (
      <section className="reg-page reg-complete">
        <span className="reg-complete-moon" aria-hidden="true">✓</span>
        <p className="reg-eyebrow">RECURSION ’27 × LUNOVA</p>
        <h1 ref={heading} tabIndex={-1}>Demo complete.</h1>
        <p>Your registration preview for <strong>{receipt.eventName}</strong> is complete
          {receipt.teamSize ? ' for ' + receipt.teamSize + (receipt.teamSize === 1 ? ' participant' : ' participants') : ''}.</p>
        <p className="reg-muted">Sample details have been cleared. This preview does not reserve a place or collect payment.</p>
        <a className="reg-primary" href="/events">Explore more events <span aria-hidden="true">↗</span></a>
      </section>
    )
  }

  return (
    <section className="reg-page">
      <div className="reg-intro">
        <p className="reg-eyebrow">RECURSION ’27 × LUNOVA</p>
        <h1>Event registration<span>.</span></h1>
        <p>Try the registration demo with sample details. The preview runs in your browser and collects no payment.</p>
      </div>
      <div className="reg-layout">
        <div className="reg-workflow">
          <ol className="reg-steps" aria-label="Registration steps">
            {steps.map((label, index) => (
              <li key={label} aria-current={index === step ? 'step' : undefined} data-complete={index < step}>
                <span aria-hidden="true">{index < step ? '✓' : '0' + (index + 1)}</span>{label}
              </li>
            ))}
          </ol>
          <form noValidate onSubmit={submit}>
            <h2 ref={heading} tabIndex={-1}>{titles[step]}</h2>
            {step === 0 && <EventSelection draft={draft} errors={errors}
              onEventChange={(id) => {
                const selected = getEventById(id)
                update({ eventId: id, teamSize: selected?.minTeamSize ?? 1, teammates: [] })
                setErrors({})
              }}
              onAffiliationChange={(affiliation) => update({ affiliation })} />}
            {step === 1 && event && <ParticipantDetails event={event} draft={draft} errors={errors} change={update}
              useSample={() => {
                setDraft(fillSampleDetails(draft))
                setErrors({})
                setSampleNotice('Sample details added.')
              }} />}
            <span className="reg-live" role="status">{sampleNotice}</span>
            {step === 2 && event && <RegistrationReview event={event} draft={draft} />}
            <div className="reg-actions">
              {step > 0 && <button type="button" className="reg-back" onClick={() => moveTo(step - 1)}>← Back</button>}
              <button className="reg-primary" type="submit">
                {step === 2 ? 'Complete demo' : step === 1 ? 'Review registration' : 'Continue'} <span aria-hidden="true">→</span>
              </button>
            </div>
          </form>
        </div>
        <EventSummary event={event} />
      </div>
    </section>
  )
}
