import { createElement, useEffect, useRef, useState, type ElementType, type ReactNode, type PointerEvent, type CSSProperties } from 'react'
import { Link } from 'react-router-dom'
import { m, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform } from 'motion/react'
import {
  ArrowRight, Boxes, CalendarClock, ChartNoAxesCombined, Check, Code2, Mail, MessageCircle, MessageSquare, Minus,
  PackageSearch, ReceiptText, ScanBarcode, ShieldCheck, ShoppingBag, Store, Truck, Warehouse, BookOpenCheck, CreditCard,
  Plug, PackageOpen, type LucideIcon,
} from 'lucide-react'
import { CTA, type IconName } from '../content'
import { useIsoLayoutEffect, useReveal } from '../lib/hooks'

/* ───────── Icons ───────── */
export const MODULE_ICONS: Record<IconName, LucideIcon> = {
  inventory: Boxes,
  batch: CalendarClock,
  sales: Store,
  purchasing: PackageSearch,
  warehouse: Warehouse,
  delivery: Truck,
  finance: ReceiptText,
  reporting: ChartNoAxesCombined,
  integrations: Plug,
  security: ShieldCheck,
}

export const INTEGRATION_ICONS: Record<string, LucideIcon> = {
  shopify: ShoppingBag, email: Mail, stripe: CreditCard, quickbooks: BookOpenCheck,
  sms: MessageSquare, whatsapp: MessageCircle, barcode: ScanBarcode, api: Code2,
}

export function ModuleIcon({ name, size = 20 }: { name: IconName; size?: number }) {
  const I = MODULE_ICONS[name]
  return <I size={size} strokeWidth={1.75} aria-hidden="true" />
}

export const CheckIcon = ({ size = 16 }: { size?: number }) => <Check size={size} strokeWidth={2.5} aria-hidden="true" />
export const DashIcon = ({ size = 14 }: { size?: number }) => <Minus size={size} strokeWidth={2} aria-hidden="true" />

/* ───────── Links & buttons ───────── */
export function AppLink({ to, children, className, onClick, ...rest }: {
  to: string; children: ReactNode; className?: string; onClick?: () => void; 'aria-label'?: string
}) {
  if (/^(https?:|mailto:|tel:)/.test(to)) {
    const external = to.startsWith('http')
    return (
      <a href={to} className={className} onClick={onClick} {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})} {...rest}>
        {children}
      </a>
    )
  }
  return <Link to={to} className={className} onClick={onClick} viewTransition {...rest}>{children}</Link>
}

type Variant = 'primary' | 'dark' | 'light' | 'outline' | 'outline-light' | 'ghost'
interface BtnProps {
  children: ReactNode
  to?: string
  variant?: Variant
  size?: 'md' | 'lg'
  arrow?: boolean
  block?: boolean
  className?: string
  onClick?: () => void
  type?: 'button' | 'submit'
  disabled?: boolean
  loading?: boolean
}
export function Button({ children, to, variant = 'primary', size = 'md', arrow, block, className = '', onClick, type = 'button', disabled, loading }: BtnProps) {
  const cls = `btn btn-${variant} btn-${size}${block ? ' btn-block' : ''}${loading ? ' is-loading' : ''} ${className}`
  const inner = (
    <>
      {loading && <span className="spinner" aria-hidden="true" />}
      <span className="btn-label">{children}</span>
      {arrow && <ArrowRight className="btn-arrow" size={size === 'lg' ? 18 : 16} strokeWidth={2} aria-hidden="true" />}
    </>
  )
  if (to) return <AppLink to={to} className={cls} onClick={onClick}>{inner}</AppLink>
  return (
    <button type={type} className={cls} onClick={onClick} disabled={disabled || loading} aria-busy={loading || undefined}>
      {inner}
    </button>
  )
}

/* ───────── Motion helpers ───────── */
export function Reveal({ as = 'div', delay = 0, className = '', children, style, id }: {
  as?: ElementType; delay?: number; className?: string; children: ReactNode; style?: CSSProperties; id?: string
}) {
  const ref = useReveal<HTMLElement>(delay)
  return createElement(as, { ref, className: `reveal ${className}`, style, id }, children)
}

/** Subtle perspective tilt that follows the mouse. No-op on touch and with reduced motion. */
export function Tilt({ children, max = 5, className = '' }: { children: ReactNode; max?: number; className?: string }) {
  const reduce = useReducedMotion()
  const x = useMotionValue(0)
  const y = useMotionValue(0)
  const rotateX = useSpring(useTransform(y, [-0.5, 0.5], [max, -max]), { stiffness: 140, damping: 18 })
  const rotateY = useSpring(useTransform(x, [-0.5, 0.5], [-max, max]), { stiffness: 140, damping: 18 })
  const ref = useRef<HTMLDivElement>(null)

  const move = (e: PointerEvent<HTMLDivElement>) => {
    if (reduce || e.pointerType !== 'mouse' || !ref.current) return
    const r = ref.current.getBoundingClientRect()
    x.set((e.clientX - r.left) / r.width - 0.5)
    y.set((e.clientY - r.top) / r.height - 0.5)
  }
  const leave = () => { x.set(0); y.set(0) }

  return (
    <div className={`tilt-scene ${className}`} ref={ref} onPointerMove={move} onPointerLeave={leave}>
      <m.div className="tilt-body" style={reduce ? undefined : { rotateX, rotateY }}>{children}</m.div>
    </div>
  )
}

/** Vertical parallax drift tied to scroll progress through the element. */
export function Parallax({ children, distance = 40, className = '' }: { children?: ReactNode; distance?: number; className?: string }) {
  const reduce = useReducedMotion()
  const ref = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] })
  const y = useTransform(scrollYProgress, [0, 1], [distance, -distance])
  return (
    <m.div ref={ref} className={className} style={reduce ? undefined : { y }} aria-hidden={children ? undefined : true}>
      {children}
    </m.div>
  )
}

/** Number ticker (Magic UI-style): counts up to the real value; markup always contains the final figure. */
export function Ticker({ value }: { value: string }) {
  const ref = useRef<HTMLElement>(null)
  useIsoLayoutEffect(() => {
    const el = ref.current
    const target = Number(value.replace(/,/g, ''))
    if (!el || !Number.isFinite(target) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let raf = 0
    let timer = 0
    el.textContent = '0'
    const wait = document.documentElement.classList.contains('loaded') ? 150 : 700
    timer = window.setTimeout(() => {
      const t0 = performance.now()
      const tick = (t: number) => {
        const p = Math.min(1, (t - t0) / 1500)
        const eased = 1 - Math.pow(1 - p, 3)
        el.textContent = p < 1 ? Math.round(target * eased).toLocaleString('en-US') : value
        if (p < 1) raf = requestAnimationFrame(tick)
      }
      raf = requestAnimationFrame(tick)
    }, wait)
    return () => { window.clearTimeout(timer); cancelAnimationFrame(raf); el.textContent = value }
  }, [value])
  return <strong ref={ref}>{value}</strong>
}

/** Word-by-word staggered entrance (React Bits SplitText-style). Text stays real, selectable and in order. */
export function SplitWords({ text, accent = false, start = 0 }: { text: string; accent?: boolean; start?: number }) {
  const words = text.trim().split(/\s+/)
  return (
    <>
      {words.map((w, i) => (
        <span key={i}>
          <span className={`w ${accent ? 'accent-text' : ''}`} style={{ '--w': start + i } as CSSProperties}>{w}</span>
          {i < words.length - 1 ? ' ' : ''}
        </span>
      ))}
      {' '}
    </>
  )
}

/* ───────── Images ───────── */
const DIMS: Record<string, [number, number]> = { 'built-around-real-operations': [1280, 698] }
export function Picture({ name, alt, className = '', priority = false, sizes = '(min-width: 1024px) 560px, 92vw' }: {
  name: string; alt: string; className?: string; priority?: boolean; sizes?: string
}) {
  const [w, h] = DIMS[name] ?? [1280, 896]
  return (
    <img
      className={className}
      src={`/images/${name}-1280.webp`}
      srcSet={`/images/${name}-640.webp 640w, /images/${name}-1280.webp 1280w`}
      sizes={sizes}
      width={w}
      height={h}
      alt={alt}
      loading={priority ? 'eager' : 'lazy'}
      decoding="async"
      {...(priority ? ({ fetchpriority: 'high' } as Record<string, string>) : {})}
    />
  )
}

/* ───────── Section scaffolding ───────── */
export function SectionHead({ title, text, align = 'center', dark = false, as: Tag = 'h2', className = '' }: {
  title: ReactNode; text?: string; align?: 'center' | 'left'; dark?: boolean; as?: 'h1' | 'h2'; className?: string
}) {
  return (
    <Reveal className={`section-head ${align === 'left' ? 'is-left' : ''} ${dark ? 'is-dark' : ''} ${className}`}>
      <Tag>{title}</Tag>
      {text && <p>{text}</p>}
    </Reveal>
  )
}

/** Haikei-style layered wave field (hand-built SVG, no external asset). */
export function WaveField({ className = '' }: { className?: string }) {
  return (
    <svg className={`wave-field ${className}`} viewBox="0 0 1440 520" preserveAspectRatio="none" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="wf-a" x1="0" x2="1" y1="0" y2="1">
          <stop offset="0" stopColor="#2563EB" stopOpacity=".55" />
          <stop offset="1" stopColor="#1D4ED8" stopOpacity=".1" />
        </linearGradient>
        <linearGradient id="wf-b" x1="0" x2="1" y1="1" y2="0">
          <stop offset="0" stopColor="#3B82F6" stopOpacity=".35" />
          <stop offset="1" stopColor="#2563EB" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d="M0 330 C 220 250 380 410 640 340 S 1080 220 1440 320 V520 H0Z" fill="url(#wf-a)" />
      <path d="M0 400 C 260 330 420 470 700 410 S 1120 310 1440 390 V520 H0Z" fill="url(#wf-b)" />
      <path d="M0 455 C 300 410 520 505 820 460 S 1220 410 1440 450 V520 H0Z" fill="#0B1220" fillOpacity=".55" />
    </svg>
  )
}

/** Layered-wave section divider in the style of Haikei's "layered waves" generator. Colour follows `color`. */
export function WaveDivider({ color, flip = false, tint = '#2563EB', deep = '#1E3A8A' }: { color: string; flip?: boolean; tint?: string; deep?: string }) {
  return (
    <div className={`wave-divider ${flip ? 'is-flip' : ''}`} style={{ color }} aria-hidden="true">
      <svg viewBox="0 0 1440 90" preserveAspectRatio="none" focusable="false">
        <path d="M0 52 C 240 8 480 96 760 54 S 1220 6 1440 44 V90 H0Z" fill={tint} fillOpacity=".28" />
        <path d="M0 66 C 280 28 520 100 800 68 S 1200 30 1440 62 V90 H0Z" fill={deep} fillOpacity=".55" />
        <path d="M0 78 C 300 56 560 94 840 78 S 1220 58 1440 76 V90 H0Z" fill="currentColor" />
      </svg>
    </div>
  )
}

/** The purchase-to-payment chain as a looping conveyor (CSS only). Order is meaningful, so steps are joined by arrows. Decorative duplicate of existing words; hidden from assistive tech. */
export function Marquee({ items }: { items: string[] }) {
  const row = (k: string) => (
    <ul className="marquee-row" key={k}>
      {items.map((t) => (<li key={t + k}>{t}<ArrowRight className="marquee-arrow" size={18} strokeWidth={2} /></li>))}
    </ul>
  )
  return (
    <div className="marquee" aria-hidden="true">
      <div className="marquee-track">{row('a')}{row('b')}</div>
    </div>
  )
}

/** Image that opens from an inset frame to full as it scrolls into view (Motion clip-path scroll reveal). */
export function ClipReveal({ children, className = '' }: { children: ReactNode; className?: string }) {
  const reduce = useReducedMotion()
  const [mounted, setMounted] = useState(false)
  useEffect(() => setMounted(true), []) // server/no-JS markup stays fully open
  const ref = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 95%', 'start 45%'] })
  const clipPath = useTransform(scrollYProgress, [0, 1], ['inset(7% 6% 7% 6% round 30px)', 'inset(0% 0% 0% 0% round 24px)'])
  return <m.div ref={ref} className={className} style={reduce || !mounted ? undefined : { clipPath }}>{children}</m.div>
}

/** Hub-and-spoke diagram with animated beams (Magic UI "Animated Beam"-style). Uses only the existing integration names; decorative. */
export function IntegrationBeam({ items }: { items: { title: string; available: boolean }[] }) {
  const H = 330
  const left = items.slice(0, 4)
  const right = items.slice(4)
  const ys = [45, 125, 205, 285]
  const node = (it: { title: string; available: boolean }, x: number, y: number, side: 'l' | 'r') => {
    const hubX = side === 'l' ? 336 : 464
    const c1 = side === 'l' ? x + 120 : x - 120
    const d = `M${side === 'l' ? x + 100 : x - 100} ${y} C ${c1 + (side === 'l' ? 30 : -30)} ${y}, ${hubX + (side === 'l' ? -80 : 80)} 165, ${hubX} 165`
    return (
      <g key={it.title}>
        <path d={d} className={it.available ? 'beam-line is-base' : 'beam-line'} fill="none" />
        {it.available && <path d={d} className="beam-line is-live" fill="none" pathLength={400} />}
        <g transform={`translate(${x - 100} ${y - 22})`} className={it.available ? 'beam-node is-live' : 'beam-node'}>
          <rect width="200" height="44" rx="22" />
          <circle cx="24" cy="22" r="5" />
          <text x="42" y="28">{it.title}</text>
        </g>
      </g>
    )
  }
  return (
    <div className="beam" aria-hidden="true">
      <svg viewBox={`0 0 800 ${H}`} focusable="false">
        <defs>
          <linearGradient id="beam-g" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="800" y2="0"><stop offset="0" stopColor="#3B82F6" stopOpacity="0" /><stop offset=".5" stopColor="#3B82F6" /><stop offset="1" stopColor="#FF3C00" stopOpacity=".9" /></linearGradient>
        </defs>
        {left.map((it, n) => node(it, 122, ys[n], 'l'))}
        {right.map((it, n) => node(it, 678, ys[n], 'r'))}
        <g transform="translate(400 165)">
          <circle r="62" className="beam-hub-ring" />
          <circle r="46" className="beam-hub" />
          <g transform="translate(-20 -20) scale(1.67)" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" fill="none">
            <path d="M12 22v-9" /><path d="M20 13v3.87a2.06 2.06 0 0 1-1.11 1.83l-6 3.08a1.93 1.93 0 0 1-1.78 0l-6-3.08A2.06 2.06 0 0 1 4 16.87V13" />
            <path d="M21 12.43a1.93 1.93 0 0 0 0-3.36L8.83 2.2a1.64 1.64 0 0 0-1.63 0L3 4.57a1.93 1.93 0 0 0 0 3.36l12.18 6.86a1.636 1.636 0 0 0 1.63 0z" />
          </g>
        </g>
      </svg>
    </div>
  )
}

/** Scroll-linked rail that fills as you read down a list (Aceternity "Tracing Beam"-style). */
export function TraceRail({ children, className = '' }: { children: ReactNode; className?: string }) {
  const reduce = useReducedMotion()
  const ref = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 70%', 'end 60%'] })
  const scaleY = useSpring(scrollYProgress, { stiffness: 120, damping: 28 })
  return (
    <div ref={ref} className={`trace ${className}`}>
      <span className="trace-rail" aria-hidden="true"><m.span className="trace-fill" style={reduce ? { scaleY: 1 } : { scaleY }} /></span>
      {children}
    </div>
  )
}

/** Orbiting hub for the integrations (port of Magic UI "Orbiting Circles", MIT — see THIRD_PARTY_NOTICES.md).
 *  Live integrations ride the inner ring, coming-soon ones the outer ring (reverse direction). Decorative; names live in the grid below. */
export function OrbitStage({ items }: { items: { key: string; title: string; available: boolean }[] }) {
  const live = items.filter((i) => i.available)
  const soon = items.filter((i) => !i.available)
  const ring = (list: typeof items, radius: number, duration: number, reverse: boolean, offset: number) =>
    list.map((it, i) => {
      const Icon = INTEGRATION_ICONS[it.key]
      const style = { '--angle': (360 / list.length) * i + offset, '--radius': radius, '--duration': duration, animationDirection: reverse ? 'reverse' : 'normal' } as CSSProperties
      return (
        <span key={it.key} className={`orbit-item ${it.available ? 'is-live' : ''}`} style={style}>
          <Icon size={20} strokeWidth={1.75} />
        </span>
      )
    })
  return (
    <div className={`orbit ${soon.length ? '' : 'is-compact'}`} aria-hidden="true">
      <span className="orbit-ring" style={{ '--radius': 92 } as CSSProperties} />
      {soon.length > 0 && <span className="orbit-ring" style={{ '--radius': 176 } as CSSProperties} />}
      <span className="orbit-hub"><PackageOpen size={30} strokeWidth={2.2} /></span>
      {ring(live, 92, 24, false, 0)}
      {ring(soon, 176, 44, true, 20)}
    </div>
  )
}

export function CtaBand({ title = CTA.title, text = CTA.text, primary, secondary }: {
  title?: string; text?: string
  primary?: { label: string; to: string }
  secondary?: { label: string; to: string }
}) {
  const p = primary ?? { label: CTA.demo, to: '/book-demo' }
  const s = secondary ?? { label: CTA.trial, to: '/start-free-trial' }
  return (
    <section className="cta-band" aria-labelledby="cta-title">
      <div className="container">
        <Reveal className="cta-panel">
          <WaveField />
          <div className="cta-glow" aria-hidden="true" />
          <div className="cta-inner">
            <h2 id="cta-title">{title}</h2>
            <p>{text}</p>
            <div className="btn-row">
              <Button to={p.to} variant="light" size="lg" arrow>{p.label}</Button>
              <Button to={s.to} variant="outline-light" size="lg">{s.label}</Button>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  )
}

/** Page hero used by inner pages; content comes from the page. */
export function PageHero({ title, text, children, dark = false, aside, className = '' }: {
  title: ReactNode; text?: string; children?: ReactNode; dark?: boolean; aside?: ReactNode; className?: string
}) {
  return (
    <header className={`page-hero ${dark ? 'is-dark' : ''} ${aside ? 'has-aside' : ''} ${className}`}>
      <div className="hero-grid-bg" aria-hidden="true" />
      <div className="container page-hero-inner">
        <div className="page-hero-copy">
          <h1 className="enter" style={{ '--i': 0 } as CSSProperties}>{title}</h1>
          {text && <p className="lead enter" style={{ '--i': 1 } as CSSProperties}>{text}</p>}
          {children && <div className="enter" style={{ '--i': 2 } as CSSProperties}>{children}</div>}
        </div>
        {aside && <div className="page-hero-aside enter" style={{ '--i': 2 } as CSSProperties}>{aside}</div>}
      </div>
    </header>
  )
}
