// Builds the site as plain files for a cPanel (Apache + PHP) host, ready to upload.
//
//   npm run build:cpanel                      -> out/ and rotadyne-cpanel.zip
//   SITE_URL=https://www.example.com npm run build:cpanel
//
// The pages are exported by Next.js (DEPLOY_TARGET=cpanel in next.config.ts); deploy/cpanel/
// adds the form handler (enquiry.php), .htaccess and PHP upload limits. Draft notes are left out.
import { execFileSync } from 'node:child_process'
import { cpSync, existsSync, readdirSync, rmSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)))
const out = path.join(root, 'out')
const zipFile = path.join(root, 'rotadyne-cpanel.zip')
const siteUrl = (process.env.SITE_URL || 'https://rotadynetools.com').replace(/\/$/, '')

rmSync(out, { recursive: true, force: true })
execFileSync(process.execPath, [path.join(root, 'node_modules/next/dist/bin/next'), 'build'], {
  cwd: root,
  stdio: 'inherit',
  env: {
    ...process.env,
    DEPLOY_TARGET: 'cpanel',
    NEXT_PUBLIC_SITE_URL: siteUrl,
    NEXT_PUBLIC_HIDE_DRAFTS: '1',
    NEXT_TELEMETRY_DISABLED: '1',
  },
})

const extras = path.join(root, 'deploy/cpanel')
for (const name of readdirSync(extras)) cpSync(path.join(extras, name), path.join(out, name), { recursive: true })

for (const required of ['index.html', 'contact.html', '404.html', 'enquiry.php', '.htaccess']) {
  if (!existsSync(path.join(out, required))) throw new Error(`out/${required} is missing`)
}

rmSync(zipFile, { force: true })
try {
  execFileSync('zip', ['-qr', '-X', zipFile, '.'], { cwd: out, stdio: 'inherit' })
  console.log(`\nReady: out/ and ${path.basename(zipFile)} for ${siteUrl}`)
} catch {
  console.log(`\nReady: out/ for ${siteUrl} (no zip command here: upload the contents of out/ instead)`)
}
