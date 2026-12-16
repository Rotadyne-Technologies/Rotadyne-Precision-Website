/**
 * The enquiry form on AWS: the logic of the Lambda function that CloudFront sends /api/enquiry to.
 *
 * It applies the same rules as the Server Action (src/app/contact/actions.ts), with the same
 * validation code: automated posts are refused, the enquiry and drawing are checked again, one
 * connection can send only a few enquiries in a while, the enquiry is emailed to Rotadyne with the
 * drawing attached, and a private copy is kept. The AWS services are passed in (handler.ts), so the
 * tests run it without AWS.
 */
import { createHash, randomBytes } from 'node:crypto'
import type { EnquiryState } from '../../src/app/contact/state.ts'
import { composeEmail, type StoredDrawing } from '../../src/lib/enquiry/deliver.ts'
import { checkDrawing } from '../../src/lib/enquiry/drawing.ts'
import { ELAPSED_FIELD, HONEYPOT_FIELD, honeypotTripped, tooFast } from '../../src/lib/enquiry/protect.ts'
import { readFields, validateFields, type FieldErrors } from '../../src/lib/enquiry/schema.ts'
import { company } from '../../src/lib/site.ts'

/** The parts of a Lambda function URL event (payload version 2.0) that are used here. */
export type FunctionUrlEvent = {
  headers?: Record<string, string | undefined>
  body?: string | null
  isBase64Encoded?: boolean
  requestContext?: { http?: { method?: string; sourceIp?: string } }
}

export type FunctionUrlResult = { statusCode: number; headers: Record<string, string>; body: string }

export type SiteSettings = {
  /** Host names the form is served from; posts from other sites are refused. Empty: not checked. */
  hosts: string[]
  /** Header value only CloudFront sends, so requests that skip CloudFront are refused. Empty: not checked. */
  originSecret: string
}

export type EmailSettings = {
  /** Inboxes that receive enquiries. */
  to: string[]
  /** Sender address; it must be verified in Amazon SES. */
  from: string
  fromName: string
  /** Where private copies are kept, as named in the email. */
  storage: string
}

export type EnquiryServices = {
  site: SiteSettings
  /** null when email is not set up: the form then offers to send the enquiry by email instead. */
  email: EmailSettings | null
  /** Counts one enquiry in a time window; false when the window is already full. */
  count(key: string, limit: number, windowSeconds: number, now: Date): Promise<boolean>
  /** Keeps a private copy of a file. */
  store(key: string, body: Uint8Array, contentType: string): Promise<void>
  /** Sends a raw MIME message. Throws an error named after the SES error on failure. */
  send(raw: Uint8Array, from: string, to: string[]): Promise<void>
  log?: Pick<Console, 'info' | 'error'>
  now?: () => Date
}

const WINDOWS = [
  { limit: 5, seconds: 10 * 60 },
  { limit: 20, seconds: 24 * 60 * 60 },
] as const

/** SES errors that mean sending is not set up (for example, the sender is not verified yet). */
const NOT_SET_UP = new Set([
  'MessageRejected',
  'MailFromDomainNotVerifiedException',
  'AccountSuspendedException',
  'SendingPausedException',
])

const phone = company.phones[0]
const contactLine = `Email ${company.email} or call ${phone.display}.`

type Env = Record<string, string | undefined>

const list = (value: string | undefined) =>
  (value ?? '')
    .split(',')
    .map((x) => x.trim())
    .filter(Boolean)

export function siteFromEnv(env: Env): SiteSettings {
  return { hosts: list(env.SITE_HOSTS).map((h) => h.toLowerCase()), originSecret: env.ORIGIN_SECRET?.trim() ?? '' }
}

export function emailFromEnv(env: Env): EmailSettings | null {
  const to = list(env.ENQUIRY_TO)
  const from = env.ENQUIRY_FROM_EMAIL?.trim()
  if (!to.length || !from) return null
  const bucket = env.ENQUIRY_BUCKET?.trim()
  return {
    to,
    from,
    fromName: env.ENQUIRY_FROM_NAME?.trim() || 'Rotadyne Website',
    storage: bucket ? `the S3 bucket ${bucket} in the AWS console` : 'private storage',
  }
}

function lowerKeys(headers: FunctionUrlEvent['headers']): Record<string, string> {
  const out: Record<string, string> = {}
  for (const [key, value] of Object.entries(headers ?? {})) if (typeof value === 'string') out[key.toLowerCase()] = value
  return out
}

function originAllowed(origin: string | undefined, hosts: readonly string[]): boolean {
  if (!origin || !hosts.length) return true // Browsers without JavaScript may send none; the other checks still apply.
  try {
    return hosts.includes(new URL(origin).hostname.toLowerCase())
  } catch {
    return false
  }
}

/** The visitor's address: CloudFront's own header first, as visitors cannot set it. */
export function clientAddress(event: FunctionUrlEvent, headers: Record<string, string>): string {
  const viewer = headers['cloudfront-viewer-address']
  if (viewer) {
    const colon = viewer.lastIndexOf(':')
    return colon > 0 ? viewer.slice(0, colon) : viewer
  }
  const forwarded = headers['x-forwarded-for']?.split(',')[0]?.trim()
  return forwarded || event.requestContext?.http?.sourceIp || 'unknown'
}

export function reference(now: Date): string {
  const alphabet = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ'
  const code = Array.from(randomBytes(6), (b) => alphabet[b % 36]).join('')
  return `RFQ-${now.toISOString().slice(0, 10).replace(/-/g, '')}-${code}`
}

async function readForm(event: FunctionUrlEvent, contentType: string | undefined): Promise<FormData> {
  if (!contentType || !/^(?:multipart\/form-data|application\/x-www-form-urlencoded)/i.test(contentType)) {
    throw new Error('Unsupported content type')
  }
  const body = new Uint8Array(Buffer.from(event.body ?? '', event.isBase64Encoded ? 'base64' : 'utf8'))
  return new Request('https://enquiry.invalid/', { method: 'POST', headers: { 'content-type': contentType }, body }).formData()
}

// ---------- Email ----------

/** An RFC 2047 encoded header value, folded into words of at most 45 bytes. */
export function encodeHeader(text: string): string {
  if (!/[^\x20-\x7E]/.test(text)) return text
  const words: string[] = []
  let chunk = ''
  for (const char of text) {
    if (Buffer.byteLength(chunk + char) > 45) {
      words.push(chunk)
      chunk = ''
    }
    chunk += char
  }
  if (chunk) words.push(chunk)
  return words.map((w) => `=?UTF-8?B?${Buffer.from(w).toString('base64')}?=`).join('\r\n ')
}

const base64Lines = (bytes: Uint8Array | string) =>
  (Buffer.from(bytes).toString('base64').match(/.{1,76}/g) ?? []).join('\r\n')

export function buildRawEmail(message: {
  fromName: string
  from: string
  to: string[]
  replyTo: string
  subject: string
  text: string
  html: string
  reference: string
  date: Date
  attachment: { filename: string; contentType: string; bytes: Uint8Array } | null
}): Uint8Array {
  const boundary = (kind: string) => `${kind}-${randomBytes(12).toString('hex')}`
  const mixed = boundary('mixed')
  const alt = boundary('alt')
  const oneLine = (text: string) => text.replace(/[\r\n]+/g, ' ')
  const lines = [
    `From: ${encodeHeader(oneLine(message.fromName))} <${message.from}>`,
    `To: ${message.to.join(', ')}`,
    `Reply-To: ${oneLine(message.replyTo).slice(0, 254)}`,
    `Subject: ${encodeHeader(oneLine(message.subject))}`,
    `Date: ${message.date.toUTCString()}`,
    'MIME-Version: 1.0',
    `X-Enquiry-Reference: ${message.reference}`,
    `Content-Type: multipart/mixed; boundary="${mixed}"`,
    '',
    `--${mixed}`,
    `Content-Type: multipart/alternative; boundary="${alt}"`,
    '',
    `--${alt}`,
    'Content-Type: text/plain; charset=UTF-8',
    'Content-Transfer-Encoding: base64',
    '',
    base64Lines(message.text),
    `--${alt}`,
    'Content-Type: text/html; charset=UTF-8',
    'Content-Transfer-Encoding: base64',
    '',
    base64Lines(message.html),
    `--${alt}--`,
  ]
  if (message.attachment) {
    const { filename, contentType, bytes } = message.attachment
    lines.push(
      `--${mixed}`,
      `Content-Type: ${contentType}; name="${filename}"`,
      `Content-Disposition: attachment; filename="${filename}"`,
      'Content-Transfer-Encoding: base64',
      '',
      base64Lines(bytes),
    )
  }
  lines.push(`--${mixed}--`, '')
  return new Uint8Array(Buffer.from(lines.join('\r\n')))
}

// ---------- Answer ----------

const escapeHtml = (text: string) =>
  text.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c] ?? c)

/** The page a browser without JavaScript gets after posting the form. */
export function resultPage(state: EnquiryState): string {
  let title = 'Enquiry not sent'
  let body = ''
  const call = `<a href="tel:${phone.e164}">${escapeHtml(phone.display)}</a>`
  switch (state.status) {
    case 'sent':
      title = 'Enquiry sent'
      body = `<p>Your reference is <strong>${escapeHtml(state.reference)}</strong>. We will reply to <strong>${escapeHtml(state.email)}</strong>. If you do not hear from us, call ${call} and quote the reference.</p>`
      break
    case 'invalid':
      title = 'Check your enquiry'
      body = `<p>Go back to the form, correct these and send it again:</p><ul>${Object.values(state.errors)
        .map((message) => `<li>${escapeHtml(String(message))}</li>`)
        .join('')}</ul>${state.hadDrawing ? '<p>Attach the drawing again: browsers clear the file when you go back.</p>' : ''}`
      break
    case 'unavailable':
      body = `<p>Online enquiries are not working at the moment. Email <a href="mailto:${company.email}">${company.email}</a> with the drawing attached, or call ${call}.</p>`
      break
    case 'failed':
    case 'rejected':
    case 'rate_limited':
      body = `<p>${escapeHtml(state.message)}</p>`
      break
    case 'idle':
      break
  }
  return `<!doctype html><html lang="en-IN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex"><title>${escapeHtml(title)} | Rotadyne Precision Engineering</title><style>body{margin:0;background:#f3f2ee;color:#1c1e21;font:18px/1.55 system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif}main{max-width:40rem;margin:0 auto;padding:4rem 1.25rem}h1{font-weight:400;font-size:2.4rem;line-height:1.1;margin:0 0 1.5rem}a{color:inherit}li{margin:.4rem 0}.actions{margin-top:2rem;display:flex;gap:1.5rem;flex-wrap:wrap}.button{background:#d8222a;color:#fff;padding:.75rem 1.25rem;text-decoration:none;font-weight:600}</style></head><body><main><h1>${escapeHtml(title)}</h1>${body}<p class="actions"><a class="button" href="/contact">Back to the enquiry form</a><a href="/">Rotadyne home page</a></p></main></body></html>`
}

function respond(state: EnquiryState, json: boolean, statusCode = 200): FunctionUrlResult {
  return json
    ? {
        statusCode,
        headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' },
        body: JSON.stringify(state),
      }
    : { statusCode, headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' }, body: resultPage(state) }
}

const errorText = (error: unknown) => (error instanceof Error ? `${error.name}: ${error.message}` : String(error))

// ---------- The handler ----------

export function createHandler(services: EnquiryServices) {
  const log = services.log ?? console
  const clock = services.now ?? (() => new Date())

  return async function handle(event: FunctionUrlEvent): Promise<FunctionUrlResult> {
    const headers = lowerKeys(event.headers)
    const json = (headers.accept ?? '').includes('application/json')
    const method = (event.requestContext?.http?.method ?? 'POST').toUpperCase()
    if (method !== 'POST') return { statusCode: 303, headers: { location: '/contact', 'cache-control': 'no-store' }, body: '' }

    const { site, email } = services
    if (site.originSecret && headers['x-origin-verify'] !== site.originSecret) {
      return { statusCode: 403, headers: { 'content-type': 'text/plain; charset=utf-8' }, body: 'Forbidden' }
    }

    // Automated or foreign submissions: answer without detail and send nothing.
    const rejected: EnquiryState = { status: 'rejected', message: `This enquiry could not be sent. ${contactLine}` }
    if (!originAllowed(headers.origin, site.hosts)) return respond(rejected, json)

    let form: FormData
    try {
      form = await readForm(event, headers['content-type'])
    } catch {
      return respond(rejected, json)
    }
    if (honeypotTripped(form.get(HONEYPOT_FIELD)) || tooFast(form.get(ELAPSED_FIELD))) return respond(rejected, json)

    const fields = readFields((name) => form.get(name))
    const errors: FieldErrors = validateFields(fields)
    const upload = form.get('drawing')
    const drawing = await checkDrawing(upload instanceof File ? upload : null)
    if (drawing && !drawing.ok) errors.drawing = drawing.error
    if (Object.keys(errors).length) {
      return respond({ status: 'invalid', errors, values: fields, hadDrawing: Boolean(drawing) }, json)
    }

    // Count only enquiries that would be sent, so correcting mistakes never locks anyone out.
    // If the count cannot be kept, the enquiry still goes through.
    const now = clock()
    const client = createHash('sha256').update(clientAddress(event, headers)).digest('hex').slice(0, 32)
    for (const window of WINDOWS) {
      let allowed = true
      try {
        allowed = await services.count(client, window.limit, window.seconds, now)
      } catch (error) {
        log.error('[enquiry] Rate limit unavailable:', errorText(error))
      }
      if (!allowed) {
        return respond(
          {
            status: 'rate_limited',
            message: `Too many enquiries have come from this connection in a short time. Wait ten minutes and send it again, or ${contactLine.toLowerCase()}`,
          },
          json,
          429,
        )
      }
    }

    if (!email) return respond({ status: 'unavailable', values: fields }, json)

    const ref = reference(now)
    const folder = `enquiries/${now.toISOString().slice(0, 7)}/${ref}`
    const attachment = drawing && drawing.ok ? drawing : null

    let stored: StoredDrawing | null = null
    if (attachment) {
      const key = `${folder}/${attachment.name}`
      try {
        await services.store(key, attachment.bytes, attachment.contentType)
        stored = { pathname: key, where: email.storage }
      } catch (error) {
        // The private copy is a second copy: the drawing still travels with the email.
        log.error('[enquiry] Could not store the drawing:', errorText(error))
      }
    }

    const mail = composeEmail(fields, ref, attachment ? { name: attachment.name, size: attachment.bytes.length } : null, stored)
    const raw = buildRawEmail({
      fromName: email.fromName,
      from: email.from,
      to: email.to,
      replyTo: fields.email,
      subject: mail.subject,
      text: mail.text,
      html: mail.html,
      reference: ref,
      date: now,
      attachment: attachment ? { filename: attachment.name, contentType: attachment.contentType, bytes: attachment.bytes } : null,
    })

    let outcome: 'sent' | 'not_set_up' | 'failed' = 'sent'
    try {
      await services.send(raw, email.from, email.to)
    } catch (error) {
      outcome = error instanceof Error && NOT_SET_UP.has(error.name) ? 'not_set_up' : 'failed'
      log.error(`[enquiry] Email delivery failed for ${ref}:`, errorText(error))
    }

    const record = { ...fields, reference: ref, received: now.toISOString(), emailed: outcome === 'sent', drawing: stored?.pathname ?? null }
    try {
      await services.store(`${folder}/enquiry.json`, new Uint8Array(Buffer.from(JSON.stringify(record, null, 2))), 'application/json')
    } catch (error) {
      log.error(`[enquiry] Could not keep a copy of ${ref}:`, errorText(error))
    }

    if (outcome === 'not_set_up') return respond({ status: 'unavailable', values: fields }, json)
    if (outcome === 'failed') {
      return respond(
        {
          status: 'failed',
          values: fields,
          message: `The enquiry could not be delivered just now. Try again in a few minutes, or ${contactLine.toLowerCase()}`,
        },
        json,
      )
    }
    log.info(`[enquiry] Sent ${ref}${attachment ? ' with drawing' : ''}`)
    return respond({ status: 'sent', reference: ref, email: fields.email }, json)
  }
}
