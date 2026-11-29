import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { fetchPlans } from './api'
import { PLANS_FALLBACK, type Plan } from '../content'

export const useIsoLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect

/** Live plans with a content-identical fallback (SSR + offline safe). */
export function usePlans(): Plan[] {
  const [plans, setPlans] = useState<Plan[]>(PLANS_FALLBACK)
  useEffect(() => {
    let alive = true
    fetchPlans().then((p) => alive && p && setPlans(p))
    return () => { alive = false }
  }, [])
  return plans
}

/**
 * Scroll-reveal. Server markup is fully visible (SEO / no-JS safe). On the client,
 * elements below the fold are marked pending before first paint and revealed on intersect.
 */
export function useReveal<T extends HTMLElement>(delay = 0) {
  const ref = useRef<T>(null)
  useIsoLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return
    const r = el.getBoundingClientRect()
    if (r.top < window.innerHeight * 0.92 && r.bottom > 0) return // already in view: stay visible, no flash
    el.style.setProperty('--d', `${delay}ms`)
    el.classList.add('reveal-pending')
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            el.classList.add('reveal-in')
            io.disconnect()
            // Once the entrance has played, drop the state classes so hover/tilt transforms are not overridden
            const settle = () => { el.classList.remove('reveal-pending', 'reveal-in'); el.removeEventListener('animationend', onEnd) }
            const onEnd = (ev: AnimationEvent) => { if (ev.target === el && ev.animationName === 'reveal') settle() }
            el.addEventListener('animationend', onEnd)
            window.setTimeout(settle, 2000)
          }
        }
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.08 },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [delay])
  return ref
}

export function useMediaQuery(query: string) {
  const [match, setMatch] = useState(false)
  useEffect(() => {
    const m = window.matchMedia(query)
    const on = () => setMatch(m.matches)
    on()
    m.addEventListener('change', on)
    return () => m.removeEventListener('change', on)
  }, [query])
  return match
}

/** Highlights the section currently in view (for sticky sub-navigation). */
export function useScrollSpy(ids: string[]) {
  const [active, setActive] = useState(ids[0])
  useEffect(() => {
    const els = ids.map((id) => document.getElementById(id)).filter(Boolean) as HTMLElement[]
    if (!els.length || !('IntersectionObserver' in window)) return
    const io = new IntersectionObserver(
      (entries) => {
        const vis = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)
        if (vis[0]) setActive(vis[0].target.id)
      },
      { rootMargin: '-35% 0px -55% 0px' },
    )
    els.forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [ids])
  return active
}
