/**
 * Page content shared between the home page and the inner pages.
 * Sources for each statement are listed in CONTENT.md; most come from Rotadyne's
 * company presentation of September 2026.
 */

import { company, machineFigures } from './site'

export type FeatureKey = 'centres' | 'turning' | 'hobbing' | 'milling' | 'grinding' | 'inspection'

export type Operation = {
  id: string
  feature: FeatureKey
  name: string
  /** Machine types the company lists for this work. */
  machines: string
  /** What the operation produces on a shaft. */
  makes: string
  /** Why it matters, or how the result is controlled. */
  note: string
}

/** The route of a stepped shaft through the works, in the order the work is done. */
export const operations: readonly Operation[] = [
  {
    id: 'op-centring',
    feature: 'centres',
    name: 'Cutting and centring',
    machines: 'Automatic band saws; automatic facing and centring machines',
    makes: 'Blanks cut to length, with both ends faced and centre-drilled',
    note: 'The centre holes become the datum for every operation that follows, so turned and ground diameters run true to one another.',
  },
  {
    id: 'op-turning',
    feature: 'turning',
    name: 'CNC turning',
    machines: 'High-precision CNC turning machines',
    makes: 'Diameters, shoulders, grooves, chamfers and threads',
    note: 'Diameters that are ground later are turned with a small allowance left for the grinder.',
  },
  {
    id: 'op-hobbing',
    feature: 'hobbing',
    name: 'Hobbing',
    machines: 'Gear hobbing machine',
    makes: 'Splines and gear forms',
    note: 'The hob generates the tooth form along the shaft in one continuous cut.',
  },
  {
    id: 'op-milling',
    feature: 'milling',
    name: 'Milling and drilling',
    machines: 'Vertical machining centres and drilling machines',
    makes: 'Keyways, flats, slots and cross holes',
    note: 'Keyways, flats and cross holes are located from the same centres, so they line up with the turned and ground diameters.',
  },
  {
    id: 'op-grinding',
    feature: 'grinding',
    name: 'Cylindrical grinding',
    machines: 'Fully automatic CNC cylindrical grinders with pick-and-place loading',
    makes: 'Bearing journals and other close-tolerance diameters',
    note: 'Non-contact in-process gauges measure each part on the machine and feed online SPC.',
  },
  {
    id: 'op-inspection',
    feature: 'inspection',
    name: 'Inspection and release',
    machines: 'A separate quality section',
    makes: 'Parts released finished and ready to assemble',
    note: 'Every component must pass two quality checks before it is released as OK.',
  },
]

export type PhotoKey =
  | 'shopMachinists'
  | 'shopBenches'
  | 'shopTurningBay'
  | 'grinder'
  | 'vmc'
  | 'qualityCmm'
  | 'qualityContracer'
  | 'qualityLab'
  | 'qualityArea'
  | 'labMetallurgical'
  | 'officeBuilding'
  | 'partEngineShaft'
  | 'partFuelConnector'
  | 'partMicroscope'
  | 'partSubassembly'
  | 'partTopMount'
  | 'partHousing'
  | 'partShockRods'
  | 'partPumpShaft'
  | 'partSplineShaft'
  | 'partBldc'
  | 'partInjectorNut'
  | 'partFuelManifold'
  | 'partFlange'

export type ComponentFamily = {
  id: string
  name: string
  summary: string
  detail: string
  features: readonly string[]
  photo: PhotoKey
  photoAlt: string
}

export const componentFamilies: readonly ComponentFamily[] = [
  {
    id: 'engine-shafts',
    name: 'Diesel engine shafts',
    summary: 'Stepped shafts, toughened and induction hardened, then threaded, milled and ground to drawing.',
    detail:
      'Shafts are toughened and induction hardened, drilled and tapped, threaded, flat or spline milled, then ground on their journals.',
    features: [
      'Ground diameters to 13 µm, and to 5 µm where the drawing asks',
      'Diameters concentric within 50 µm',
      'Keyway centreline within 76 µm of the shaft axis',
      'Surface finish of 0.4 µm Ra on ground diameters',
    ],
    photo: 'partEngineShaft',
    photoAlt: 'A finished stepped shaft with a threaded end and a cross hole',
  },
  {
    id: 'fuel-injection',
    name: 'Fuel-injection system components',
    summary: 'Injector components, fuel manifolds and fuel connectors, supplied ready to assemble.',
    detail:
      'Threads are cut to standard, with flat and slot milling, precision boring, and nitriding through approved partners, as the part requires.',
    features: ['Injector components', 'Fuel manifolds', 'Fuel connectors', 'Threads conforming to standards'],
    photo: 'partFuelConnector',
    photoAlt: 'A machined fuel connector block with two ports',
  },
  {
    id: 'turned',
    name: 'Precision turned components',
    summary: 'Small, accurate parts in steel, stainless steel, aluminium and brass, including motor and microscope parts.',
    detail:
      'Turned on CNC turning centres and sliding-head lathes, with all GD&T held within 10 µm on motor and microscope components.',
    features: [
      '54-tooth internal broaching in a 10 mm bore',
      'Fine threads such as M14 × 0.5',
      '0.5 mm cross knurling',
      'Hard black anodising and chemical nickel plating, through approved partners',
    ],
    photo: 'partMicroscope',
    photoAlt: 'Precision components in stainless steel, black anodised aluminium and brass',
  },
  {
    id: 'machined',
    name: 'Machined components and subassemblies',
    summary: 'Aluminium suspension parts and subassemblies, machined castings, flanges and plates.',
    detail:
      'Aluminium parts are machined on 4th-axis VMCs, anodised through approved surface-treatment partners, and assembled on Rotadyne’s own assembly line. Castings, flanges and plates are machined in CI, SG iron and steel.',
    features: [
      '4th-axis VMC machining',
      'Anodising and black anodising, through approved partners',
      'In-house assembly line',
      'Machined CI and SG iron castings',
    ],
    photo: 'partSubassembly',
    photoAlt: 'A black anodised aluminium suspension subassembly with three studs',
  },
]

/** More parts from the company presentation, shown as a photo gallery. */
export const products: readonly { photo: PhotoKey; name: string; note: string }[] = [
  { photo: 'partTopMount', name: 'Aluminium suspension top mount', note: 'Machined on a 4th-axis VMC, then anodised' },
  { photo: 'partHousing', name: 'Aluminium suspension housing', note: 'Critical machined part, anodised' },
  { photo: 'partShockRods', name: 'Shock absorber rods', note: 'For automotive suspension' },
  {
    photo: 'partPumpShaft',
    name: 'Gear pump drive shaft',
    note: '8 µm total tolerance; roundness and straightness under 1.5 µm',
  },
  { photo: 'partSplineShaft', name: 'Shaft with an internal spline', note: 'Induction hardened inside and out' },
  { photo: 'partBldc', name: 'BLDC motor component', note: '54-tooth internal broach in a 10 mm bore; hard black anodised' },
  { photo: 'partInjectorNut', name: 'Injector component', note: 'Threads to standard, slot milled and nitrided' },
  { photo: 'partFuelManifold', name: 'Fuel manifold', note: 'Ported block, machined to drawing' },
]

/** Applications named in the company presentation. */
export const applications = [
  'Diesel engines',
  'Hydraulic gear pumps, fuel pumps and water pumps',
  'Fuel-injection systems',
  'Automotive suspension',
  'Brushless DC and miniature motors',
  'Microscopes',
] as const

/** Tolerances and sizes the company presentation reports as achieved. */
export const figures: readonly { value: string; label: string }[] = [
  { value: '±0.0025 mm', label: 'Grinding tolerance achieved' },
  { value: '±0.005 mm', label: 'Turning tolerance achieved' },
  { value: 'Under 1.5 µm', label: 'Roundness and straightness, gear pump drive shafts' },
  { value: '0.4 µm Ra', label: 'Surface finish, ground engine shaft diameters' },
  { value: '10 µm', label: 'All GD&T, motor and microscope components' },
  { value: '4 g to 98 kg', label: 'Finished part weight, smallest to largest' },
]

export type Machine = { name: string; capacity: string; count?: number }

/** The machining facilities listed in the company presentation. */
export const machines: readonly Machine[] = [
  { name: 'CNC turning centres', capacity: 'Turning up to Ø 343 mm (13.5 in), 508 mm (20 in) long', count: machineFigures.cncTurning },
  {
    name: `Vertical machining centres, ${machineFigures.vmcFourthAxis} with a 4th axis`,
    capacity: 'Table 889 × 610 mm; travel 813 × 457 × 508 mm',
    count: machineFigures.vmc,
  },
  {
    name: 'CNC 3-axis cylindrical grinders, with in-process gauging',
    capacity: 'Centre height 127 mm; 813 mm between centres',
    count: 3,
  },
  {
    name: 'Hydraulic cylindrical grinder, auto-cycle with micro-feed',
    capacity: 'Centre height 203 mm; 813 mm between centres',
    count: 1,
  },
  { name: 'Surface grinder', capacity: 'Table 356 × 610 mm', count: 1 },
  { name: 'Sliding-head CNC lathes, Tsugami and Citizen, with bar feeders', capacity: 'Bar up to 20 and 25 mm', count: 2 },
  { name: 'Gear hobbing machine, for external splines', capacity: 'Up to Ø 350 mm, module 4', count: 1 },
  { name: 'Deep-hole drilling machine', capacity: 'Holes Ø 2 to 8 mm in parts up to 400 mm long', count: 1 },
  { name: 'Internal broaching machine', capacity: 'Internal splines and teeth', count: 1 },
  { name: 'Milling machines', capacity: 'Table traverse 610 × 305 mm', count: 3 },
  { name: 'Flat and slot milling machines', capacity: 'Special-purpose, for shaft families', count: 2 },
  { name: 'Centre lathes', capacity: 'Various sizes', count: 6 },
  { name: 'Radial and pillar drilling machines', capacity: 'Various capacities', count: 4 },
  { name: 'Band saws', capacity: 'Various capacities', count: 3 },
  { name: 'Automatic facing and centring machines', capacity: 'Both shaft ends faced and centre-drilled', count: 1 },
]

export const processes = [
  'Turning, including sliding-head turning',
  'Milling, including 4th-axis VMC work',
  'Cylindrical, angular and surface grinding',
  'Gear hobbing and internal broaching',
  'Drilling, tapping and deep-hole drilling',
  'Threading, knurling and honing',
] as const

/**
 * Heat treatment and finishes parts are supplied with, as listed in the company presentation.
 * They are done by approved suppliers, not in-house (December 2026 review).
 */
export const finishes = [
  'Annealing and normalising',
  'Toughening',
  'Induction hardening',
  'Case hardening',
  'Nitriding',
  'Electroplating and hard chrome plating',
  'Passivation',
  'Anodising',
] as const

/** Inspection and testing equipment in use (December 2026 review). */
export const inspection: readonly { name: string; detail: string }[] = [
  { name: 'CMM', detail: 'Coord3 Ares, 700 × 700 × 500 mm, Renishaw MH20i' },
  { name: 'Contour measuring', detail: 'Mitutoyo Contracer CV-2100 M' },
  { name: 'Vision measuring', detail: 'Two, automatic 3-axis' },
  { name: 'Shadow projector', detail: '20×, with a computer interface' },
  { name: 'Surface roughness', detail: 'Skidded and skidless (Mitutoyo)' },
  { name: 'Height masters', detail: 'Electronica 2D' },
  { name: 'Air gauges', detail: '0.0005 mm least count' },
  { name: 'Hardness', detail: 'Superficial hardness tester' },
  { name: 'Crack detection', detail: 'Two Magnaflux machines, with demagnetising' },
  { name: 'Cleanliness', detail: 'In-house Millipore testing lab, with ultrasonic cleaning' },
  { name: 'Metallurgical', detail: 'In-house lab: micro-Vickers hardness tester, microscope, mould making machine' },
  { name: 'Part marking', detail: 'Two laser markers and a pneumatic marker' },
]

/** The two in-house labs, shown side by side on Inspection facilities. */
export const labs = [
  {
    id: 'metallurgical',
    name: 'Metallurgical testing lab',
    text: 'Micro-Vickers hardness tester, microscope and mould making machine, for microstructure and case-depth checks.',
  },
  {
    id: 'millipore',
    name: 'Millipore testing lab',
    text: 'Component cleanliness testing by filtration and weighing, with ultrasonic cleaning.',
  },
] as const

/** What a new buyer can expect, from enquiry to series supply. */
export const supplyRoute = [
  {
    title: 'Enquiry and drawing',
    text: 'Send the drawing, material and annual quantity. Drawings are kept confidential, and we sign an NDA on request.',
  },
  {
    title: 'Feasibility and quote',
    text: 'Engineering reviews the process route and tolerances, then quotes by email.',
  },
  { title: 'Samples and approval', text: 'Samples with full dimensional and material reports, PPAP where required.' },
  { title: 'Series supply', text: 'Batch production with in-process SPC and two checks before every dispatch.' },
] as const

/** The works in Miraj, from the company presentation. */
export const works: readonly { label: string; value: string }[] = [
  { label: 'Shop floor', value: '30,000 sq ft' },
  { label: 'Office building', value: '4,000 sq ft' },
  {
    label: 'Company land',
    value: '170,000 sq ft, with five more factory buildings of 10,000 sq ft each ready for expansion',
  },
  { label: 'People', value: company.people },
]

export type ValueKey = 'integrity' | 'inclusion' | 'proactive' | 'improvement' | 'teamwork'

/** Vision, mission and values, from the company presentation, in the order Rotadyne asked for. */
export const vision =
  'To be the preferred precision machining partner for customers in India and around the world.'

export const mission = {
  statement:
    'To give every customer precision machined components of unmatched quality, delivered on time, at the best market price.',
  points: [
    { title: 'Quality', text: 'On par with global engineering standards.' },
    { title: 'Delivery', text: 'On time, so customers can run leaner supply chains and carry less inventory.' },
    { title: 'Price', text: 'The best market price.' },
  ],
} as const

export const values: readonly { id: ValueKey; name: string; text: string }[] = [
  {
    id: 'integrity',
    name: 'Integrity and excellence',
    text: 'Growth earned with integrity, and excellence in every part we make.',
  },
  {
    id: 'inclusion',
    name: 'Inclusion and responsibility',
    text: 'Room for everyone, and care for our social and environmental responsibilities.',
  },
  { id: 'proactive', name: 'Being proactive', text: 'Acting ahead of problems, not after them.' },
  {
    id: 'improvement',
    name: 'Continuous improvement',
    text: 'Shorter cycle times, poka-yoke fixtures that fit a part only the right way, and quicker set-ups.',
  },
  {
    id: 'teamwork',
    name: 'Teamwork and collaboration',
    text: 'Working as one team, with each other and with our customers.',
  },
]

/** Corporate social responsibility, from the company presentation. */
export const responsibility = [
  'Health check-up camps for employees and their families, held regularly',
  'Free cataract surgery for employees’ family members',
  'Free secondary, higher-secondary and graduate education for employees’ daughters, including fees, books and materials',
  'A cancer awareness and detection camp for employees in January 2026',
] as const

export const directors = [
  {
    name: 'Sourabh Marathe',
    role: 'CEO and Managing Director',
    bio: 'Electronics and telecommunications engineer, with a master’s degree in telecommunications and finance from Southern Methodist University, Dallas.',
    expertise: 'Business development and marketing, project management, process design, supply chain management and finance.',
  },
  {
    name: 'Chandrashekhar Marathe',
    role: 'Director',
    bio: 'Electronics engineer with a master’s degree in industrial engineering from Lehigh University, where he spent eight years as a research engineer. More than 30 years in manufacturing, including lean manufacturing at Colfax Corporation’s plants in India and China.',
    expertise: 'Lean manufacturing, process and fixture design, special-purpose machine design, and productivity improvement.',
  },
] as const
