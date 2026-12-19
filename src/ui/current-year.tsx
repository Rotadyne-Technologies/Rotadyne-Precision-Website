'use client'

import { useSyncExternalStore } from 'react'
import { company } from '@/lib/site'

/**
 * Dates that must stay right after the site is published: the page is built with the year it was
 * built in, and the visitor's browser puts in the current year. So "59 years" becomes "60 years"
 * on 1 January 2027 without publishing the site again.
 */
const subscribe = () => () => {}
const thisYear = () => new Date().getFullYear()

function useYear(builtIn: number) {
  return useSyncExternalStore(subscribe, thisYear, () => builtIn)
}

/** The current year, for the copyright line. */
export function CurrentYear({ builtIn }: { builtIn: number }) {
  return <>{useYear(builtIn)}</>
}

/** Whole years since Rotadyne was established. */
export function YearsSince({ builtIn }: { builtIn: number }) {
  return <>{useYear(builtIn) - company.establishedYear}</>
}

/** Shown only in Rotadyne's 60th year (2027); nothing before or after it. */
export function SixtiethYear({ builtIn, className }: { builtIn: number; className?: string }) {
  const year = useYear(builtIn)
  if (year - company.establishedYear !== 60) return null
  return (
    <p className={className}>
      60 years of precision machining, {company.establishedYear}–{year}
    </p>
  )
}
