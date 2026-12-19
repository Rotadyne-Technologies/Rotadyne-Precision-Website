/**
 * Company facts used across the site.
 *
 * Every value here comes from a public source, or from Rotadyne, as listed in CONTENT.md,
 * which also lists the items Rotadyne still needs to confirm before launch.
 */

const fallbackUrl = 'https://rotadynetools.com'

function resolveSiteUrl(): string {
  const explicit = process.env.NEXT_PUBLIC_SITE_URL
  if (explicit) return explicit.replace(/\/$/, '')
  const vercelProduction = process.env.VERCEL_PROJECT_PRODUCTION_URL
  if (vercelProduction) return `https://${vercelProduction}`
  return fallbackUrl
}

export const siteUrl = resolveSiteUrl()

export const company = {
  brand: 'Rotadyne Precision Engineering',
  shortName: 'Rotadyne',
  legalName: 'Rotadyne Precision Engineering Private Limited',
  legalNameShort: 'Rotadyne Precision Engineering Pvt. Ltd.',
  cin: 'U28932MH1968PTC013963',
  /** The year Rotadyne gives as its establishment; the company was registered on 18 March 1968. */
  establishedYear: 1967,
  incorporatedOn: '1968-03-18',
  incorporatedYear: 1968,
  founder: 'Govind Marathe',
  group: 'Marathe Group of Companies',
  /** People at Rotadyne, as Rotadyne gives it (December 2026 review). */
  people: 'Around 200',
  address: {
    street: 'Plot Nos. 1–4, Govindraoji Marathe Industrial Estate',
    locality: 'Miraj',
    district: 'Sangli',
    region: 'Maharashtra',
    postalCode: '416410',
    country: 'India',
    countryCode: 'IN',
  },
  phones: [
    { display: '+91 233 221 1550', e164: '+912332211550' },
    { display: '+91 233 221 1551', e164: '+912332211551' },
  ],
  email: 'info@rotadynetools.com',
  /** The second works, added in the December 2026 review. */
  unit2: {
    lines: ['Plot No. B-3, MIDC Miraj', 'Sangli 416410', 'Maharashtra, India'],
    street: 'Plot No. B-3, MIDC Miraj',
    locality: 'Miraj',
    postalCode: '416410',
    mapsUrl:
      'https://www.google.com/maps/search/?api=1&query=' +
      encodeURIComponent('Rotadyne Precision Engineering, Plot No. B-3, MIDC Miraj, Sangli 416410'),
  },
  /** Business development office, from the company presentation. */
  businessOffice: {
    city: 'Pune',
    lines: ['726/3, near Awale Petrol Pump', 'Warje (Malwadi), Pune 411058', 'Maharashtra, India'],
    street: '726/3, near Awale Petrol Pump, Warje (Malwadi)',
    postalCode: '411058',
    mapsUrl:
      'https://www.google.com/maps/search/?api=1&query=' +
      encodeURIComponent('726/3, near Awale Petrol Pump, Warje Malwadi, Pune 411058'),
    phones: [
      { display: '+91 73919 66440', e164: '+917391966440' },
      { display: '+91 95271 46300', e164: '+919527146300' },
    ],
  },
  mapsUrl:
    'https://www.google.com/maps/search/?api=1&query=' +
    encodeURIComponent('Govindraoji Marathe Industrial Estate, Miraj, Maharashtra 416410'),
} as const

export const certification = {
  body: 'DQS',
  registerUrl:
    'https://www.dqsglobal.com/en/customer-database/rotadyne-precision-engineering-private-limited',
  primary: {
    standard: 'IATF 16949:2016',
    reference: '50256195',
    scope: 'Manufacture of precision machined components and subassembly',
  },
  also: [{ standard: 'ISO 9001:2015' }],
} as const

export const materials = [
  'Alloy and nitriding steels',
  'Stainless and special steels',
  'Aluminium bar, extrusions and die castings',
  'Brass and copper',
  'CI and SG iron castings',
  'Forgings',
  'Stainless investment castings',
  'Seamless tube',
] as const

/** Sectors named on the company's current website. */
export const sectors = ['Automotive', 'Industrial', 'Marine'] as const

export type NavItem = {
  href: string
  label: string
  /** Pages shown in a small menu under this item; href is then the first of them. */
  children?: readonly { href: string; label: string; note: string }[]
}

export const facilities = [
  {
    href: '/machining-facilities',
    label: 'Machining facilities',
    note: 'Machines, the shop floor, the subassembly line and both units',
  },
  {
    href: '/inspection-facilities',
    label: 'Inspection facilities',
    note: 'IATF 16949 certificate, inspection equipment and our own labs',
  },
] as const

export const navigation: readonly NavItem[] = [
  { href: '/capabilities', label: 'Capabilities' },
  { href: '/components', label: 'Components' },
  { href: '/machining-facilities', label: 'Facilities', children: facilities },
  { href: '/about', label: 'About' },
  { href: '/careers', label: 'Careers' },
]

/** Every page in the menus, with the Facilities pages listed one by one. */
export const navigationPages: readonly { href: string; label: string }[] = navigation.flatMap((item) =>
  item.children ? item.children.map(({ href, label }) => ({ href, label })) : [{ href: item.href, label: item.label }],
)

export const primaryAction = { href: '/contact', label: 'Request a Quote' } as const

export function formatAddress(separator = ', '): string {
  const a = company.address
  return [a.street, `${a.locality} ${a.postalCode}`, a.region, a.country].join(separator)
}

/** Whole years since the year Rotadyne was established. */
export function yearsSinceEstablished(now = new Date()): number {
  return now.getFullYear() - company.establishedYear
}

export function yearsSinceIncorporation(now = new Date()): number {
  const incorporated = new Date(company.incorporatedOn)
  let years = now.getFullYear() - incorporated.getFullYear()
  const anniversaryPassed =
    now.getMonth() > incorporated.getMonth() ||
    (now.getMonth() === incorporated.getMonth() && now.getDate() >= incorporated.getDate())
  if (!anniversaryPassed) years -= 1
  return years
}

/** Machine counts, set here once and shown on every page (December 2026 review). */
export const machineFigures = {
  cncTurning: 20,
  vmc: 8,
  /** Of the VMCs, those with a 4th axis. */
  vmcFourthAxis: 5,
  /** All machines in-house, as Rotadyne states it. */
  total: '60+',
} as const

/** Industries served, from the applications named on the Components page. */
export const industries = [
  'Diesel engines',
  'Fuel-injection systems',
  'Hydraulic, fuel and water pumps',
  'Automotive suspension',
  'BLDC and miniature motors',
  'Microscopes and instruments',
  'Marine',
] as const

/** Supply locations, as stated by Rotadyne (October 2026). */
export const supply = {
  india: [
    { place: 'Pune', note: 'Maharashtra' },
    { place: 'Aurangabad', note: 'Chhatrapati Sambhajinagar, Maharashtra' },
  ],
  export: [{ place: 'USA' }, { place: 'Germany' }],
} as const

/** Getting to the works. Road distances from Miraj are approximate. */
export const travel = {
  airports: [
    { name: 'Kolhapur Airport', code: 'KLH', road: 'about 45 km', note: 'Domestic flights' },
    { name: 'Belagavi Airport', code: 'IXG', road: 'about 125 km', note: 'Domestic flights' },
    { name: 'Pune Airport', code: 'PNQ', road: 'about 245 km', note: 'Flights across India' },
    {
      name: 'Chhatrapati Shivaji Maharaj International Airport, Mumbai',
      code: 'BOM',
      road: 'about 380 km',
      note: 'International flights',
    },
  ],
  rail: { name: 'Miraj Junction railway station', code: 'MRJ' },
} as const
