# Rotadyne Precision Engineering website

Marketing website and enquiry form for Rotadyne Precision Engineering Private Limited, Miraj.
Built with Next.js 16 (App Router), React 19 and TypeScript, styled with plain CSS Modules.
Live on AWS at **https://rotadyneprecision.com** (see "Publishing on AWS"); the cPanel and
Vercel versions below remain available.

Pages: Home, Capabilities, Components, Facility & Quality, About, Careers, Request a Quote (`/contact`),
Privacy notice. Careers is linked from the footer and from About; it says there are no job listings
at the moment. To list an opening, edit `src/app/careers/page.tsx`.

Company facts, their sources and the information still needed from Rotadyne are listed in
[CONTENT.md](CONTENT.md).

## Run it locally

Needs Node.js 20.9 or later.

```bash
npm install
cp .env.example .env.local   # optional: fill it in to send real enquiries
npm run dev
```

Open <http://localhost:3000>. Use `localhost` rather than `127.0.0.1`: the Next.js 16 dev server
only serves its scripts to the host it started on, so pages opened on another host stay static.

## Checks

```bash
npm run check   # type-check, lint and the unit tests for the enquiry form
npm run build   # production build
```

`npm install` warns that ESLint 9 is no longer supported. The project stays on ESLint 9 because
several of the lint plugins that Next.js uses do not list ESLint 10 as supported yet; it only
affects linting, not the website.

## The enquiry form

The form posts to a Server Action (`src/app/contact/actions.ts`) and works with or without JavaScript.

1. **Validation, on the server** (`src/lib/enquiry/schema.ts`). Name, company, email and part are
   required; email and phone formats are checked; quantity must be one of the listed ranges;
   control characters are stripped and links are limited.
2. **Drawing upload** (`src/lib/enquiry/drawing.ts`). One file, up to 4 MB: PDF, DWG, DXF, STEP/STP,
   IGES/IGS, PNG or JPG. The first bytes of the file must match its extension, so a renamed file is
   refused. The 4 MB cap keeps the whole request under Vercel's 4.5 MB request limit.
3. **Abuse protection** (`src/lib/enquiry/protect.ts`). A hidden honeypot field; a minimum fill time
   (2.5 s); 5 enquiries per address per 10 minutes and 20 per day; Vercel BotID when running on
   Vercel; and Next.js's own origin check on Server Actions.
4. **Delivery** (`src/lib/enquiry/deliver.ts`). The enquiry is emailed through Resend to
   `ENQUIRY_TO_EMAIL`, with the enquirer as reply-to, a reference number (for example
   `RFQ-20261028-ABC123`) in the subject and the drawing attached. If a Vercel Blob store is
   connected, the drawing is also kept in **private** storage and the email carries a signed
   download link valid for 30 days (served by `src/app/api/drawings/route.ts`).
5. **What the visitor sees.** A confirmation with the reference number; errors beside each field;
   a retry message if delivery fails. If email is not configured, the form says plainly that the
   enquiry was **not** sent and offers a pre-filled email to info@rotadynetools.com instead.

### Settings

| Variable | Needed | What it does |
| --- | --- | --- |
| `RESEND_API_KEY` | Yes, to send | Resend API key with sending access |
| `ENQUIRY_TO_EMAIL` | Yes, to send | Inbox for enquiries; separate several with commas |
| `ENQUIRY_FROM_EMAIL` | Yes, to send | Sender, for example `Rotadyne Website <website@rotadynetools.com>`; its domain must be verified in Resend |
| `BLOB_READ_WRITE_TOKEN` | Optional | Vercel Blob store for private copies of drawings; added automatically when you connect a Blob store |
| `DRAWING_LINK_SECRET` | With Blob | Random string that signs drawing download links (`openssl rand -base64 32`) |
| `NEXT_PUBLIC_SITE_URL` | Recommended | Canonical address, for example `https://rotadynetools.com` |
| `BOTID_DISABLED` | Optional | Set to `1` to switch off the BotID check |
| `RESEND_API_URL` | Testing only | Points email at a mock server; leave empty in production |

See `.env.example` for a template.

### Setting up email (Resend)

1. Create a Resend account and add the domain `rotadynetools.com`.
2. Add the DNS records Resend shows (SPF and DKIM) at the domain's DNS provider and wait until the
   domain shows as verified.
3. Create an API key with sending access and set `RESEND_API_KEY`.
4. Set `ENQUIRY_FROM_EMAIL` to an address on the verified domain and `ENQUIRY_TO_EMAIL` to the inbox
   that should receive enquiries.
5. Send a test enquiry from `/contact` and check that the email arrives with its attachment.

### Private drawing storage (optional)

In the Vercel project, open **Storage**, create a Blob store and connect it to the project. This
adds `BLOB_READ_WRITE_TOKEN`. Then set `DRAWING_LINK_SECRET`. Without these, drawings travel only as
email attachments, which is enough to run the form.

### Extra protection on Vercel

- **BotID** runs automatically on Vercel; nothing to set. Vercel also offers a Deep Analysis mode
  for BotID on paid plans.
- The rate limit above is kept in each server instance's memory, so it slows bursts rather than
  enforcing a strict quota. For a hard limit, add a **Vercel Firewall** rate-limit rule for `POST`
  requests to `/contact` (for example 10 per minute per IP).

## Publishing on AWS (rotadyneprecision.com)

The site is live at https://rotadyneprecision.com and https://www.rotadyneprecision.com. It is published
from a computer that is signed in to AWS (`aws configure`), so no AWS key is stored in GitHub. The domain's
DNS stays at Squarespace; its records there point at CloudFront.

To publish a change (from Git Bash on Windows, or any shell with bash):

```bash
npm ci
SITE_URL=https://www.rotadyneprecision.com npm run build:aws
EXTERNAL_DNS=1 CERTIFICATE_ARN=arn:aws:acm:us-east-1:826479961753:certificate/c68ec205-07bd-4bb9-ab9b-8c9fe013c88d \
  bash scripts/deploy-aws.sh
```

The workflow **Deploy to AWS** (`.github/workflows/deploy-aws.yml`) can do the same from GitHub, but only
if AWS keys are saved as repository secrets; without them it publishes nothing and says so.

| Part | On AWS | Defined in |
| --- | --- | --- |
| Pages | Private S3 bucket behind CloudFront, HTTPS only | `aws/site.yml` |
| HTTPS certificate | Certificate Manager (us-east-1); renews itself | `aws/certificate.yml` |
| DNS | At Squarespace: `ALIAS @` and `CNAME www` to the CloudFront address, and two `_….acm-validations.aws` CNAMEs that keep the certificate renewing (do not delete them). `aws/dns.yml` is an unused Route 53 alternative | Squarespace DNS settings |
| Addresses | CloudFront Function: www and the bare domain both serve the site, old rotadynetools.com addresses go to the new pages, `/about` serves `about.html` | `aws/viewer-request.js` |
| Enquiry form | Lambda function at `/api/enquiry`, in Mumbai (ap-south-1) | `aws/enquiry/` |

**The enquiry form** applies the same checks as the other versions, with the same code (the rate limit
is kept in DynamoDB). It emails each enquiry **from and to info@rotadynetools.com** through Amazon SES,
with the enquirer as reply-to and the drawing attached, and keeps a private copy in an S3 bucket
(`enquiries/<month>/<reference>/`). Rotadyne's email stays on rotadynetools.com; rotadyneprecision.com
sends no email, and its SPF and DMARC records say so.

The sender address info@rotadynetools.com is confirmed in SES (done once, by the link AWS emailed to it).

New AWS accounts can send email only to confirmed addresses (the SES "sandbox"). Enquiries go only to
info@rotadynetools.com, which is confirmed, so nothing more is needed. Running costs are about
US$1 a month at this site's traffic, mostly within AWS's free allowances.

## Deploying to Vercel

The site is published on AWS (see above). Vercel remains an option:

Deployment has **not** been done; it needs Rotadyne's go-ahead.

1. Put this folder in a Git repository (GitHub, GitLab or Bitbucket).
2. In Vercel, choose **Add New → Project**, import the repository and keep the detected Next.js
   settings.
3. Add the settings above under **Settings → Environment Variables** (Production, and Preview if
   you want previews to send email).
4. Deploy, then send a test enquiry from the deployment's `/contact` page.
5. Add `rotadynetools.com` under **Settings → Domains** and update DNS as Vercel instructs.

Preview deployments ask search engines not to index them. Old addresses from the current site
(`/address`, `/company_profile`, `/profile`, `/infrastructure`, `/Qty_Engineering_Plant`,
`/certification`) redirect to the matching new pages, set in `next.config.ts`.

## Publishing on cPanel (Apache + PHP)

The live site runs on Rotadyne's cPanel hosting as plain files and one PHP script, so it needs no
Node.js server, no Vercel account and no email service.

```bash
npm run build:cpanel   # writes out/ and rotadyne-cpanel.zip, for https://rotadynetools.com
```

Set `SITE_URL` to build for another address, for example `SITE_URL=https://www.rotadynetools.com`.

How it differs from the Vercel version:

- **Pages** are exported as files by Next.js (`output: 'export'` when `DEPLOY_TARGET=cpanel`, set in
  `next.config.ts`). Photographs are served as they are; they are already sized for the web.
- **The enquiry form** posts to `enquiry.php` (`deploy/cpanel/enquiry.php`), which applies the same
  rules as the Server Action: the same field checks and messages, the drawing's file type checked
  from its content, up to 4 MB, the hidden honeypot field, the minimum fill time, posts from other
  sites refused, and 5 enquiries per address per 10 minutes and 20 a day. It emails the enquiry
  through the server's own mail to `info@rotadynetools.com`, from `website@rotadynetools.com`, with
  the enquirer as reply-to and the drawing attached. The addresses are at the top of the file.
- **A private copy** of every enquiry and its drawing is kept in `~/.rotadyne-enquiries/` on the
  server, outside the website's folder, in case an email goes astray. Decide how long to keep them
  and delete older months' folders.
- **`.htaccess`** gives clean addresses (`/about` serves `about.html`), forces HTTPS, sets the
  security headers and caching, and sends every page of the old site to its nearest new page
  (`/enginecomponents` to the engine shafts on Components, `/career` to Careers, any other old `.php`
  page to the home page), so old links and search results still land somewhere useful.
  **`.user.ini`** raises PHP's upload limit to 5 MB where the host allows it.
- **PHP version.** `enquiry.php` runs on PHP 5.4 and every later version (the old site ran on PHP
  5.4.45, which has had no security fixes since 2015). Set the domain to the newest PHP offered in
  cPanel's MultiPHP Manager.
- Draft notes are left out of this build. BotID and private Blob storage are Vercel features and are
  not used here.

To publish by hand: in cPanel's File Manager, show hidden files (Settings), select everything in
`public_html` and Compress it to a backup zip; upload `rotadyne-cpanel.zip` into `public_html`,
Extract it there (it replaces files of the same name), then delete `rotadyne-cpanel.zip`. The old
site's other files can stay: the new `.htaccess` redirects their addresses. To roll back, extract the
backup zip over the folder.
In cPanel's Email Deliverability page, check that SPF and DKIM are valid for rotadynetools.com, so
enquiry emails are not marked as spam.

## Editing content

- **Company facts** (name, address, phones, certificate, materials, supply locations, airports):
  `src/lib/site.ts`.
- **Page content** (component families, products, machines, inspection equipment, figures, vision,
  mission and values, directors): `src/lib/content.ts`.
- **Draft notes.** Yellow "Draft" notes mark information Rotadyne still has to supply or confirm.
  Search the code for `<Draft>`; replace each with the real content, or delete it.
- **Photographs** are in `src/assets/photos/` and listed in `src/assets/photos/index.ts`. To change
  one, replace the file (keep the name) or add a new file and a new entry there, then use it as
  `<PhotoSlot src={photos.grinder} alt="…" ratio="4/3" />`. Images are resized and compressed
  automatically by `next/image`. Photographs of the works can also move like film; see below.
- **Values symbols** are drawn in code: `src/ui/values/symbols.tsx`.
- **Liquid glass.** Inside a dark chapter (`field-graphite`), add the class `glass` to an element to
  set it on a glass panel; give it some padding. `glass-stage` makes a dark box that is itself a slab
  of glass (the home hero, the CostMetrix card). See "Liquid glass" below.
- **Logo.** `public/rotadyne-logo.svg` and `src/ui/logo.tsx` are a vector redrawing of the logo
  image supplied. Replace them with the original artwork when it is available.
- **Drawings.** The part illustrations are generated in code (`src/ui/drawing/`). They are
  illustrations of each kind of part, not customer parts, and carry no real dimensions.
- **Maps.** Coastlines come from Natural Earth (public domain) via the `world-atlas` package.
  `npm run build:map` regenerates `src/ui/map/map-data.ts`; only needed if the map area changes.

## Liquid glass

The dark chapters of the site (the home hero, vision, mission and values, the quality section, the
certificate, the closing invitation, the footer and the CostMetrix card) are liquid glass:

- **The light behind the glass** is a soft pattern of the works' own ceiling tubes with one red lamp,
  drawn in CSS on each dark chapter (`.field-graphite::before` in `src/app/globals.css`). It drifts
  slowly on desktop and stays still on phones, where re-blurring every frame would cost battery.
- **Glass panels** (`.glass`) are tinted, frosted with `backdrop-filter`, lit along the rim, and a
  light follows the pointer across them (`src/ui/glass/light.ts`).
- Visitors who ask for reduced transparency, browsers without `backdrop-filter`, and print get solid
  graphite panels; reduced motion keeps the light still. Text contrast is kept on the darkest and
  brightest parts of the glass.

## Moving photographs

The photographs of the works on Home, Capabilities, Facility & Quality and About move like film:
a virtual camera pushes in or slides slowly through the scene, so people and machines in front
pass in front of what is behind them, with a fine film grain. Each one is the photograph plus a
**depth map** of the same scene (a grey image: white is near, black is far), drawn with WebGL by
`src/ui/live-photo/engine.ts`.

- To make another photograph move, put its depth map in `src/assets/photos/depth/` with the same
  name, add it to `depths` in `src/assets/photos/index.ts`, and pass it to the frame:
  `<PhotoSlot src={photos.vmc} live={{ depth: depths.vmc, move: 'slide' }} … />`.
  `move` is `push` (moving in), `slide` (sideways) or `rise` (upwards); `focus` (0 far to 1 near)
  sets the depth that stays still.
- The depth maps here were estimated from each photograph with Depth Anything V2 (Small, Apache 2.0
  licence), at about 1,000 pixels on the long side. If a photograph is replaced, make a new depth
  map from the new file, or the movement will not match the picture.
- Every moving photograph has a pause button. It runs only while it is on screen, at about 30
  frames a second. Visitors who ask for reduced motion, browsers without WebGL 2, print and
  JavaScript-free visits all get the still photograph.

## Adding the grinding film

The home page shows a film of angular CNC grinding (`public/videos/angular-grinding.mp4`, with its
still `angular-grinding.jpg`). Without a film it falls back to an animated drawing of the operation
(`src/ui/film/angular-grinding.tsx`). To replace the film:

1. Export a short clip: 10 to 20 seconds, landscape (about 5:3 or 16:9), H.264 MP4, no sound, under
   about 8 MB. It plays muted and on a loop, so a clip that starts and ends on a similar frame works
   best.
2. Save it as `public/videos/angular-grinding.mp4`.
3. In `src/app/page.tsx`, set
   `const GRINDING_FILM: string | undefined = '/videos/angular-grinding.mp4'`.
4. Optionally save a still from the clip as `public/videos/angular-grinding.jpg` and pass
   `poster="/videos/angular-grinding.jpg"` to `<VideoSlot>`, so something shows while it loads.

The film gets the same pause button as the moving photographs, and it does not play on its own for
visitors who ask for reduced motion.

## Design notes

- Type: Archivo (Google Fonts, SIL Open Font License), self-hosted by `next/font`.
- Colour: warm white, graphite and steel grey, with Rotadyne's red as the single accent. On the
  drawings, red marks the feature being discussed, the way a checker marks a drawing.
- Photographs: one treatment for all of them, cleaned and colour-corrected; products on one light
  studio backdrop with a soft shadow, like a catalogue.
- Glass: the dark chapters only, as liquid glass over the works' tube lights; the light chapters stay
  flat paper, so the two read as two materials.
- Motion: short rises as sections scroll into view; photographs of the works filmed by a slow
  virtual camera; and an animated drawing of angular grinding. Every moving picture has a pause
  button. Everything is still and shown at once when the visitor prefers reduced motion, in print,
  and without JavaScript.

## Project layout

```text
src/app/            pages, metadata, sitemap, robots, social image, drawing download route
src/app/contact/    enquiry form, its Server Action and styles
src/lib/            company facts and page content
src/lib/enquiry/    validation, upload checks, abuse protection, delivery, link signing
src/assets/photos/  Rotadyne's photographs, retouched for the site, and depth/ maps for the moving ones
src/ui/             header, footer, shared blocks, photo frames, maps, drawings
src/ui/live-photo/  the moving-photograph engine (WebGL) and its canvas
src/ui/glass/       the light that follows the pointer on liquid glass
src/ui/film/        the grinding film frame and its animated drawing
src/ui/values/      vision, mission and values, with their symbols
tests/              unit tests for the enquiry form and the AWS pieces (node --test)
scripts/            map data generator, cPanel build, AWS build and publishing
aws/                AWS templates (DNS, certificate, site), CloudFront Function, enquiry Lambda
.github/workflows/  the Deploy to AWS workflow
deploy/cpanel/      enquiry.php, .htaccess and .user.ini for the cPanel build
assets/fonts/       Archivo files used to draw the social preview image
```
