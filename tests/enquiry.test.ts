import { strict as assert } from 'node:assert'
import { describe, it } from 'node:test'
import { composeEmail, missingDeliveryConfig } from '../src/lib/enquiry/deliver.ts'
import { checkDrawing, MAX_DRAWING_BYTES, safeFileName } from '../src/lib/enquiry/drawing.ts'
import { clientAddress, honeypotTripped, rateLimited, resetRateLimits, tooFast } from '../src/lib/enquiry/protect.ts'
import { clean, readFields, validateFields, type EnquiryFields } from '../src/lib/enquiry/schema.ts'
import { drawingLink, signPath, verifyPath } from '../src/lib/enquiry/signing.ts'

const good: EnquiryFields = {
  name: 'Asha Kulkarni',
  company: 'Example Pumps Pvt. Ltd.',
  email: 'asha@example.com',
  phone: '+91 20 1234 5678',
  part: 'Pump drive shaft, drawing 4471-B',
  material: 'EN19',
  quantity: '1,000 to 10,000 a year',
  notes: 'Induction hardened journals. PPAP level 3.',
}

const text = (s: string) => new TextEncoder().encode(s)

describe('enquiry fields', () => {
  it('accepts a complete enquiry', () => {
    assert.deepEqual(validateFields(good), {})
  })

  it('requires name, company, email and part', () => {
    const errors = validateFields({ ...good, name: '', company: ' ', email: '', part: '' })
    assert.ok(errors.name && errors.company && errors.email && errors.part)
  })

  it('rejects malformed email and phone numbers, and accepts an empty phone', () => {
    assert.ok(validateFields({ ...good, email: 'asha@' }).email)
    assert.ok(validateFields({ ...good, email: 'a b@example.com' }).email)
    assert.ok(validateFields({ ...good, phone: 'call me' }).phone)
    assert.ok(validateFields({ ...good, phone: '12' }).phone)
    assert.equal(validateFields({ ...good, phone: '' }).phone, undefined)
  })

  it('only accepts listed quantities', () => {
    assert.ok(validateFields({ ...good, quantity: 'a million' }).quantity)
    assert.equal(validateFields({ ...good, quantity: '' }).quantity, undefined)
  })

  it('limits links in the notes and forbids them in the name', () => {
    const links = 'see https://a.example https://b.example https://c.example https://d.example'
    assert.ok(validateFields({ ...good, notes: links }).notes)
    assert.ok(validateFields({ ...good, name: 'http://spam.example' }).name)
  })

  it('cleans control characters and collapses single-line whitespace', () => {
    assert.equal(clean('  Asha\u0000\n Kulkarni '), 'Asha Kulkarni')
    assert.equal(clean('line one\r\nline two', true), 'line one\nline two')
    const fields = readFields((name) => ({ email: '  ASHA@Example.COM ' })[name as 'email'])
    assert.equal(fields.email, 'asha@example.com')
  })
})

describe('drawing uploads', () => {
  it('accepts files whose signature matches the extension', async () => {
    const cases: [string, Uint8Array<ArrayBuffer>][] = [
      ['part.pdf', text('%PDF-1.7\n...')],
      ['part.png', new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0])],
      ['part.jpg', new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 0])],
      ['shaft.step', text('ISO-10303-21;\nHEADER;')],
      ['shaft.stp', text('\uFEFFISO-10303-21;\nHEADER;')],
      ['shaft.dxf', text('  0\r\nSECTION\r\n  2\r\nHEADER')],
      ['shaft.dwg', text('AC1032\u0000\u0000')],
      ['shaft.igs', text(`${'Start section'.padEnd(72, ' ')}S      1\n`)],
    ]
    for (const [name, bytes] of cases) {
      const result = await checkDrawing(new File([bytes], name))
      assert.ok(result && result.ok, `${name} should be accepted`)
    }
  })

  it('refuses renamed, unknown and oversized files', async () => {
    const renamed = await checkDrawing(new File([new Uint8Array([0x89, 0x50, 0x4e, 0x47])], 'drawing.pdf'))
    assert.ok(renamed && !renamed.ok)
    const unknown = await checkDrawing(new File([text('MZ')], 'setup.exe'))
    assert.ok(unknown && !unknown.ok)
    const big = new Uint8Array(MAX_DRAWING_BYTES + 1)
    big.set(text('%PDF-1.7'))
    const oversized = await checkDrawing(new File([big], 'large.pdf'))
    assert.ok(oversized && !oversized.ok && /4\sMB/.test(oversized.error))
  })

  it('treats an empty file input as no drawing', async () => {
    assert.equal(await checkDrawing(new File([], '')), null)
    assert.equal(await checkDrawing(null), null)
  })

  it('makes file names safe for storage paths', () => {
    assert.equal(safeFileName('../../etc/passwd.pdf'), 'passwd.pdf')
    assert.equal(safeFileName('C:\\Drawings\\Shaft <rev B>.STEP'), 'Shaft-_rev-B.step')
    assert.equal(safeFileName('.pdf'), 'drawing.pdf')
  })
})

describe('signed drawing links', () => {
  const secret = 'test-secret-for-signing'
  const path = 'enquiries/2026-10-28/RFQ-20261028-ABC123-shaft.pdf'

  it('verifies a valid link and rejects tampering', () => {
    const exp = Date.now() + 60_000
    const sig = signPath(path, exp, secret)
    assert.equal(verifyPath(path, exp, sig, secret), 'ok')
    assert.equal(verifyPath(path, exp + 1, sig, secret), 'invalid')
    assert.equal(verifyPath(`${path}x`, exp, sig, secret), 'invalid')
    assert.equal(verifyPath(path, exp, sig, 'other-secret'), 'invalid')
  })

  it('expires, and refuses paths outside the enquiries folder', () => {
    const past = Date.now() - 1
    assert.equal(verifyPath(path, past, signPath(path, past, secret), secret), 'expired')
    const other = 'private/other.pdf'
    const exp = Date.now() + 60_000
    assert.equal(verifyPath(other, exp, signPath(other, exp, secret), secret), 'invalid')
  })

  it('builds a link that verifies', () => {
    const link = new URL(drawingLink('https://example.com/', path, secret))
    const result = verifyPath(
      link.searchParams.get('path') ?? '',
      Number(link.searchParams.get('exp')),
      link.searchParams.get('sig') ?? '',
      secret,
    )
    assert.equal(link.pathname, '/api/drawings')
    assert.equal(result, 'ok')
  })
})

describe('abuse protection', () => {
  it('trips the honeypot only when it is filled', () => {
    assert.equal(honeypotTripped(''), false)
    assert.equal(honeypotTripped(null), false)
    assert.equal(honeypotTripped('https://spam.example'), true)
  })

  it('refuses forms filled faster than a person can type, or left open for days', () => {
    assert.equal(tooFast('500'), true)
    assert.equal(tooFast('-20000'), true)
    assert.equal(tooFast('10000'), false)
    assert.equal(tooFast(String(3 * 24 * 60 * 60 * 1000)), true)
    assert.equal(tooFast('not a time'), true)
    assert.equal(tooFast(''), false)
    assert.equal(tooFast(null), false)
  })

  it('allows five enquiries per address in ten minutes', () => {
    resetRateLimits()
    const now = 2_000_000_000
    for (let i = 0; i < 5; i++) assert.equal(rateLimited('203.0.113.9', now + i), false)
    assert.equal(rateLimited('203.0.113.9', now + 10), true)
    assert.equal(rateLimited('198.51.100.4', now + 10), false)
    assert.equal(rateLimited('203.0.113.9', now + 11 * 60 * 1000), false)
  })

  it('reads the client address from proxy headers', () => {
    assert.equal(clientAddress(new Headers({ 'x-forwarded-for': '203.0.113.9, 10.0.0.1' })), '203.0.113.9')
    assert.equal(clientAddress(new Headers({ 'x-real-ip': '198.51.100.4' })), '198.51.100.4')
    assert.equal(clientAddress(new Headers()), 'unknown')
  })
})

describe('enquiry email', () => {
  it('escapes HTML and keeps the subject to one line', () => {
    const message = composeEmail(
      { ...good, company: 'Evil <script>alert(1)</script>\r\nBcc: x@y.z', notes: '<b>bold</b>' },
      'RFQ-20261028-ABC123',
      null,
      null,
    )
    assert.ok(!message.html.includes('<script>'))
    assert.ok(message.html.includes('&lt;b&gt;bold&lt;/b&gt;'))
    assert.ok(!/[\r\n]/.test(message.subject))
    assert.ok(message.text.includes('RFQ-20261028-ABC123'))
  })

  it('names the settings that are missing', () => {
    assert.deepEqual(missingDeliveryConfig({ RESEND_API_KEY: 're_x' } as unknown as NodeJS.ProcessEnv), [
      'ENQUIRY_TO_EMAIL',
      'ENQUIRY_FROM_EMAIL',
    ])
  })
})
