import { useState } from 'react'
import { Check } from 'lucide-react'
import { CONTACT_PAGE as C } from '../content'
import { Button, PageHero } from '../components/ui'
import { SelectField, TextArea, TextField, isEmail, useFormState, useSubmit } from '../components/forms'
import { submitContact } from '../lib/api'

const initial = { name: '', email: '', phone: '', company: '', inquiryType: '', message: '' }

export default function Contact() {
  const [sent, setSent] = useState(false)
  const { loading, error, run } = useSubmit()
  const form = useFormState(initial, (v) => {
    const e: Partial<Record<keyof typeof initial, string>> = {}
    if (v.name.trim().length < 2) e.name = C.errors.name
    if (!isEmail(v.email)) e.email = C.errors.email
    if (!v.phone.trim()) e.phone = C.errors.phone
    if (!v.company.trim()) e.company = C.errors.company
    if (!v.inquiryType) e.inquiryType = C.errors.inquiryType
    if (v.message.trim().length < 10) e.message = C.errors.message
    return e
  })

  const onSubmit = async (ev: React.FormEvent) => {
    ev.preventDefault()
    if (!form.check()) {
      document.querySelector<HTMLElement>('.field.has-error input, .field.has-error select, .field.has-error textarea')?.focus()
      return
    }
    const ok = await run(() => submitContact(form.values))
    if (ok) { setSent(true); form.reset() }
  }

  return (
    <>
      <PageHero title={C.title} text={C.text} className="is-compact" />
      <section className="section form-section">
        <div className="container container-narrow">
          {sent ? (
            <div className="form-card success-card" role="status">
              <span className="success-ico"><Check size={28} strokeWidth={2.5} aria-hidden="true" /></span>
              <h2>{C.successTitle}</h2>
              <p>{C.successText}</p>
              <Button variant="outline" onClick={() => setSent(false)}>{C.another}</Button>
            </div>
          ) : (
            <form className="form-card" onSubmit={onSubmit} noValidate>
              <div className="form-grid">
                <TextField id="c-name" label={C.fields.name} bound={form.bind('name')} placeholder={C.placeholders.name} autoComplete="name" />
                <TextField id="c-email" label={C.fields.email} type="email" bound={form.bind('email')} placeholder={C.placeholders.email} autoComplete="email" />
                <TextField id="c-phone" label={C.fields.phone} type="tel" bound={form.bind('phone')} placeholder={C.placeholders.phone} autoComplete="tel" />
                <TextField id="c-company" label={C.fields.company} bound={form.bind('company')} placeholder={C.placeholders.company} autoComplete="organization" />
              </div>
              <SelectField id="c-type" label={C.fields.inquiry} bound={form.bind('inquiryType')} placeholder={C.placeholders.inquiry} options={C.inquiryOptions} />
              <TextArea id="c-message" label={C.fields.message} bound={form.bind('message')} placeholder={C.placeholders.message} rows={5} />
              {error && (
                <div className="form-alert" role="alert">
                  <strong>{C.errorTitle}</strong>
                  <span>{C.errorText}</span>
                </div>
              )}
              <Button type="submit" size="lg" block loading={loading}>{loading ? C.sending : C.submit}</Button>
            </form>
          )}
        </div>
      </section>
    </>
  )
}
