'use server'

import { headers } from 'next/headers'
import { company, siteUrl } from '@/lib/site'
import { composeEmail, deliveryConfig, missingDeliveryConfig, sendEnquiryEmail, storeDrawing } from '@/lib/enquiry/deliver'
import { checkDrawing } from '@/lib/enquiry/drawing'
import {
  ELAPSED_FIELD,
  HONEYPOT_FIELD,
  clientAddress,
  honeypotTripped,
  isBot,
  rateLimited,
  tooFast,
} from '@/lib/enquiry/protect'
import { readFields, validateFields, type EnquiryFields, type FieldErrors } from '@/lib/enquiry/schema'
import { drawingLink } from '@/lib/enquiry/signing'
import type { EnquiryState } from './state'

const contactLine = `Email ${company.email} or call ${company.phones[0].display}.`

function reference(now = new Date()) {
  const day = now.toISOString().slice(0, 10).replace(/-/g, '')
  const random = crypto.getRandomValues(new Uint32Array(1))[0]!.toString(36).toUpperCase().padStart(6, '0').slice(-6)
  return `RFQ-${day}-${random}`
}

function values(fields: EnquiryFields): Partial<EnquiryFields> {
  return fields
}

export async function submitEnquiry(_previous: EnquiryState, form: FormData): Promise<EnquiryState> {
  const requestHeaders = await headers()

  // Automated submissions: answer without detail and send nothing.
  if (honeypotTripped(form.get(HONEYPOT_FIELD)) || tooFast(form.get(ELAPSED_FIELD))) {
    return { status: 'rejected', message: `This enquiry could not be sent. ${contactLine}` }
  }
  if (await isBot()) {
    return { status: 'rejected', message: `This enquiry could not be sent. ${contactLine}` }
  }

  const fields = readFields((name) => form.get(name))
  const errors: FieldErrors = validateFields(fields)

  const upload = form.get('drawing')
  const drawing = await checkDrawing(upload instanceof File ? upload : null)
  if (drawing && !drawing.ok) errors.drawing = drawing.error
  if (Object.keys(errors).length) {
    return { status: 'invalid', errors, values: values(fields), hadDrawing: Boolean(drawing) }
  }

  // Count only enquiries that would be sent, so correcting mistakes never locks anyone out.
  if (rateLimited(clientAddress(requestHeaders))) {
    return {
      status: 'rate_limited',
      message: `Too many enquiries have come from this connection in a short time. Wait ten minutes and send it again, or ${contactLine.toLowerCase()}`,
    }
  }

  const config = deliveryConfig()
  if (!config) {
    console.error(`[enquiry] Delivery is not configured. Missing: ${missingDeliveryConfig().join(', ')}`)
    return { status: 'unavailable', values: values(fields) }
  }

  const ref = reference()
  const attachment = drawing && drawing.ok ? { filename: drawing.name, contentType: drawing.contentType, bytes: drawing.bytes } : null

  let stored = null
  if (attachment) {
    try {
      const secret = process.env.DRAWING_LINK_SECRET
      stored = await storeDrawing(ref, attachment, (pathname) => (secret ? drawingLink(siteUrl, pathname, secret) : undefined))
    } catch (error) {
      // Storage is a second copy: the drawing still travels with the email.
      console.error('[enquiry] Could not store the drawing:', error instanceof Error ? error.message : error)
    }
  }

  const message = composeEmail(fields, ref, attachment ? { name: attachment.filename, size: attachment.bytes.length } : null, stored)
  const sent = await sendEnquiryEmail(config, message, fields.email, ref, attachment)
  if (!sent.ok) {
    console.error(`[enquiry] Email delivery failed (${sent.status}): ${sent.detail}`)
    return {
      status: 'failed',
      values: values(fields),
      message: `The enquiry could not be delivered just now. Try again in a few minutes, or ${contactLine.toLowerCase()}`,
    }
  }

  console.info(`[enquiry] Sent ${ref}${attachment ? ' with drawing' : ''}`)
  return { status: 'sent', reference: ref, email: fields.email }
}
