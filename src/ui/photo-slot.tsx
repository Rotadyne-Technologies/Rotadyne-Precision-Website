import Image, { type StaticImageData } from 'next/image'
import type { CameraMove } from './live-photo/engine'
import { LiveCanvas } from './live-photo/live-canvas'
import styles from './photo-slot.module.css'

export type Live = {
  /** Depth map of the same photograph: white is near, black is far. */
  depth: StaticImageData
  /** How the camera moves through the scene. */
  move?: CameraMove
  /** Depth that stays still while the camera moves, from 0 (far) to 1 (near). */
  focus?: number
}

type PhotoSlotProps = {
  /** What the photograph must show. Shown as a brief until a photograph is supplied. */
  brief?: string
  alt: string
  ratio?: '3/2' | '4/3' | '4/5' | '16/9' | '1/1'
  /** The field the frame sits on: it takes one tone step from it. */
  tone?: 'paper' | 'surface' | 'graphite'
  src?: StaticImageData | string
  sizes?: string
  className?: string
  /** Rise into view as it scrolls in; the number staggers it against its neighbours. */
  reveal?: number
  /** Film the photograph: a camera moves slowly through the scene. It can be paused. */
  live?: Live
}

/** Pause and play control for a moving picture. Works with MotionController. */
export function MotionToggle({ label }: { label: string }) {
  return (
    <button type="button" className={styles.toggle} data-motion-toggle aria-label={`Pause ${label}`}>
      <svg viewBox="0 0 16 16" aria-hidden="true" className={styles.pauseIcon}>
        <rect x="3.5" y="2.5" width="3" height="11" />
        <rect x="9.5" y="2.5" width="3" height="11" />
      </svg>
      <svg viewBox="0 0 16 16" aria-hidden="true" className={styles.playIcon}>
        <path d="M4 2.5 13.5 8 4 13.5Z" />
      </svg>
    </button>
  )
}

/**
 * A picture frame for Rotadyne's own photography. Without a source it renders
 * a clearly marked brief for the photograph that belongs here.
 */
export function PhotoSlot({
  brief = '',
  alt,
  ratio = '3/2',
  tone = 'paper',
  src,
  sizes = '(min-width: 64rem) 50vw, 100vw',
  className,
  reveal,
  live,
}: PhotoSlotProps) {
  const frameClass = [styles.frame, className].filter(Boolean).join(' ')
  const style = reveal === undefined ? { aspectRatio: ratio } : { aspectRatio: ratio, ['--reveal-i' as string]: reveal }
  const revealAttr = reveal === undefined ? undefined : ''
  if (src) {
    return (
      <figure
        className={frameClass}
        style={style}
        data-tone={tone}
        data-reveal={revealAttr}
        data-motion-root={live ? '' : undefined}
        data-live-photo={live ? '' : undefined}
        data-depth={live?.depth.src}
        data-move={live?.move}
        data-focus={live?.focus}
      >
        <Image src={src} alt={alt} fill sizes={sizes} className={styles.image} />
        {live ? <LiveCanvas className={styles.live} /> : null}
        {live ? <MotionToggle label="the moving photograph" /> : null}
      </figure>
    )
  }
  return (
    <figure className={frameClass} style={style} data-tone={tone} data-reveal={revealAttr} data-draft>
      <figcaption className={styles.brief}>
        <span className={styles.tag}>Photograph needed</span>
        <span className={styles.text}>{brief}</span>
      </figcaption>
    </figure>
  )
}
