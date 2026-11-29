import { useState } from 'react'
import { ChevronDown } from 'lucide-react'
import { PRICING as P } from '../content'
import { usePlans } from '../lib/hooks'
import { CheckIcon, CtaBand, DashIcon, PageHero, Reveal } from '../components/ui'
import { PlanCards } from '../components/Plans'

const fmt = (v: number | null) => (v === null ? P.unlimited : v.toLocaleString('en-US'))

function Faq() {
  const [open, setOpen] = useState<number | null>(null)
  return (
    <ul className="faq">
      {P.faq.map((f, n) => {
        const isOpen = open === n
        return (
          <li key={f.q} className={`faq-item ${isOpen ? 'is-open' : ''}`}>
            <h3>
              <button type="button" aria-expanded={isOpen} aria-controls={`faq-p-${n}`} id={`faq-b-${n}`} onClick={() => setOpen(isOpen ? null : n)}>
                <span>{f.q}</span>
                <ChevronDown size={20} aria-hidden="true" />
              </button>
            </h3>
            <div className="faq-panel" id={`faq-p-${n}`} role="region" aria-labelledby={`faq-b-${n}`} aria-hidden={!isOpen}>
              <div><p>{f.a}</p></div>
            </div>
          </li>
        )
      })}
    </ul>
  )
}

export default function Pricing() {
  const plans = usePlans()
  const [billing, setBilling] = useState<'monthly' | 'annual'>('monthly')
  const [starter, growth, enterprise] = plans
  return (
    <>
      <PageHero title={P.title} text={P.text} className="is-centered">
        <div className={`toggle ${billing === 'annual' ? 'is-annual' : ''}`} role="group" aria-label="Billing period">
          <span className="toggle-thumb" aria-hidden="true" />
          <button type="button" aria-pressed={billing === 'monthly'} onClick={() => setBilling('monthly')}>{P.monthly}</button>
          <button type="button" aria-pressed={billing === 'annual'} onClick={() => setBilling('annual')}>{P.annual}</button>
        </div>
      </PageHero>

      <section className="section pricing-top">
        <div className="container"><PlanCards plans={plans} showContact headingLevel={2} /></div>
      </section>

      <section className="section section-soft" aria-labelledby="compare-title">
        <div className="container container-mid">
          <Reveal><h2 id="compare-title" className="display-sm">{P.comparisonTitle}</h2></Reveal>
          <Reveal className="table-card">
            <table className="compare">
              <caption className="sr-only">{P.comparisonTitle}</caption>
              <thead>
                <tr>
                  <th scope="col">{P.featureCol}</th>
                  {plans.map((p) => <th scope="col" key={p.id} className={p.highlighted ? 'is-featured' : ''}>{p.name}</th>)}
                </tr>
              </thead>
              <tbody>
                <tr className="group"><th scope="rowgroup" colSpan={4}>{P.limitsHeading}</th></tr>
                {P.limitRows.map((r) => (
                  <tr key={r.key}>
                    <th scope="row">{r.label}</th>
                    <td>{fmt(starter.limits[r.key])}</td>
                    <td className="is-featured">{fmt(growth.limits[r.key])}</td>
                    <td>{fmt(enterprise.limits[r.key])}</td>
                  </tr>
                ))}
                <tr className="group"><th scope="rowgroup" colSpan={4}>{P.featuresHeading}</th></tr>
                {P.featureRows.map((r) => (
                  <tr key={r.label}>
                    <th scope="row">{r.label}</th>
                    {([r.starter, r.growth, r.enterprise] as boolean[]).map((on, n) => (
                      <td key={n} className={n === 1 ? 'is-featured' : ''}>
                        {on ? <span className="yes"><CheckIcon size={16} /><span className="sr-only">Included</span></span> : <span className="no"><DashIcon /><span className="sr-only">Not included</span></span>}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </Reveal>
        </div>
      </section>

      <section className="section" id="faq" aria-labelledby="faq-title">
        <div className="container container-narrow">
          <Reveal><h2 id="faq-title" className="display-sm center-text">{P.faqTitle}</h2></Reveal>
          <Reveal><Faq /></Reveal>
        </div>
      </section>
      <CtaBand />
    </>
  )
}
