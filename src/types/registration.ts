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
}

export type FieldErrors = Record<string, string>

export interface DemoReceipt {
  eventName: string
  teamSize: number | null
}
