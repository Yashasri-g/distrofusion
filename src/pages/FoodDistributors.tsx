import { FOOD as F } from '../content'
import { CtaBand, PageHero, Picture, Reveal, Tilt } from '../components/ui'

export default function FoodDistributors() {
  return (
    <>
      <PageHero
        title={F.title}
        text={F.text}
        aside={<Tilt max={4}><div className="media-frame"><Picture name="batch-expiry" alt={F.imageAlt} priority sizes="(min-width: 1024px) 520px, 92vw" /></div></Tilt>}
      />
      <section className="section">
        <div className="container">
          <ol className="cap-grid">
            {F.items.map((t, n) => (
              <Reveal as="li" key={t} delay={(n % 2) * 70} className="cap">
                <span className="cap-n">{n + 1}</span>
                <div>
                  <h2>{t}</h2>
                  <p>{F.itemText}</p>
                </div>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>
      <CtaBand />
    </>
  )
}
