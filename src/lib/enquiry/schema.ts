/**
 * Enquiry fields and their validation. Pure functions with no server or browser
 * dependencies, so the form can check input before sending and the server can
 * check it again.
 */

export const QUANTITIES = [
  'Samples or prototypes',
  'Up to 1,000 a year',
  '1,000 to 10,000 a year',
  '10,000 to 50,000 a year',
  'More than 50,000 a year',
  'Not sure yet',
] as const

export const LIMITS = {
  name: 120,
  company: 160,
  email: 254,
  phone: 32,
  part: 200,
  material: 120,
  notes: 3000,
  links: 3,
} as const

export type EnquiryFields = {
  name: string
  company: string
  email: string
  phone: string
  part: string
  material: string
  quantity: string
  notes: string
}

export type FieldName = keyof EnquiryFields | 'drawing'
export type FieldErrors = Partial<Record<FieldName, string>>

export const FIELD_ORDER: readonly FieldName[] = [
  'name',
  'company',
  'email',
  'phone',
  'part',
  'material',
  'quantity',
  'drawing',
  'notes',
]

const CONTROL = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g
const URL_PATTERN = /\b(?:https?:\/\/|www\.)\S+/gi
const EMAIL_PATTERN = /^[^\s@<>()[\]\\,;:"]{1,64}@[^\s@<>()[\]\\,;:"]+\.[A-Za-z]{2,}$/
const PHONE_PATTERN = /^[+()\-.\s0-9]{7,32}$/

/** Trims, removes control characters and, for single-line fields, newlines. */
export function clean(value: unknown, multiline = false): string {
  if (typeof value !== 'string') return ''
  let text = value.replace(CONTROL, '')
  text = multiline ? text.replace(/\r\n?/g, '\n') : text.replace(/\s+/g, ' ')
  return text.trim()
}

export function readFields(get: (name: string) => unknown): EnquiryFields {
  return {
    name: clean(get('name')),
    company: clean(get('company')),
    email: clean(get('email')).toLowerCase(),
    phone: clean(get('phone')),
    part: clean(get('part')),
    material: clean(get('material')),
    quantity: clean(get('quantity')),
    notes: clean(get('notes'), true),
  }
}

function countLinks(text: string): number {
  return text.match(URL_PATTERN)?.length ?? 0
}

export function validateFields(f: EnquiryFields): FieldErrors {
  const errors: FieldErrors = {}

  if (f.name.length < 2) errors.name = 'Enter your name.'
  else if (f.name.length > LIMITS.name) errors.name = `Shorten your name to ${LIMITS.name} characters or fewer.`
  else if (countLinks(f.name)) errors.name = 'Enter your name without a web address.'

  if (f.company.length < 2) errors.company = 'Enter your company’s name.'
  else if (f.company.length > LIMITS.company) errors.company = `Shorten the company name to ${LIMITS.company} characters or fewer.`

  if (!f.email) errors.email = 'Enter your email address so we can reply.'
  else if (f.email.length > LIMITS.email || !EMAIL_PATTERN.test(f.email))
    errors.email = 'Enter an email address in the format name@company.com.'

  if (f.phone) {
    const digits = f.phone.replace(/\D/g, '').length
    if (!PHONE_PATTERN.test(f.phone) || digits < 7 || digits > 15)
      errors.phone = 'Enter a phone number with country code, for example +91 233 221 1550, or leave it empty.'
  }

  if (f.part.length < 2) errors.part = 'Describe the part: its name, number or what it does.'
  else if (f.part.length > LIMITS.part) errors.part = `Shorten this to ${LIMITS.part} characters or fewer, and add detail in the notes.`

  if (f.material.length > LIMITS.material) errors.material = `Shorten the material to ${LIMITS.material} characters or fewer.`

  if (f.quantity && !(QUANTITIES as readonly string[]).includes(f.quantity)) errors.quantity = 'Choose a quantity from the list.'

  if (f.notes.length > LIMITS.notes) errors.notes = `Shorten the notes to ${LIMITS.notes} characters or fewer.`
  else if (countLinks(f.notes) > LIMITS.links) errors.notes = `Include no more than ${LIMITS.links} web links in the notes.`

  return errors
}

export function firstError(errors: FieldErrors): FieldName | undefined {
  return FIELD_ORDER.find((name) => errors[name])
}
