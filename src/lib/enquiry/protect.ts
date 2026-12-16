import 'server-only'

/**
 * Abuse protection for the enquiry form. Layers, cheapest first:
 * a hidden honeypot field, a minimum time to fill the form, a per-address rate
 * limit, and (on Vercel) BotID. Next.js also rejects Server Action posts whose
 * Origin does not match the site.
 */

export const HONEYPOT_FIELD = 'website'
/** Milliseconds between opening and sending the form, measured in the browser so clock differences do not matter. */
export const ELAPSED_FIELD = 'elapsed'

const MIN_FILL_MS = 2500
const MAX_FORM_AGE_MS = 24 * 60 * 60 * 1000

export function honeypotTripped(value: unknown): boolean {
  return typeof value === 'string' && value.trim().length > 0
}

/**
 * The browser reports how long the form was open. Submissions faster than a person could type,
 * or from a page left open for more than a day, are refused. Browsers without JavaScript send
 * no time, and are let through to the other checks.
 */
export function tooFast(value: unknown): boolean {
  if (typeof value !== 'string' || value === '') return false
  const elapsed = Number(value)
  if (!Number.isFinite(elapsed)) return true
  return elapsed < MIN_FILL_MS || elapsed > MAX_FORM_AGE_MS
}

type Window = { limit: number; ms: number }
const WINDOWS: readonly Window[] = [
  { limit: 5, ms: 10 * 60 * 1000 },
  { limit: 20, ms: 24 * 60 * 60 * 1000 },
]

const hits = new Map<string, number[]>()

/**
 * Sliding-window rate limit per client address. The memory is per server instance,
 * so it slows bursts rather than enforcing a global quota; add a Vercel Firewall
 * rate-limit rule for a hard limit (see README).
 */
export function rateLimited(key: string, now = Date.now()): boolean {
  const longest = Math.max(...WINDOWS.map((w) => w.ms))
  const recent = (hits.get(key) ?? []).filter((t) => now - t < longest)
  const limited = WINDOWS.some((w) => recent.filter((t) => now - t < w.ms).length >= w.limit)
  if (!limited) recent.push(now)
  hits.set(key, recent)
  if (hits.size > 5000) {
    for (const [k, times] of hits) if (!times.some((t) => now - t < longest)) hits.delete(k)
  }
  return limited
}

export function clientAddress(headers: Headers): string {
  return (
    headers.get('x-real-ip') ??
    headers.get('x-vercel-forwarded-for')?.split(',')[0]?.trim() ??
    headers.get('x-forwarded-for')?.split(',')[0]?.trim() ??
    'unknown'
  )
}

/** Vercel BotID runs only on Vercel deployments, where its challenge script is served. */
export async function isBot(): Promise<boolean> {
  if (process.env.VERCEL !== '1' || process.env.BOTID_DISABLED === '1') return false
  const { checkBotId } = await import('botid/server')
  const verification = await checkBotId()
  return verification.isBot
}

export function resetRateLimits() {
  hits.clear()
}
