import { useMemo } from 'react'
import { PRODUCT } from '../content'
import { useScrollSpy } from '../lib/hooks'
import { CheckIcon, CtaBand, ModuleIcon, PageHero, Picture, Reveal } from '../components/ui'
import { ArrowRight } from 'lucide-react'

export default function Product() {
  const ids = useMemo(() => PRODUCT.modules.map((m) => m.id), [])
  const active = useScrollSpy(ids)
  return (
    <>
      <PageHero
        title={<>{PRODUCT.titleLead}<span className="accent-text">{PRODUCT.titleTail}</span></>}
        text={PRODUCT.text}
        aside={<div className="media-frame"><Picture name="built-around-real-operations" alt={PRODUCT.imageAlt} priority sizes="(min-width: 1024px) 520px, 92vw" /></div>}
      />
      <div className="container product-layout">
        <nav className="side-nav" aria-label="Product modules">
          <ol>
            {PRODUCT.modules.map((m) => (
              <li key={m.id}>
                <a href={`#${m.id}`} className={active === m.id ? 'is-active' : ''} aria-current={active === m.id ? 'location' : undefined}>
                  <ModuleIcon name={m.icon} size={16} />{m.label}
                </a>
              </li>
            ))}
          </ol>
        </nav>
        <div className="product-modules">
          {PRODUCT.modules.map((m) => (
            <Reveal as="section" key={m.id} id={m.id} className="pmod" >
              <div className="pmod-copy">
                <span className="kicker-chip"><ModuleIcon name={m.icon} size={16} />{m.label}</span>
                <h2>{m.title}</h2>
                <p className="pmod-problem">{m.problem}</p>
                <p className="pmod-outcome"><ArrowRight size={18} aria-hidden="true" /><span>{m.outcome}</span></p>
              </div>
              <ul className="pmod-points">
                {m.points.map((p) => (
                  <li key={p}><span className="tick"><CheckIcon size={12} /></span>{p}</li>
                ))}
              </ul>
            </Reveal>
          ))}
        </div>
      </div>
      <CtaBand />
    </>
  )
}
