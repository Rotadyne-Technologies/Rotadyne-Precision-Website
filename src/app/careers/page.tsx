import type { Metadata } from 'next'
import Link from 'next/link'
import { depths, photos } from '@/assets/photos'
import { company } from '@/lib/site'
import { IntroFacts, PageIntro } from '@/ui/blocks'
import { PageTransition } from '@/ui/page-transition'
import { PhotoSlot } from '@/ui/photo-slot'
import s from '../inner.module.css'

export const metadata: Metadata = {
  title: 'Careers',
  description:
    'Careers at Rotadyne Precision Engineering in Miraj, India. Machinists, setters, programmers and quality inspectors can send their CV.',
  alternates: { canonical: '/careers' },
}

/** Where CVs go, as given by Rotadyne (December 2026). */
const careersEmail = 'hrdeptrpepl@gmail.com'

export default function CareersPage() {
  const a = company.address
  return (
    <PageTransition>
      <main id="main" tabIndex={-1}>
        <PageIntro
          title="Careers"
          lead={
            <>
              We are always glad to hear from machinists, setters, programmers and quality inspectors. Send your CV to{' '}
              <a className="link" href={`mailto:${careersEmail}`}>
                {careersEmail}
              </a>
            </>
          }
          aside={
            <IntroFacts
              facts={[
                { label: 'Location', value: `${a.locality}, ${a.district} district, ${a.region}` },
                { label: 'People', value: company.people },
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
                {company.people} people work at Rotadyne, at two units in {a.locality}.
              </p>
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
