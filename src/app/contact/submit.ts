import { submitEnquiry } from './actions'
import type { EnquiryState } from './state'

/**
 * How the enquiry form is sent. On Vercel: the Server Action, which also handles browsers
 * without JavaScript. The static build for cPanel swaps this module for submit.static.ts
 * (see next.config.ts), which posts to enquiry.php.
 */
export const submit: (previous: EnquiryState, form: FormData) => Promise<EnquiryState> = submitEnquiry

/** The address a browser without JavaScript posts to; null when the Server Action takes care of it. */
export const endpoint: string | null = null
