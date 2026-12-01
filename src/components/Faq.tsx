import { useState } from 'react'
import { ChevronDown } from 'lucide-react'
import { PRICING as P } from '../content'

export function Faq() {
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
