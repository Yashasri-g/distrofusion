import { chromium } from 'playwright-core'
const BASE = process.env.BASE || 'http://localhost:4173'
const b = await chromium.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true })
const out = []; const ok = (n, c, x = '') => out.push(`${c ? 'PASS' : 'FAIL'} ${n} ${x}`)
const slow = async (p) => { const h = await p.evaluate(() => document.body.scrollHeight); for (let y = 0; y < h; y += 350) { await p.mouse.wheel(0, 350); await p.waitForTimeout(90) } await p.evaluate(() => window.scrollTo(0, 0)); await p.waitForTimeout(500) }

// screenshots
for (const [w, tag] of [[1440, 'd'], [390, 'm']]) {
  const ctx = await b.newContext({ viewport: { width: w, height: 900 } }); const p = await ctx.newPage()
  for (const r of ['/', '/pricing', '/features', '/book-demo', '/nope']) {
    await p.goto(BASE + r, { waitUntil: 'networkidle' }); await p.waitForTimeout(900); await slow(p)
    await p.screenshot({ path: `qa/s-${tag}${r === '/' ? '-home' : r.replace(/\//g, '-')}.png`, fullPage: true })
  }
  await ctx.close()
}

// desktop interactions
let ctx = await b.newContext({ viewport: { width: 1440, height: 900 } }); let p = await ctx.newPage()
await p.goto(BASE + '/', { waitUntil: 'networkidle' })
await p.hover('text=Solutions'); await p.waitForTimeout(400)
ok('solutions dropdown opens on hover', await p.locator('#menu-solutions').isVisible())
await p.click('#menu-solutions >> text=Food Distributors'); await p.waitForURL('**/solutions/food-distributors')
ok('dropdown link navigates (client-side)', p.url().endsWith('/solutions/food-distributors'))
await p.click('button:has-text("Resources")'); await p.waitForTimeout(300)
ok('resources menu keyboard/click opens', await p.locator('#menu-resources').isVisible())
await p.keyboard.press('Escape'); await p.waitForTimeout(300)
ok('Esc closes menu', !(await p.locator('#menu-resources').isVisible()))
// FAQ
await p.goto(BASE + '/pricing#faq', { waitUntil: 'networkidle' }); await p.waitForTimeout(800)
await p.click('button:has-text("Is there a free trial?")'); await p.waitForTimeout(500)
ok('faq expands', await p.locator('#faq-p-0').isVisible())
ok('hash scrolls to faq', await p.evaluate(() => document.getElementById('faq').getBoundingClientRect().top < 200))
await p.click('button:has-text("Annually")'); ok('billing toggle pressed', (await p.getAttribute('button:has-text("Annually")', 'aria-pressed')) === 'true')
// features anchors incl. alias
await p.goto(BASE + '/features#batch', { waitUntil: 'networkidle' }); await p.waitForTimeout(900)
ok('features#batch alias scrolls', await p.evaluate(() => document.getElementById('batch-and-expiry').getBoundingClientRect().top < 400))
// contact form
await p.goto(BASE + '/contact', { waitUntil: 'networkidle' })
await p.click('button:has-text("Send Message")')
ok('contact shows validation errors', (await p.locator('.field-error').count()) === 6, String(await p.locator('.field-error').count()))
await p.fill('#c-name', 'QA Tester'); await p.fill('#c-email', 'qa@example.com'); await p.fill('#c-phone', '5551234567'); await p.fill('#c-company', 'QA Co')
await p.selectOption('#c-type', 'sales'); await p.fill('#c-message', 'This is a QA test message.')
await p.click('button:has-text("Send Message")'); await p.waitForTimeout(150)
ok('loading state shown', (await p.locator('button[aria-busy=true]').count()) === 1)
await p.waitForSelector('text=Message Sent Successfully!'); ok('contact success state', true)
// demo form
await p.goto(BASE + '/book-demo', { waitUntil: 'networkidle' })
ok('mailto/tel links', (await p.locator('a[href="mailto:hello@distrofusion.com"]').count()) === 1 && (await p.locator('a[href="tel:+16672175035"]').count()) === 1)
await p.fill('#d-first', 'QA'); await p.fill('#d-last', 'Tester'); await p.fill('#d-email', 'bad'); await p.fill('#d-phone', '555'); await p.fill('#d-company', 'QA Co')
await p.click('button:has-text("Request My Demo")'); ok('demo invalid email blocked', await p.locator('text=Invalid email').count() === 1)
await p.fill('#d-email', 'qa@example.com'); await p.click('button:has-text("Request My Demo")')
await p.waitForSelector("text=You're on the list!"); ok('demo success', true)
await p.reload({ waitUntil: 'networkidle' }); ok('already-submitted state after reload', await p.locator('text=Already Submitted').count() === 1)
// trial redirect
await p.goto(BASE + '/start-free-trial'); await p.waitForURL('**/user/register', { timeout: 5000 }).catch(() => {})
ok('start-free-trial redirects to /user/register', p.url().endsWith('/user/register'), p.url())
await ctx.close()

// failure path: no mock API -> restart not possible here, so simulate via route abort
ctx = await b.newContext({ viewport: { width: 1440, height: 900 } }); p = await ctx.newPage()
await p.route('**/api/public/contact', (r) => r.abort())
await p.goto(BASE + '/contact', { waitUntil: 'networkidle' })
await p.fill('#c-name', 'QA Tester'); await p.fill('#c-email', 'qa@example.com'); await p.fill('#c-phone', '5551234567'); await p.fill('#c-company', 'QA Co')
await p.selectOption('#c-type', 'general'); await p.fill('#c-message', 'This is a QA test message.')
await p.click('button:has-text("Send Message")'); await p.waitForSelector('.form-alert')
ok('network failure shows error + keeps form', (await p.locator('#c-name').inputValue()) === 'QA Tester')
ok('button re-enabled after failure', await p.locator('button:has-text("Send Message")').isEnabled())
await ctx.close()

// mobile menu
ctx = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true }); p = await ctx.newPage()
await p.goto(BASE + '/', { waitUntil: 'networkidle' })
await p.click('button[aria-label="Open menu"]'); await p.waitForTimeout(400)
ok('mobile menu opens', await p.locator('#mobile-menu').isVisible())
ok('scroll locked', (await p.evaluate(() => getComputedStyle(document.documentElement).overflow)) === 'hidden')
await p.screenshot({ path: 'qa/s-m-menu.png' })
await p.click('#mobile-menu >> text=Pricing'); await p.waitForURL('**/pricing'); await p.waitForTimeout(500)
ok('menu closes on navigation + unlocks scroll', !(await p.locator('#mobile-menu').isVisible()) && (await p.evaluate(() => getComputedStyle(document.documentElement).overflow)) !== 'hidden')
await ctx.close()

// reduced motion
ctx = await b.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' }); p = await ctx.newPage()
await p.goto(BASE + '/', { waitUntil: 'networkidle' }); await p.waitForTimeout(500)
ok('reduced motion: no pending reveals', (await p.locator('.reveal-pending').count()) === 0)
await ctx.close()

// no-JS content check
ctx = await b.newContext({ javaScriptEnabled: false }); p = await ctx.newPage()
await p.goto(BASE + '/features'); ok('no-JS: content visible, loader hidden', (await p.locator('h1').isVisible()) && !(await p.locator('#df-loader').isVisible()))
await ctx.close()
console.log(out.join('\n')); await b.close()
