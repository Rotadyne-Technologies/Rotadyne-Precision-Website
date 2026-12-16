import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { ImageResponse } from 'next/og'

export const alt = 'Rotadyne Precision Engineering: engine shafts and fuel-injection parts, made to drawing in Miraj since 1967'
export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'
export const dynamic = 'force-static'

const PAPER = '#f3f2ee'
const INK = '#1c1e21'
const MUTED = '#545a61'
const GRAPHITE = '#202326'
const RED = ['#7d1217', '#a1181f', '#c42028', '#d9383f', '#e86a70']
const STEEL = ['#4a5056', '#61686e', '#7c838a', '#9da4aa', '#c3c8cc']

/** A cylinder drawn as flat vertical tone bands, lit from the left. */
function Cylinder({ width, height, tones }: { width: number; height: number; tones: string[] }) {
  const shares = [0.14, 0.2, 0.26, 0.22, 0.18]
  return (
    <div style={{ display: 'flex', width, height }}>
      {shares.map((share, i) => (
        <div key={i} style={{ width: width * share, height, background: tones[[3, 4, 2, 1, 0][i] ?? 0] }} />
      ))}
    </div>
  )
}

function Spline({ width, height }: { width: number; height: number }) {
  const teeth = 11
  return (
    <div style={{ display: 'flex', width, height }}>
      {Array.from({ length: teeth }, (_, i) => {
        const t = Math.cos(((i + 0.5) / teeth) * Math.PI)
        const w = width * (Math.sin(((i + 0.5) / teeth) * Math.PI) / 7.1)
        const tone = i % 2 === 1 ? STEEL[0] : STEEL[Math.max(0, Math.min(4, Math.round(2 + t * 2)))]
        return <div key={i} style={{ width: w, height, background: tone }} />
      })}
    </div>
  )
}

export default async function Image() {
  const [regular, semibold, logo] = await Promise.all([
    readFile(join(process.cwd(), 'assets/fonts/Archivo-Regular.ttf')),
    readFile(join(process.cwd(), 'assets/fonts/Archivo-SemiBold.ttf')),
    readFile(join(process.cwd(), 'public/rotadyne-logo.svg')),
  ])
  const logoSrc = `data:image/svg+xml;base64,${logo.toString('base64')}`

  return new ImageResponse(
    (
      <div style={{ display: 'flex', width: '100%', height: '100%', background: PAPER, fontFamily: 'Archivo' }}>
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            width: 760,
            padding: '56px 64px',
          }}
        >
          <img src={logoSrc} width={267} height={64} alt="" />
          <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
            <div style={{ display: 'flex', flexDirection: 'column', fontSize: 70, lineHeight: 1, letterSpacing: -2, color: INK }}>
              <span>Engine shafts and</span>
              <span>fuel-injection parts</span>
            </div>
            <div style={{ display: 'flex', fontSize: 28, lineHeight: 1.35, color: MUTED, maxWidth: 600 }}>
              Turned, hobbed and ground to drawing in Miraj, India, since 1967.
            </div>
          </div>
          <div style={{ display: 'flex', fontSize: 24, fontWeight: 600, color: INK }}>
            IATF 16949:2016 and ISO 9001:2015 certified
          </div>
        </div>
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            width: 440,
            height: '100%',
            background: GRAPHITE,
          }}
        >
          <Cylinder width={150} height={120} tones={STEEL} />
          <Cylinder width={136} height={230} tones={RED} />
          <div style={{ display: 'flex', width: 112, height: 22, background: STEEL[1] }} />
          <Spline width={124} height={260} />
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: 'Archivo', data: regular, weight: 400, style: 'normal' },
        { name: 'Archivo', data: semibold, weight: 600, style: 'normal' },
      ],
    },
  )
}
