export type Affiliation = '' | 'external' | 'internal'

export interface RegistrationDraft {
  eventId: string
  affiliation: Affiliation
  name: string
  email: string
  college: string
  level: '' | 'UG' | 'PG'
  teamSize: number
  teammates: string[]
  studentId: string
  teammateIds: string[]
}

export type FieldErrors = Record<string, string>

export interface PaymentReceipt {
  id: string
  passName: string
  teamSize: number
  passUrl: string
}
