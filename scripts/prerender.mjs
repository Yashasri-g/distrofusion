// Static prerender: writes real HTML (content + head metadata) for every route, plus sitemap.xml and robots.txt.
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'

const dist = 'dist'
const template = readFileSync(join(dist, 'index.html'), 'utf8')
const { render, ROUTES, NOT_FOUND_META, SITE_URL, renderHead } = await import(pathToFileURL(join(process.cwd(), 'dist-server', 'entry-server.js')).href)

const inject = (html, head, body) => html.replace('<!--app-head-->', head).replace('<!--app-html-->', body)

for (const r of ROUTES) {
  const { html, head } = render(r.path)
  const out = r.path === '/' ? join(dist, 'index.html') : join(dist, r.path, 'index.html')
  mkdirSync(join(out, '..'), { recursive: true })
  writeFileSync(out, inject(template, head, html))
  console.log('prerendered', r.path)
}

// 404 page (hosts serve this for unknown URLs with a real 404 status)
const nf = render('/__not-found__')
writeFileSync(join(dist, '404.html'), inject(template, renderHead(NOT_FOUND_META), nf.html))
console.log('prerendered 404.html')

const today = new Date().toISOString().slice(0, 10)
const urls = ROUTES.filter((r) => r.inSitemap !== false)
  .map((r) => `  <url><loc>${SITE_URL}${r.path === '/' ? '/' : r.path}</loc><lastmod>${today}</lastmod><priority>${r.path === '/' ? '1.0' : '0.8'}</priority></url>`)
  .join('\n')
writeFileSync(join(dist, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`)
writeFileSync(join(dist, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${SITE_URL}/sitemap.xml\n`)
if (!existsSync(join(dist, 'sitemap.xml'))) throw new Error('sitemap missing')
console.log('sitemap.xml + robots.txt written')
