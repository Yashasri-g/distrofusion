import { useRef, useState, type CSSProperties, type KeyboardEvent } from 'react'
import { m, useMotionValueEvent, useScroll } from 'motion/react'
import { ArrowUpRight, Beer, Boxes, CalendarX2, ChefHat, ClipboardList, EyeOff, Lock, Package, PackageOpen, PackageX, ReceiptText, RefreshCw, Route, ScanBarcode, Ship, ShoppingBag, ShoppingBasket, Store, Timer, Truck, Utensils, Warehouse as WarehouseIcon } from 'lucide-react'
import { Link } from 'react-router-dom'
import { CTA, FEATURES, HOME, PRICING } from '../content'
import { usePlans } from '../lib/hooks'
import { AppLink, Button, CheckIcon, ClipReveal, CtaBand, INTEGRATION_ICONS, Marquee, ModuleIcon, OrbitStage, Parallax, Picture, Reveal, SectionHead, SplitWords, Tilt, WaveDivider } from '../components/ui'
import { DashboardPreview } from '../components/Dashboard'
import { PlanCards } from '../components/Plans'
import { Faq } from '../components/Faq'

const PROBLEM_ICONS = [PackageX, Timer, CalendarX2, Route, ReceiptText, EyeOff]
// same order as HOME.industries.items
const INDUSTRY_ICONS = [ShoppingBasket, Utensils, Ship, ShoppingBag, Package, ChefHat, Store, Beer]
const SHOPIFY_ICONS = [Boxes, RefreshCw, ClipboardList, Lock, Truck, Store]
const i = (n: number) => ({ '--i': n }) as CSSProperties
const altFor = (img: string, fallback: string) => FEATURES.modules.find((f) => f.img === img)?.imgAlt ?? fallback

/** The purchase-to-payment chain. A box travels along the steps as you scroll; each stage is selectable and explains itself. */
function Flow({ steps }: { steps: string[] }) {
  const { details, hint } = HOME.workflow
  const wrap = useRef<HTMLDivElement>(null)
  const [active, setActive] = useState(0)
  const { scrollYProgress } = useScroll({ target: wrap, offset: ['start 80%', 'end 55%'] })
  // Imperative on purpose: re-rendering className would wipe the classes the reveal hook manages
  useMotionValueEvent(scrollYProgress, 'change', (p) => {
    const el = wrap.current
    if (!el) return
    const q = Math.min(1, Math.max(0, p))
    el.style.setProperty('--p', String(q))
    const n = Math.round(q * steps.length)
    el.querySelectorAll('li').forEach((li, idx) => li.classList.toggle('is-done', idx < n))
  })
  const body = (n: number) => (
    <>
      <p className="flow-detail-step">{n + 1}. {steps[n]}</p>
      <p>{details[n].text}</p>
      {details[n].shot && <img className="flow-shot" src={details[n].shot} alt={`${steps[n]} screen in DistroFusion`} loading="lazy" />}
    </>
  )
  return (
    <div className="flow-wrap" ref={wrap} style={{ '--p': 0 } as CSSProperties}>
      <span className="flow-marker" aria-hidden="true"><PackageOpen size={18} strokeWidth={2.2} /></span>
      <ol className="flow">
        {steps.map((s, n) => (
          <Reveal as="li" key={s} delay={n * 70} className="flow-step">
            <button type="button" className="flow-btn" aria-pressed={active === n} aria-controls="flow-detail" onClick={() => setActive(n)}>
              <span className="flow-node">{n + 1}</span>
              <span className="flow-label">{s}</span>
            </button>
            <div className="flow-inline" hidden={active !== n}>{body(n)}</div>
          </Reveal>
        ))}
      </ol>
      <div className="flow-detail" id="flow-detail" aria-live="polite">{body(active)}</div>
      <p className="flow-hint">{hint}</p>
    </div>
  )
}

/** Wholesale customers and Shopify stores feeding one inventory. Decorative: the section text carries the meaning. */
function ShopifyHub() {
  const { diagram } = HOME.shopify
  return (
    <div className="sh-hub" aria-hidden="true">
      <div className="sh-node"><span><Store size={22} strokeWidth={1.7} /></span><b>{diagram.left}</b></div>
      <svg className="sh-lines" viewBox="0 0 200 40" preserveAspectRatio="none" focusable="false">
        <path d="M0 20 H200" className="sh-line" />
      </svg>
      <div className="sh-core"><PackageOpen size={30} strokeWidth={2.2} /><b>{diagram.hub}</b><small>{diagram.hubSub}</small></div>
      <svg className="sh-lines" viewBox="0 0 200 40" preserveAspectRatio="none" focusable="false">
        <path d="M0 20 H200" className="sh-line is-rev" />
      </svg>
      <div className="sh-node"><span><ShoppingBag size={22} strokeWidth={1.7} /></span><b>{diagram.right}</b></div>
    </div>
  )
}

function Phone({ src, alt }: { src: string; alt: string }) {
  return <figure className="phone"><img src={src} alt={alt} loading="lazy" /></figure>
}

/** Tabbed product explorer (pattern seen on Cin7 and Qoblex). All eight panels stay in the DOM. */
function Explorer() {
  const { modules } = HOME
  const [active, setActive] = useState(0)
  const tabs = useRef<(HTMLButtonElement | null)[]>([])
  const onKey = (e: KeyboardEvent) => {
    const n = modules.items.length
    let next = active
    if (e.key === 'ArrowDown' || e.key === 'ArrowRight') next = (active + 1) % n
    else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') next = (active - 1 + n) % n
    else if (e.key === 'Home') next = 0
    else if (e.key === 'End') next = n - 1
    else return
    e.preventDefault()
    setActive(next)
    tabs.current[next]?.focus()
  }
  return (
    <div className="xp">
      <div className="xp-tabs" role="tablist" aria-label={modules.title} onKeyDown={onKey}>
        {modules.items.map((mod, idx) => (
          <button
            key={mod.title}
            ref={(el) => { tabs.current[idx] = el }}
            id={`xp-t-${idx}`}
            role="tab"
            type="button"
            aria-selected={active === idx}
            aria-controls={`xp-p-${idx}`}
            tabIndex={active === idx ? 0 : -1}
            className="xp-tab"
            onClick={() => setActive(idx)}
          >
            {active === idx && <m.span layoutId="xp-hl" className="xp-hl" transition={{ type: 'spring', bounce: 0, duration: 0.4 }} />}
            <span className="icon-chip sm"><ModuleIcon name={mod.icon} size={16} /></span>
            <span className="xp-label">{mod.title}</span>
          </button>
        ))}
      </div>
      <div className="xp-stage">
        {modules.items.map((mod, idx) => (
          <div key={mod.title} id={`xp-p-${idx}`} role="tabpanel" aria-labelledby={`xp-t-${idx}`} hidden={active !== idx} className="xp-panel">
            <div className="xp-media"><Picture name={mod.img} alt={altFor(mod.img, mod.title)} sizes="(min-width: 1024px) 640px, 92vw" /></div>
            <div className="xp-copy">
              <span className="icon-chip"><ModuleIcon name={mod.icon} /></span>
              <h3>{mod.title}</h3>
              <p>{mod.text}</p>
              <AppLink to={mod.to} className="link-arrow">{modules.learnMore}<ArrowUpRight size={16} aria-hidden="true" /><span className="sr-only">: {mod.title}</span></AppLink>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export default function Home() {
  const plans = usePlans()
  const { modules, problems, workflow, industries, why, steps, integrations, pricing, shopify, mobileOps } = HOME
  const liveInt = integrations.items.filter((x) => x.available)
  const soonInt = integrations.items.filter((x) => !x.available)

  return (
    <>
      {/* HERO */}
      <section className="hero" aria-labelledby="hero-title">
        <div className="hero-grid-bg" aria-hidden="true" />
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
              <Button to="/start-free-trial" variant="outline-light" size="lg">{CTA.trial}</Button>
            </div>
          </div>
          <div className="hero-visual enter" style={i(2)}>
            <Parallax className="float-card fc1" distance={26}>
              <Picture name="inventory" alt={altFor('inventory', 'Inventory')} sizes="(min-width: 1024px) 240px, 40vw" priority />
            </Parallax>
            <Tilt className="hero-tilt" max={4}>
              <DashboardPreview />
            </Tilt>
            <Parallax className="float-card fc2" distance={42}>
              <Picture name="delivery" alt={altFor('delivery', 'Delivery')} sizes="(min-width: 1024px) 220px, 36vw" />
            </Parallax>
            <Parallax className="float-card fc3" distance={18}>
              <Picture name="finance" alt={altFor('finance', 'Finance')} sizes="(min-width: 1024px) 190px, 30vw" />
            </Parallax>
          </div>
        </div>
      </section>

      <Marquee items={workflow.steps} />

      {/* PROBLEMS */}
      <section className="section" aria-labelledby="problems-title">
        <div className="container">
          <SectionHead title={<span id="problems-title">{problems.title}</span>} />
          <ul className="problem-grid">
            {problems.items.map((p, n) => {
              const Icon = PROBLEM_ICONS[n]
              return (
                <Reveal as="li" key={p.title} delay={n * 80} className="problem spot">
                  <span className="problem-ico"><Icon size={26} strokeWidth={1.6} aria-hidden="true" /></span>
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

      {/* MODULES: tabbed explorer */}
      <section className="section" aria-labelledby="modules-title">
        <div className="container">
          <SectionHead title={<span id="modules-title">{modules.title}</span>} text={modules.text} />
          <Reveal><Explorer /></Reveal>
        </div>
      </section>

      {/* SHOPIFY + WHOLESALE */}
      <WaveDivider color="var(--ink-900)" />
      <section className="section section-dark shopify" id="shopify" aria-labelledby="shopify-title">
        <div className="dark-grid" aria-hidden="true" />
        <div className="container">
          <SectionHead dark title={<span id="shopify-title">{shopify.title}</span>} text={shopify.text} />
          <Reveal><ShopifyHub /></Reveal>
          <ul className="sh-points">
            {shopify.points.map((pt, n) => {
              const Icon = SHOPIFY_ICONS[n]
              return (
                <Reveal as="li" key={pt} delay={(n % 3) * 70} className="sh-point">
                  <span><Icon size={20} strokeWidth={1.75} aria-hidden="true" /></span>
                  {pt}
                </Reveal>
              )
            })}
          </ul>
          {shopify.shots.length > 0 && (
            <div className="shot-row">{shopify.shots.map((x) => <img key={x.src} src={x.src} alt={x.alt} loading="lazy" />)}</div>
          )}
        </div>
      </section>
      <WaveDivider color="var(--ink-900)" flip />

      {/* WAREHOUSE + DRIVER */}
      <section className="section mobile-ops" aria-labelledby="ops-title">
        <div className="container">
          <SectionHead title={<span id="ops-title">{mobileOps.title}</span>} text={mobileOps.text} />
          <div className="ops-grid">
            {mobileOps.groups.map((g, n) => (
              <Reveal key={g.title} delay={n * 90} className="ops-card spot">
                <span className="ops-ico">{n === 0 ? <WarehouseIcon size={26} strokeWidth={1.6} aria-hidden="true" /> : <Truck size={26} strokeWidth={1.6} aria-hidden="true" />}</span>
                <h3>{g.title}</h3>
                <ul>
                  {g.points.map((pt) => (
                    <li key={pt}>
                      <span className="tick">{n === 0 && pt === 'Barcode scanning' ? <ScanBarcode size={13} aria-hidden="true" /> : <CheckIcon size={12} />}</span>{pt}
                    </li>
                  ))}
                </ul>
              </Reveal>
            ))}
          </div>
          {mobileOps.shots.length > 0 && (
            <div className="phone-row">{mobileOps.shots.map((x) => <Phone key={x.src} src={x.src} alt={x.alt} />)}</div>
          )}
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
                <Reveal as="li" key={it.title} delay={(n % 4) * 70} className="industry spot">
                  <span className="industry-ico"><Icon size={24} strokeWidth={1.6} aria-hidden="true" /></span>
                  <h3>{it.title}</h3>
                  <p>{it.text}</p>
                </Reveal>
              )
            })}
          </ul>
        </div>
      </section>

      {/* WHY */}
      <section className="section section-dark why2" aria-labelledby="why-title">
        <div className="dark-grid" aria-hidden="true" />
        <div className="container">
          <SectionHead dark title={<span id="why-title">{why.title}</span>} />
          <Parallax distance={14}>
            <ClipReveal>
              <div className="why-banner">
                <Picture name="built-around-real-operations" alt={why.imageAlt} sizes="(min-width: 1024px) 880px, 92vw" />
              </div>
            </ClipReveal>
          </Parallax>
          <ul className="why-cols">
            {why.items.map((w, n) => (
              <Reveal as="li" key={w.title} delay={n * 90} className="why-col">
                <h3>{w.title}</h3>
                <p>{w.text}</p>
              </Reveal>
            ))}
          </ul>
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
      <section className="section section-dark integ" aria-labelledby="integrations-title">
        <div className="dark-grid" aria-hidden="true" />
        <div className="container">
          <SectionHead dark title={<span id="integrations-title">{integrations.title}</span>} text={integrations.text} />
          <Reveal><OrbitStage items={liveInt} /></Reveal>
          <ul className="int-grid int-grid-live">
            {liveInt.map((it, n) => {
              const Icon = INTEGRATION_ICONS[it.key]
              return (
                <Reveal as="li" key={it.key} delay={n * 60} className="int is-on">
                  <div className="int-top">
                    <span className="int-ico"><Icon size={20} strokeWidth={1.75} aria-hidden="true" /></span>
                    <span className="pill pill-ok">{integrations.available}</span>
                  </div>
                  <h3>{it.title}</h3>
                  <p>{it.text}</p>
                </Reveal>
              )
            })}
          </ul>
          <h3 className="int-sub">{integrations.upcomingTitle}</h3>
          <ul className="int-grid int-grid-soon">
            {soonInt.map((it, n) => {
              const Icon = INTEGRATION_ICONS[it.key]
              return (
                <Reveal as="li" key={it.key} delay={(n % 3) * 60} className="int">
                  <div className="int-top">
                    <span className="int-ico"><Icon size={18} strokeWidth={1.75} aria-hidden="true" /></span>
                    <span className="pill pill-soon">{integrations.soon}</span>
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

      {/* FAQ */}
      <section className="section" aria-labelledby="home-faq-title">
        <div className="container">
          <Reveal><h2 id="home-faq-title" className="display-sm center-text">{PRICING.faqTitle}</h2></Reveal>
          <Reveal><Faq /></Reveal>
        </div>
      </section>

      <CtaBand />
    </>
  )
}
