import { Compass, Lightbulb, ShieldCheck } from 'lucide-react'
import { ABOUT as A } from '../content'
import { CtaBand, PageHero, Picture, Reveal, Tilt } from '../components/ui'

const ICONS = [Compass, Lightbulb, ShieldCheck]

export default function About() {
  return (
    <>
      <PageHero
        title={A.title}
        text={A.intro}
        aside={<Tilt max={4}><div className="media-frame"><Picture name="warehouse" alt={A.imageAlt} priority sizes="(min-width: 1024px) 520px, 92vw" /></div></Tilt>}
      />
      <section className="section">
        <div className="container about-rows">
          {A.sections.map((s, n) => {
            const Icon = ICONS[n]
            return (
              <Reveal as="section" key={s.id} id={s.id} className={`about-row ${s.id === 'security' ? 'is-dark' : ''}`}>
                <div className="about-head">
                  <span className="icon-chip"><Icon size={22} strokeWidth={1.6} aria-hidden="true" /></span>
                  <h2>{s.title}</h2>
                </div>
                <p>{s.text}</p>
              </Reveal>
            )
          })}
        </div>
      </section>
      <CtaBand />
    </>
  )
}
