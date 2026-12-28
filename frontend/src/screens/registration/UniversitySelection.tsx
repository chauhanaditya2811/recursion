import type { Affiliation, FieldErrors, RegistrationDraft } from '@recursion/backend/domain/registration-types'

export function UniversitySelection({ draft, errors, onAffiliationChange }: {
  draft: RegistrationDraft
  errors: FieldErrors
  onAffiliationChange: (affiliation: Affiliation) => void
}) {
  return (
      <fieldset className="reg-choices" aria-describedby={errors.affiliation ? 'affiliation-error' : undefined}>
        <legend>Where do you study?</legend>
        {([
          ['external', 'Outside Pondicherry University', 'Enter your details, then pay one fixed fee for all technical and non-technical events.'],
          ['internal', 'Pondicherry University', 'Choose a sports event and pay its event fee.'],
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
  )
}
