import { ViewTransition, type ReactNode } from 'react'

/** Fades page content between routes. Wrap each page, not the layout: layouts persist across navigations. */
export function PageTransition({ children }: { children: ReactNode }) {
  return (
    <ViewTransition enter="page-in" exit="page-out" default="none">
      {children}
    </ViewTransition>
  )
}
