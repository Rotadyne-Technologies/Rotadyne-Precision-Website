import type { Metadata } from 'next'
import Link from 'next/link'
import { photos } from '@/assets/photos'
import { applications, componentFamilies, products } from '@/lib/content'
import { materials, primaryAction, sectors } from '@/lib/site'
import { EnquiryBand, JumpLinks, PageIntro } from '@/ui/blocks'
import { FamilyDrawing } from '@/ui/drawing/presets'
import { PageTransition } from '@/ui/page-transition'
import { PhotoSlot } from '@/ui/photo-slot'
import s from '../inner.module.css'

export const metadata: Metadata = {
  title: 'Components',
  description:
    'Diesel engine shafts, fuel-injection components, precision turned parts, aluminium suspension parts and machined subassemblies, made to drawing in Miraj, India.',
  alternates: { canonical: '/components' },
}

export default function ComponentsPage() {
  return (
    <PageTransition>
      <main id="main" tabIndex={-1}>
        <PageIntro
          title="Components"
          lead={`Precision machined components and subassemblies, made to customer drawings for ${sectors
            .map((x) => x.toLowerCase())
            .join(', ')
            .replace(/, ([^,]*)$/, ' and $1')} manufacturers in India and abroad.`}
          aside={
            <>
              <JumpLinks
                links={[
                  ...componentFamilies.map((f) => ({ href: `#${f.id}`, text: f.name })),
                  { href: '#gallery-title', text: 'More parts we make' },
                ]}
              />
              <p className={`muted small ${s.introNote}`}>
                The line drawings illustrate each kind of part and carry no real dimensions. The photographs show
                parts Rotadyne makes.
              </p>
            </>
          }
        />

        <div className={`wrap ${s.families}`}>
          {componentFamilies.map((family) => (
            <section key={family.id} id={family.id} className={s.family} aria-labelledby={`${family.id}-title`}>
              <div className={s.familyMedia} data-reveal>
                <figure className={s.familyFigure}>
                  <FamilyDrawing family={family.id} />
                </figure>
              </div>
              <div className={s.familyText} data-reveal style={{ ['--reveal-i' as string]: 1 }}>
                <h2 id={`${family.id}-title`}>{family.name}</h2>
                <p className="lead">{family.summary}</p>
                <p>{family.detail}</p>
                <ul className={s.list}>
                  {family.features.map((feature) => (
                    <li key={feature}>{feature}</li>
                  ))}
                </ul>
                <PhotoSlot
                  className={s.familyPhoto}
                  src={photos[family.photo]}
                  ratio={family.photo === 'partSubassembly' ? '1/1' : '4/3'}
                  sizes="(min-width: 64rem) 22rem, 90vw"
                  alt={family.photoAlt}
                />
              </div>
            </section>
          ))}
        </div>

        <section className="section field-surface" aria-labelledby="gallery-title">
          <div className={`wrap ${s.stack}`}>
            <div className={s.split} data-reveal>
              <h2 id="gallery-title" className="head">
                More parts we make
              </h2>
              <p className={s.splitText}>
                From anodised aluminium suspension parts to pump shafts held within 1.5&nbsp;µm for roundness and
                straightness.
              </p>
            </div>
            <ul className={s.gallery}>
              {products.map((product, index) => (
                <li key={product.name} data-reveal style={{ ['--reveal-i' as string]: index % 4 }}>
                  <PhotoSlot
                    src={photos[product.photo]}
                    ratio="4/3"
                    tone="surface"
                    sizes="(min-width: 64rem) 22vw, (min-width: 40rem) 45vw, 90vw"
                    alt={product.name}
                  />
                  <h3 className={s.galleryName}>{product.name}</h3>
                  <p className={s.galleryNote}>{product.note}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="section" aria-labelledby="applications-title">
          <div className="wrap grid">
            <div className={s.colText} data-reveal>
              <h2 id="applications-title" className="head">
                Applications and materials
              </h2>
              <p className="lead">Parts for the machines our customers build, in the material the drawing specifies.</p>
              <ul className={s.materialList}>
                {applications.map((a) => (
                  <li key={a}>{a}</li>
                ))}
              </ul>
            </div>
            <div className={s.colAside} data-reveal style={{ ['--reveal-i' as string]: 1 }}>
              <h3 className={s.asideTitle}>Materials</h3>
              <ul className={s.list}>
                {materials.map((m) => (
                  <li key={m}>{m}</li>
                ))}
              </ul>
              <p className={s.figureNote}>
                Have a part that does not fit these families?{' '}
                <Link href={primaryAction.href} className="link">
                  Send the drawing
                </Link>
                .
              </p>
            </div>
          </div>
        </section>

        <EnquiryBand />
      </main>
    </PageTransition>
  )
}
