import type { Metadata } from 'next'
import Link from 'next/link'
import { figures, finishes, operations } from '@/lib/content'
import { certification, machineFigures, materials } from '@/lib/site'
import { EnquiryBand, Figures, IntroFacts, PageIntro, RouteCard } from '@/ui/blocks'
import { RouteShaft } from '@/ui/drawing/presets'
import { PageTransition } from '@/ui/page-transition'
import s from '../inner.module.css'

export const metadata: Metadata = {
  title: 'Capabilities',
  description:
    'CNC turning, VMC milling, cylindrical and angular grinding, gear hobbing, broaching and deep-hole drilling in Miraj, India, on 60+ machines in-house, including 20 CNC turning centres and 8 VMCs.',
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
          lead="Turning, milling, grinding, hobbing and broaching in Miraj, on 60+ machines in-house, from bar or casting to a finished, inspected part."
          aside={
            <IntroFacts
              facts={[
                {
                  label: 'Processes',
                  value: 'Turning, milling, cylindrical and angular grinding, hobbing, broaching and deep-hole drilling',
                },
                { label: 'Materials', value: phrase(materials.slice(0, 6)) },
                {
                  label: 'Machines',
                  value: (
                    <>
                      {machineFigures.total} in-house, including {machineFigures.cncTurning} CNC turning centres and{' '}
                      {machineFigures.vmc} VMCs.{' '}
                      <Link href="/machining-facilities" className="link">
                        Machining facilities
                      </Link>
                    </>
                  ),
                },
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
                A stepped shaft can take every operation in the works. Each balloon on the drawing carries the number
                of the operation that produces that feature, as on the route card below.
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
              <p className="small muted">Done by approved suppliers, and checked before parts are released.</p>
              <ul className={s.list}>
                {finishes.map((f) => (
                  <li key={f}>{f}</li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        <EnquiryBand />
      </main>
    </PageTransition>
  )
}
