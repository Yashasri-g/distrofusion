import { LEGAL } from '../content'
import { PageHero, Reveal } from '../components/ui'

const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

export default function Legal({ kind }: { kind: 'privacy' | 'terms' }) {
  const doc = LEGAL[kind]
  return (
    <>
      <PageHero title={doc.title} text={LEGAL.updated} className="is-compact is-centered" />
      <section className="section">
        <div className="container legal">
          <nav className="side-nav legal-toc" aria-label="On this page">
            <ol>
              {doc.sections.map((s) => <li key={s.h}><a href={`#${slug(s.h)}`}>{s.h}</a></li>)}
            </ol>
          </nav>
          <div className="legal-body">
            <p className="callout" role="note">{LEGAL.disclaimer}</p>
            {doc.sections.map((s) => (
              <Reveal as="section" key={s.h} id={slug(s.h)} className="legal-sec">
                <h2>{s.h}</h2>
                <p>{s.p}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>
    </>
  )
}
