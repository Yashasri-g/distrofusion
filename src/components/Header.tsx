import { useCallback, useEffect, useRef, useState } from 'react'
import { NavLink, Link, useLocation } from 'react-router-dom'
import { AnimatePresence, m } from 'motion/react'
import { ChevronDown, Menu, PackageOpen, X } from 'lucide-react'
import { NAV } from '../content'
import { Button } from './ui'

export function Logo({ light = false }: { light?: boolean }) {
  return (
    <Link to="/" className={`logo ${light ? 'is-light' : ''}`} aria-label="DistroFusion home">
      <PackageOpen className="logo-mark" size={32} strokeWidth={2.25} aria-hidden="true" />
      <span className="logo-word">DistroFusion</span>
    </Link>
  )
}

type Item = { label: string; to?: string; soon?: boolean }

function Dropdown({ label, to, items, id }: { label: string; to?: string; items: Item[]; id: string }) {
  const [open, setOpen] = useState(false)
  const wrap = useRef<HTMLLIElement>(null)
  const timer = useRef<number | undefined>(undefined)
  const { pathname } = useLocation()

  useEffect(() => setOpen(false), [pathname])

  const show = () => { window.clearTimeout(timer.current); setOpen(true) }
  // pointer clicks open (hover may already have); keyboard activation (detail 0) toggles
  const press = (e: React.MouseEvent) => (e.detail === 0 ? setOpen((v) => !v) : show())
  const hide = () => { timer.current = window.setTimeout(() => setOpen(false), 120) }

  return (
    <li
      ref={wrap}
      className="nav-item has-menu"
      onPointerEnter={(e) => e.pointerType === 'mouse' && show()}
      onPointerLeave={(e) => e.pointerType === 'mouse' && hide()}
      onBlur={(e) => { if (!wrap.current?.contains(e.relatedTarget as Node)) setOpen(false) }}
      onKeyDown={(e) => {
        if (e.key === 'Escape' && open) { setOpen(false); wrap.current?.querySelector<HTMLElement>('button')?.focus() }
      }}
    >
      {to ? (
        <div className="nav-split">
          <NavLink to={to} end={false} className="nav-link">{label}</NavLink>
          <button type="button" className="nav-chev" aria-label={`${label} menu`} aria-expanded={open} aria-controls={id} onClick={press}>
            <ChevronDown size={14} className={open ? 'rot' : ''} aria-hidden="true" />
          </button>
        </div>
      ) : (
        <button type="button" className="nav-link nav-btn" aria-expanded={open} aria-controls={id} onClick={press}>
          {label}
          <ChevronDown size={14} className={open ? 'rot' : ''} aria-hidden="true" />
        </button>
      )}
      <AnimatePresence>
        {open && (
          <m.ul
            id={id}
            className="menu"
            initial={{ opacity: 0, y: 8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 6, scale: 0.98 }}
            transition={{ duration: 0.16, ease: [0.2, 0.8, 0.2, 1] }}
          >
            {items.map((it) => (
              <li key={it.label}>
                {it.to ? (
                  <Link to={it.to} className="menu-link" onClick={() => setOpen(false)}>{it.label}</Link>
                ) : (
                  <span className="menu-link is-soon" aria-disabled="true">{it.label}<em>Soon</em></span>
                )}
              </li>
            ))}
          </m.ul>
        )}
      </AnimatePresence>
    </li>
  )
}

export function Header() {
  const [scrolled, setScrolled] = useState(false)
  const [mobile, setMobile] = useState(false)
  const toggle = useRef<HTMLButtonElement>(null)
  const panel = useRef<HTMLDivElement>(null)
  const { pathname, hash } = useLocation()

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 8)
    on()
    window.addEventListener('scroll', on, { passive: true })
    return () => window.removeEventListener('scroll', on)
  }, [])

  const close = useCallback(() => setMobile(false), [])
  useEffect(() => close(), [pathname, hash, close])

  // scroll lock + Esc + return focus
  useEffect(() => {
    if (!mobile) return
    const prev = document.documentElement.style.overflow
    document.documentElement.style.overflow = 'hidden'
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { setMobile(false); toggle.current?.focus() }
      if (e.key === 'Tab' && panel.current) {
        const f = panel.current.querySelectorAll<HTMLElement>('a[href],button:not([disabled])')
        const all = [toggle.current!, ...Array.from(f)]
        const first = all[0], last = all[all.length - 1]
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus() }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus() }
      }
    }
    document.addEventListener('keydown', key)
    return () => { document.documentElement.style.overflow = prev; document.removeEventListener('keydown', key) }
  }, [mobile])

  return (
    <header className={`site-header ${scrolled ? 'is-scrolled' : ''} ${mobile ? 'is-open' : ''}`}>
      <div className="container header-inner">
        <Logo />
        <nav className="nav-desktop" aria-label="Primary">
          <ul>
            <li className="nav-item"><NavLink to={NAV.product.to} className="nav-link">{NAV.product.label}</NavLink></li>
            <Dropdown id="menu-solutions" label={NAV.solutions.label} to={NAV.solutions.to} items={NAV.solutions.children} />
            <li className="nav-item"><NavLink to={NAV.features.to} className="nav-link">{NAV.features.label}</NavLink></li>
            <li className="nav-item"><NavLink to={NAV.pricing.to} className="nav-link">{NAV.pricing.label}</NavLink></li>
            <Dropdown id="menu-resources" label={NAV.resources.label} items={NAV.resources.children} />
            <li className="nav-item"><NavLink to={NAV.about.to} className="nav-link">{NAV.about.label}</NavLink></li>
            <li className="nav-item"><NavLink to={NAV.contact.to} className="nav-link">{NAV.contact.label}</NavLink></li>
          </ul>
        </nav>
        <div className="header-cta"><Button to={NAV.cta.to} size="md">{NAV.cta.label}</Button></div>
        <button
          ref={toggle}
          type="button"
          className="burger"
          aria-label={mobile ? 'Close menu' : 'Open menu'}
          aria-expanded={mobile}
          aria-controls="mobile-menu"
          onClick={() => setMobile((v) => !v)}
        >
          {mobile ? <X size={22} aria-hidden="true" /> : <Menu size={22} aria-hidden="true" />}
        </button>
      </div>

      <AnimatePresence>
        {mobile && (
          <>
            <m.div className="mobile-backdrop" onClick={close} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }} aria-hidden="true" />
            <m.div
              id="mobile-menu"
              ref={panel}
              className="mobile-panel"
              role="dialog"
              aria-modal="true"
              aria-label="Menu"
              initial={{ opacity: 0, y: -12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.22, ease: [0.2, 0.8, 0.2, 1] }}
            >
              <nav aria-label="Mobile">
                <ul>
                  <li><Link to={NAV.product.to} onClick={close}>{NAV.product.label}</Link></li>
                  <li>
                    <Link to={NAV.solutions.to} onClick={close}>{NAV.solutions.label}</Link>
                    <ul className="sub">
                      <li><Link to="/solutions/food-distributors" onClick={close}>Food Distributors</Link></li>
                    </ul>
                  </li>
                  <li><Link to={NAV.features.to} onClick={close}>{NAV.features.label}</Link></li>
                  <li><Link to={NAV.pricing.to} onClick={close}>{NAV.pricing.label}</Link></li>
                  <li>
                    <span className="group-label">{NAV.resources.label}</span>
                    <ul className="sub">
                      {NAV.resources.children.map((c) => (
                        <li key={c.label}>
                          {c.to ? <Link to={c.to} onClick={close}>{c.label}</Link> : <span className="is-soon" aria-disabled="true">{c.label}<em>Soon</em></span>}
                        </li>
                      ))}
                    </ul>
                  </li>
                  <li><Link to={NAV.about.to} onClick={close}>{NAV.about.label}</Link></li>
                  <li><Link to={NAV.contact.to} onClick={close}>{NAV.contact.label}</Link></li>
                </ul>
              </nav>
              <Button to={NAV.cta.to} block size="lg" onClick={close}>{NAV.cta.label}</Button>
            </m.div>
          </>
        )}
      </AnimatePresence>
    </header>
  )
}
