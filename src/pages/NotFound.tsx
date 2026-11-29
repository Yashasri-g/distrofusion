import { Link } from 'react-router-dom'
import { ArrowUpRight } from 'lucide-react'
import { NAV, NOT_FOUND as N } from '../content'
import { Button, WaveField } from '../components/ui'

export default function NotFound() {
  const links = [NAV.product, NAV.solutions, NAV.features, NAV.pricing, NAV.about, NAV.contact]
  return (
    <section className="nf">
      <div className="hero-grid-bg" aria-hidden="true" />
      <WaveField className="nf-wave" />
      <div className="container nf-inner">
        <p className="nf-code enter" style={{ '--i': 0 } as React.CSSProperties} aria-hidden="true">404</p>
        <h1 className="enter" style={{ '--i': 1 } as React.CSSProperties}>{N.title}</h1>
        <p className="lead enter" style={{ '--i': 2 } as React.CSSProperties}>{N.text}</p>
        <div className="btn-row enter" style={{ '--i': 3 } as React.CSSProperties}>
          <Button to="/" size="lg" arrow>{N.home}</Button>
        </div>
        <nav className="nf-links enter" style={{ '--i': 4 } as React.CSSProperties} aria-label={N.suggestionsTitle}>
          <h2>{N.suggestionsTitle}</h2>
          <ul>
            {links.map((l) => (
              <li key={l.label}><Link to={l.to}>{l.label}<ArrowUpRight size={14} aria-hidden="true" /></Link></li>
            ))}
          </ul>
        </nav>
      </div>
    </section>
  )
}
