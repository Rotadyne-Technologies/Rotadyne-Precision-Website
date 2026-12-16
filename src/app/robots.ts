import type { MetadataRoute } from 'next'
import { siteUrl } from '@/lib/site'

// Built once with the site, so it also works as a plain file on a static host.
export const dynamic = 'force-static'

export default function robots(): MetadataRoute.Robots {
  // Preview deployments on Vercel should not be indexed.
  const isPreview = process.env.VERCEL_ENV && process.env.VERCEL_ENV !== 'production'
  return {
    rules: isPreview ? { userAgent: '*', disallow: '/' } : { userAgent: '*', allow: '/', disallow: ['/api/'] },
    sitemap: `${siteUrl}/sitemap.xml`,
  }
}
