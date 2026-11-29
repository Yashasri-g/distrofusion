import { createElement, useRef, type ElementType, type ReactNode, type PointerEvent, type CSSProperties } from 'react'
import { Link } from 'react-router-dom'
import { m, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform } from 'motion/react'
import {
  ArrowRight, Boxes, CalendarClock, ChartNoAxesCombined, Check, Code2, Mail, MessageCircle, MessageSquare, Minus,
  PackageSearch, ReceiptText, ScanBarcode, ShieldCheck, ShoppingBag, Store, Truck, Warehouse, BookOpenCheck, CreditCard,
  Plug, type LucideIcon,
} from 'lucide-react'
import { CTA, type IconName } from '../content'
import { useReveal } from '../lib/hooks'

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
  return <Link to={to} className={className} onClick={onClick} {...rest}>{children}</Link>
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
export function WaveDivider({ color, flip = false }: { color: string; flip?: boolean }) {
  return (
    <div className={`wave-divider ${flip ? 'is-flip' : ''}`} style={{ color }} aria-hidden="true">
      <svg viewBox="0 0 1440 90" preserveAspectRatio="none" focusable="false">
        <path d="M0 52 C 240 8 480 96 760 54 S 1220 6 1440 44 V90 H0Z" fill="currentColor" fillOpacity=".35" />
        <path d="M0 66 C 280 28 520 100 800 68 S 1200 30 1440 62 V90 H0Z" fill="currentColor" fillOpacity=".6" />
        <path d="M0 78 C 300 56 560 94 840 78 S 1220 58 1440 76 V90 H0Z" fill="currentColor" />
      </svg>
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
      <WaveField />
      <div className="cta-glow" aria-hidden="true" />
      <div className="container">
        <Reveal className="cta-inner">
          <h2 id="cta-title">{title}</h2>
          <p>{text}</p>
          <div className="btn-row">
            <Button to={p.to} variant="light" size="lg" arrow>{p.label}</Button>
            <Button to={s.to} variant="outline-light" size="lg">{s.label}</Button>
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
