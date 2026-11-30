import type { ReactNode } from 'react'

interface FieldProps {
  id: string
  label: string
  error?: string
  children: ReactNode
}

export function Field({ id, label, error, children }: FieldProps) {
  return (
    <div className="reg-field">
      <label htmlFor={id}>{label}</label>
      {children}
      {error && <span className="reg-error" id={id + '-error'}>{error}</span>}
    </div>
  )
}

export function fieldAttributes(id: string, error?: string) {
  return {
    id,
    name: id,
    required: true,
    'aria-invalid': error ? true : undefined,
    'aria-describedby': error ? id + '-error' : undefined,
  }
}
