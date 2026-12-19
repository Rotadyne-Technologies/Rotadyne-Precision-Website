import type { MetadataRoute } from 'next'
import { siteUrl } from '@/lib/site'

// Built once with the site, so it also works as a plain file on a static host.
export const dynamic = 'force-static'

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = [
    '',
    '/capabilities',
    '/components',
    '/machining-facilities',
    '/inspection-facilities',
    '/about',
    '/careers',
    '/contact',
    '/privacy',
  ]
  const priority: Record<string, number> = { '': 1, '/contact': 0.9, '/careers': 0.5, '/privacy': 0.2 }
  return pages.map((path) => ({
    url: `${siteUrl}${path}`,
    // Job listings come and go, so the careers page is checked as often as the home page.
    changeFrequency: path === '' || path === '/careers' ? 'monthly' : 'yearly',
    priority: priority[path] ?? 0.7,
  }))
}
