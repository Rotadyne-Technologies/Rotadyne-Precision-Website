import type { NextConfig } from 'next'
import { withBotId } from 'botid/next/config'

/**
 * Three ways to run the site:
 * - Vercel (default): a Next.js server, the enquiry form as a Server Action, image optimisation.
 * - cPanel (DEPLOY_TARGET=cpanel, see `npm run build:cpanel`): plain files for any Apache host.
 *   The form posts to enquiry.php instead; .htaccess takes over redirects and headers.
 * - AWS (DEPLOY_TARGET=aws, see `npm run build:aws`): the same plain files, served by CloudFront
 *   from S3. The form posts to /api/enquiry (a Lambda function); a CloudFront Function takes over
 *   redirects and clean addresses (aws/viewer-request.js).
 */
const staticExport = process.env.DEPLOY_TARGET === 'cpanel' || process.env.DEPLOY_TARGET === 'aws'

// Security headers for every route. Vercel adds HSTS on its own domains.
const securityHeaders = [
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
  {
    key: 'Permissions-Policy',
    value: 'camera=(), microphone=(), geolocation=(), payment=(), usb=()',
  },
]

const vercelConfig: NextConfig = {
  poweredByHeader: false,
  reactStrictMode: true,
  // Files named *.vercel.ts are routes that need the Vercel server (the drawing download link).
  pageExtensions: ['vercel.ts', 'tsx', 'ts'],
  experimental: {
    serverActions: {
      // The enquiry form accepts one drawing of up to 4 MB. Vercel functions
      // accept request bodies up to 4.5 MB, so keep this just under that.
      bodySizeLimit: '4.5mb',
    },
  },
  async headers() {
    return [{ source: '/:path*', headers: securityHeaders }]
  },
  async redirects() {
    return [
      { source: '/rfq', destination: '/contact', permanent: true },
      { source: '/request-a-quote', destination: '/contact', permanent: true },
      // Pages of the previous rotadynetools.com site (the cPanel build has the same map in .htaccess).
      { source: '/home', destination: '/', permanent: true },
      { source: '/address', destination: '/contact', permanent: true },
      { source: '/career', destination: '/careers', permanent: true },
      ...['company_profile', 'profile', 'corporate', 'organizational_chart', 'client', 'safety'].map((p) => ({
        source: `/${p}`,
        destination: '/about',
        permanent: true,
      })),
      ...['certification', 'Qty_Engineering_Plant', 'Qty_Automotive_Plant', 'quality'].map((p) => ({
        source: `/${p}`,
        destination: '/inspection-facilities',
        permanent: true,
      })),
      ...['infrastructure', 'Infa_Engineering_Plant', 'Infa_Automotive_Plant'].map((p) => ({
        source: `/${p}`,
        destination: '/machining-facilities',
        permanent: true,
      })),
      { source: '/enginecomponents', destination: '/components#engine-shafts', permanent: true },
      { source: '/fuelinjectorparts', destination: '/components#fuel-injection', permanent: true },
      { source: '/mIcroscope', destination: '/components#turned', permanent: true },
      { source: '/gallery', destination: '/components#gallery-title', permanent: true },
      ...['marineengine', 'printingmachines', 'pumpcomponent', 'shock_absorber', 'valvecomponets'].map((p) => ({
        source: `/${p}`,
        destination: '/components',
        permanent: true,
      })),
    ]
  },
}

const staticConfig: NextConfig = {
  poweredByHeader: false,
  reactStrictMode: true,
  output: 'export',
  // The photographs are already sized and compressed for the web; a static host cannot resize them.
  images: { unoptimized: true },
  pageExtensions: ['tsx', 'ts'],
  turbopack: {
    // The form sends to enquiry.php (cPanel) or /api/enquiry (AWS) rather than to a Server Action.
    resolveAlias: { '@/app/contact/submit': './src/app/contact/submit.static.ts' },
  },
}

// withBotId adds the rewrites Vercel BotID needs for its client challenge.
export default staticExport ? staticConfig : withBotId(vercelConfig)
