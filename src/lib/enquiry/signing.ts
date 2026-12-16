import { createHmac, timingSafeEqual } from 'node:crypto'

/** Signed, expiring links to privately stored drawings. */

export const LINK_LIFETIME_MS = 30 * 24 * 60 * 60 * 1000

export function signPath(pathname: string, expires: number, secret: string): string {
  return createHmac('sha256', secret).update(`${pathname}\n${expires}`).digest('base64url')
}

export function verifyPath(
  pathname: string,
  expires: number,
  signature: string,
  secret: string,
  now = Date.now(),
): 'ok' | 'expired' | 'invalid' {
  if (!pathname.startsWith('enquiries/') || pathname.includes('..')) return 'invalid'
  if (!Number.isFinite(expires)) return 'invalid'
  const expected = Buffer.from(signPath(pathname, expires, secret))
  const given = Buffer.from(signature)
  if (expected.length !== given.length || !timingSafeEqual(expected, given)) return 'invalid'
  if (expires < now) return 'expired'
  return 'ok'
}

export function drawingLink(base: string, pathname: string, secret: string, now = Date.now()): string {
  const expires = now + LINK_LIFETIME_MS
  const params = new URLSearchParams({ path: pathname, exp: String(expires), sig: signPath(pathname, expires, secret) })
  return `${base.replace(/\/$/, '')}/api/drawings?${params.toString()}`
}
