import type { CSSProperties } from 'react'
import type { FeatureKey } from '@/lib/content'
import {
  boreBands,
  cylinderBands,
  hexBands,
  mapper,
  place,
  radiusAt,
  segmentPath,
  silhouettePath,
  splineEdges,
  stepAt,
  type Orientation,
  type PlacedProfile,
  type PlacedSegment,
  type Profile,
} from './geometry'

export type Tone = 'dark' | 'light'

type Palette = {
  steel: readonly string[]
  ground: readonly string[]
  mark: readonly string[]
  edge: string
  feed: string
  line: string
  text: string
  section: string
  hatch: string
  bore: readonly string[]
  hidden: string
  stage: string
}

/* Six flat tone steps per material, darkest first. `mark` is the red a checker uses on a drawing. */
const palettes: Record<Tone, Palette> = {
  dark: {
    steel: ['#30353A', '#4A5056', '#61686E', '#7C838A', '#9DA4AA', '#C3C8CC'],
    ground: ['#3A4046', '#566067', '#76808A', '#9AA3AB', '#C6CCD1', '#EEF1F3'],
    mark: ['#5C0D10', '#7D1217', '#A1181F', '#C42028', '#D9383F', '#E86A70'],
    edge: '#0E1012',
    feed: 'rgba(14,16,18,0.16)',
    line: 'rgba(236,235,230,0.62)',
    text: '#ECEBE6',
    section: '#6A7177',
    hatch: 'rgba(14,16,18,0.55)',
    bore: ['#15181B', '#1B1F22', '#22272B', '#2B3034'],
    hidden: 'rgba(236,235,230,0.42)',
    stage: '#202326',
  },
  light: {
    steel: ['#4B5258', '#646B71', '#80878D', '#9EA4A9', '#BDC2C6', '#DDE0E2'],
    ground: ['#50585F', '#6D767D', '#8D959C', '#AFB6BB', '#D2D7DA', '#F2F4F5'],
    mark: ['#5C0D10', '#7D1217', '#A1181F', '#C42028', '#D9383F', '#E86A70'],
    edge: '#23272B',
    feed: 'rgba(35,39,43,0.14)',
    line: 'rgba(28,30,33,0.72)',
    text: '#1C1E21',
    section: '#C3C7CA',
    hatch: 'rgba(35,39,43,0.55)',
    bore: ['#3A4046', '#454C52', '#51585E', '#5D646A'],
    hidden: 'rgba(28,30,33,0.5)',
    stage: '#F3F2EE',
  },
}

type Side = 'a' | 'b'

export type Annotation =
  | {
      kind: 'label'
      at: number
      side: Side
      text: string
      /** Shorter text shown on narrow screens. */
      short?: string
      reach?: number
      shift?: number
      emphasis?: boolean
    }
  | {
      kind: 'balloon'
      at: number
      side: Side
      number: string
      label: string
      href?: string
      feature?: FeatureKey
      reach?: number
      shift?: number
    }
  | { kind: 'diameter'; at: number; text: string; side?: Side }
  | { kind: 'length'; from: number; to: number; side: Side; reach: number; text: string }
  | { kind: 'datum'; at: number; side: Side; letter: string }
  | { kind: 'finish'; at: number; side: Side }

export type PartDrawingProps = {
  profile: Profile
  /** Unique prefix for SVG ids on the page. */
  id: string
  title: string
  orientation?: Orientation
  tone?: Tone
  /** Feature marked in red. Other features stay in steel. */
  active?: FeatureKey | null
  section?: boolean
  annotations?: readonly Annotation[]
  /** Part of the axis to show; defaults to the whole part with a margin. */
  window?: { from: number; to: number }
  /** Half-width of the drawing across the axis; defaults to the largest radius plus room for labels. */
  radialExtent?: number
  preserveAspectRatio?: string
  className?: string
  style?: CSSProperties
  /** When true the drawing is a group of links instead of a single image. */
  interactive?: boolean
  /** Radius of numbered balloons, in drawing units. */
  balloonRadius?: number
}

export function PartDrawing({
  profile,
  id,
  title,
  orientation = 'horizontal',
  tone = 'dark',
  active = null,
  section = false,
  annotations = [],
  window,
  radialExtent,
  preserveAspectRatio = 'xMidYMid meet',
  className,
  style,
  interactive = false,
  balloonRadius = 9,
}: PartDrawingProps) {
  const p = palettes[tone]
  const placed = place(profile)
  const from = window?.from ?? -placed.length * 0.04
  const to = window?.to ?? placed.length * 1.04
  const extent = radialExtent ?? placed.rMax * 2.2
  const map = mapper(orientation)

  const viewBox =
    orientation === 'horizontal'
      ? `${from} ${-extent} ${to - from} ${extent * 2}`
      : `${-extent} ${from} ${extent * 2} ${to - from}`

  const transform = orientation === 'horizontal' ? undefined : 'matrix(0 1 1 0 0 0)'
  const clipId = `${id}-clip`
  const titleId = `${id}-title`
  const layers: readonly FeatureKey[] = active ? [active] : []

  const lineStart: [number, number] = map(from, 0)
  const lineEnd: [number, number] = map(to, 0)

  return (
    <svg
      viewBox={viewBox}
      preserveAspectRatio={preserveAspectRatio}
      className={className}
      style={style}
      role={interactive ? 'group' : 'img'}
      aria-labelledby={titleId}
      data-tone={tone}
    >
      <title id={titleId}>{title}</title>
      <defs>
        <clipPath id={clipId}>
          <path d={silhouettePath(placed)} />
        </clipPath>
        <pattern id={`${id}-feed`} width="3.2" height="40" patternUnits="userSpaceOnUse">
          <rect width="0.55" height="40" fill={p.feed} />
        </pattern>
        <pattern id={`${id}-hatch`} width="4.2" height="4.2" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <rect width="0.7" height="4.2" fill={p.hatch} />
        </pattern>
      </defs>

      {/* Centre line: long dash, short dash */}
      <line
        x1={lineStart[0]}
        y1={lineStart[1]}
        x2={lineEnd[0]}
        y2={lineEnd[1]}
        stroke={p.hidden}
        strokeWidth="1"
        strokeDasharray="22 5 4 5"
        vectorEffect="non-scaling-stroke"
      />

      <g transform={transform}>
        <g clipPath={`url(#${clipId})`}>
          {placed.segments.map((s) => (
            <SegmentTones key={s.index} s={s} palette={p} material={s.kind === 'journal' ? p.ground : p.steel} id={id} section={section} />
          ))}
        </g>

        {layers.map((feature) => (
          <g
            key={feature}
            className="dw-highlight"
            data-feature={feature}
            clipPath={`url(#${clipId})`}
            aria-hidden="true"
          >
            {placed.segments
              .filter((s) => s.feature === feature && feature !== 'milling')
              .map((s) => (
                <SegmentTones key={s.index} s={s} palette={p} material={p.mark} id={id} section={section} />
              ))}
          </g>
        ))}

        {/* Keyways and cross holes sit on top of the shaded surface. */}
        {placed.segments.map((s) => (
          <SurfaceFeatures key={`f${s.index}`} s={s} palette={p} layers={layers} />
        ))}

        {/* Segment edges, chamfer lines and the outline. */}
        <g fill="none" stroke={p.edge} strokeWidth="0.9" vectorEffect="non-scaling-stroke">
          {placed.segments.map((s) => (
            <path key={`e${s.index}`} d={segmentPath(s)} vectorEffect="non-scaling-stroke" />
          ))}
          {placed.segments.map((s) => (
            <ChamferLines key={`c${s.index}`} s={s} />
          ))}
        </g>

        <CentreHoles placed={placed} profile={profile} palette={p} layers={layers} />

        {layers.includes('inspection') ? (
          <g className="dw-highlight" data-feature="inspection" aria-hidden="true">
            <path
              d={silhouettePath(placed)}
              fill="none"
              stroke={p.mark[4]}
              strokeWidth="2.5"
              vectorEffect="non-scaling-stroke"
            />
          </g>
        ) : null}
      </g>

      <Annotations
        annotations={annotations}
        placed={placed}
        palette={p}
        orientation={orientation}
        interactive={interactive}
        balloonRadius={balloonRadius}
      />
    </svg>
  )
}

function SegmentTones({
  s,
  palette,
  material,
  id,
  section,
}: {
  s: PlacedSegment
  palette: Palette
  material: readonly string[]
  id: string
  section: boolean
}) {
  const kind = s.kind ?? 'plain'
  const len = s.x1 - s.x0
  const bands = kind === 'hex' ? hexBands : cylinderBands
  const visible = section ? bands.filter((b) => b.from < 0) : bands
  const pick = (step: number) => material[Math.max(0, Math.min(5, step - (kind === 'groove' ? 1 : 0)))] ?? material[3]

  return (
    <g>
      {visible.map((b) => {
        const y0 = b.from * s.r
        const y1 = section ? Math.min(b.to, 0) * s.r : b.to * s.r
        return <rect key={b.from} x={s.x0} y={y0} width={len} height={y1 - y0} fill={pick(b.step)} />
      })}

      {kind === 'journal' ? (
        <rect x={s.x0} y={-0.62 * s.r} width={len} height={0.05 * s.r} fill={material[5]} opacity="0.9" />
      ) : null}

      {kind === 'plain' || kind === 'collar' ? (
        <rect x={s.x0} y={-s.r} width={len} height={section ? s.r : s.r * 2} fill={`url(#${id}-feed)`} />
      ) : null}

      {kind === 'spline' ? <SplineTeeth s={s} material={material} section={section} /> : null}
      {kind === 'thread' ? <ThreadLines s={s} material={material} section={section} /> : null}
      {kind === 'hex' ? (
        <g stroke={palette.edge} strokeWidth="0.6" vectorEffect="non-scaling-stroke">
          <line x1={s.x0} x2={s.x1} y1={-0.5 * s.r} y2={-0.5 * s.r} vectorEffect="non-scaling-stroke" />
          {section ? null : <line x1={s.x0} x2={s.x1} y1={0.5 * s.r} y2={0.5 * s.r} vectorEffect="non-scaling-stroke" />}
        </g>
      ) : null}

      {section ? <SectionHalf s={s} palette={palette} id={id} /> : null}
    </g>
  )
}

function SectionHalf({ s, palette, id }: { s: PlacedSegment; palette: Palette; id: string }) {
  const len = s.x1 - s.x0
  const rb = s.bore ? s.bore / 2 : 0
  return (
    <g>
      <rect x={s.x0} y={rb} width={len} height={s.r - rb} fill={palette.section} />
      <rect x={s.x0} y={rb} width={len} height={s.r - rb} fill={`url(#${id}-hatch)`} />
      {rb > 0
        ? boreBands.map((b) => (
            <rect
              key={b.from}
              x={s.x0}
              y={b.from * rb}
              width={len}
              height={(b.to - b.from) * rb}
              fill={palette.bore[b.step] ?? palette.bore[0]}
            />
          ))
        : null}
      {rb > 0 ? (
        <line
          x1={s.x0}
          x2={s.x1}
          y1={-rb}
          y2={-rb}
          stroke={palette.hidden}
          strokeWidth="0.9"
          strokeDasharray="5 3"
          vectorEffect="non-scaling-stroke"
        />
      ) : null}
    </g>
  )
}

function SplineTeeth({ s, material, section }: { s: PlacedSegment; material: readonly string[]; section: boolean }) {
  const edges = splineEdges(s.r, s.teeth ?? 20)
  const len = s.x1 - s.x0
  const rects = []
  for (let k = 0; k < edges.length - 1; k++) {
    const y0 = edges[k] ?? 0
    const y1 = edges[k + 1] ?? 0
    if (section && y0 >= 0) break
    const mid = (y0 + y1) / 2 / s.r
    const root = k % 2 === 1
    const step = Math.max(0, stepAt(mid) - (root ? 2 : 0))
    rects.push(
      <rect key={k} x={s.x0} y={y0} width={len} height={Math.max(0.2, (section ? Math.min(y1, 0) : y1) - y0)} fill={material[step]} />,
    )
  }
  return <g>{rects}</g>
}

function ThreadLines({ s, material, section }: { s: PlacedSegment; material: readonly string[]; section: boolean }) {
  const pitch = s.pitch ?? 6
  const lines = []
  for (let x = s.x0 - s.r; x < s.x1; x += pitch) {
    lines.push(
      <line
        key={x}
        x1={x}
        y1={-s.r}
        x2={x + pitch * 0.55}
        y2={section ? 0 : s.r}
        stroke={material[1]}
        strokeWidth={pitch * 0.38}
        opacity="0.75"
      />,
    )
  }
  return (
    <svg x={s.x0} y={-s.r} width={s.x1 - s.x0} height={s.r * 2} viewBox={`${s.x0} ${-s.r} ${s.x1 - s.x0} ${s.r * 2}`} overflow="hidden">
      {lines}
    </svg>
  )
}

function SurfaceFeatures({ s, palette, layers }: { s: PlacedSegment; palette: Palette; layers: readonly FeatureKey[] }) {
  if (!s.keyway && !s.holes?.length) return null
  const markVisible = layers.includes('milling')
  const pocket = (material: readonly string[]) => (
    <>
      {s.keyway ? (
        <g>
          <rect
            x={s.x0 + s.keyway.at}
            y={-s.keyway.w / 2}
            width={s.keyway.len}
            height={s.keyway.w}
            rx={s.keyway.w / 2}
            fill={material[0]}
          />
          <rect
            x={s.x0 + s.keyway.at + 2.2}
            y={-s.keyway.w / 2 + 3.4}
            width={s.keyway.len - 4.4}
            height={s.keyway.w - 5.6}
            rx={(s.keyway.w - 5.6) / 2}
            fill={material[2]}
          />
        </g>
      ) : null}
      {s.holes?.map((h) => (
        <g key={h.at}>
          <circle cx={s.x0 + h.at} cy={0} r={h.d / 2} fill={material[0]} />
          <circle cx={s.x0 + h.at + h.d * 0.12} cy={h.d * 0.12} r={h.d * 0.36} fill={material[1]} />
        </g>
      ))}
    </>
  )
  return (
    <g>
      {pocket(palette.steel)}
      {markVisible ? (
        <g className="dw-highlight" data-feature="milling" aria-hidden="true">
          {pocket(palette.mark)}
        </g>
      ) : null}
    </g>
  )
}

function ChamferLines({ s }: { s: PlacedSegment }) {
  const [cl, cr] = s.chamfer ?? [0, 0]
  return (
    <>
      {cl > 0 ? <line x1={s.x0 + cl} x2={s.x0 + cl} y1={-s.r} y2={s.r} strokeWidth="0.6" vectorEffect="non-scaling-stroke" /> : null}
      {cr > 0 ? <line x1={s.x1 - cr} x2={s.x1 - cr} y1={-s.r} y2={s.r} strokeWidth="0.6" vectorEffect="non-scaling-stroke" /> : null}
    </>
  )
}

function CentreHoles({
  placed,
  profile,
  palette,
  layers,
}: {
  placed: PlacedProfile
  profile: Profile
  palette: Palette
  layers: readonly FeatureKey[]
}) {
  const [left, right] = profile.centres ?? [false, false]
  const depth = 11
  const half = 5.5
  const cones: string[] = []
  if (left) cones.push(`M0 ${-half} L${depth} 0 L0 ${half}`)
  if (right) cones.push(`M${placed.length} ${-half} L${placed.length - depth} 0 L${placed.length} ${half}`)
  if (!cones.length) return null
  return (
    <g>
      {cones.map((d) => (
        <path
          key={d}
          d={d}
          fill="none"
          stroke={palette.hidden}
          strokeWidth="1"
          strokeDasharray="3 2"
          vectorEffect="non-scaling-stroke"
        />
      ))}
      {layers.includes('centres') ? (
        <g className="dw-highlight" data-feature="centres" aria-hidden="true">
          {cones.map((d) => (
            <path key={d} d={`${d} Z`} fill={palette.mark[4]} />
          ))}
        </g>
      ) : null}
    </g>
  )
}

function Annotations({
  annotations,
  placed,
  palette,
  orientation,
  interactive,
  balloonRadius,
}: {
  annotations: readonly Annotation[]
  placed: PlacedProfile
  palette: Palette
  orientation: Orientation
  interactive: boolean
  balloonRadius: number
}) {
  const map = mapper(orientation)
  const sign = (side: Side) => (side === 'a' ? -1 : 1)
  const horizontal = orientation === 'horizontal'

  return (
    <g className="dw-annotations">
      {annotations.map((a, i) => {
        if (a.kind === 'label' || a.kind === 'balloon') {
          const r = radiusAt(placed, a.at)
          const reach = a.reach ?? placed.rMax + 18
          const shift = a.shift ?? 0
          const [sx, sy] = map(a.at, sign(a.side) * r)
          const [kx, ky] = map(a.at + shift, sign(a.side) * reach)
          if (a.kind === 'label') {
            const anchor = horizontal ? 'middle' : a.side === 'a' ? 'end' : 'start'
            const [tx, ty] = horizontal
              ? [kx, ky + (a.side === 'a' ? -4 : 11)]
              : [kx + (a.side === 'a' ? -4 : 4), ky + 3.5]
            return (
              <g key={i}>
                <line x1={sx} y1={sy} x2={kx} y2={ky} stroke={palette.line} strokeWidth="1" vectorEffect="non-scaling-stroke" />
                <circle cx={sx} cy={sy} r="1.6" fill={palette.line} />
                <text
                  x={tx}
                  y={ty}
                  textAnchor={anchor}
                  className={`dw-label${a.emphasis ? ' dw-label--strong' : ''}${a.short ? ' dw-long' : ''}`}
                  fill={palette.text}
                >
                  {a.text}
                </text>
                {a.short ? (
                  <text
                    x={tx}
                    y={ty}
                    textAnchor={anchor}
                    className={`dw-label dw-short${a.emphasis ? ' dw-label--strong' : ''}`}
                    fill={palette.text}
                    aria-hidden="true"
                  >
                    {a.short}
                  </text>
                ) : null}
              </g>
            )
          }
          const balloon = (
            <g className="dw-balloon" data-feature={a.feature}>
              <line x1={sx} y1={sy} x2={kx} y2={ky} stroke={palette.line} strokeWidth="1" vectorEffect="non-scaling-stroke" />
              <circle cx={sx} cy={sy} r="1.6" fill={palette.line} />
              <circle className="dw-balloon-ring" cx={kx} cy={ky} r={balloonRadius} fill={palette.stage} stroke={palette.line} strokeWidth="1" vectorEffect="non-scaling-stroke" />
              <text x={kx} y={ky + balloonRadius * 0.4} textAnchor="middle" className="dw-balloon-text" fill={palette.text}>
                {a.number}
              </text>
            </g>
          )
          return interactive && a.href ? (
            <a key={i} href={a.href} aria-label={a.label} className="dw-balloon-link">
              {balloon}
            </a>
          ) : (
            <g key={i}>{balloon}</g>
          )
        }

        if (a.kind === 'diameter') {
          const r = radiusAt(placed, a.at)
          const [x1, y1] = map(a.at, -r)
          const [x2, y2] = map(a.at, r)
          const ext = sign(a.side ?? 'a') * (r + 26)
          const [tx, ty] = map(a.at, ext)
          return (
            <g key={i}>
              <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={palette.line} strokeWidth="1" vectorEffect="non-scaling-stroke" />
              <Arrow at={[x1, y1]} toward={[x2, y2]} fill={palette.line} />
              <Arrow at={[x2, y2]} toward={[x1, y1]} fill={palette.line} />
              <line
                x1={horizontal ? x1 : x1}
                y1={horizontal ? y1 : y1}
                x2={tx}
                y2={ty}
                stroke={palette.line}
                strokeWidth="1"
                vectorEffect="non-scaling-stroke"
              />
              <text
                x={horizontal ? tx + 3 : tx - 3}
                y={horizontal ? ty - 3 : ty - 3}
                textAnchor={horizontal ? 'start' : 'end'}
                className="dw-label"
                fill={palette.text}
              >
                {a.text}
              </text>
            </g>
          )
        }

        if (a.kind === 'length') {
          const y = sign(a.side) * a.reach
          const rFrom = radiusAt(placed, a.from + 0.01)
          const rTo = radiusAt(placed, a.to - 0.01)
          const [e1x, e1y] = map(a.from, sign(a.side) * (rFrom + 3))
          const [e1x2, e1y2] = map(a.from, y + sign(a.side) * 4)
          const [e2x, e2y] = map(a.to, sign(a.side) * (rTo + 3))
          const [e2x2, e2y2] = map(a.to, y + sign(a.side) * 4)
          const [d1x, d1y] = map(a.from, y)
          const [d2x, d2y] = map(a.to, y)
          const [tx, ty] = map((a.from + a.to) / 2, y)
          return (
            <g key={i}>
              <line x1={e1x} y1={e1y} x2={e1x2} y2={e1y2} stroke={palette.line} strokeWidth="0.8" vectorEffect="non-scaling-stroke" />
              <line x1={e2x} y1={e2y} x2={e2x2} y2={e2y2} stroke={palette.line} strokeWidth="0.8" vectorEffect="non-scaling-stroke" />
              <line x1={d1x} y1={d1y} x2={d2x} y2={d2y} stroke={palette.line} strokeWidth="1" vectorEffect="non-scaling-stroke" />
              <Arrow at={[d1x, d1y]} toward={[d2x, d2y]} fill={palette.line} />
              <Arrow at={[d2x, d2y]} toward={[d1x, d1y]} fill={palette.line} />
              <text
                x={horizontal ? tx : tx + (a.side === 'a' ? -4 : 4)}
                y={horizontal ? ty + (a.side === 'a' ? -4 : 11) : ty + 3.5}
                textAnchor={horizontal ? 'middle' : a.side === 'a' ? 'end' : 'start'}
                className="dw-label"
                fill={palette.text}
              >
                {a.text}
              </text>
            </g>
          )
        }

        if (a.kind === 'datum') {
          const r = radiusAt(placed, a.at)
          const s = sign(a.side)
          const [bx, by] = map(a.at, s * r)
          const [b1x, b1y] = map(a.at - 4, s * r)
          const [b2x, b2y] = map(a.at + 4, s * r)
          const [tipx, tipy] = map(a.at, s * (r + 6))
          const [stemx, stemy] = map(a.at, s * (r + 15))
          const [boxx, boxy] = map(a.at, s * (r + 22))
          return (
            <g key={i}>
              <path d={`M${b1x} ${b1y} L${b2x} ${b2y} L${tipx} ${tipy} Z`} fill={palette.line} />
              <line x1={bx} y1={by} x2={stemx} y2={stemy} stroke={palette.line} strokeWidth="1" vectorEffect="non-scaling-stroke" />
              <rect x={boxx - 7} y={boxy - 7} width="14" height="14" fill="none" stroke={palette.line} strokeWidth="1" vectorEffect="non-scaling-stroke" />
              <text x={boxx} y={boxy + 3.4} textAnchor="middle" className="dw-balloon-text" fill={palette.text}>
                {a.letter}
              </text>
            </g>
          )
        }

        if (a.kind === 'finish') {
          // Surface texture symbol: vertex on the surface, short leg, long leg, top bar.
          const r = radiusAt(placed, a.at)
          const s = sign(a.side)
          const local: [number, number][] = [[-4, 7], [0, 0], [8, 14], [20, 14]]
          const toDrawing = ([u, v]: [number, number]) => map(a.at + u, s * (r + v))
          const pts = local.map(toDrawing)
          const d = pts.map(([px, py], k) => `${k === 0 ? 'M' : 'L'}${px} ${py}`).join(' ')
          return <path key={i} d={d} fill="none" stroke={palette.line} strokeWidth="1" vectorEffect="non-scaling-stroke" />
        }

        return null
      })}
    </g>
  )
}

function Arrow({ at, toward, fill }: { at: [number, number]; toward: [number, number]; fill: string }) {
  const dx = toward[0] - at[0]
  const dy = toward[1] - at[1]
  const len = Math.hypot(dx, dy) || 1
  const ux = dx / len
  const uy = dy / len
  const size = 6
  const wing = 2.2
  const bx = at[0] + ux * size
  const by = at[1] + uy * size
  const d = `M${at[0]} ${at[1]} L${bx - uy * wing} ${by + ux * wing} L${bx + uy * wing} ${by - ux * wing} Z`
  return <path d={d} fill={fill} />
}
