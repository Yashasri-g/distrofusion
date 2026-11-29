import { useRef, useState, type CSSProperties } from 'react'
import { useMotionValueEvent, useScroll } from 'motion/react'
import { Beer, CalendarX2, ChefHat, EyeOff, Package, PackageX, Ship, ShoppingBag, ShoppingBasket, Store, Timer, Utensils, ArrowUpRight } from 'lucide-react'
import { CTA, FEATURES, HOME } from '../content'
import { usePlans } from '../lib/hooks'
import { AppLink, Button, ClipReveal, CtaBand, IntegrationBeam, Marquee, MorphBlob, WaveDivider, INTEGRATION_ICONS, ModuleIcon, Parallax, Picture, Reveal, SectionHead, SplitWords, Tilt, TraceRail } from '../components/ui'
import { DashboardPreview } from '../components/Dashboard'
import { PlanCards } from '../components/Plans'
import { Link } from 'react-router-dom'

const PROBLEM_ICONS = [PackageX, Timer, CalendarX2, EyeOff]
const INDUSTRY_ICONS = [ShoppingBasket, Utensils, Ship, Beer, Package, ChefHat, Store, ShoppingBag]
const i = (n: number) => ({ '--i': n }) as CSSProperties

/** Workflow steps that light up in sequence as you scroll through them (Motion useScroll). */
function Flow({ steps }: { steps: string[] }) {
  const ref = useRef<HTMLOListElement>(null)
  const [done, setDone] = useState(0)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 80%', 'end 55%'] })
  useMotionValueEvent(scrollYProgress, 'change', (p) => setDone(Math.round(p * steps.length)))
  return (
    <ol className="flow" ref={ref}>
      {steps.map((s, n) => (
        <Reveal as="li" key={s} delay={n * 70} className={`flow-step ${n < done ? 'is-done' : ''}`}>
          <span className="flow-node">{n + 1}</span>
          <span className="flow-label">{s}</span>
        </Reveal>
      ))}
    </ol>
  )
}

export default function Home() {
  const plans = usePlans()
  const { modules, problems, workflow, industries, why, steps, integrations, pricing } = HOME

  return (
    <>
      {/* HERO */}
      <section className="hero spot" aria-labelledby="hero-title">
        <div className="aurora" aria-hidden="true" />
        <MorphBlob className="hero-morph" />
        <div className="hero-grid-bg" aria-hidden="true" />
        <Parallax className="hero-blob blob-a" distance={60} />
        <Parallax className="hero-blob blob-b" distance={30} />
        <div className="container hero-inner">
          <div className="hero-copy">
            <p className="eyebrow-pill enter" style={i(0)}><span className="dot" aria-hidden="true" />{HOME.eyebrow}</p>
            <h1 id="hero-title" className="split">
              <SplitWords text={HOME.h1Lead} />
              <SplitWords text={HOME.h1Accent} accent start={HOME.h1Lead.trim().split(/\s+/).length} />
            </h1>
            <p className="lead enter" style={i(2)}>{HOME.lead}</p>
            <div className="btn-row enter" style={i(3)}>
              <Button to="/book-demo" size="lg" arrow>{CTA.demo}</Button>
              <Button to="/start-free-trial" variant="outline" size="lg">{CTA.trial}</Button>
            </div>
          </div>
          <div className="hero-visual enter" style={i(2)}>
            <Parallax className="hero-art" distance={22}>
              <Picture name="inventory" alt="Illustration of inventory visibility across multiple warehouse locations" sizes="(min-width: 1024px) 420px, 70vw" priority />
            </Parallax>
            <Tilt className="hero-tilt" max={4}>
              <DashboardPreview />
            </Tilt>
          </div>
        </div>
      </section>

      <Marquee items={modules.items.map((m) => m.title)} />

      {/* PROBLEMS */}
      <section className="section section-soft" aria-labelledby="problems-title">
        <div className="container split-head">
          <div className="split-head-copy">
            <Reveal><h2 id="problems-title" className="display">{problems.title}</h2></Reveal>
          </div>
          <ul className="problem-grid">
            {problems.items.map((p, n) => {
              const Icon = PROBLEM_ICONS[n]
              return (
                <Reveal as="li" key={p.title} delay={n * 80} className="problem">
                  <span className="problem-ico"><Icon size={22} strokeWidth={1.75} aria-hidden="true" /></span>
                  <h3>{p.title}</h3>
                  <p>{p.text}</p>
                </Reveal>
              )
            })}
          </ul>
        </div>
      </section>

      {/* WORKFLOW */}
      <WaveDivider color="var(--ink-900)" />
      <section className="section section-dark workflow" aria-labelledby="workflow-title">
        <div className="dark-grid" aria-hidden="true" />
        <div className="container">
          <SectionHead dark title={<span id="workflow-title">{workflow.title}</span>} text={workflow.text} />
          <Flow steps={workflow.steps} />
        </div>
      </section>

      <WaveDivider color="var(--ink-900)" flip />

      {/* MODULES (bento) */}
      <section className="section" aria-labelledby="modules-title">
        <div className="container">
          <SectionHead title={<span id="modules-title">{modules.title}</span>} text={modules.text} />
          <div className="bento">
            {modules.items.map((m, n) => {
              const big = n === 0
              const wide = n === 7
              return (
                <Reveal
                  as="article"
                  key={m.title}
                  delay={(n % 4) * 70}
                  className={`spot tilt-card bento-card ${big ? 'is-big' : ''} ${wide ? 'is-wide' : ''}`}
                >
                  <div className="bento-media">
                    <Picture name={m.img} alt={FEATURES.modules.find((f) => f.img === m.img)?.imgAlt ?? m.title} sizes={big ? '(min-width: 1024px) 520px, 92vw' : '(min-width: 1024px) 300px, 92vw'} />
                  </div>
                  <div className="bento-body">
                    <span className="icon-chip"><ModuleIcon name={m.icon} /></span>
                    <h3>{m.title}</h3>
                    <p>{m.text}</p>
                    <AppLink to={m.to} className="link-arrow stretch">
                      {modules.learnMore}
                      <ArrowUpRight size={16} aria-hidden="true" />
                      <span className="sr-only">: {m.title}</span>
                    </AppLink>
                  </div>
                </Reveal>
              )
            })}
          </div>
        </div>
      </section>

      {/* INDUSTRIES */}
      <section className="section section-soft" aria-labelledby="industries-title">
        <div className="container">
          <SectionHead title={<span id="industries-title">{industries.title}</span>} text={industries.text} />
          <ul className="industry-grid">
            {industries.items.map((it, n) => {
              const Icon = INDUSTRY_ICONS[n]
              return (
                <Reveal as="li" key={it.title} delay={(n % 2) * 70} className="industry">
                  <span className="industry-ico"><Icon size={22} strokeWidth={1.6} aria-hidden="true" /></span>
                  <div>
                    <h3>{it.title}</h3>
                    <p>{it.text}</p>
                  </div>
                </Reveal>
              )
            })}
          </ul>
        </div>
      </section>

      {/* WHY */}
      <section className="section" aria-labelledby="why-title">
        <div className="container why">
          <div className="why-media">
            <Parallax distance={18}>
              <ClipReveal>
                <div className="media-frame">
                  <Picture name="built-around-real-operations" alt={why.imageAlt} sizes="(min-width: 1024px) 560px, 92vw" />
                </div>
              </ClipReveal>
            </Parallax>
          </div>
          <div className="why-copy">
            <Reveal><h2 id="why-title" className="display">{why.title}</h2></Reveal>
            <TraceRail>
            <ul className="why-list">
              {why.items.map((w, n) => (
                <Reveal as="li" key={w.title} delay={n * 80} className="why-item">
                  <span className="why-n" aria-hidden="true">{String(n + 1).padStart(2, '0')}</span>
                  <div>
                    <h3>{w.title}</h3>
                    <p>{w.text}</p>
                  </div>
                </Reveal>
              ))}
            </ul>
            </TraceRail>
          </div>
        </div>
      </section>

      {/* STEPS */}
      <section className="section section-tint" aria-labelledby="steps-title">
        <div className="container">
          <SectionHead title={<span id="steps-title">{steps.title}</span>} text={steps.text} />
          <ol className="steps">
            {steps.items.map((s, n) => (
              <Reveal as="li" key={s.n} delay={n * 100} className="step">
                <span className="step-n">{s.n}</span>
                <h3>{s.title}</h3>
                <p>{s.text}</p>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>

      {/* INTEGRATIONS */}
      <section className="section" aria-labelledby="integrations-title">
        <div className="container">
          <SectionHead title={<span id="integrations-title">{integrations.title}</span>} text={integrations.text} />
          <Reveal><IntegrationBeam items={integrations.items} /></Reveal>
          <ul className="int-grid">
            {integrations.items.map((it, n) => {
              const Icon = INTEGRATION_ICONS[it.key]
              return (
                <Reveal as="li" key={it.key} delay={(n % 4) * 60} className={`int ${it.available ? 'is-on' : ''}`}>
                  <div className="int-top">
                    <span className="int-ico"><Icon size={20} strokeWidth={1.75} aria-hidden="true" /></span>
                    <span className={`pill ${it.available ? 'pill-ok' : 'pill-soon'}`}>{it.available ? integrations.available : integrations.soon}</span>
                  </div>
                  <h3>{it.title}</h3>
                  <p>{it.text}</p>
                </Reveal>
              )
            })}
          </ul>
        </div>
      </section>

      {/* PRICING */}
      <section className="section section-soft" aria-labelledby="pricing-title">
        <div className="container">
          <SectionHead title={<span id="pricing-title">{pricing.title}</span>} text={pricing.text} />
          <PlanCards plans={plans} cta={pricing.cta} />
          <Reveal className="center-row">
            <Link className="link-arrow" to="/pricing">{pricing.more}<ArrowUpRight size={16} aria-hidden="true" /></Link>
          </Reveal>
        </div>
      </section>

      <CtaBand />
    </>
  )
}
