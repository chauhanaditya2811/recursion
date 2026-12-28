'use client'

import { useRef, useState, type FormEvent } from 'react'
import { canRegisterForEvent, checkEventSelection, checkParticipantDetails } from '@recursion/backend/domain/registration-rules'
import { describeAudience, getEventById, type FestivalEvent } from '@recursion/backend/domain/events'
import { createRegistrationDraft, fillSampleDetails } from '../../services/registration'
import { EventSelection } from './EventSelection'
import { UniversitySelection } from './UniversitySelection'
import { FeeStep } from './FeeStep'
import { FEST_FEE_KEY, type FeeAmounts } from '@recursion/backend/domain/fees'
import { ParticipantDetails } from './ParticipantDetails'
import { RegistrationReview } from './RegistrationReview'
import type { Affiliation, FieldErrors, RegistrationDraft } from '@recursion/backend/domain/registration-types'
import './registration.css'

const universityStep = { id: 'university', label: 'University', title: 'Where do you study?' }
const eventStep = { id: 'event', label: 'Event', title: 'Choose your event' }
const feeStep = { id: 'fee', label: 'Fee', title: 'Registration fee' }
const finalSteps = [
  { id: 'participants', label: 'Participants', title: 'Participant details' },
  { id: 'review', label: 'Review', title: 'Review your registration' },
]

function EventSummary({ event, affiliation }: { event?: FestivalEvent; affiliation: Affiliation }) {
  const outside = affiliation === 'external'
  return (
    <aside className="reg-summary" aria-label={outside ? 'Fest pass details' : 'Selected event details'}>
      <div className="reg-pass-banner" aria-hidden="true"><span className="reg-moon" /></div>
      <div className="reg-pass-info">
        <span className="reg-eyebrow">{outside ? 'OUTSIDE UNIVERSITIES / FEST PASS' : `${event?.category ?? 'RECURSION ’27'} / EVENT PASS`}</span>
        <h2>{outside ? 'One pass. All eligible events.' : event?.name ?? 'Your event pass'}</h2>
        {outside ? <p>One fixed fee per student covers every technical and non-technical event. Enter your details once; you do not need to choose an event during registration.</p> : event ? (
          <dl>
            <div><dt>Proposed date</dt><dd>{event.date}</dd></div>
            <div><dt>Participation</dt><dd>{event.format}</dd></div>
            <div><dt>Eligibility</dt><dd>{describeAudience(event)}</dd></div>
          </dl>
        ) : <p>Choose an event to see its proposed date, participation format and eligibility.</p>}
        <span className="reg-ticket-stub">LUNOVA <span aria-hidden="true">✳</span> PONDICHERRY UNIVERSITY</span>
      </div>
    </aside>
  )
}

export function RegistrationPage({ initialEventId = '', submissionReady = false, fees = null }: {
  initialEventId?: string; submissionReady?: boolean; fees?: FeeAmounts | null
}) {
  const [draft, setDraft] = useState(() => createRegistrationDraft())
  const [step, setStep] = useState(0)
  const [errors, setErrors] = useState<FieldErrors>({})
  const [saving, setSaving] = useState(false)
  const [saveError, setSaveError] = useState('')
  const inFlight = useRef(false)
  const [sampleNotice, setSampleNotice] = useState('')
  const heading = useRef<HTMLHeadingElement>(null)
  const event = getEventById(draft.eventId)
  const internal = draft.affiliation === 'internal'
  const steps = internal
    ? [universityStep, eventStep, feeStep, ...finalSteps]
    : [universityStep, finalSteps[0], feeStep, finalSteps[1]]
  const currentStep = steps[step]
  const rulesPending = event && (event.audience === 'tba' || event.minTeamSize === null || event.maxTeamSize === null)
  const visibleFee = fees?.[event?.id ?? FEST_FEE_KEY]

  function nextFocus() {
    requestAnimationFrame(() => heading.current?.focus())
  }

  function moveTo(nextStep: number) {
    setErrors({})
    setSampleNotice('')
    setSaveError('')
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
      if ('teammateIds' in patch) {
        patch.teammateIds?.forEach((id, index) => { if (id.trim()) delete next['teammateId-' + index] })
      }
      return next
    })
    setSampleNotice('')
  }

  function chooseUniversity(affiliation: Affiliation) {
    if (affiliation === draft.affiliation) return
    const linkedEvent = getEventById(initialEventId)
    const selected = linkedEvent && canRegisterForEvent(affiliation, linkedEvent) ? linkedEvent : undefined
    setDraft({ ...createRegistrationDraft(selected), affiliation })
    setErrors({})
  }

  async function sendApplication() {
    if (!submissionReady) {
      setSaveError('Applications are not open yet.')
      return
    }
    inFlight.current = true
    setSaving(true)
    setSaveError('')
    try {
      const response = await fetch('/api/applications', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ draft: {
          ...draft,
          teammates: draft.teammates.slice(0, draft.teamSize - 1),
          teammateIds: internal ? Array.from({ length: draft.teamSize - 1 }, (_, index) => draft.teammateIds[index] ?? '') : [],
        } }),
      })
      const result = await response.json()
      if (!response.ok) throw new Error(result.error ?? 'Application could not be submitted.')
      window.location.assign(result.applicationUrl)
    } catch (error) {
      setSaveError(error instanceof Error ? error.message : 'Application could not be submitted.')
      inFlight.current = false
      setSaving(false)
    }
  }

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (inFlight.current) return
    let issues: FieldErrors = {}
    if (currentStep.id === 'university' && !draft.affiliation) {
      issues.affiliation = 'Select the institution you attend.'
    } else if (currentStep.id === 'event') {
      issues = checkEventSelection(draft, event)
    } else if (currentStep.id === 'participants' || currentStep.id === 'review') {
      issues = checkParticipantDetails(draft, event)
    }
    const firstInvalid = Object.keys(issues)[0]
    if (firstInvalid) {
      setErrors(issues)
      requestAnimationFrame(() => document.getElementById(firstInvalid)?.focus())
      return
    }
    if (currentStep.id !== 'review') {
      moveTo(step + 1)
      return
    }
    if (internal && !event) return
    await sendApplication()
  }

  return (
    <section className="reg-page">
      <div className="reg-intro">
        <p className="reg-eyebrow">RECURSION ’27 × LUNOVA</p>
        <h1>Event registration<span>.</span></h1>
        <p>Choose where you study, submit your application for organiser review, then pay only after approval.</p>
      </div>
      <div className="reg-layout">
        <div className="reg-workflow">
          <ol className="reg-steps" aria-label="Registration steps">
            {steps.map(({ id, label }, index) => (
              <li key={id} aria-current={index === step ? 'step' : undefined} data-complete={index < step}>
                <span aria-hidden="true">{index < step ? '✓' : '0' + (index + 1)}</span>{label}
              </li>
            ))}
          </ol>
          <form noValidate onSubmit={submit} aria-busy={saving}>
            <h2 ref={heading} tabIndex={-1}>{currentStep.id === 'event' && internal ? 'Choose a sports event' : currentStep.title}</h2>
            {currentStep.id === 'university' && <UniversitySelection draft={draft} errors={errors} onAffiliationChange={chooseUniversity} />}
            {currentStep.id === 'fee' && <FeeStep event={internal ? event : undefined} fees={fees} />}
            {currentStep.id === 'event' && <EventSelection draft={draft} errors={errors}
              onEventChange={(id) => {
                const selected = getEventById(id)
                update({ eventId: id, teamSize: selected?.minTeamSize ?? 1, teammates: [], teammateIds: [] })
                setErrors({})
              }} />}
            {currentStep.id === 'participants' && <ParticipantDetails event={event} draft={draft} errors={errors} change={update}
              />}
            <span className="reg-live" role="status">{sampleNotice}</span>
            {currentStep.id === 'review' && <RegistrationReview event={event} draft={draft} amountPaise={visibleFee} />}
            {currentStep.id === 'event' && rulesPending && <p className="reg-notice">Applications will open when the entry rules are confirmed.</p>}
            {saveError && <p className="reg-error" role="alert">{saveError}</p>}
            <div className="reg-actions">
              {step > 0 && <button type="button" className="reg-back" disabled={saving} onClick={() => moveTo(step - 1)}>← Back</button>}
              <button className="reg-primary" type="submit" disabled={saving || (currentStep.id === 'review' && !submissionReady) || Boolean(currentStep.id === 'event' && rulesPending)}>
                {currentStep.id === 'review' ? (saving ? 'Submitting…' : submissionReady ? 'Submit for review' : 'Applications opening soon') : currentStep.id === 'participants' && internal ? 'Review application' : 'Continue'} <span aria-hidden="true">→</span>
              </button>
            </div>
          </form>
        </div>
        <EventSummary event={currentStep.id === 'university' ? undefined : event} affiliation={draft.affiliation} />
      </div>
    </section>
  )
}
