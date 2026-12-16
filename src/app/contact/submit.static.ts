import type { EnquiryFields } from '@/lib/enquiry/schema'
import { company } from '@/lib/site'
import type { EnquiryState } from './state'

/**
 * How the enquiry form is sent on a static host: to a handler on the same site, which checks
 * the enquiry again and emails it with the drawing. That is enquiry.php on cPanel and
 * /api/enquiry (a Lambda function) on AWS; the build sets NEXT_PUBLIC_ENQUIRY_ENDPOINT.
 * Browsers without JavaScript post the form there directly and get a plain result page.
 */
export const endpoint: string | null = process.env.NEXT_PUBLIC_ENQUIRY_ENDPOINT || '/enquiry.php'

const FIELDS = ['name', 'company', 'email', 'phone', 'part', 'material', 'quantity', 'notes'] as const
const STATUSES = new Set(['invalid', 'unavailable', 'failed', 'rejected', 'rate_limited', 'sent'])

function valuesOf(form: FormData): Partial<EnquiryFields> {
  const values: Partial<EnquiryFields> = {}
  for (const key of FIELDS) {
    const value = form.get(key)
    if (typeof value === 'string') values[key] = value
  }
  return values
}

export async function submit(_previous: EnquiryState, form: FormData): Promise<EnquiryState> {
  try {
    const response = await fetch(endpoint ?? '/enquiry.php', {
      method: 'POST',
      body: form,
      headers: { Accept: 'application/json' },
    })
    const data: unknown = await response.json()
    if (data && typeof data === 'object' && STATUSES.has(String((data as { status?: unknown }).status))) {
      return data as EnquiryState
    }
  } catch {
    // Network trouble or a server error page: say so below.
  }
  return {
    status: 'failed',
    values: valuesOf(form),
    message: `The enquiry could not be delivered just now. Try again in a few minutes, or email ${company.email} or call ${company.phones[0].display}.`,
  }
}
