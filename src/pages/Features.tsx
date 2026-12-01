import { useEffect, useMemo } from 'react'
import { FEATURES as F } from '../content'
import { useScrollSpy } from '../lib/hooks'
import { CheckIcon, ClipReveal, CtaBand, ModuleIcon, PageHero, Picture, Reveal, Tilt } from '../components/ui'
import Warehouse3D from '../components/Warehouse3D'

export default function Features() {
  const ids = useMemo(() => F.modules.map((m) => m.id), [])
  const active = useScrollSpy(ids)
  // keep the active pill in view as you scroll (the bar scrolls horizontally on phones)
  useEffect(() => {
    const bar = document.querySelector<HTMLElement>('.subnav ul')
    const el = bar?.querySelector<HTMLElement>('a.is-active')
    if (!bar || !el) return
    bar.scrollTo({ left: el.offsetLeft - bar.clientWidth / 2 + el.clientWidth / 2, behavior: 'smooth' })
  }, [active])
  return (
    <>
      <PageHero
        title={F.title}
        text={F.text}
        aside={<Warehouse3D poster="inventory" posterAlt={F.modules[0].imgAlt} />}
      />
      <div className="subnav-wrap">
        <nav className="subnav" aria-label="Feature modules">
          <ul className="container">
            {F.modules.map((m) => (
              <li key={m.id}>
                <a href={`#${m.id}`} className={active === m.id ? 'is-active' : ''} aria-current={active === m.id ? 'location' : undefined}>{m.label}</a>
              </li>
            ))}
          </ul>
        </nav>
      </div>
      <div className="container features-list">
        {F.modules.map((m, n) => (
          <section key={m.id} id={m.id} className={`fmod ${n % 2 ? 'is-flip' : ''}`} aria-labelledby={`${m.id}-t`}>
            {m.alias.map((a) => <span key={a} id={a} className="anchor-alias" />)}
            <Reveal className="fmod-copy">
              <span className="kicker-chip"><ModuleIcon name={m.icon} size={16} />{m.label}</span>
              <h2 id={`${m.id}-t`}>{m.title}</h2>
              <p className="tagline">{m.tagline}</p>
              <ul className="fmod-items">
                {m.items.map((it) => (
                  <li key={it.t}>
                    <span className="tick"><CheckIcon size={12} /></span>
                    <div><h3>{it.t}</h3><p>{it.d}</p></div>
                  </li>
                ))}
              </ul>
            </Reveal>
            <Reveal delay={120} className="fmod-media">
              <Tilt max={4}><ClipReveal><div className="media-frame"><Picture name={m.img} alt={m.imgAlt} sizes="(min-width: 1024px) 520px, 92vw" /></div></ClipReveal></Tilt>
            </Reveal>
          </section>
        ))}
      </div>
      <CtaBand
        title={F.ctaTitle}
        text={F.ctaText}
        primary={{ label: F.ctaDemo, to: '/book-demo' }}
        secondary={{ label: F.ctaPricing, to: '/pricing' }}
      />
    </>
  )
}
