import { strict as assert } from 'node:assert'
import { readFileSync } from 'node:fs'
import { describe, it } from 'node:test'
import {
  clientAddress,
  createHandler,
  encodeHeader,
  type EnquiryServices,
  type FunctionUrlEvent,
  type FunctionUrlResult,
} from '../aws/enquiry/core.ts'

// ---------- The CloudFront Function (aws/viewer-request.js) ----------

type CfQuery = Record<string, { value: string; multiValue?: { value: string }[] }>
type CfRequest = { uri: string; headers: Record<string, { value: string }>; querystring: CfQuery }
type CfResponse = { statusCode: number; headers: Record<string, { value: string }> }

const viewerCode = readFileSync(new URL('../aws/viewer-request.js', import.meta.url), 'utf8')
const viewerRequest = new Function(`${viewerCode}\nreturn handler`)() as (event: { request: CfRequest }) => CfRequest | CfResponse

function visit(uri: string, host = 'rotadyneprecision.com', querystring: CfQuery = {}) {
  return viewerRequest({ request: { uri, headers: { host: { value: host } }, querystring } })
}
const servedAs = (uri: string) => {
  const result = visit(uri)
  assert.ok(!('statusCode' in result), `${uri} should be served, not redirected`)
  return result.uri
}
const redirectOf = (uri: string, host?: string, query?: CfQuery) => {
  const result = visit(uri, host, query)
  assert.ok('statusCode' in result, `${uri} should redirect`)
  assert.equal(result.statusCode, 301)
  return result.headers.location?.value
}

describe('CloudFront viewer request', () => {
  it('serves clean addresses from their .html files', () => {
    assert.equal(servedAs('/'), '/index.html')
    assert.equal(servedAs('/about'), '/about.html')
    assert.equal(servedAs('/careers'), '/careers.html')
  })

  it('leaves files alone', () => {
    assert.equal(servedAs('/about.txt'), '/about.txt')
    assert.equal(servedAs('/about/__next.about.__PAGE__.txt'), '/about/__next.about.__PAGE__.txt')
    assert.equal(servedAs('/_next/static/chunks/app.js'), '/_next/static/chunks/app.js')
    assert.equal(servedAs('/opengraph-image'), '/opengraph-image')
    assert.equal(servedAs('/robots.txt'), '/robots.txt')
  })

  it('serves www and the bare domain alike', () => {
    const www = visit('/contact', 'www.rotadyneprecision.com')
    assert.ok(!('statusCode' in www), 'www should be served, not redirected')
    assert.equal(www.uri, '/contact.html')
  })

  it('drops a trailing slash', () => {
    assert.equal(redirectOf('/about/'), '/about')
    assert.equal(redirectOf('/capabilities//'), '/capabilities')
  })

  it('sends the old site’s addresses to the nearest new page', () => {
    assert.equal(redirectOf('/career'), '/careers')
    assert.equal(redirectOf('/career.php'), '/careers')
    assert.equal(redirectOf('/Qty_Engineering_Plant'), '/inspection-facilities')
    assert.equal(redirectOf('/Infa_Automotive_Plant'), '/machining-facilities')
    assert.equal(redirectOf('/quality'), '/inspection-facilities')
    assert.equal(redirectOf('/quality/'), '/inspection-facilities')
    assert.equal(redirectOf('/company_profile.html'), '/about')
    assert.equal(redirectOf('/rfq'), '/contact')
    assert.equal(redirectOf('/enginecomponents.php', undefined, { a: { value: '1' } }), '/components?a=1#engine-shafts')
    assert.equal(redirectOf('/index3.html'), '/')
    assert.equal(redirectOf('/anything-else.php'), '/')
  })
})

// ---------- The enquiry function (aws/enquiry/core.ts) ----------

const SECRET = 'cloudfront-only'

function setup(overrides: Partial<EnquiryServices> = {}) {
  const sent: { raw: string; from: string; to: string[] }[] = []
  const stored: { key: string; body: Uint8Array; contentType: string }[] = []
  const counts = new Map<string, number>()
  const services: EnquiryServices = {
    site: { hosts: ['rotadyneprecision.com', 'www.rotadyneprecision.com'], originSecret: SECRET },
    email: { to: ['info@rotadynetools.com'], from: 'info@rotadynetools.com', fromName: 'Rotadyne Website', storage: 'the test bucket' },
    async count(key, limit, windowSeconds) {
      const k = `${key}#${windowSeconds}`
      const n = counts.get(k) ?? 0
      if (n >= limit) return false
      counts.set(k, n + 1)
      return true
    },
    async store(key, body, contentType) {
      stored.push({ key, body, contentType })
    },
    async send(raw, from, to) {
      sent.push({ raw: Buffer.from(raw).toString('utf8'), from, to })
    },
    log: { info() {}, error() {} },
    now: () => new Date('2026-12-16T10:00:00Z'),
    ...overrides,
  }
  return { handle: createHandler(services), sent, stored }
}

const valid = {
  name: 'Asha Rao',
  company: 'Example Pumps',
  email: 'asha@example.com',
  phone: '',
  part: 'Pump drive shaft',
  material: 'EN19',
  quantity: 'Up to 1,000 a year',
  notes: 'Induction hardened.',
  website: '',
  elapsed: '9000',
}
const pdf = () => new File([Buffer.from('%PDF-1.7\n1 0 obj\n<<>>\nendobj\n')], 'drawing 12.pdf', { type: 'application/pdf' })

async function post(fields: Record<string, string | File>, headers: Record<string, string> = {}): Promise<FunctionUrlEvent> {
  const form = new FormData()
  for (const [key, value] of Object.entries(fields)) form.append(key, value)
  const request = new Request('https://form.invalid/', { method: 'POST', body: form })
  return {
    body: Buffer.from(await request.arrayBuffer()).toString('base64'),
    isBase64Encoded: true,
    headers: {
      'content-type': request.headers.get('content-type') ?? '',
      accept: 'application/json',
      origin: 'https://rotadyneprecision.com',
      'x-origin-verify': SECRET,
      'cloudfront-viewer-address': '203.0.113.7:51234',
      ...headers,
    },
    requestContext: { http: { method: 'POST', sourceIp: '198.51.100.1' } },
  }
}
const state = (result: FunctionUrlResult) => JSON.parse(result.body) as { status: string; [key: string]: unknown }

describe('enquiry function', () => {
  it('emails a valid enquiry with its drawing, from and to the company address, and keeps a copy', async () => {
    const { handle, sent, stored } = setup()
    const result = await handle(await post({ ...valid, drawing: pdf() }))
    const answer = state(result)
    assert.equal(answer.status, 'sent')
    assert.match(String(answer.reference), /^RFQ-20261216-[0-9A-Z]{6}$/)

    assert.equal(sent.length, 1)
    const raw = sent[0]!.raw
    assert.deepEqual(sent[0]!.to, ['info@rotadynetools.com'])
    assert.match(raw, /^From: Rotadyne Website <info@rotadynetools\.com>\r\n/)
    assert.match(raw, /\r\nReply-To: asha@example\.com\r\n/)
    assert.match(raw, new RegExp(`\\r\\nX-Enquiry-Reference: ${answer.reference}\\r\\n`))
    assert.match(raw, /Content-Disposition: attachment; filename="drawing-12\.pdf"/)

    const keys = stored.map((s) => s.key)
    assert.deepEqual(keys, [`enquiries/2026-12/${answer.reference}/drawing-12.pdf`, `enquiries/2026-12/${answer.reference}/enquiry.json`])
    const record = JSON.parse(Buffer.from(stored[1]!.body).toString('utf8'))
    assert.equal(record.emailed, true)
    assert.equal(record.part, 'Pump drive shaft')
  })

  it('returns field errors without sending', async () => {
    const { handle, sent } = setup()
    const answer = state(await handle(await post({ ...valid, name: '', email: 'not-an-email' })))
    assert.equal(answer.status, 'invalid')
    assert.ok((answer.errors as Record<string, string>).name)
    assert.ok((answer.errors as Record<string, string>).email)
    assert.equal(sent.length, 0)
  })

  it('refuses a renamed file', async () => {
    const { handle } = setup()
    const fake = new File([Buffer.from('not a pdf')], 'drawing.pdf', { type: 'application/pdf' })
    const answer = state(await handle(await post({ ...valid, drawing: fake })))
    assert.equal(answer.status, 'invalid')
    assert.match(String((answer.errors as Record<string, string>).drawing), /does not look like a PDF/)
  })

  it('refuses automated and foreign posts without sending', async () => {
    const { handle, sent } = setup()
    assert.equal(state(await handle(await post({ ...valid, website: 'http://spam.example' }))).status, 'rejected')
    assert.equal(state(await handle(await post({ ...valid, elapsed: '300' }))).status, 'rejected')
    assert.equal(state(await handle(await post(valid, { origin: 'https://elsewhere.example' }))).status, 'rejected')
    assert.equal(sent.length, 0)
  })

  it('refuses requests that did not come through CloudFront', async () => {
    const { handle } = setup()
    const result = await handle(await post(valid, { 'x-origin-verify': 'guess' }))
    assert.equal(result.statusCode, 403)
  })

  it('limits enquiries from one connection', async () => {
    const { handle, sent } = setup()
    for (let i = 0; i < 5; i++) assert.equal(state(await handle(await post(valid))).status, 'sent')
    const result = await handle(await post(valid))
    assert.equal(result.statusCode, 429)
    assert.equal(state(result).status, 'rate_limited')
    assert.equal(sent.length, 5)
  })

  it('offers email instead when sending is not set up or not confirmed yet', async () => {
    assert.equal(state(await setup({ email: null }).handle(await post(valid))).status, 'unavailable')

    const unconfirmed = setup({
      async send() {
        throw Object.assign(new Error('Email address is not verified.'), { name: 'MessageRejected' })
      },
    })
    assert.equal(state(await unconfirmed.handle(await post(valid))).status, 'unavailable')
    assert.equal(JSON.parse(Buffer.from(unconfirmed.stored.at(-1)!.body).toString('utf8')).emailed, false)
  })

  it('asks to try again when sending fails for a moment', async () => {
    const { handle } = setup({
      async send() {
        throw Object.assign(new Error('Slow down'), { name: 'TooManyRequestsException' })
      },
    })
    assert.equal(state(await handle(await post(valid))).status, 'failed')
  })

  it('answers browsers without JavaScript with a page', async () => {
    const { handle } = setup()
    const result = await handle(await post(valid, { accept: 'text/html' }))
    assert.match(result.headers['content-type'] ?? '', /^text\/html/)
    assert.match(result.body, /<h1>Enquiry sent<\/h1>/)
    const get = await handle({ requestContext: { http: { method: 'GET' } } })
    assert.equal(get.statusCode, 303)
    assert.equal(get.headers.location, '/contact')
  })

  it('reads the visitor’s address from CloudFront', () => {
    assert.equal(clientAddress({}, { 'cloudfront-viewer-address': '2001:db8::7:443' }), '2001:db8::7')
    assert.equal(clientAddress({}, { 'x-forwarded-for': '192.0.2.4, 10.0.0.1' }), '192.0.2.4')
  })

  it('encodes non-ASCII headers in short words', () => {
    const subject = 'Enquiry RFQ-20261216-ABC123: Ø 343 mm shaft for Pumpenwerk Müller GmbH (Ölpumpen)'
    const encoded = encodeHeader(subject)
    const words = encoded.split('\r\n ')
    assert.ok(words.every((w) => w.length <= 75))
    const decoded = words.map((w) => Buffer.from(w.slice(10, -2), 'base64').toString('utf8')).join('')
    assert.equal(decoded, subject)
    assert.equal(encodeHeader('Plain subject'), 'Plain subject')
  })
})
