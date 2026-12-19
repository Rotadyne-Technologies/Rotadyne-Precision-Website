import type { Metadata, Viewport } from 'next'
import { Archivo } from 'next/font/google'
import { certification, company, siteUrl } from '@/lib/site'
import { ActionBar } from '@/ui/action-bar'
import { GlassLight } from '@/ui/glass/glass'
import { MotionController } from '@/ui/motion-controller'
import { RevealObserver } from '@/ui/reveal-observer'
import { SiteFooter } from '@/ui/site-footer'
import { SiteHeader } from '@/ui/site-header'
import './globals.css'

const archivo = Archivo({
  subsets: ['latin'],
  axes: ['wdth'],
  display: 'swap',
  variable: '--font-archivo',
})

const description =
  'Precision machined components and subassemblies, diesel engine shafts and fuel-injection parts, made to drawing in Miraj, India, since 1967. IATF 16949:2016 certified.'

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: 'Rotadyne Precision Engineering',
    template: '%s | Rotadyne Precision Engineering',
  },
  description,
  applicationName: 'Rotadyne Precision Engineering',
  openGraph: {
    type: 'website',
    siteName: 'Rotadyne Precision Engineering',
    locale: 'en_IN',
    url: '/',
    title: 'Rotadyne Precision Engineering',
    description,
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Rotadyne Precision Engineering',
    description,
  },
  formatDetection: { telephone: false, email: false, address: false },
}

export const viewport: Viewport = {
  themeColor: '#f3f2ee',
  colorScheme: 'light',
}

const organisation = {
  '@context': 'https://schema.org',
  '@type': 'Organization',
  name: company.brand,
  legalName: company.legalName,
  url: siteUrl,
  email: company.email,
  telephone: company.phones.map((p) => p.e164),
  foundingDate: company.incorporatedOn,
  founder: { '@type': 'Person', name: company.founder },
  address: {
    '@type': 'PostalAddress',
    streetAddress: company.address.street,
    addressLocality: company.address.locality,
    addressRegion: company.address.region,
    postalCode: company.address.postalCode,
    addressCountry: company.address.countryCode,
  },
  location: [
    {
      '@type': 'Place',
      name: 'Works, Unit 2',
      hasMap: company.unit2.mapsUrl,
      address: {
        '@type': 'PostalAddress',
        streetAddress: company.unit2.street,
        addressLocality: company.unit2.locality,
        addressRegion: company.address.region,
        postalCode: company.unit2.postalCode,
        addressCountry: company.address.countryCode,
      },
    },
    {
      '@type': 'Place',
      name: 'Business development office',
      hasMap: company.businessOffice.mapsUrl,
      telephone: company.businessOffice.phones.map((p) => p.e164),
      address: {
        '@type': 'PostalAddress',
        streetAddress: company.businessOffice.street,
        addressLocality: company.businessOffice.city,
        addressRegion: company.address.region,
        postalCode: company.businessOffice.postalCode,
        addressCountry: company.address.countryCode,
      },
    },
  ],
  hasCredential: [certification.primary.standard, ...certification.also.map((c) => c.standard)].map((name) => ({
    '@type': 'EducationalOccupationalCredential',
    credentialCategory: 'certification',
    name,
    recognizedBy: { '@type': 'Organization', name: certification.body },
  })),
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-IN" className={archivo.variable} data-scroll-behavior="smooth">
      <body>
        <a href="#main" className="skip-link">
          Skip to content
        </a>
        <SiteHeader />
        {children}
        <SiteFooter />
        <ActionBar />
        <RevealObserver />
        <MotionController />
        <GlassLight />
        <script
          type="application/ld+json"
          // JSON-LD is built from the site's own constants; escape "<" so it cannot close the tag.
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organisation).replace(/</g, '\\u003c') }}
        />
      </body>
    </html>
  )
}
