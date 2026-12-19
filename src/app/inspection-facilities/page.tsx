import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { photos } from '@/assets/photos'
import { inspection, labs } from '@/lib/content'
import { certification, company } from '@/lib/site'
import { CertificateRecord, EnquiryBand, JumpLinks, PageIntro } from '@/ui/blocks'
import { PageTransition } from '@/ui/page-transition'
import { PhotoSlot } from '@/ui/photo-slot'
import s from '../inner.module.css'

export const metadata: Metadata = {
  title: 'Inspection facilities',
  description:
    'IATF 16949:2016 and ISO 9001:2015 certified by DQS. A CMM, contour and vision measuring machines, crack detection, and our own metallurgical and Millipore cleanliness labs, with in-process gauging and online SPC, in Miraj, India.',
  alternates: { canonical: '/inspection-facilities' },
}

const labPhotos = {
  metallurgical: {
    src: photos.labMetallurgical,
    alt: 'The metallurgical testing lab, with a micro-Vickers hardness tester, a microscope and a mould making machine',
  },
  millipore: {
    src: photos.qualityLab,
    alt: 'The Millipore testing lab, with a balance, filtration set-up and drying oven',
  },
} as const

export default function InspectionFacilitiesPage() {
  return (
    <PageTransition>
      <main id="main" tabIndex={-1}>
        <PageIntro
          title="Inspection facilities"
          lead={`The quality management system is certified by ${certification.body} to IATF 16949:2016 and ISO 9001:2015, for the manufacture of precision machined components and subassembly.`}
          aside={
            <JumpLinks
              links={[
                { href: '#certificate-title', text: 'The certificate' },
                { href: '#control-title', text: 'How parts are controlled' },
                { href: '#inspection-title', text: 'Inspection and testing equipment' },
                { href: '#labs-title', text: 'Our own labs' },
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
                <p>Inspection has its own area in the works, apart from production.</p>
              </li>
            </ul>
            <div className={s.photoRow}>
              <PhotoSlot
                reveal={0}
                src={photos.qualityCmm}
                ratio="1/1"
                sizes="(min-width: 64rem) 45vw, 90vw"
                alt="The coordinate measuring machine in its own room"
              />
              <PhotoSlot
                reveal={1}
                src={photos.qualityContracer}
                ratio="1/1"
                sizes="(min-width: 64rem) 45vw, 90vw"
                alt="The Mitutoyo Contracer contour measuring machine on its granite table"
              />
            </div>
          </div>
        </section>

        <section className="section field-surface" aria-labelledby="inspection-title">
          <div className="wrap grid">
            <div className={s.colText} data-reveal>
              <h2 id="inspection-title" className="head">
                Inspection and testing equipment
              </h2>
              <p className="lead">The equipment in use in the quality section and the labs.</p>
            </div>
            <dl className={`${s.colAside} ${s.facts}`} data-reveal style={{ ['--reveal-i' as string]: 1 }}>
              {inspection.map((item) => (
                <div key={item.name}>
                  <dt>{item.name}</dt>
                  <dd>{item.detail}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        <section className="section" aria-labelledby="labs-title">
          <div className={`wrap ${s.stack}`}>
            <h2 id="labs-title" className="head" data-reveal>
              Our own labs
            </h2>
            <ul className={s.labs}>
              {labs.map((lab, index) => (
                <li key={lab.id} data-reveal style={{ ['--reveal-i' as string]: index }}>
                  <span className={s.labPhoto}>
                    <Image
                      src={labPhotos[lab.id].src}
                      alt={labPhotos[lab.id].alt}
                      fill
                      sizes="(min-width: 64rem) 45vw, 90vw"
                      className={s.labImage}
                    />
                  </span>
                  <h3 className={s.labName}>{lab.name}</h3>
                  <p className="muted">{lab.text}</p>
                </li>
              ))}
            </ul>
            <Link href="/machining-facilities" className={`link ${s.strongLink}`} data-reveal>
              Machining facilities
            </Link>
          </div>
        </section>

        <EnquiryBand />
      </main>
    </PageTransition>
  )
}
