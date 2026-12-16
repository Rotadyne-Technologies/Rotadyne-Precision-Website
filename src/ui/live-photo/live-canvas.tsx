'use client'

import { useEffect, useRef } from 'react'
import { startLivePhoto } from './engine'

/** The drawing surface of a live photograph; it starts the camera once it is on the page. */
export function LiveCanvas({ className }: { className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = ref.current
    const root = canvas?.closest<HTMLElement>('[data-live-photo]')
    if (!canvas || !root) return
    return startLivePhoto(root, canvas)
  }, [])

  return <canvas ref={ref} className={className} aria-hidden="true" />
}
