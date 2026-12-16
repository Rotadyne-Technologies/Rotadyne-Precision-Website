// Builds the website for AWS (see aws/ and scripts/deploy-aws.sh):
//
//   npm run build:aws    -> out/                 the pages, for S3 and CloudFront
//                           dist/aws/enquiry.zip the enquiry form's Lambda function
//                           dist/aws/site.yml    the site template, with the CloudFront Function's code
//
//   SITE_URL=https://www.example.com npm run build:aws
//
// The pages are exported by Next.js (DEPLOY_TARGET=aws in next.config.ts). Draft notes are left out.
import { execFileSync } from 'node:child_process'
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { build } from 'esbuild'

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)))
const out = path.join(root, 'out')
const dist = path.join(root, 'dist/aws')
const siteUrl = (process.env.SITE_URL || 'https://rotadyneprecision.com').replace(/\/$/, '')

// 1. The pages
rmSync(out, { recursive: true, force: true })
execFileSync(process.execPath, [path.join(root, 'node_modules/next/dist/bin/next'), 'build'], {
  cwd: root,
  stdio: 'inherit',
  env: {
    ...process.env,
    DEPLOY_TARGET: 'aws',
    NEXT_PUBLIC_DEPLOY_TARGET: 'aws',
    NEXT_PUBLIC_SITE_URL: siteUrl,
    NEXT_PUBLIC_ENQUIRY_ENDPOINT: '/api/enquiry',
    NEXT_PUBLIC_HIDE_DRAFTS: '1',
    NEXT_TELEMETRY_DISABLED: '1',
  },
})
for (const required of ['index.html', 'contact.html', '404.html', 'opengraph-image']) {
  if (!existsSync(path.join(out, required))) throw new Error(`out/${required} is missing`)
}
if (existsSync(path.join(out, 'enquiry.php'))) throw new Error('out/enquiry.php belongs to the cPanel build, not this one')

// 2. The enquiry function. The AWS SDK is part of the Lambda runtime, so it is left out of the bundle.
rmSync(dist, { recursive: true, force: true })
mkdirSync(path.join(dist, 'enquiry'), { recursive: true })
await build({
  entryPoints: [path.join(root, 'aws/enquiry/handler.ts')],
  outfile: path.join(dist, 'enquiry/index.js'),
  bundle: true,
  platform: 'node',
  target: 'node22',
  format: 'cjs',
  // server-only is an empty module under this condition, as on the Next.js server.
  conditions: ['react-server'],
  // Only the Vercel build uses these; they are never loaded on AWS.
  external: ['@aws-sdk/*', '@vercel/blob', 'botid', 'botid/*'],
  legalComments: 'none',
  logLevel: 'warning',
})
execFileSync('zip', ['-qj', path.join(dist, 'enquiry.zip'), path.join(dist, 'enquiry/index.js')])

// 3. The site template, with the CloudFront Function's code in place of its placeholder
const template = readFileSync(path.join(root, 'aws/site.yml'), 'utf8')
const code = readFileSync(path.join(root, 'aws/viewer-request.js'), 'utf8').trimEnd()
if (Buffer.byteLength(code) > 10 * 1024) throw new Error('aws/viewer-request.js is over CloudFront’s 10 KB limit')
const site = template.replace(/^([ \t]*)__VIEWER_REQUEST_JS__$/m, (_, indent) =>
  code
    .split('\n')
    .map((line) => (line ? indent + line : ''))
    .join('\n'),
)
if (site === template) throw new Error('aws/site.yml has no __VIEWER_REQUEST_JS__ placeholder')
writeFileSync(path.join(dist, 'site.yml'), site)

console.log(`\nReady for ${siteUrl}: out/, dist/aws/enquiry.zip and dist/aws/site.yml`)
