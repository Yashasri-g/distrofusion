import { useCallback, useRef, useState, type ChangeEvent, type ReactNode } from 'react'
import { ChevronDown } from 'lucide-react'

export const isEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim())

/** Minimal controlled-form state with per-field errors shown after blur or submit. */
export function useFormState<T extends Record<string, string>>(initial: T, validate: (v: T) => Partial<Record<keyof T, string>>) {
  const [values, setValues] = useState<T>(initial)
  const [touched, setTouched] = useState<Partial<Record<keyof T, boolean>>>({})
  const [submitted, setSubmitted] = useState(false)
  const errors = validate(values)
  const visible = (k: keyof T) => (touched[k] || submitted ? errors[k] : undefined)

  const bind = useCallback(
    (k: keyof T) => ({
      name: k as string,
      value: values[k],
      onChange: (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => setValues((s) => ({ ...s, [k]: e.target.value })),
      onBlur: () => setTouched((s) => ({ ...s, [k]: true })),
      error: visible(k),
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [values, touched, submitted],
  )
  const check = () => { setSubmitted(true); return Object.keys(errors).length === 0 }
  const reset = () => { setValues(initial); setTouched({}); setSubmitted(false) }
  return { values, bind, check, reset, errors }
}

interface FieldProps {
  id: string; label: string; required?: boolean; error?: string; children: (a: { 'aria-invalid': boolean; 'aria-describedby'?: string }) => ReactNode
  className?: string
}
export function Field({ id, label, required, error, children, className = '' }: FieldProps) {
  return (
    <div className={`field ${error ? 'has-error' : ''} ${className}`}>
      <label htmlFor={id}>{label}{required && <span className="req" aria-hidden="true"> *</span>}</label>
      {children({ 'aria-invalid': !!error, 'aria-describedby': error ? `${id}-err` : undefined })}
      {error && <p className="field-error" id={`${id}-err`} role="alert">{error}</p>}
    </div>
  )
}

type Bound = ReturnType<ReturnType<typeof useFormState>['bind']>

export function TextField({ id, label, bound, type = 'text', placeholder, required, autoComplete, className }: {
  id: string; label: string; bound: Bound; type?: string; placeholder?: string; required?: boolean; autoComplete?: string; className?: string
}) {
  const { error, ...rest } = bound
  return (
    <Field id={id} label={label} required={required} error={error} className={className}>
      {(a) => <input id={id} type={type} placeholder={placeholder} autoComplete={autoComplete} required={required} {...rest} {...a} />}
    </Field>
  )
}

export function TextArea({ id, label, bound, placeholder, rows = 4, className }: {
  id: string; label: string; bound: Bound; placeholder?: string; rows?: number; className?: string
}) {
  const { error, ...rest } = bound
  return (
    <Field id={id} label={label} error={error} className={className}>
      {(a) => <textarea id={id} rows={rows} placeholder={placeholder} {...rest} {...a} />}
    </Field>
  )
}

export function SelectField({ id, label, bound, placeholder, options, className }: {
  id: string; label: string; bound: Bound; placeholder: string; options: { value: string; label: string }[]; className?: string
}) {
  const { error, ...rest } = bound
  return (
    <Field id={id} label={label} error={error} className={className}>
      {(a) => (
        <div className="select-wrap">
          <select id={id} {...rest} {...a} className={rest.value ? '' : 'is-placeholder'}>
            <option value="">{placeholder}</option>
            {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
          </select>
          <ChevronDown size={16} aria-hidden="true" />
        </div>
      )}
    </Field>
  )
}

/** Submission guard: prevents double submits and exposes loading + error state. */
export function useSubmit() {
  const busy = useRef(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const run = async (fn: () => Promise<void>): Promise<boolean> => {
    if (busy.current) return false
    busy.current = true; setLoading(true); setError(null)
    try { await fn(); return true }
    catch (e) { setError(e instanceof Error ? e.message : 'error'); return false }
    finally { busy.current = false; setLoading(false) }
  }
  return { loading, error, setError, run }
}
