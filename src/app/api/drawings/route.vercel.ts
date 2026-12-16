import { verifyPath } from '@/lib/enquiry/signing'

/**
 * Serves a privately stored drawing to whoever holds a valid, unexpired signed link
 * from the enquiry email. Nothing here is public: without the signature the file cannot be read.
 */
export async function GET(request: Request) {
  const secret = process.env.DRAWING_LINK_SECRET
  if (!secret || !process.env.BLOB_READ_WRITE_TOKEN) {
    return new Response('Not found', { status: 404 })
  }

  const url = new URL(request.url)
  const pathname = url.searchParams.get('path') ?? ''
  const expires = Number(url.searchParams.get('exp'))
  const signature = url.searchParams.get('sig') ?? ''

  const check = verifyPath(pathname, expires, signature, secret)
  if (check === 'expired') {
    return new Response('This download link has expired. Ask for the drawing again.', { status: 410 })
  }
  if (check !== 'ok') {
    return new Response('Not found', { status: 404 })
  }

  const { get } = await import('@vercel/blob')
  const result = await get(pathname, { access: 'private', useCache: false }).catch(() => null)
  if (!result || result.statusCode !== 200) {
    return new Response('Not found', { status: 404 })
  }

  const filename = pathname.split('/').pop()?.replace(/[^A-Za-z0-9._-]/g, '_') ?? 'drawing'
  return new Response(result.stream, {
    headers: {
      'Content-Type': result.blob.contentType || 'application/octet-stream',
      'Content-Disposition': `attachment; filename="${filename}"`,
      'Cache-Control': 'private, no-store',
      'X-Robots-Tag': 'noindex, nofollow',
      'X-Content-Type-Options': 'nosniff',
    },
  })
}
