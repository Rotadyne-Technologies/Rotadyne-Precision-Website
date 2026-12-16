import type { Metadata } from 'next'
import { company, formatAddress } from '@/lib/site'
import { IntroFacts, JumpLinks, PageIntro } from '@/ui/blocks'
import { Draft } from '@/ui/draft'
import { PageTransition } from '@/ui/page-transition'
import s from '../inner.module.css'

export const metadata: Metadata = {
  title: 'Privacy Notice',
  description: 'How Rotadyne Precision Engineering uses the details you send through the enquiry form.',
  alternates: { canonical: '/privacy' },
}

/** The AWS build (scripts/build-aws.mjs) sets this; the hosting details below differ by host. */
const onAws = process.env.NEXT_PUBLIC_DEPLOY_TARGET === 'aws'

const parts = [
  { id: 'who', title: 'Who we are' },
  { id: 'collect', title: 'What we collect' },
  { id: 'use', title: 'Why we use it' },
  { id: 'handling', title: 'How it is handled' },
  { id: 'keeping', title: 'How long we keep it' },
  { id: 'choices', title: 'Your choices' },
] as const

export default function PrivacyPage() {
  return (
    <PageTransition>
      <main id="main" tabIndex={-1}>
        <PageIntro
          title="Privacy notice"
          lead="How we use the details you send through the enquiry form."
          aside={
            <IntroFacts
              facts={[
                { label: 'Covers', value: 'The enquiry form and any drawing you attach' },
                { label: 'Company', value: <span translate="no">{company.legalName}</span> },
                {
                  label: 'Questions',
                  value: (
                    <a className="link" href={`mailto:${company.email}`}>
                      {company.email}
                    </a>
                  ),
                },
                { label: 'Cookies', value: 'None for advertising or analytics' },
              ]}
            />
          }
        />
        <section className="section" style={{ paddingTop: 0 }} aria-label="Privacy notice">
          <div className="wrap grid">
            <div className={s.proseAside}>
              <Draft>
                this notice describes how the website is built. Rotadyne should review it with its legal adviser,
                set a retention period and name a contact for privacy questions before launch.
              </Draft>
              <JumpLinks label="In this notice" links={parts.map((part) => ({ href: `#${part.id}`, text: part.title }))} />
            </div>
            <div className={s.prose}>
              <h2 id="who">Who we are</h2>
              <p>
                <span translate="no">{company.legalName}</span>, {formatAddress()}. Email {company.email}.
              </p>

              <h2 id="collect">What we collect</h2>
              <p>When you send an enquiry, we receive the details you enter:</p>
              <ul>
                <li>your name, company, email address and, if you give it, your phone number</li>
                <li>the part, material, expected annual quantity and any notes</li>
                <li>the drawing, if you attach one</li>
              </ul>

              <h2 id="use">Why we use it</h2>
              <p>
                Only to answer your enquiry and, if you ask for one, to prepare a quotation. We do not use these
                details for marketing and we do not sell them.
              </p>

              <h2 id="handling">How it is handled</h2>
              {onAws ? (
                <ul>
                  <li>The website is hosted on Amazon Web Services (AWS).</li>
                  <li>Your enquiry is sent to our inbox by email through Amazon Simple Email Service, part of AWS.</li>
                  <li>
                    A copy of your enquiry, and the drawing if you attach one, is kept in private AWS storage in Mumbai,
                    India, that only Rotadyne can open. It is never published.
                  </li>
                  <li>
                    To keep automated spam out, the form checks how quickly it was filled in and how many enquiries
                    come from one connection.
                  </li>
                </ul>
              ) : (
              <ul>
                <li>The website is hosted by Vercel.</li>
                <li>Your enquiry is sent to our inbox by email through Resend, an email delivery service.</li>
                <li>
                  If you attach a drawing, it travels with that email and may also be kept in private file storage
                  that only Rotadyne can open. It is never published.
                </li>
                <li>
                  To keep automated spam out, the form checks how quickly it was filled in and how many enquiries
                  come from one connection, and uses Vercel BotID, which tells people from automated programs.
                </li>
              </ul>
              )}

              <h2 id="keeping">How long we keep it</h2>
              <p>We keep enquiries for as long as we need them to answer you and to keep business records.</p>

              <h2 id="choices">Your choices</h2>
              <p>
                To see, correct or delete the details you sent, email {company.email}. This website does not use
                advertising or analytics cookies.
              </p>
            </div>
          </div>
        </section>
      </main>
    </PageTransition>
  )
}
