import type { ReactNode } from 'react'

/**
 * A visible note for information Rotadyne still has to supply.
 * Search the codebase for <Draft to find every one before launch.
 */
export function Draft({ children, className }: { children: ReactNode; className?: string }) {
  // The live site leaves draft notes out; review builds show them.
  if (process.env.NEXT_PUBLIC_HIDE_DRAFTS === '1') return null
  return (
    <p className={className ? `draft ${className}` : 'draft'} data-draft>
      <strong>Draft: </strong>
      {children}
    </p>
  )
}
