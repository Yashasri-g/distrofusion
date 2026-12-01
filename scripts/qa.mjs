import { chromium } from 'playwright-core'
const BASE = process.env.BASE || 'http://localhost:4173'
const routes = ['/', '/product', '/solutions', '/solutions/food-distributors', '/features', '/pricing', '/about', '/contact', '/book-demo', '/privacy', '/terms', '/nope']
const widths = [1920, 1440, 1024, 768, 430, 390, 360]
const browser = await chromium.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true })
const problems = []
const seenLinks = new Set()
for (const w of widths) {
  const ctx = await browser.newContext({ viewport: { width: w, height: 900 } })
  const page = await ctx.newPage()
  const errs = []
  page.on('console', (m) => { if (['error', 'warning'].includes(m.type())) errs.push(m.text()) })
  page.on('pageerror', (e) => errs.push('PAGEERROR ' + e.message))
  page.on('response', (r) => { if (r.status() >= 400 && !r.url().includes('/api/') && !r.url().endsWith('/nope')) errs.push(`HTTP ${r.status()} ${r.url()}`) })
  for (const r of routes) {
    errs.length = 0
    await page.goto(BASE + r, { waitUntil: 'networkidle' })
    await page.waitForTimeout(900)
    // scroll through to trigger lazy images + reveals
    await page.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 500) { window.scrollTo(0, y); await new Promise((r) => setTimeout(r, 40)) } window.scrollTo(0, 0) })
    await page.evaluate(() => document.querySelectorAll('img[loading=lazy]').forEach((i) => (i.loading = 'eager')))
    await page.waitForTimeout(900)
    const info = await page.evaluate(() => {
      const de = document.documentElement
      const overflowX = de.scrollWidth - de.clientWidth
      const wide = [...document.querySelectorAll('body *')].filter((e) => { const b = e.getBoundingClientRect(); return b.right > de.clientWidth + 1 && b.width > 0 && !e.closest('.table-card,.subnav ul,.side-nav ol,.hero-blob,.wave-field,.cta-glow,.nf-wave,.blob-a,.blob-b,.aurora,.marquee,.morph-blob,.beam,.bento,.int-grid,.sol-grid,.fmod-items,.stage3d,.why-cols,.problem-grid,.industry-grid,.xp-tabs,.float-card,.orbit,.dark-grid,svg') }).slice(0, 3).map((e) => e.className || e.tagName)
      const broken = [...document.images].filter((i) => !i.complete || i.naturalWidth === 0).map((i) => i.src)
      const hidden = document.querySelectorAll('.reveal-pending:not(.reveal-in)').length
      return { overflowX, wide, broken, h1: document.querySelectorAll('h1').length, hidden, title: document.title, links: [...document.querySelectorAll('a[href]')].map((a) => a.getAttribute('href')) }
    })
    info.links.forEach((l) => seenLinks.add(l))
    if (info.overflowX > 0 || info.wide.length) problems.push(`[${w}] ${r} overflowX=${info.overflowX} ${info.wide}`)
    if (info.broken.length) problems.push(`[${w}] ${r} broken imgs ${info.broken}`)
    if (r !== '/nope' && info.h1 !== 1) problems.push(`[${w}] ${r} h1 count ${info.h1}`)
    if (errs.length) problems.push(`[${w}] ${r} console: ${[...new Set(errs)].join(' | ')}`)
    if (w === 1440 || w === 390) await page.screenshot({ path: `qa/${r === '/' ? 'home' : r.slice(1).replace(/\//g, '-')}-${w}.png`, fullPage: true })
  }
  await ctx.close()
}
// link integrity
const ctx = await browser.newContext(); const req = ctx.request
for (const l of [...seenLinks].sort()) {
  if (/^(mailto:|tel:|https?:)/.test(l)) { console.log('ext/proto', l); continue }
  const [path, hash] = l.split('#')
  const res = await req.get(BASE + (path || '/'))
  if (res.status() >= 400 && path !== '/user/register') problems.push(`LINK ${l} -> ${res.status()}`)
  if (hash && path) { const html = await res.text(); if (!html.includes(`id="${hash}"`)) problems.push(`ANCHOR missing in prerender: ${l}`) }
}
console.log(problems.length ? 'PROBLEMS:\n' + problems.join('\n') : 'NO PROBLEMS')
await browser.close()
