'use client'

import { usePathname } from 'next/navigation'
import { useEffect } from 'react'

/**
 * Gives elements marked `data-reveal` a short rise as they first scroll into view.
 * Only elements below the fold are held back, so nothing on screen at load is hidden,
 * and nothing is hidden at all without JavaScript, under reduced motion or in print.
 */
export function RevealObserver() {
  const pathname = usePathname()

  useEffect(() => {
    const waiting = Array.from(document.querySelectorAll<HTMLElement>('[data-reveal]:not([data-reveal="in"])'))
    if (!waiting.length) return

    if (!('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      for (const el of waiting) el.dataset.reveal = 'in'
      return
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue
          const el = entry.target as HTMLElement
          el.dataset.reveal = 'in'
          observer.unobserve(el)
        }
      },
      // Any part of the element above a line just short of the bottom edge counts.
      { rootMargin: '0px 0px -6% 0px', threshold: 0 },
    )

    // Elements still waiting from an earlier run (a re-run effect, a route change) are judged again.
    // Measure every element first, then write, so the browser lays out the page once.
    // The same line the observer uses, so nothing that starts above it is ever hidden.
    const fold = window.innerHeight * 0.94
    const below = waiting.map((el) => el.getBoundingClientRect().top > fold)
    waiting.forEach((el, i) => {
      if (below[i]) {
        el.dataset.reveal = 'pending'
        observer.observe(el)
      } else if (el.dataset.reveal === 'pending') {
        el.dataset.reveal = 'in'
      }
    })

    return () => observer.disconnect()
  }, [pathname])

  return null
}
