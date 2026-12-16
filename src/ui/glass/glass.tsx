'use client'

import { useEffect } from 'react'
import { startGlassLight } from './light'

/** Starts the light that follows the pointer across glass panels. */
export function GlassLight() {
  useEffect(() => startGlassLight(), [])
  return null
}

