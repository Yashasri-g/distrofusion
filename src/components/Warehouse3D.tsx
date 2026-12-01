import { useEffect, useRef, useState } from 'react'
import { Move3d } from 'lucide-react'
import { Picture } from './ui'

/**
 * Generative 3D warehouse stack (three.js, lazy-loaded).
 * - Procedurally builds a pallet of box stacks with random heights; tap to regenerate.
 * - Drag horizontally to rotate with inertia (release velocity carries on, then decays).
 *   `touch-action: pan-y` keeps vertical page scrolling on touch screens.
 * - Renders only while on screen and the tab is visible; DPR capped; falls back to the poster image without WebGL.
 * - Reduced motion: no auto-rotate, no build animation, no inertia.
 */
const PALETTE = ['#2563EB', '#3B82F6', '#60A5FA', '#1D4ED8', '#93C5FD']
const GRID = 5
const GAP = 1.14
const BOX = 0.94

export default function Warehouse3D({ poster, posterAlt }: { poster: string; posterAlt: string }) {
  const wrap = useRef<HTMLDivElement>(null)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    const el = wrap.current
    if (!el) return
    try {
      const probe = document.createElement('canvas')
      if (!(probe.getContext('webgl2') || probe.getContext('webgl'))) return
    } catch { return }

    let disposed = false
    let cleanup = () => {}
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    const start = async () => {
      const THREE = await import('three')
      if (disposed) return

      const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' })
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
      renderer.domElement.setAttribute('aria-hidden', 'true')
      el.appendChild(renderer.domElement)

      const scene = new THREE.Scene()
      const camera = new THREE.PerspectiveCamera(28, 4 / 3, 0.1, 100)
      camera.position.set(10.5, 9, 10.5)
      camera.lookAt(0, 1.2, 0)
      scene.add(new THREE.HemisphereLight(0xffffff, 0xb9ccff, 1.15))
      const sun = new THREE.DirectionalLight(0xffffff, 1.7)
      sun.position.set(5, 9, 6)
      scene.add(sun)

      const stage = new THREE.Group()
      scene.add(stage)

      const boxGeo = new THREE.BoxGeometry(1, 1, 1)
      const accentMat = new THREE.MeshStandardMaterial({ color: '#FF3C00', roughness: 0.55 })
      const mats = PALETTE.map((c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.6, metalness: 0.02 }))
      const palletMat = new THREE.MeshStandardMaterial({ color: '#CBD5E1', roughness: 0.9 })
      const pallet = new THREE.Mesh(new THREE.BoxGeometry(GRID * GAP + 0.5, 0.3, GRID * GAP + 0.5), palletMat)
      pallet.position.y = -0.15
      stage.add(pallet)

      type Cube = { mesh: InstanceType<typeof THREE.Mesh>; delay: number; bottom: number }
      let cubes: Cube[] = []
      let born = performance.now()
      const boxes = new THREE.Group()
      stage.add(boxes)

      const generate = () => {
        boxes.clear()
        cubes = []
        const accentAt = Math.floor(Math.random() * GRID * GRID)
        let n = 0
        for (let gx = 0; gx < GRID; gx++) {
          for (let gz = 0; gz < GRID; gz++, n++) {
            const h = Math.random() < 0.18 ? 0 : 1 + Math.floor(Math.random() * 3.4)
            for (let y = 0; y < h; y++) {
              const isAccent = n === accentAt && y === h - 1
              const mesh = new THREE.Mesh(boxGeo, isAccent ? accentMat : mats[(gx + gz + y) % mats.length])
              mesh.scale.set(BOX, reduce ? BOX : 0.001, BOX)
              mesh.position.set((gx - (GRID - 1) / 2) * GAP, y + (reduce ? BOX / 2 : 0), (gz - (GRID - 1) / 2) * GAP)
              boxes.add(mesh)
              cubes.push({ mesh, delay: (gx + gz) * 55 + y * 90, bottom: y })
            }
          }
        }
        born = performance.now()
      }
      generate()

      const resize = () => {
        const { width, height } = el.getBoundingClientRect()
        if (!width || !height) return
        renderer.setSize(width, height, false)
        camera.aspect = width / height
        camera.updateProjectionMatrix()
      }
      const ro = new ResizeObserver(resize)
      ro.observe(el)
      resize()

      // --- interaction: drag to rotate with inertia; tap to regenerate
      let yaw = Math.PI / 5
      let velocity = 0
      let dragging = false
      let lastX = 0
      let lastT = 0
      let downX = 0
      let downT = 0
      const onDown = (e: PointerEvent) => {
        dragging = true
        el.setPointerCapture(e.pointerId)
        lastX = downX = e.clientX
        lastT = downT = performance.now()
        velocity = 0
        el.classList.add('is-dragging')
      }
      const onMove = (e: PointerEvent) => {
        if (!dragging) return
        const now = performance.now()
        const dx = e.clientX - lastX
        yaw += dx * 0.011
        velocity = (dx * 0.011) / Math.max(1, now - lastT) * 16 // rad per frame at 60fps
        lastX = e.clientX
        lastT = now
      }
      const onUp = (e: PointerEvent) => {
        if (!dragging) return
        dragging = false
        el.classList.remove('is-dragging')
        if (Math.abs(e.clientX - downX) < 6 && performance.now() - downT < 320) generate() // tap
        if (reduce) velocity = 0
      }
      el.addEventListener('pointerdown', onDown)
      el.addEventListener('pointermove', onMove)
      el.addEventListener('pointerup', onUp)
      el.addEventListener('pointercancel', onUp)

      // --- render loop (only while visible and the tab is active)
      let visible = true
      let raf = 0
      let prev = performance.now()
      const ease = (t: number) => 1 - Math.pow(1 - Math.min(1, Math.max(0, t)), 3)
      const loop = (now: number) => {
        raf = 0
        const dt = Math.min(48, now - prev)
        prev = now
        if (!dragging) {
          if (Math.abs(velocity) > 0.0004) { yaw += velocity * (dt / 16); velocity *= Math.pow(0.95, dt / 16) } // momentum, then decay
          else if (!reduce) yaw += 0.0016 * (dt / 16) // slow idle drift
        }
        stage.rotation.y = yaw
        if (!reduce) {
          const age = now - born
          for (const c of cubes) {
            const sy = Math.max(0.001, BOX * ease((age - c.delay) / 520))
            c.mesh.scale.y = sy
            c.mesh.position.y = c.bottom + sy / 2 // grow upward from the base
          }
        }
        renderer.render(scene, camera)
        if (visible && !document.hidden) raf = requestAnimationFrame(loop)
      }
      const resume = () => { if (!raf && visible && !document.hidden) { prev = performance.now(); raf = requestAnimationFrame(loop) } }
      const io = new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting
        if (visible && !reduce) born = performance.now() // replay the build when it scrolls back into view
        resume()
      }, { threshold: 0.15 })
      io.observe(el)
      document.addEventListener('visibilitychange', resume)
      raf = requestAnimationFrame(loop)
      setReady(true)

      cleanup = () => {
        cancelAnimationFrame(raf)
        io.disconnect(); ro.disconnect()
        document.removeEventListener('visibilitychange', resume)
        el.removeEventListener('pointerdown', onDown)
        el.removeEventListener('pointermove', onMove)
        el.removeEventListener('pointerup', onUp)
        el.removeEventListener('pointercancel', onUp)
        boxGeo.dispose(); accentMat.dispose(); palletMat.dispose(); mats.forEach((m) => m.dispose()); pallet.geometry.dispose()
        renderer.dispose(); renderer.forceContextLoss()
        renderer.domElement.remove()
      }
    }

    // Load three.js only when the stage is about to be seen
    const loader = new IntersectionObserver(([e]) => { if (e.isIntersecting) { loader.disconnect(); start() } }, { rootMargin: '200px' })
    loader.observe(el)
    return () => { disposed = true; loader.disconnect(); cleanup() }
  }, [])

  return (
    <div ref={wrap} className={`stage3d ${ready ? 'is-ready' : ''}`} role="img" aria-label="Interactive 3D model of a stocked pallet. Drag to rotate, tap to rebuild.">
      <div className="stage3d-poster"><Picture name={poster} alt={posterAlt} sizes="(min-width: 1024px) 520px, 92vw" /></div>
      <span className="stage3d-hint" aria-hidden="true"><Move3d size={18} /></span>
    </div>
  )
}
