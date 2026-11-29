// Tiny static server for QA: serves dist/, real 404 status for unknown paths, directory-style routes.
// MOCK_API=1 simulates the public API (never contacts the real backend, so QA cannot create real leads).
import { createServer } from 'node:http'
import { readFileSync, existsSync, statSync } from 'node:fs'
import { join, extname } from 'node:path'

const PORT = Number(process.env.PORT || 4173)
const ROOT = 'dist'
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.ico': 'image/x-icon', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.xml': 'application/xml', '.txt': 'text/plain' }
const PLANS = JSON.parse(readFileSync('scripts/plans.mock.json', 'utf8'))
const mock = process.env.MOCK_API === '1'
const failMode = () => process.env.MOCK_FAIL === '1'

createServer((req, res) => {
  const url = new URL(req.url, 'http://x')
  let p = decodeURIComponent(url.pathname)

  if (p.startsWith('/api/')) {
    res.setHeader('Content-Type', 'application/json')
    if (!mock) { res.statusCode = 404; return res.end('{"error":"API unavailable in preview"}') }
    if (p === '/api/public/plans' && req.method === 'GET') return res.end(JSON.stringify(PLANS))
    if (req.method === 'POST') {
      let body = ''; req.on('data', (c) => (body += c))
      return req.on('end', () => {
        console.log('[mock-api]', p, body.slice(0, 300))
        setTimeout(() => {
          if (failMode()) { res.statusCode = 500; return res.end('{"error":"Simulated server error"}') }
          res.end('{"ok":true}')
        }, 600)
      })
    }
    res.statusCode = 404; return res.end('{}')
  }

  let file = join(ROOT, p)
  if (existsSync(file) && statSync(file).isDirectory()) file = join(file, 'index.html')
  if (!existsSync(file) && !extname(p)) { const alt = join(ROOT, p, 'index.html'); if (existsSync(alt)) file = alt }
  if (existsSync(file) && statSync(file).isFile()) {
    res.setHeader('Content-Type', MIME[extname(file)] || 'application/octet-stream')
    if (/\/assets\//.test(file)) res.setHeader('Cache-Control', 'public, max-age=31536000, immutable')
    return res.end(readFileSync(file))
  }
  res.statusCode = 404
  res.setHeader('Content-Type', 'text/html; charset=utf-8')
  res.end(readFileSync(join(ROOT, '404.html')))
}).listen(PORT, () => console.log(`preview on http://localhost:${PORT}  (MOCK_API=${mock ? 1 : 0})`))
