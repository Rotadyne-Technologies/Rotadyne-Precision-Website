'use client'

import { useEffect } from 'react'

/**
 * Pause and play for moving photographs and the grinding film. The buttons are rendered
 * on the server and shown only once this script runs; one listener serves them all.
 */
export function MotionController() {
  useEffect(() => {
    document.documentElement.dataset.js = ''

    // Films do not play on their own for people who ask for less motion.
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      for (const video of document.querySelectorAll('video[autoplay]')) {
        if (video instanceof HTMLVideoElement) video.pause()
      }
    }

    const onClick = (event: MouseEvent) => {
      const button = event.target instanceof Element ? event.target.closest('[data-motion-toggle]') : null
      if (!(button instanceof HTMLButtonElement)) return
      const root = button.closest<HTMLElement>('[data-motion-root]')
      if (!root) return
      const pausing = !('paused' in root.dataset)
      if (pausing) root.dataset.paused = ''
      else delete root.dataset.paused
      for (const video of root.querySelectorAll('video')) {
        if (pausing) video.pause()
        else void video.play().catch(() => {})
      }
      const label = button.getAttribute('aria-label') ?? ''
      button.setAttribute('aria-label', pausing ? label.replace(/^Pause/, 'Play') : label.replace(/^Play/, 'Pause'))
    }

    document.addEventListener('click', onClick)
    return () => document.removeEventListener('click', onClick)
  }, [])

  return null
}
