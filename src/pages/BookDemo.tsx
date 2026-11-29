import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Calendar, Check, Mail, Phone, Users, Warehouse } from 'lucide-react'
import { CONTACT, DEMO_PAGE as D } from '../content'
import { Button, PageHero, Reveal } from '../components/ui'
import { SelectField, TextArea, TextField, isEmail, useFormState, useSubmit } from '../components/forms'
import { submitDemoRequest } from '../lib/api'

const FLAG = 'df_demo_submitted'
const initial = {
  firstName: '', lastName: '', email: '', phone: '', companyName: '', businessType: '', employees: '', currentSoftware: '', preferredDate: '', mainChallenge: '',
}
const BULLET_ICONS = [Calendar, Users, Warehouse]

export default function BookDemo() {
  const [done, setDone] = useState(false)
  const [already, setAlready] = useState(false)
  const { loading, error, run } = useSubmit()

  useEffect(() => {
    try { if (sessionStorage.getItem(FLAG)) setAlready(true) } catch { /* storage unavailable */ }
  }, [])

  const form = useFormState(initial, (v) => {
    const e: Partial<Record<keyof typeof initial, string>> = {}
    if (!v.firstName.trim()) e.firstName = D.errors.required
    if (!v.lastName.trim()) e.lastName = D.errors.required
    if (!isEmail(v.email)) e.email = D.errors.email
    if (!v.phone.trim()) e.phone = D.errors.required
    if (!v.companyName.trim()) e.companyName = D.errors.required
    return e
  })

  const onSubmit = async (ev: React.FormEvent) => {
    ev.preventDefault()
    if (!form.check()) {
      document.querySelector<HTMLElement>('.field.has-error input')?.focus()
      return
    }
    // Same payload shape as the original (unused optional keys sent empty)
    const payload = { ...form.values, warehouses: '', productCount: '', preferredTime: '', notes: '' }
    const ok = await run(() => submitDemoRequest(payload))
    if (ok) {
      try { sessionStorage.setItem(FLAG, '1') } catch { /* ignore */ }
      setDone(true)
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }
  }

  const errMsg = error === 'network' ? D.errorFallback : error && error !== 'error' ? error : D.errorFallback

  return (
    <>
      <PageHero dark title={D.title} text={D.text} className="is-compact" />
      <section className="section section-soft form-section">
        <div className="container">
          {already && !done ? (
            <div className="form-card success-card is-info" role="status">
              <span className="success-ico"><Check size={28} strokeWidth={2.5} aria-hidden="true" /></span>
              <h2>{D.alreadyTitle}</h2>
              <p>{D.alreadyText}</p>
              <p className="muted-sm">{D.alreadyContact} <Link to="/contact">{D.alreadyLink}</Link></p>
            </div>
          ) : done ? (
            <div className="form-card success-card" role="status">
              <span className="success-ico big"><Check size={34} strokeWidth={2.5} aria-hidden="true" /></span>
              <h2>{D.successTitle}</h2>
              <p className="lead-sm">{D.successText}</p>
              <Link to="/" className="link-arrow">{D.back}</Link>
            </div>
          ) : (
            <div className="demo-layout">
              <Reveal className="demo-aside">
                <h2>{D.expectTitle}</h2>
                <p className="muted">{D.expectText}</p>
                <ul className="expect-list">
                  {D.bullets.map((b, n) => {
                    const Icon = BULLET_ICONS[n]
                    return <li key={b}><span className="icon-chip sm"><Icon size={16} aria-hidden="true" /></span><span>{b}</span></li>
                  })}
                </ul>
                <div className="direct-card">
                  <p className="kicker">{D.directTitle}</p>
                  <a href={`mailto:${CONTACT.email}`}><Mail size={16} aria-hidden="true" />{CONTACT.email}</a>
                  <a href={CONTACT.phoneHref}><Phone size={16} aria-hidden="true" />{CONTACT.phone}</a>
                </div>
              </Reveal>

              <Reveal delay={100} className="form-card">
                <h3 className="form-title">{D.formTitle}</h3>
                <form onSubmit={onSubmit} noValidate>
                  <div className="form-grid">
                    <TextField id="d-first" required label={D.labels.firstName} bound={form.bind('firstName')} placeholder={D.placeholders.firstName} autoComplete="given-name" />
                    <TextField id="d-last" required label={D.labels.lastName} bound={form.bind('lastName')} placeholder={D.placeholders.lastName} autoComplete="family-name" />
                    <TextField id="d-email" required label={D.labels.email} type="email" bound={form.bind('email')} placeholder={D.placeholders.email} autoComplete="email" />
                    <TextField id="d-phone" required label={D.labels.phone} type="tel" bound={form.bind('phone')} placeholder={D.placeholders.phone} autoComplete="tel" />
                  </div>
                  <TextField id="d-company" required label={D.labels.companyName} bound={form.bind('companyName')} placeholder={D.placeholders.companyName} autoComplete="organization" />

                  <fieldset className="optional">
                    <legend>{D.optionalTitle}</legend>
                    <div className="form-grid">
                      <SelectField id="d-biz" label={D.labels.businessType} bound={form.bind('businessType')} placeholder={D.placeholders.businessType}
                        options={D.businessTypes.map((b) => ({ value: b, label: b }))} />
                      <SelectField id="d-team" label={D.labels.employees} bound={form.bind('employees')} placeholder={D.placeholders.employees}
                        options={D.teamSizes.map((t, n) => ({ value: D.teamSizeValues[n], label: t }))} />
                      <TextField id="d-soft" label={D.labels.currentSoftware} bound={form.bind('currentSoftware')} placeholder={D.placeholders.currentSoftware} />
                      <TextField id="d-date" label={D.labels.preferredDate} type="date" bound={form.bind('preferredDate')} />
                    </div>
                    <TextArea id="d-challenge" label={D.labels.mainChallenge} bound={form.bind('mainChallenge')} placeholder={D.placeholders.mainChallenge} rows={3} />
                  </fieldset>

                  {error && (
                    <div className="form-alert" role="alert">
                      <strong>{D.errorTitle}</strong>
                      <span>{errMsg}</span>
                    </div>
                  )}
                  <Button type="submit" size="lg" block loading={loading}>{loading ? D.sending : D.submit}</Button>
                  <p className="form-note">{D.privacyNote}</p>
                </form>
              </Reveal>
            </div>
          )}
        </div>
      </section>
    </>
  )
}
