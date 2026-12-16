import type { ReactNode } from 'react'
import { MotionToggle } from '../photo-slot'
import styles from './film.module.css'

/**
 * A film frame. With a video file it plays it muted and looped, like a moving photograph,
 * with a pause button; without one it shows what is passed in (an animated drawing) instead.
 */
export function VideoSlot({
  src,
  poster,
  label,
  caption,
  children,
}: {
  /** Path to a short MP4 in /public, for example "/videos/angular-grinding.mp4". */
  src?: string
  poster?: string
  label: string
  caption?: ReactNode
  children?: ReactNode
}) {
  return (
    <figure className={styles.film} data-motion-root="">
      <div className={styles.screen}>
        {src ? (
          <video
            className={styles.video}
            src={src}
            poster={poster}
            autoPlay
            muted
            loop
            playsInline
            preload="metadata"
            aria-label={label}
          />
        ) : (
          children
        )}
        <MotionToggle label={src ? `the film of ${label}` : `the animation of ${label}`} />
      </div>
      {caption ? <figcaption className={styles.caption}>{caption}</figcaption> : null}
    </figure>
  )
}
