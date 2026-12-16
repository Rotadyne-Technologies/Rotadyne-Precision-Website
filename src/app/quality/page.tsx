import type { Metadata } from 'next'
import Link from 'next/link'
import { depths, photos } from '@/assets/photos'
import { inspection, reports, works } from '@/lib/content'
import { certification, company } from '@/lib/site'
import { CertificateRecord, EnquiryBand, JumpLinks, PageIntro } from '@/ui/blocks'
import { PageTransition } from '@/ui/page-transition'
import { PhotoSlot } from '@/ui/photo-slot'
import s from '../inner.module.css'

export const metadata: Metadata = {
  title: 'Facility and Quality',
  description:
    'IATF 16949:2016 and ISO 9001:2015 certified by DQS. A CMM, contour and vision measuring machines, crack detection and cleanliness testing, with in-process gauging and online SPC, in Miraj, India.',
  alternates: { canonical: '/quality' },
}

export default function QualityPage() {
  return (
    <PageTransition>
      <main id="main" tabIndex={-1}>
        <PageIntro
          title="Facility and quality"
          lead={`The quality management system is certified by ${certification.body} to IATF 16949:2016 and ISO 9001:2015, for the manufacture of precision machined components and subassembly.`}
          aside={
            <JumpLinks
              links={[
                { href: '#certificate-title', text: 'The certificate' },
                { href: '#control-title', text: 'How parts are controlled' },
                { href: '#inspection-title', text: 'Inspection and testing' },
                { href: '#works-title', text: 'The works' },
              ]}
            />
          }
        />

        <section className="section field-graphite on-graphite" aria-labelledby="certificate-title">
          <div className="wrap grid">
            <div className={s.colText} data-reveal>
              <h2 id="certificate-title" className="head">
                Certified, and checkable
              </h2>
              <p className="lead">
                Anyone can confirm the certificate: the record below links to the {certification.body} customer
                register, where it is listed under <span translate="no">{company.legalName}</span>.
              </p>
            </div>
            <div className={s.colAside} data-reveal style={{ ['--reveal-i' as string]: 1 }}>
              <CertificateRecord />
            </div>
          </div>
        </section>

        <section className="section" aria-labelledby="control-title">
          <div className={`wrap ${s.stack}`}>
            <h2 id="control-title" className="head" data-reveal>
              How parts are controlled
            </h2>
            <ul className={s.practices}>
              <li data-reveal style={{ ['--reveal-i' as string]: 0 }}>
                <h3>Gauged on the machine</h3>
                <p>
                  Non-contact in-process gauges measure parts on the machine and feed online statistical process
                  control, so drift is seen while the batch is running.
                </p>
              </li>
              <li data-reveal style={{ ['--reveal-i' as string]: 1 }}>
                <h3>Two checks before release</h3>
                <p>Every component must pass two quality checks before it is released as OK.</p>
              </li>
              <li data-reveal style={{ ['--reveal-i' as string]: 2 }}>
                <h3>A separate quality section</h3>
                <p>Inspection has its own area and 12 quality inspectors, apart from production.</p>
              </li>
            </ul>
            <div className={s.photoRow}>
              <PhotoSlot
                reveal={0}
                src={photos.qualityCmm}
                ratio="1/1"
                sizes="(min-width: 64rem) 30vw, 90vw"
                alt="The coordinate measuring machine in its own room"
              />
              <PhotoSlot
                reveal={1}
                src={photos.qualityContracer}
                ratio="1/1"
                sizes="(min-width: 64rem) 30vw, 90vw"
                alt="The Mitutoyo Contracer contour measuring machine on its granite table"
              />
              <PhotoSlot
                reveal={2}
                src={photos.qualityLab}
                ratio="1/1"
                sizes="(min-width: 64rem) 30vw, 90vw"
                alt="The cleanliness testing laboratory, with a balance, filtration set-up and drying oven"
              />
            </div>
          </div>
        </section>

        <section className="section field-surface" aria-labelledby="inspection-title">
          <div className="wrap grid">
            <div className={s.colText} data-reveal>
              <h2 id="inspection-title" className="head">
                Inspection and testing
              </h2>
              <p className="lead">Measuring machines, testing and gauges in the quality section.</p>
              <dl className={s.facts}>
                {inspection.measuring.map((item) => (
                  <div key={item.name}>
                    <dt>{item.name}</dt>
                    <dd>{item.detail || 'In the quality section'}</dd>
                  </div>
                ))}
                {inspection.testing.map((item) => (
                  <div key={item.name}>
                    <dt>{item.name}</dt>
                    <dd>{item.detail}</dd>
                  </div>
                ))}
              </dl>
            </div>
            <div className={s.colAside} data-reveal style={{ ['--reveal-i' as string]: 1 }}>
              <h3 className={s.asideTitle}>Gauges</h3>
              <ul className={s.list}>
                {inspection.gauges.map((g) => (
                  <li key={g}>{g}</li>
                ))}
              </ul>
              <h3 className={`${s.asideTitle} ${s.asideHeading}`}>Reports that can travel with the parts</h3>
              <ul className={s.list}>
                {reports.map((r) => (
                  <li key={r}>{r}</li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        <section className="section" aria-labelledby="works-title">
          <div className="wrap grid">
            <div className={s.colText} data-reveal>
              <h2 id="works-title" className="head">
                The works
              </h2>
              <p className="lead">
                At {company.address.street}, Miraj, with an in-house tool room for fixtures, jigs, special tooling and
                special-purpose machines.
              </p>
              <dl className={s.facts}>
                {works.map((w) => (
                  <div key={w.label}>
                    <dt>{w.label}</dt>
                    <dd>{w.value}</dd>
                  </div>
                ))}
              </dl>
              <Link href="/capabilities#machines-title" className={`link ${s.strongLink}`}>
                Machines and capacities
              </Link>
            </div>
            <div className={s.colAside} data-reveal style={{ ['--reveal-i' as string]: 1 }}>
              <PhotoSlot
                src={photos.qualityArea}
                ratio="3/2"
                live={{ depth: depths.qualityArea, move: 'push' }}
                sizes="(min-width: 64rem) 40vw, 90vw"
                alt="Inside the works: a green epoxy floor, marked aisles and glass-walled rooms"
              />
            </div>
          </div>
        </section>

        <EnquiryBand />
      </main>
    </PageTransition>
  )
}
