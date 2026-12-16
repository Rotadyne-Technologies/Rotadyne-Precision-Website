'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useCallback, useEffect, useId, useRef, useState } from 'react'
import { navigation, primaryAction } from '@/lib/site'
import { Wordmark } from './wordmark'
import styles from './site-header.module.css'

function isCurrent(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(`${href}/`)
}

export function SiteHeader() {
  const pathname = usePathname()
  const [open, setOpen] = useState(false)
  const [openedOn, setOpenedOn] = useState(pathname)
  const menuId = useId()
  const toggleRef = useRef<HTMLButtonElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)

  // Close the menu after navigating to another page.
  if (open && openedOn !== pathname) setOpen(false)

  const close = useCallback((returnFocus: boolean) => {
    setOpen(false)
    if (returnFocus) toggleRef.current?.focus()
  }, [])

  useEffect(() => {
    if (!open) return
    const root = document.documentElement
    root.dataset.menuOpen = 'true'
    // The page behind the menu is covered, so keyboard and screen-reader focus stay in the menu.
    const behind = [document.getElementById('main'), document.querySelector('body > footer')].filter(
      (el): el is HTMLElement => el instanceof HTMLElement,
    )
    for (const el of behind) el.inert = true
    panelRef.current?.querySelector<HTMLElement>('a')?.focus()
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') close(true)
    }
    const desktop = window.matchMedia('(min-width: 64rem)')
    const onResize = () => {
      if (desktop.matches) close(false)
    }
    window.addEventListener('keydown', onKey)
    desktop.addEventListener('change', onResize)
    return () => {
      delete root.dataset.menuOpen
      for (const el of behind) el.inert = false
      window.removeEventListener('keydown', onKey)
      desktop.removeEventListener('change', onResize)
    }
  }, [open, close])

  return (
    <header className={styles.header}>
      <div className={`wrap ${styles.bar}`}>
        <Link href="/" className={styles.home} aria-label="Rotadyne Precision Engineering, home">
          <Wordmark />
        </Link>

        <nav className={styles.nav} aria-label="Main">
          <ul className={styles.links}>
            {navigation.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className={styles.link}
                  aria-current={isCurrent(pathname, item.href) ? 'page' : undefined}
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
          <Link href={primaryAction.href} className={`button button--quiet ${styles.cta}`}>
            {primaryAction.label}
          </Link>
        </nav>

        <button
          ref={toggleRef}
          type="button"
          className={styles.toggle}
          aria-expanded={open}
          aria-controls={menuId}
          onClick={() => {
            setOpenedOn(pathname)
            setOpen((value) => !value)
          }}
        >
          {open ? 'Close' : 'Menu'}
        </button>
      </div>

      <div id={menuId} ref={panelRef} className={styles.panel} hidden={!open}>
        <nav aria-label="Main" className={`wrap ${styles.panelInner}`}>
          <ul className={styles.panelLinks}>
            <li>
              <Link href="/" className={styles.panelLink} aria-current={pathname === '/' ? 'page' : undefined}>
                Home
              </Link>
            </li>
            {navigation.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className={styles.panelLink}
                  aria-current={isCurrent(pathname, item.href) ? 'page' : undefined}
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
          <Link href={primaryAction.href} className={`button ${styles.panelCta}`}>
            {primaryAction.label}
          </Link>
        </nav>
      </div>
    </header>
  )
}
