import { PLANS_FALLBACK, type Plan } from '../content'

export class ApiError extends Error {
  constructor(message: string, public network = false) {
    super(message)
  }
}

async function post(url: string, body: unknown): Promise<void> {
  const ctrl = new AbortController()
  const timer = setTimeout(() => ctrl.abort(), 20000)
  let res: Response
  try {
    res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      signal: ctrl.signal,
    })
  } catch {
    throw new ApiError('network', true)
  } finally {
    clearTimeout(timer)
  }
  if (!res.ok) {
    const data = (await res.json().catch(() => ({}))) as { error?: string }
    throw new ApiError(data.error || 'Failed to submit')
  }
}

// Same endpoints and payload shapes as the original site.
export const submitContact = (data: Record<string, string>) => post('/api/public/contact', data)
export const submitDemoRequest = (data: Record<string, string>) => post('/api/public/demo-request', data)

export async function fetchPlans(): Promise<Plan[] | null> {
  try {
    const r = await fetch('/api/public/plans')
    if (!r.ok) return null
    const data = await r.json()
    return Array.isArray(data) && data.length === 3 ? (data as Plan[]) : null
  } catch {
    return null
  }
}

export { PLANS_FALLBACK }
