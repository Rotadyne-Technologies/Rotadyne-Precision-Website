import type { Metadata } from 'next'
import Link from 'next/link'
import { depths, photos } from '@/assets/photos'
import { directors, responsibility } from '@/lib/content'
import { certification, company, formatAddress, supply } from '@/lib/site'
import { EnquiryBand, IntroFacts, PageIntro } from '@/ui/blocks'
import { RegionMap, WorldSupplyMap } from '@/ui/map/supply-map'
import { PageTransition } from '@/ui/page-transition'
import { PhotoSlot } from '@/ui/photo-slot'
import { CompanyValues } from '@/ui/values/company-values'
import { YearsSince } from '@/ui/current-year'
import s from '../inner.module.css'

export const metadata: Metadata = {
  title: 'About',
  description:
    'Rotadyne Precision Engineering, established in Miraj in 1967 and part of the Marathe Group of Companies, makes precision machined components and subassemblies and exports to the USA and Germany.',
  alternates: { canonical: '/about' },
}

const list = (items: readonly string[]) =>
  items.length > 1 ? `${items.slice(0, -1).join(', ')} and ${items[items.length - 1]}` : (items[0] ?? '')

export default function AboutPage() {
  const builtIn = new Date().getFullYear()
  return (
    <PageTransition>
      <main id="main" tabIndex={-1}>
        <PageIntro
          title="About Rotadyne"
          lead={
            <>
              A precision engineering company in Miraj, established in {company.establishedYear} and part of the{' '}
              {company.group}: <YearsSince builtIn={builtIn} /> years of making parts to drawing.
            </>
          }
          aside={
            <IntroFacts
              facts={[
                { label: 'Established', value: `${company.establishedYear}, in Miraj` },
                { label: 'People', value: company.people },
                { label: 'Supplies', value: 'India and abroad' },
              ]}
            />
          }
        />

        <section className="section field-surface" aria-labelledby="company-title">
          <div className="wrap grid">
            <div className={s.colText} data-reveal>
              <h2 id="company-title" className="head">
                The company
              </h2>
              <p>
                Rotadyne specialises in precision machined components: precision ground shafts, injector assembly
                components, flanges, shafts with external and internal splines, machined CI and SG iron castings and
                machined plates, supplied singly or as subassemblies.
              </p>
              <p>
                The works is in Miraj, 240&nbsp;km south of Pune. The quality management system is certified by{' '}
                {certification.body} to {certification.primary.standard} and {certification.also[0]?.standard}, and
                the company has supplied multinational companies for more than 40 years.
              </p>
              <p>
                It is a professionally managed organisation with experienced, trained staff, run day to day by
                technically qualified directors, and it has plans to grow: five more factory buildings of
                10,000&nbsp;sq&nbsp;ft each stand ready on company land.
              </p>
            </div>
            <dl className={`${s.colAside} ${s.facts}`}>
              <div data-reveal style={{ ['--reveal-i' as string]: 1 }}>
                <dt>Registered company</dt>
                <dd translate="no">{company.legalName}</dd>
              </div>
              <div data-reveal style={{ ['--reveal-i' as string]: 2 }}>
                <dt>CIN</dt>
                <dd className="tabular" translate="no">
                  {company.cin}
                </dd>
              </div>
              <div data-reveal style={{ ['--reveal-i' as string]: 3 }}>
                <dt>Established</dt>
                <dd className="tabular">{company.establishedYear}</dd>
              </div>
              <div data-reveal style={{ ['--reveal-i' as string]: 4 }}>
                <dt>Incorporated</dt>
                <dd className="tabular">18&nbsp;March {company.incorporatedYear}</dd>
              </div>
              <div data-reveal style={{ ['--reveal-i' as string]: 5 }}>
                <dt>Group</dt>
                <dd>{company.group}</dd>
              </div>
              <div data-reveal style={{ ['--reveal-i' as string]: 6 }}>
                <dt>Founder</dt>
                <dd>{company.founder}</dd>
              </div>
              <div data-reveal style={{ ['--reveal-i' as string]: 7 }}>
                <dt>Works, Unit 1</dt>
                <dd>
                  {formatAddress()}{' '}
                  <a className="link" href={company.mapsUrl} target="_blank" rel="noopener noreferrer">
                    Map<span className="sr-only"> of Unit 1 (opens in a new tab)</span>
                  </a>
                </dd>
              </div>
              <div data-reveal style={{ ['--reveal-i' as string]: 8 }}>
                <dt>Works, Unit 2</dt>
                <dd>
                  {company.unit2.lines.join(', ')}{' '}
                  <a className="link" href={company.unit2.mapsUrl} target="_blank" rel="noopener noreferrer">
                    Map<span className="sr-only"> of Unit 2 (opens in a new tab)</span>
                  </a>
                </dd>
              </div>
              <div data-reveal style={{ ['--reveal-i' as string]: 9 }}>
                <dt>Business development office</dt>
                <dd>
                  {company.businessOffice.lines.join(', ')}{' '}
                  <a className="link" href={company.businessOffice.mapsUrl} target="_blank" rel="noopener noreferrer">
                    Map<span className="sr-only"> of the Pune office (opens in a new tab)</span>
                  </a>
                </dd>
              </div>
            </dl>
          </div>
        </section>

        <CompanyValues tone="paper" id="about-values-title" />

        <section className="section" aria-labelledby="reach-title">
          <div className={`wrap ${s.stack}`}>
            <div className={s.split} data-reveal>
              <h2 id="reach-title" className="head">
                Where our parts go
              </h2>
              <p className={s.splitText}>
                From Miraj, Rotadyne supplies manufacturers in{' '}
                {list(supply.india.map((x) => x.place))} in Maharashtra, and exports to customers in the{' '}
                {list(supply.export.map((x) => x.place))}.
              </p>
            </div>
            <div className="grid">
              <figure className={`${s.mapFrame} ${s.worldCol}`} data-reveal>
                <WorldSupplyMap />
              </figure>
              <figure className={`${s.mapFrame} ${s.regionCol}`} data-reveal style={{ ['--reveal-i' as string]: 1 }}>
                <RegionMap />
              </figure>
            </div>
          </div>
        </section>

        <section className="section field-surface" aria-labelledby="responsibility-title">
          <div className="wrap grid">
            <div className={s.colText} data-reveal>
              <h2 id="responsibility-title" className="head">
                Social responsibility
              </h2>
              <p className="lead">Looking after the people who make the parts, and their families.</p>
            </div>
            <ul className={`${s.colAside} ${s.list}`} data-reveal style={{ ['--reveal-i' as string]: 1 }}>
              {responsibility.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        </section>

        <section className="section" aria-labelledby="people-title">
          <div className="wrap grid">
            <div className={s.colTextRight} data-reveal>
              <h2 id="people-title" className="head">
                Leadership
              </h2>
              <p>
                {company.people} people work at Rotadyne. Job openings are listed on the{' '}
                <Link href="/careers" className="link">
                  Careers
                </Link>{' '}
                page.
              </p>
              <div className={s.people}>
                {directors.map((person) => (
                  <article key={person.name} className={s.person}>
                    <h3 className={s.personName}>{person.name}</h3>
                    <p className={s.personRole}>{person.role}</p>
                    <p>{person.bio}</p>
                    <p className="muted">{person.expertise}</p>
                  </article>
                ))}
              </div>
            </div>
            <div className={s.colAsideLeft} data-reveal style={{ ['--reveal-i' as string]: 1 }}>
              <PhotoSlot
                src={photos.shopMachinists}
                ratio="4/3"
                live={{ depth: depths.shopMachinists, move: 'slide' }}
                sizes="(min-width: 64rem) 40vw, 90vw"
                alt="Machinists checking a part between vertical machining centres"
              />
            </div>
          </div>
        </section>

        <EnquiryBand />
      </main>
    </PageTransition>
  )
}
