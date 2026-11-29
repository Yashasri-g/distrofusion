import { canonical, SITE_NAME, SITE_URL, type RouteMeta } from './routes'

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')
const OG_IMAGE = `${SITE_URL}/opengraph.jpg`

/** Head markup injected at build time (prerender) so crawlers see real metadata without running JS. */
export function renderHead(m: RouteMeta): string {
  const url = canonical(m.path === '/404' ? '/' : m.path)
  const tags = [
    `<title>${esc(m.title)}</title>`,
    `<meta name="description" content="${esc(m.description)}" />`,
    `<meta name="robots" content="index, follow" />`,
    ...(m.noCanonical ? [] : [`<link rel="canonical" href="${url}" />`]),
    `<meta property="og:site_name" content="${SITE_NAME}" />`,
    `<meta property="og:type" content="website" />`,
    `<meta property="og:title" content="${esc(m.title)}" />`,
    `<meta property="og:description" content="${esc(m.description)}" />`,
    `<meta property="og:url" content="${url}" />`,
    `<meta property="og:image" content="${OG_IMAGE}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${esc(m.title)}" />`,
    `<meta name="twitter:description" content="${esc(m.description)}" />`,
    `<meta name="twitter:image" content="${OG_IMAGE}" />`,
  ]
  for (const ld of m.jsonLd ?? []) tags.push(`<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script>`)
  return tags.join('\n    ')
}

function setMeta(sel: string, attr: 'name' | 'property', key: string, content: string) {
  let el = document.head.querySelector<HTMLMetaElement>(sel)
  if (!el) { el = document.createElement('meta'); el.setAttribute(attr, key); document.head.appendChild(el) }
  el.setAttribute('content', content)
}

/** Keep head in sync on client-side navigation. */
export function applyHead(m: RouteMeta) {
  const url = canonical(m.path === '/404' ? '/' : m.path)
  document.title = m.title
  setMeta('meta[name="description"]', 'name', 'description', m.description)
  setMeta('meta[name="robots"]', 'name', 'robots', 'index, follow')
  setMeta('meta[property="og:title"]', 'property', 'og:title', m.title)
  setMeta('meta[property="og:description"]', 'property', 'og:description', m.description)
  setMeta('meta[property="og:url"]', 'property', 'og:url', url)
  setMeta('meta[name="twitter:title"]', 'name', 'twitter:title', m.title)
  setMeta('meta[name="twitter:description"]', 'name', 'twitter:description', m.description)
  let link = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]')
  if (m.noCanonical) { link?.remove(); return }
  if (!link) { link = document.createElement('link'); link.rel = 'canonical'; document.head.appendChild(link) }
  link.href = url
  // JSON-LD belongs to the page that was prerendered; drop it when navigating away client-side
  document.head.querySelectorAll('script[type="application/ld+json"]').forEach((n) => {
    if (!m.jsonLd?.length) n.remove()
  })
}
