import type { Metadata } from 'next'
import Link from 'next/link'
import { depths, photos } from '@/assets/photos'
import { componentFamilies, machines } from '@/lib/content'
import { certification, company, primaryAction, sectors, supply, yearsSinceEstablished } from '@/lib/site'
import { CertificateRecord } from '@/ui/blocks'
import { FamilyDrawing, HeroShaft } from '@/ui/drawing/presets'
import { AngularGrinding } from '@/ui/film/angular-grinding'
import { VideoSlot } from '@/ui/film/video-slot'
import { RegionMap, WorldSupplyMap } from '@/ui/map/supply-map'
import { PageTransition } from '@/ui/page-transition'
import { PhotoSlot } from '@/ui/photo-slot'
import { CompanyValues } from '@/ui/values/company-values'
import s from './home.module.css'

export const metadata: Metadata = {
  title: { absolute: 'Rotadyne Precision Engineering | Engine shafts and fuel-injection parts, Miraj' },
  description:
    'Precision machined components and subassemblies, turned, hobbed and ground to drawing in Miraj, India, since 1967. IATF 16949:2016 and ISO 9001:2015 certified by DQS.',
  alternates: { canonical: '/' },
}

const machineCount = (name: string) => machines.find((m) => m.name.startsWith(name))?.count

/** Set the path of the angular grinding film here once it is in /public/videos. */
const GRINDING_FILM: string | undefined = undefined

export default function HomePage() {
  const years = yearsSinceEstablished()

  return (
    <PageTransition>
      <main id="main" tabIndex={-1}>
        {/* Hero: the proposition on paper, the part on a graphite stage */}
        <section className={s.hero} aria-labelledby="hero-title">
          <div className={s.heroCopy}>
            <h1 id="hero-title" className={`display ${s.heroTitle}`}>
              <span className={s.line}>
                <span>Engine shafts and</span>
              </span>{' '}
              <span className={s.line}>
                <span>fuel-injection parts</span>
              </span>
            </h1>
            <p className={`lead ${s.heroLead}`}>
              Precision components turned, hobbed and ground to your drawing, then inspected and delivered ready to
              assemble. Made in Miraj since {company.establishedYear}.
            </p>
            <div className={s.heroActions}>
              <Link href={primaryAction.href} className="button">
                {primaryAction.label}
              </Link>
              <Link href="/capabilities" className={`link ${s.secondary}`}>
                See capabilities
              </Link>
            </div>
          </div>

          <dl className={s.heroFacts}>
            <div>
              <dt>Certification</dt>
              <dd>
                {certification.primary.standard} and {certification.also[0]?.standard}, by {certification.body}
              </dd>
            </div>
            <div>
              <dt>Works</dt>
              <dd>
                {company.address.locality}, {company.address.region}. Established {company.establishedYear}
              </dd>
            </div>
          </dl>

          <figure className={s.stageFigure}>
            <div className={`${s.stage} glass-stage`}>
              <HeroShaft className={s.stageDrawing} />
            </div>
            <figcaption className={s.stageCaption}>
              Illustration of a stepped engine shaft, with the ground journal marked in red.
            </figcaption>
          </figure>
        </section>

        {/* What Rotadyne does */}
        <section className={`section ${s.intro}`} aria-labelledby="intro-title">
          <div className={`wrap grid ${s.introGrid}`}>
            <div className={s.introText} data-reveal>
              <h2 id="intro-title" className="head">
                Driven by innovation and technology
              </h2>
              <p className="lead">
                We specialise in manufacturing precision machined components and subassemblies, and have been
                dedicated to excellence in precision manufacturing since {company.establishedYear}.
              </p>
              <p>
                We supply finished, inspected parts to{' '}
                {sectors.map((x) => x.toLowerCase()).join(', ').replace(/, ([^,]*)$/, ' and $1')} customers in India
                and abroad.
              </p>
            </div>
            <dl className={s.stats} data-reveal style={{ ['--reveal-i' as string]: 1 }}>
              <div>
                <dt>Years of precision manufacturing</dt>
                <dd>{years}</dd>
              </div>
              <div>
                <dt>People</dt>
                <dd>
                  {company.people.min}
                  <span aria-hidden="true">–</span>
                  <span className="sr-only"> to </span>
                  {company.people.max}
                </dd>
              </div>
              <div>
                <dt>CNC turning centres</dt>
                <dd>{machineCount('CNC turning')}</dd>
              </div>
              <div>
                <dt>Square feet of shop floor</dt>
                <dd>30,000</dd>
              </div>
            </dl>
          </div>
        </section>

        <CompanyValues tone="graphite" id="home-values-title" />

        {/* Angular CNC grinding, with a film */}
        <section className={`section field-surface ${s.grinding}`} aria-labelledby="grinding-title">
          <div className={`wrap grid ${s.grindingGrid}`}>
            <div className={s.grindingText} data-reveal style={{ ['--reveal-i' as string]: 1 }}>
              <h2 id="grinding-title" className="head">
                Angular CNC grinding
              </h2>
              <p className="lead">
                The wheel meets the shaft at an angle, so one plunge grinds a diameter and the shoulder face beside
                it.
              </p>
              <p>
                Grinding both in one set-up keeps the face square to the diameter and saves a second operation. The
                CNC grinders gauge the diameter while they grind, so each part comes off on size.
              </p>
              <dl className={s.grindingFigures}>
                <div>
                  <dt>Grinding tolerance achieved</dt>
                  <dd>±0.0025&nbsp;mm</dd>
                </div>
                <div>
                  <dt>Surface finish on ground diameters</dt>
                  <dd>0.4&nbsp;µm&nbsp;Ra</dd>
                </div>
                <div>
                  <dt>CNC cylindrical grinders with in-process gauging</dt>
                  <dd>{machineCount('CNC 3-axis cylindrical')}</dd>
                </div>
              </dl>
              <Link href="/capabilities" className="link">
                Machines, materials and the tool room
              </Link>
            </div>
            <div className={s.grindingFilm} data-reveal>
              <VideoSlot
                src={GRINDING_FILM}
                label="angular grinding"
                caption={
                  GRINDING_FILM
                    ? 'Angular CNC grinding at the works in Miraj.'
                    : 'Illustration of an angular plunge: the wheel grinds the diameter and the shoulder face together, and the gauge reads the diameter down to size. A film of the operation at Rotadyne will take its place.'
                }
              >
                <AngularGrinding />
              </VideoSlot>
            </div>
          </div>
        </section>

        {/* Component families */}
        <section className="section" aria-labelledby="families-title">
          <div className="wrap">
            <div className={`grid ${s.familiesHead}`} data-reveal>
              <h2 id="families-title" className={`head ${s.familiesTitle}`}>
                What we make
              </h2>
              <p className={`muted ${s.familiesNote}`}>
                Drawings show the kind of part in each family. They are illustrations, not customer parts.
              </p>
            </div>
            <ul className={s.families}>
              {componentFamilies.map((family, index) => (
                <li key={family.id} data-reveal style={{ ['--reveal-i' as string]: index % 2 }}>
                  <Link href={`/components#${family.id}`} className={s.family}>
                    <span className={s.familyName}>{family.name}</span>
                    <span className={s.familySummary}>{family.summary}</span>
                    <span className={s.familyDrawing} aria-hidden="true">
                      <FamilyDrawing family={family.id} />
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Quality and facility evidence */}
        <section className={`section field-graphite on-graphite ${s.quality}`} aria-labelledby="quality-title">
          <div className={`wrap grid ${s.qualityGrid}`}>
            <div className={s.qualityText} data-reveal>
              <h2 id="quality-title" className="head">
                Certified to IATF&nbsp;16949
              </h2>
              <p className="lead">
                The quality management system is certified by {certification.body} to IATF 16949:2016, the
                automotive standard, and to ISO 9001:2015.
              </p>
            </div>

            <div className={s.certificate} data-reveal style={{ ['--reveal-i' as string]: 1 }}>
              <CertificateRecord />
            </div>

            <ul className={`${s.practices} glass`} data-reveal>
              <li>
                <h3>Measured on the machine</h3>
                <p>Non-contact gauges check parts in process and feed online SPC.</p>
              </li>
              <li>
                <h3>Two checks before release</h3>
                <p>Every component must pass two quality checks before it is released as OK.</p>
              </li>
              <li>
                <h3>Its own quality section</h3>
                <p>Inspection has its own area in the works and 12 quality inspectors, apart from production.</p>
              </li>
            </ul>

            <div className={s.facility} data-reveal>
              <PhotoSlot
                src={photos.shopMachinists}
                tone="graphite"
                ratio="4/3"
                live={{ depth: depths.shopMachinists, move: 'push' }}
                sizes="(min-width: 64rem) 50vw, 100vw"
                alt="Machinists checking a part between vertical machining centres at the works in Miraj"
              />
              <div className={s.facilityText}>
                <h3 className={s.facilityTitle}>The works</h3>
                <p>
                  A 30,000&nbsp;sq&nbsp;ft shop floor and a 4,000&nbsp;sq&nbsp;ft office building in Miraj, on
                  170,000&nbsp;sq&nbsp;ft of company land with room to grow. An in-house tool room makes fixtures,
                  jigs, special tooling and special-purpose machines.
                </p>
                <ul className={s.machineList}>
                  <li>{machineCount('CNC turning')} CNC turning centres</li>
                  <li>{machineCount('Vertical machining')} vertical machining centres, 5 with a 4th axis</li>
                  <li>
                    {(machineCount('CNC 3-axis cylindrical') ?? 0) + (machineCount('Hydraulic cylindrical') ?? 0)}{' '}
                    cylindrical grinders, {machineCount('CNC 3-axis cylindrical')} of them CNC with in-process gauging
                  </li>
                  <li>Gear hobbing, internal broaching and deep-hole drilling</li>
                  <li>Sliding-head CNC lathes with bar feeders</li>
                  <li>A CMM, contour and vision measuring machines</li>
                </ul>
                <Link href="/quality" className={`link ${s.facilityLink}`}>
                  Facility and quality system
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* Where the parts go */}
        <section className={`section ${s.supply}`} aria-labelledby="supply-title">
          <div className={`wrap grid ${s.supplyGrid}`}>
            <div className={s.supplyText} data-reveal>
              <h2 id="supply-title" className="head">
                Where our parts go
              </h2>
              <p className="lead">
                From Miraj, Rotadyne supplies manufacturers in Pune and Aurangabad, and exports to customers in the
                USA and Germany.
              </p>
            </div>
            <div className={s.supplyWorld} data-reveal>
              <figure className={s.mapFigure}>
                <WorldSupplyMap />
              </figure>
              <dl className={s.supplyList}>
                <div>
                  <dt>In India</dt>
                  <dd>
                    {supply.india.map((x) => (
                      <span key={x.place}>
                        {x.place} <span className="muted">({x.note})</span>
                      </span>
                    ))}
                  </dd>
                </div>
                <div>
                  <dt>Export</dt>
                  <dd>
                    {supply.export.map((x) => (
                      <span key={x.place}>{x.place}</span>
                    ))}
                  </dd>
                </div>
              </dl>
            </div>
            <figure className={`${s.mapFigure} ${s.supplyRegion}`} data-reveal style={{ ['--reveal-i' as string]: 1 }}>
              <RegionMap />
              <figcaption className={s.mapCaption}>
                Western Maharashtra. Maps show coastlines only.
              </figcaption>
            </figure>
          </div>
        </section>

        {/* History */}
        <section className={`section field-surface ${s.history}`} aria-labelledby="history-title">
          <div className={`wrap grid ${s.historyGrid}`}>
            <p className={`tabular ${s.year}`} aria-hidden="true">
              {company.establishedYear}
            </p>
            <div className={s.historyText} data-reveal>
              <h2 id="history-title" className="head">
                Founded in Miraj
              </h2>
              <p>
                Rotadyne was established in Miraj in {company.establishedYear} by {company.founder}, and incorporated
                on 18&nbsp;March&nbsp;{company.incorporatedYear}. It is part of the {company.group}, and has made
                precision parts for {years} years.
              </p>
              <Link href="/about" className="link">
                About Rotadyne
              </Link>
            </div>
            <PhotoSlot
              className={s.historyPhoto}
              src={photos.officeBuilding}
              ratio="1/1"
              tone="surface"
              sizes="(min-width: 64rem) 22rem, 90vw"
              alt="The office building at the works in Miraj"
            />
          </div>
        </section>

        {/* Enquiry invitation */}
        <section className={`section ${s.enquiry}`} aria-labelledby="enquiry-title">
          <div className={`wrap grid ${s.enquiryGrid}`}>
            <div className={s.enquiryText} data-reveal>
              <h2 id="enquiry-title" className="head">
                Discuss your component
              </h2>
              <p className="lead">
                Send the drawing with the material, the quantity you expect each year and any special requirements.
              </p>
              <div className={s.enquiryActions}>
                <Link href={primaryAction.href} className="button">
                  {primaryAction.label}
                </Link>
                <p className={s.enquiryDirect}>
                  Or call{' '}
                  <a className="link tabular" href={`tel:${company.phones[0].e164}`}>
                    {company.phones[0].display}
                  </a>{' '}
                  or email{' '}
                  <a className="link" href={`mailto:${company.email}`}>
                    {company.email}
                  </a>
                </p>
              </div>
            </div>
            <div className={s.enquiryList} data-reveal style={{ ['--reveal-i' as string]: 1 }}>
              <h3 className={s.listTitle}>A quotation needs</h3>
              <ul className={s.needs}>
                <li>The drawing, as PDF, STEP, IGES, DXF or DWG</li>
                <li>Material grade and any heat treatment or finish</li>
                <li>Expected annual quantity, and batch size if known</li>
                <li>Inspection or documentation requirements</li>
              </ul>
            </div>
          </div>
        </section>
      </main>
    </PageTransition>
  )
}
