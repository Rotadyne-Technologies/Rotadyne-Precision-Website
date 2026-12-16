import type { EnquiryFields, FieldErrors } from '@/lib/enquiry/schema'

export type EnquiryState =
  | { status: 'idle' }
  | { status: 'invalid'; errors: FieldErrors; values: Partial<EnquiryFields>; hadDrawing: boolean }
  | { status: 'unavailable'; values: Partial<EnquiryFields> }
  | { status: 'failed'; values: Partial<EnquiryFields>; message: string }
  | { status: 'rejected'; message: string }
  | { status: 'rate_limited'; message: string }
  | { status: 'sent'; reference: string; email: string }

export const initialEnquiryState: EnquiryState = { status: 'idle' }
