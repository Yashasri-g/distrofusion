import type { Plan } from '../content'
import { PRICING } from '../content'
import { Button, CheckIcon, Reveal } from './ui'

export function PlanCards({ plans, showContact = false, cta = PRICING.cta, headingLevel = 3 }: {
  plans: Plan[]; showContact?: boolean; cta?: string; headingLevel?: 2 | 3
}) {
  const H = `h${headingLevel}` as 'h2' | 'h3'
  return (
    <div className="plans">
      {plans.map((p, i) => (
        <Reveal key={p.id} delay={i * 90} className={`spot plan ${p.highlighted ? 'is-featured' : ''}`}>
          {p.highlighted && <span className="plan-badge">{PRICING.popular}</span>}
          <H className="plan-name">{p.name}</H>
          <p className="plan-desc">{p.description}</p>
          {showContact && <p className="plan-price">{PRICING.contact}</p>}
          <ul className="plan-list">
            {p.features.map((f) => (
              <li key={f}><span className="tick"><CheckIcon size={12} /></span>{f}</li>
            ))}
          </ul>
          <Button to="/book-demo" variant={p.highlighted ? 'primary' : 'outline'} block arrow={p.highlighted}>{cta}</Button>
        </Reveal>
      ))}
    </div>
  )
}
