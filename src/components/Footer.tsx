import { Linkedin, Twitter, Youtube } from 'lucide-react'
import { FOOTER } from '../content'
import { AppLink } from './ui'
import { Logo } from './Header'

const SOCIAL_ICONS = { Twitter, LinkedIn: Linkedin, YouTube: Youtube } as const

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-grid">
          <div className="footer-brand">
            <Logo light />
            <p>{FOOTER.blurb}</p>
            <ul className="social" aria-label="Social media">
              {FOOTER.social.map((s) => {
                const I = SOCIAL_ICONS[s.label as keyof typeof SOCIAL_ICONS]
                return (
                  <li key={s.label}>
                    <a href={s.href} target="_blank" rel="noopener noreferrer" aria-label={s.label}>
                      <I size={16} aria-hidden="true" />
                    </a>
                  </li>
                )
              })}
            </ul>
          </div>
          {FOOTER.columns.map((col) => (
            <nav key={col.title} className="footer-col" aria-label={col.title}>
              <h2>{col.title}</h2>
              <ul>
                {col.links.map((l) => (
                  <li key={l.label}>
                    {l.to ? <AppLink to={l.to}>{l.label}</AppLink> : <span className="is-soon" aria-disabled="true">{l.label}<em>Soon</em></span>}
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
        <div className="footer-bottom">
          <p>{FOOTER.copyright}</p>
          <p>{FOOTER.tagline}</p>
        </div>
      </div>
    </footer>
  )
}
