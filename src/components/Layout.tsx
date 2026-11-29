import { useEffect, useRef, type ReactNode } from 'react'
import { useLocation } from 'react-router-dom'
import { m, useReducedMotion, useScroll, useSpring } from 'motion/react'
import { Header } from './Header'
import { Footer } from './Footer'
import { applyHead } from '../lib/seo'
import { metaFor } from '../lib/routes'

function ScrollProgress() {
  const reduce = useReducedMotion()
  const { scrollYProgress } = useScroll()
  const scaleX = useSpring(scrollYProgress, { stiffness: 140, damping: 28, restDelta: 0.001 })
  if (reduce) return null
  return <m.div className="scroll-progress" style={{ scaleX }} aria-hidden="true" />
}

/** Mouse-follow spotlight for cards: sets --mx/--my on hovered .spot elements (mouse only, no layout work). */
function Spotlight() {
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const move = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return
      const el = (e.target as HTMLElement).closest<HTMLElement>('.spot')
      if (!el) return
      const r = el.getBoundingClientRect()
      el.style.setProperty('--mx', `${e.clientX - r.left}px`)
      el.style.setProperty('--my', `${e.clientY - r.top}px`)
    }
    document.addEventListener('pointermove', move, { passive: true })
    return () => document.removeEventListener('pointermove', move)
  }, [])
  return null
}

/** Scroll to top or to #hash after navigation; move focus to main for assistive tech. */
function RouteEffects() {
  const { pathname, hash } = useLocation()
  const first = useRef(true)

  useEffect(() => {
    applyHead(metaFor(pathname))
  }, [pathname])

  useEffect(() => {
    const isFirst = first.current
    first.current = false
    if (hash) {
      const id = decodeURIComponent(hash.slice(1))
      let tries = 0
      const go = () => {
        const el = document.getElementById(id)
        if (el) { el.scrollIntoView({ behavior: isFirst ? 'auto' : 'smooth', block: 'start' }); return }
        if (tries++ < 20) window.setTimeout(go, 50)
      }
      go()
      return
    }
    if (isFirst) return
    window.scrollTo({ top: 0, behavior: 'auto' })
    document.getElementById('main')?.focus({ preventScroll: true })
  }, [pathname, hash])
  return null
}

export function Layout({ children }: { children: ReactNode }) {
  const { pathname } = useLocation()
  return (
    <>
      <a className="skip-link" href="#main">Skip to content</a>
      <ScrollProgress />
      <RouteEffects />
      <Spotlight />
      <Header />
      <main id="main" tabIndex={-1} key={pathname} className="page">
        {children}
      </main>
      <Footer />
    </>
  )
}
