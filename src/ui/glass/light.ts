/**
 * Liquid glass, the moving part: the light on a glass panel follows the pointer.
 * No framework and no imports, so the offline preview can run the same code.
 */

/** Starts the glass light for the whole page. Returns a function that stops it. */
export function startGlassLight(): () => void {
  const fine = window.matchMedia('(hover: hover) and (pointer: fine)')
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)')
  let panel: HTMLElement | null = null
  let frame = 0
  let x = 0
  let y = 0

  const release = () => {
    panel?.style.removeProperty('--gx')
    panel?.style.removeProperty('--gy')
    panel = null
  }

  const onMove = (event: PointerEvent) => {
    if (!fine.matches || reduce.matches) return
    const target = event.target instanceof Element ? event.target.closest<HTMLElement>('.glass') : null
    if (target !== panel) release()
    if (!target) return
    panel = target
    x = event.clientX
    y = event.clientY
    if (frame) return
    frame = requestAnimationFrame(() => {
      frame = 0
      if (!panel) return
      const box = panel.getBoundingClientRect()
      panel.style.setProperty('--gx', `${Math.round(x - box.left)}px`)
      panel.style.setProperty('--gy', `${Math.round(y - box.top)}px`)
    })
  }

  document.addEventListener('pointermove', onMove, { passive: true })
  document.addEventListener('pointerleave', release)
  return () => {
    document.removeEventListener('pointermove', onMove)
    document.removeEventListener('pointerleave', release)
    if (frame) cancelAnimationFrame(frame)
    release()
  }
}
