import { ArrowUpRight, BriefcaseBusiness, ClipboardList, Network, Ship, ShoppingBag, ShoppingBasket, Store, Truck } from 'lucide-react'
import { SOLUTIONS as S } from '../content'
import { AppLink, CtaBand, PageHero, Picture, Reveal, Tilt } from '../components/ui'

const ICONS = [Store, ShoppingBasket, Ship, Network, ShoppingBag, BriefcaseBusiness, ClipboardList, Truck]

export default function Solutions() {
  return (
    <>
      <PageHero
        title={S.title}
        text={S.text}
        aside={<Tilt max={4}><div className="media-frame"><Picture name="inventory" alt={S.imageAlt} priority sizes="(min-width: 1024px) 520px, 92vw" /></div></Tilt>}
      />
      <section className="section">
        <div className="container">
          <ul className="sol-grid">
            {S.items.map((it, n) => {
              const Icon = ICONS[n]
              return (
                <Reveal as="li" key={it.title} delay={(n % 4) * 70} className="spot tilt-card sol-card">
                  <span className="icon-chip"><Icon size={20} strokeWidth={1.75} aria-hidden="true" /></span>
                  <h2>{it.title}</h2>
                  <p>{it.text}</p>
                  <AppLink to={it.to} className="link-arrow stretch">
                    {S.learnMore}<ArrowUpRight size={16} aria-hidden="true" /><span className="sr-only">: {it.title}</span>
                  </AppLink>
                </Reveal>
              )
            })}
          </ul>
        </div>
      </section>
      <CtaBand />
    </>
  )
}
