import { readFileSync, readdirSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { chromium } from 'playwright-core'
const walk = (d) => readdirSync(d).flatMap((f) => (statSync(join(d, f)).isDirectory() ? walk(join(d, f)) : [join(d, f)]))
const pages = walk('dist').filter((f) => f.endsWith('.html') && f !== 'dist/404.html')
const route = (f) => f.replace(/^dist/, '').replace(/index\.html$/, '').replace(/\/$/, '') || '/'
const routes = pages.map(route)
const inlinks = Object.fromEntries(routes.map((r) => [r, 0]))
const issues = []
for (const f of pages) {
  const h = readFileSync(f, 'utf8'); const me = route(f)
  for (const m of h.matchAll(/<a [^>]*href="(\/[^"#]*)[^"]*"/g)) { const t = m[1].replace(/\/$/, '') || '/'; if (t !== me && t in inlinks) inlinks[t]++ }
  for (const m of h.matchAll(/<img\b[^>]*>/g)) if (!/ alt="[^"]+"/.test(m[0])) issues.push(`${me}: img without alt ${m[0].slice(0, 80)}`)
  if ((h.match(/<h1[ >]/g) || []).length !== 1) issues.push(`${me}: h1 count`)
}
for (const [r, n] of Object.entries(inlinks)) if (n === 0) issues.push(`ORPHAN: ${r}`)
console.log('inbound internal links:', inlinks)
// CLS + redirect chain
const b = await chromium.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true })
for (const w of [1440, 390]) {
  const p = await b.newPage({ viewport: { width: w, height: 900 } })
  for (const r of routes.filter((r) => r !== '/start-free-trial')) {
    await p.addInitScript(() => { window.__cls = 0; new PerformanceObserver((l) => { for (const e of l.getEntries()) if (!e.hadRecentInput) window.__cls += e.value }).observe({ type: 'layout-shift', buffered: true }) })
    await p.goto('http://localhost:4173' + r, { waitUntil: 'networkidle' }); await p.waitForTimeout(1500)
    for (let y = 0; y < 6000; y += 400) { await p.mouse.wheel(0, 400); await p.waitForTimeout(60) }
    const cls = await p.evaluate(() => window.__cls)
    if (cls > 0.1) issues.push(`CLS ${cls.toFixed(3)} @${w} ${r}`)
    else console.log(`CLS ${cls.toFixed(3)} @${w} ${r}`)
  }
}
const hops = []; const ctx = await b.newContext(); const pg = await ctx.newPage()
pg.on('response', (r) => { if (r.request().isNavigationRequest()) hops.push(r.status() + ' ' + r.url()) })
await pg.goto('http://localhost:4173/start-free-trial'); await pg.waitForURL('**/user/register').catch(() => {})
console.log('trial hops:', hops)
console.log(issues.length ? 'ISSUES:\n' + issues.join('\n') : 'SEO AUDIT CLEAN')
await b.close()
