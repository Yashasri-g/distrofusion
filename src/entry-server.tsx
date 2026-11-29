import { renderToString } from 'react-dom/server'
import { StaticRouter } from 'react-router-dom/server'
import App from './App'
import { renderHead } from './lib/seo'
import { metaFor, ROUTES, NOT_FOUND_META, SITE_URL } from './lib/routes'

export function render(url: string) {
  const html = renderToString(
    <StaticRouter location={url}>
      <App />
    </StaticRouter>,
  )
  return { html, head: renderHead(metaFor(url)) }
}

export { ROUTES, NOT_FOUND_META, SITE_URL, renderHead }
