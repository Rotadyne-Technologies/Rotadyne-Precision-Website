import 'server-only'
import type { EnquiryFields } from './schema'

/**
 * Delivery of an enquiry: the drawing is kept in private Vercel Blob storage when it is
 * configured, and the enquiry is emailed to Rotadyne through Resend with the drawing attached.
 */

export type DeliveryConfig = {
  apiKey: string
  apiUrl: string
  to: string[]
  from: string
}

const REQUIRED = ['RESEND_API_KEY', 'ENQUIRY_TO_EMAIL', 'ENQUIRY_FROM_EMAIL'] as const

export function missingDeliveryConfig(env: NodeJS.ProcessEnv = process.env): string[] {
  return REQUIRED.filter((key) => !env[key]?.trim())
}

export function deliveryConfig(env: NodeJS.ProcessEnv = process.env): DeliveryConfig | null {
  if (missingDeliveryConfig(env).length) return null
  return {
    apiKey: env.RESEND_API_KEY!.trim(),
    apiUrl: (env.RESEND_API_URL?.trim() || 'https://api.resend.com').replace(/\/$/, ''),
    to: env.ENQUIRY_TO_EMAIL!.split(',').map((x) => x.trim()).filter(Boolean),
    from: env.ENQUIRY_FROM_EMAIL!.trim(),
  }
}

export type Attachment = { filename: string; contentType: string; bytes: Uint8Array }

/** `where` names the storage in the email; it defaults to the Vercel Blob store. */
export type StoredDrawing = { pathname: string; link?: string; where?: string }

const escapeHtml = (text: string) =>
  text.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c] ?? c)

/** Header values may not contain line breaks; keep them short. */
const headerSafe = (text: string, max = 140) => text.replace(/[\r\n]+/g, ' ').slice(0, max)

export function composeEmail(
  fields: EnquiryFields,
  reference: string,
  drawing: { name: string; size: number } | null,
  stored: StoredDrawing | null,
) {
  const rows: [string, string][] = [
    ['Reference', reference],
    ['Name', fields.name],
    ['Company', fields.company],
    ['Email', fields.email],
    ['Phone', fields.phone || 'Not given'],
    ['Part', fields.part],
    ['Material', fields.material || 'Not given'],
    ['Annual quantity', fields.quantity || 'Not given'],
    [
      'Drawing',
      drawing
        ? `${drawing.name} (${(drawing.size / 1024).toFixed(0)} KB), attached${stored ? ', and stored privately' : ''}`
        : 'None attached',
    ],
  ]
  const notes = fields.notes || 'None'
  const where = stored?.where ?? 'the Vercel Blob store'
  const linkLine = stored?.link
    ? `Download link for the stored drawing (expires in 30 days): ${stored.link}`
    : stored
      ? `Stored drawing: ${stored.pathname} (open it from ${where}).`
      : ''

  const text = [
    `New enquiry from the website.`,
    '',
    ...rows.map(([k, v]) => `${k}: ${v}`),
    '',
    'Notes:',
    notes,
    '',
    linkLine,
    'Reply to this email to answer the enquirer directly.',
  ]
    .filter((line) => line !== undefined)
    .join('\n')

  const html = `<!doctype html><html><body style="font-family:Arial,Helvetica,sans-serif;font-size:15px;color:#1c1e21">
<p>New enquiry from the website.</p>
<table cellpadding="6" cellspacing="0" style="border-collapse:collapse">
${rows.map(([k, v]) => `<tr><td style="color:#545a61;vertical-align:top">${escapeHtml(k)}</td><td>${escapeHtml(v)}</td></tr>`).join('\n')}
</table>
<p style="color:#545a61;margin-bottom:4px">Notes</p>
<p style="white-space:pre-wrap;margin-top:0">${escapeHtml(notes)}</p>
${stored?.link ? `<p><a href="${escapeHtml(stored.link)}">Download the stored drawing</a> (link expires in 30 days)</p>` : ''}
${stored && !stored.link ? `<p>Stored drawing: ${escapeHtml(stored.pathname)} (open it from ${escapeHtml(where)}).</p>` : ''}
<p style="color:#545a61">Reply to this email to answer the enquirer directly.</p>
</body></html>`

  const subject = headerSafe(`Enquiry ${reference}: ${fields.part} (${fields.company})`)
  return { subject, text, html }
}

export async function sendEnquiryEmail(
  config: DeliveryConfig,
  message: { subject: string; text: string; html: string },
  replyTo: string,
  reference: string,
  attachment: Attachment | null,
): Promise<{ ok: true; id: string } | { ok: false; status: number; detail: string }> {
  const body = {
    from: config.from,
    to: config.to,
    reply_to: headerSafe(replyTo, 254),
    subject: message.subject,
    text: message.text,
    html: message.html,
    attachments: attachment
      ? [
          {
            filename: attachment.filename,
            content: Buffer.from(attachment.bytes).toString('base64'),
            content_type: attachment.contentType,
          },
        ]
      : undefined,
    tags: [{ name: 'source', value: 'website_enquiry' }],
  }

  let response: Response
  try {
    response = await fetch(`${config.apiUrl}/emails`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${config.apiKey}`,
        'Content-Type': 'application/json',
        'Idempotency-Key': `enquiry-${reference}`,
      },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(15000),
    })
  } catch (error) {
    return { ok: false, status: 0, detail: error instanceof Error ? error.message : 'network error' }
  }
  if (!response.ok) {
    const detail = await response.text().catch(() => '')
    return { ok: false, status: response.status, detail: detail.slice(0, 500) }
  }
  const data = (await response.json().catch(() => ({}))) as { id?: string }
  return { ok: true, id: data.id ?? '' }
}

/** Keeps the drawing in private Blob storage when a store is connected. Returns null otherwise. */
export async function storeDrawing(
  reference: string,
  attachment: Attachment,
  linkFor: (pathname: string) => string | undefined,
): Promise<StoredDrawing | null> {
  if (!process.env.BLOB_READ_WRITE_TOKEN) return null
  const { put } = await import('@vercel/blob')
  const day = new Date().toISOString().slice(0, 10)
  const result = await put(`enquiries/${day}/${reference}-${attachment.filename}`, Buffer.from(attachment.bytes), {
    access: 'private',
    contentType: attachment.contentType,
    addRandomSuffix: true,
  })
  return { pathname: result.pathname, link: linkFor(result.pathname) }
}
