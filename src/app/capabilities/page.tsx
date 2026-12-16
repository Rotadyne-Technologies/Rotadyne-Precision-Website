import type { Metadata } from 'next'
import Link from 'next/link'
import { depths, photos } from '@/assets/photos'
import { figures, finishes, machines, operations } from '@/lib/content'
import { certification, materials, primaryAction } from '@/lib/site'
import { EnquiryBand, Figures, IntroFacts, MachineTable, PageIntro, RouteCard } from '@/ui/blocks'
import { RouteShaft } from '@/ui/drawing/presets'
import { PageTransition } from '@/ui/page-transition'
import { PhotoSlot } from '@/ui/photo-slot'
import s from '../inner.module.css'

export const metadata: Metadata = {
  title: 'Capabilities',
  description:
    'CNC turning, VMC milling, cylindrical and angular grinding, gear hobbing, broaching and deep-hole drilling in Miraj, India: 18 CNC turning centres, 9 VMCs and an in-house tool room.',
  alternates: { canonical: '/capabilities' },
}

/** Reads a list as one phrase: later items lose their capital unless they start with an abbreviation, such as CI. */
const phrase = (items: readonly string[]) =>
  items.map((item, i) => (i === 0 || /^[A-Z]{2}/.test(item) ? item : item.charAt(0).toLowerCase() + item.slice(1))).join('; ')

export default function CapabilitiesPage() {
  return (
    <PageTransition>
      <main id="main" tabIndex={-1}>
        <PageIntro
          title="Capabilities"
          lead="Turning, milling, grinding, hobbing and broaching under one roof in Miraj, with a tool room that builds the fixtures, jigs and special-purpose machines each part needs."
          aside={
            <IntroFacts
              facts={[
                {
                  label: 'Processes',
                  value: 'Turning, milling, cylindrical and angular grinding, hobbing, broaching and deep-hole drilling',
                },
                { label: 'Materials', value: phrase(materials.slice(0, 6)) },
                {
                  label: 'Quality system',
                  value: `${certification.primary.standard} and ${certification.also[0]?.standard}, certified by ${certification.body}`,
                },
              ]}
            />
          }
        />

        <section className={`section field-surface ${s.flush}`} aria-labelledby="route-title">
          <div className={`wrap ${s.stack}`}>
            <div className={s.split} data-reveal>
              <h2 id="route-title" className="head">
                The route of a shaft
              </h2>
              <p className={s.splitText}>
                A stepped shaft can take every operation in the works. Each numbered balloon on the drawing points to
                the feature one operation produces, in the order of the route below.
              </p>
            </div>
            <figure className={s.drawingPanel} data-reveal>
              <div className={s.drawingScroll}>
                <RouteShaft className={s.drawing} />
              </div>
              <figcaption className={s.drawingHint}>Swipe along the shaft to see every balloon.</figcaption>
            </figure>
            <div data-reveal>
              <RouteCard />
            </div>
            <ol className={s.notes} data-reveal>
              {operations.map((op, index) => (
                <li key={op.id} id={op.id}>
                  <h3 className={s.noteTitle}>
                    <span className="tabular">{(index + 1) * 10}</span> {op.name}
                  </h3>
                  <p>{op.note}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className="section" aria-labelledby="figures-title">
          <div className={`wrap ${s.stack}`}>
            <div className={s.split} data-reveal>
              <h2 id="figures-title" className="head">
                Tolerances and sizes
              </h2>
              <p className={s.splitText}>
                What the works has achieved on production parts, from parts of 4&nbsp;g to shafts that leave the
                machines at 98&nbsp;kg.
              </p>
            </div>
            <div data-reveal>
              <Figures figures={figures} />
            </div>
          </div>
        </section>

        <section className="section field-surface" aria-labelledby="machines-title">
          <div className="wrap grid">
            <div className={s.colWide} data-reveal>
              <h2 id="machines-title" className="head">
                Machines
              </h2>
              <p className="lead">
                More than 50 machines, from sliding-head lathes for 1.5&nbsp;mm bar to grinders with 813&nbsp;mm
                between centres.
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

        <section className="section" aria-labelledby="materials-title">
          <div className="wrap grid">
            <div className={s.colText} data-reveal>
              <h2 id="materials-title" className="head">
                Materials and finishes
              </h2>
              <p className="lead">
                Components are machined from fully tested material, to the grade the drawing calls for, from bar,
                forgings or castings.
              </p>
              <ul className={s.materialList}>
                {materials.map((m) => (
                  <li key={m}>{m}</li>
                ))}
              </ul>
            </div>
            <div className={s.colAside} data-reveal style={{ ['--reveal-i' as string]: 1 }}>
              <h3 className={s.asideTitle}>Heat treatment and finishes</h3>
              <ul className={s.list}>
                {finishes.map((f) => (
                  <li key={f}>{f}</li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        <section className="section field-surface" aria-labelledby="toolroom-title">
          <div className="wrap grid">
            <div className={s.colTextRight} data-reveal>
              <h2 id="toolroom-title" className="head">
                Tool room and subassembly
              </h2>
              <p>
                The in-house tool room has machines set aside for development work and small lots. It builds the
                fixtures, jigs, special tooling and special-purpose machines that production needs, including the
                flat and slot milling machines on the shop floor.
              </p>
              <p>
                Aluminium parts can be anodised and put together on Rotadyne’s own assembly line: the IATF 16949 scope
                covers precision machined components and subassembly.
              </p>
              <Link href={primaryAction.href} className={`link ${s.strongLink}`}>
                Ask about a new part
              </Link>
            </div>
            <div className={s.colAsideLeft} data-reveal style={{ ['--reveal-i' as string]: 1 }}>
              <PhotoSlot
                src={photos.shopBenches}
                ratio="4/3"
                tone="surface"
                live={{ depth: depths.shopBenches, move: 'slide' }}
                sizes="(min-width: 64rem) 40vw, 90vw"
                alt="Work benches with parts in blue crates, ready for inspection and packing"
              />
            </div>
          </div>
        </section>

        <EnquiryBand />
      </main>
    </PageTransition>
  )
}
