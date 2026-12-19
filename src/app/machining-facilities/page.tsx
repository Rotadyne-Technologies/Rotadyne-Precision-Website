import type { Metadata } from 'next'
import Link from 'next/link'
import { depths, photos } from '@/assets/photos'
import { machines, works } from '@/lib/content'
import { company, machineFigures, primaryAction } from '@/lib/site'
import { EnquiryBand, JumpLinks, MachineTable, PageIntro } from '@/ui/blocks'
import { PageTransition } from '@/ui/page-transition'
import { PhotoSlot } from '@/ui/photo-slot'
import { Places } from '@/ui/places'
import s from '../inner.module.css'

export const metadata: Metadata = {
  title: 'Machining facilities',
  description: `${machineFigures.total} machines in-house in Miraj, India: ${machineFigures.cncTurning} CNC turning centres, ${machineFigures.vmc} vertical machining centres, CNC cylindrical grinders with in-process gauging, hobbing, broaching and deep-hole drilling, and a subassembly line.`,
  alternates: { canonical: '/machining-facilities' },
}

export default function MachiningFacilitiesPage() {
  return (
    <PageTransition>
      <main id="main" tabIndex={-1}>
        <PageIntro
          title="Machining facilities"
          lead={`${machineFigures.total} machines in-house at two units in Miraj, with our own subassembly line.`}
          aside={
            <JumpLinks
              links={[
                { href: '#machines-title', text: 'Machines' },
                { href: '#subassembly-title', text: 'Subassembly' },
                { href: '#works-title', text: 'The works' },
                { href: '#units-title', text: 'Both units and the Pune office' },
              ]}
            />
          }
        />

        <section className="section field-surface" aria-labelledby="machines-title">
          <div className="wrap grid">
            <div className={s.colWide} data-reveal>
              <h2 id="machines-title" className="head">
                Machines
              </h2>
              <p className="lead">
                {machineFigures.total} advanced machines in-house, from sliding-head lathes for 1.5&nbsp;mm bar to
                grinders with 813&nbsp;mm between centres.
              </p>
              <MachineTable machines={machines} caption="Machining facilities in Miraj" />
              <p className="muted">
                A conveyor moves parts between stations, and non-contact in-process gauges on the grinders feed online
                SPC.
              </p>
            </div>
            <div className={s.colNarrow} data-reveal style={{ ['--reveal-i' as string]: 1 }}>
              <PhotoSlot
                src={photos.shopTurningBay}
                ratio="4/5"
                tone="surface"
                live={{ depth: depths.shopTurningBay, move: 'push' }}
                sizes="(min-width: 64rem) 26rem, 90vw"
                alt="CNC turning centres and racks of finished parts in the turning bay"
              />
              <PhotoSlot
                src={photos.vmc}
                ratio="4/3"
                tone="surface"
                live={{ depth: depths.vmc, move: 'slide', focus: 0.6 }}
                sizes="(min-width: 64rem) 26rem, 90vw"
                alt="A BFW vertical machining centre"
              />
            </div>
          </div>
        </section>

        <section className="section" aria-labelledby="subassembly-title">
          <div className="wrap grid">
            <div className={s.colTextRight} data-reveal>
              <h2 id="subassembly-title" className="head">
                Subassembly
              </h2>
              <p>
                Aluminium parts are machined in-house, anodised through approved surface-treatment partners, and
                assembled on Rotadyne’s own assembly line.
              </p>
              <p>The IATF 16949 scope covers precision machined components and subassembly.</p>
              <Link href={primaryAction.href} className={`link ${s.strongLink}`}>
                Ask about a new part
              </Link>
            </div>
            <div className={s.colAsideLeft} data-reveal style={{ ['--reveal-i' as string]: 1 }}>
              <PhotoSlot
                src={photos.shopBenches}
                ratio="4/3"
                live={{ depth: depths.shopBenches, move: 'slide' }}
                sizes="(min-width: 64rem) 40vw, 90vw"
                alt="Work benches with parts in blue crates, ready for assembly, inspection and packing"
              />
            </div>
          </div>
        </section>

        <section className="section field-surface" aria-labelledby="works-title">
          <div className="wrap grid">
            <div className={s.colText} data-reveal>
              <h2 id="works-title" className="head">
                The works
              </h2>
              <p className="lead">
                Unit&nbsp;1 is at {company.address.street}, Miraj. Unit&nbsp;2 is in the MIDC Miraj industrial area.
              </p>
              <dl className={s.facts}>
                {works.map((w) => (
                  <div key={w.label}>
                    <dt>{w.label}</dt>
                    <dd>{w.value}</dd>
                  </div>
                ))}
              </dl>
            </div>
            <div className={s.colAside} data-reveal style={{ ['--reveal-i' as string]: 1 }}>
              <PhotoSlot
                src={photos.qualityArea}
                ratio="3/2"
                tone="surface"
                live={{ depth: depths.qualityArea, move: 'push' }}
                sizes="(min-width: 64rem) 40vw, 90vw"
                alt="Inside the works: a green epoxy floor, marked aisles and glass-walled rooms"
              />
            </div>
          </div>
        </section>

        <section className="section" aria-labelledby="units-title">
          <div className={`wrap ${s.stack}`}>
            <h2 id="units-title" className="head" data-reveal>
              Both units and the Pune office
            </h2>
            <div data-reveal>
              <Places />
            </div>
          </div>
        </section>

        <EnquiryBand />
      </main>
    </PageTransition>
  )
}
