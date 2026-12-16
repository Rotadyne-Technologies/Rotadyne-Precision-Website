import type { Metadata } from 'next'
import Link from 'next/link'
import { depths, photos } from '@/assets/photos'
import { company } from '@/lib/site'
import { IntroFacts, PageIntro } from '@/ui/blocks'
import { Draft } from '@/ui/draft'
import { PageTransition } from '@/ui/page-transition'
import { PhotoSlot } from '@/ui/photo-slot'
import s from '../inner.module.css'

export const metadata: Metadata = {
  title: 'Careers',
  description: 'Careers at Rotadyne Precision Engineering in Miraj, India. There are no job listings at the moment.',
  alternates: { canonical: '/careers' },
}

export default function CareersPage() {
  const a = company.address
  return (
    <PageTransition>
      <main id="main" tabIndex={-1}>
        <PageIntro
          title="Careers"
          lead="No job listings at the moment. When a position opens, we will list it here."
          aside={
            <IntroFacts
              facts={[
                { label: 'Location', value: `${a.locality}, ${a.district} district, ${a.region}` },
                { label: 'People', value: `${company.people.min} to ${company.people.max}` },
                { label: 'Established', value: String(company.establishedYear) },
              ]}
            />
          }
        />

        <section className="section field-surface" aria-labelledby="working-title">
          <div className="wrap grid">
            <div className={s.colText} data-reveal>
              <h2 id="working-title" className="head">
                Working at Rotadyne
              </h2>
              <p>
                Between {company.people.min} and {company.people.max} people work at Rotadyne in {a.locality},
                including 12 quality inspectors, two development engineers and five shift supervisors.
              </p>
              <Draft>say whether Rotadyne accepts CVs while nothing is listed, and where to send them.</Draft>
              <Link href="/about" className={`link ${s.strongLink}`}>
                More about Rotadyne
              </Link>
            </div>
            <div className={s.colAside} data-reveal style={{ ['--reveal-i' as string]: 1 }}>
              <PhotoSlot
                src={photos.shopBenches}
                ratio="4/3"
                tone="surface"
                live={{ depth: depths.shopBenches, move: 'slide' }}
                sizes="(min-width: 64rem) 40vw, 90vw"
                alt="People at work benches on the shop floor, with parts in blue crates"
              />
            </div>
          </div>
        </section>
      </main>
    </PageTransition>
  )
}
