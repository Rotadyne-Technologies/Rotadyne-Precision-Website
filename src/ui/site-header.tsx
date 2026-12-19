'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useCallback, useEffect, useId, useRef, useState } from 'react'
import { navigation, primaryAction, type NavItem } from '@/lib/site'
import { Wordmark } from './wordmark'
import styles from './site-header.module.css'

function isCurrent(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(`${href}/`)
}

const inGroup = (pathname: string, item: NavItem) =>
  item.children ? item.children.some((child) => isCurrent(pathname, child.href)) : isCurrent(pathname, item.href)

/** A menu item with a small menu of its own pages (Facilities), opened by click or keyboard. */
function SubMenu({ item, pathname }: { item: NavItem & { children: NonNullable<NavItem['children']> }; pathname: string }) {
  const [open, setOpen] = useState(false)
  const [openedOn, setOpenedOn] = useState(pathname)
  const listId = useId()
  const rootRef = useRef<HTMLLIElement>(null)
  const buttonRef = useRef<HTMLButtonElement>(null)

  if (open && openedOn !== pathname) setOpen(false)

  useEffect(() => {
    if (!open) return
    const onPointer = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false)
    }
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false)
        buttonRef.current?.focus()
      }
    }
    const onFocus = (event: FocusEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false)
    }
    document.addEventListener('pointerdown', onPointer)
    document.addEventListener('keydown', onKey)
    document.addEventListener('focusin', onFocus)
    return () => {
      document.removeEventListener('pointerdown', onPointer)
      document.removeEventListener('keydown', onKey)
      document.removeEventListener('focusin', onFocus)
    }
  }, [open])

  return (
    <li ref={rootRef} className={styles.group}>
      <button
        ref={buttonRef}
        type="button"
        className={styles.link}
        aria-expanded={open}
        aria-controls={listId}
        data-current={inGroup(pathname, item) ? 'true' : undefined}
        onClick={() => {
          setOpenedOn(pathname)
          setOpen((value) => !value)
        }}
      >
        {item.label}
        <span className={styles.caret} aria-hidden="true" />
      </button>
      <ul id={listId} className={styles.subMenu} hidden={!open}>
        {item.children.map((child) => (
          <li key={child.href}>
            <Link
              href={child.href}
              className={styles.subLink}
              aria-current={isCurrent(pathname, child.href) ? 'page' : undefined}
              onClick={() => setOpen(false)}
            >
              <span className={styles.subLabel}>{child.label}</span>
              <span className={styles.subNote}>{child.note}</span>
            </Link>
          </li>
        ))}
      </ul>
    </li>
  )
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
            {navigation.map((item) =>
              item.children ? (
                <SubMenu key={item.label} item={{ ...item, children: item.children }} pathname={pathname} />
              ) : (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className={styles.link}
                    aria-current={isCurrent(pathname, item.href) ? 'page' : undefined}
                  >
                    {item.label}
                  </Link>
                </li>
              ),
            )}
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
            {navigation.map((item) =>
              item.children ? (
                <li key={item.label}>
                  <span className={styles.panelGroup}>{item.label}</span>
                  <ul className={styles.panelSub}>
                    {item.children.map((child) => (
                      <li key={child.href}>
                        <Link
                          href={child.href}
                          className={`${styles.panelLink} ${styles.panelSubLink}`}
                          aria-current={isCurrent(pathname, child.href) ? 'page' : undefined}
                        >
                          {child.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </li>
              ) : (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className={styles.panelLink}
                    aria-current={isCurrent(pathname, item.href) ? 'page' : undefined}
                  >
                    {item.label}
                  </Link>
                </li>
              ),
            )}
          </ul>
          <Link href={primaryAction.href} className={`button ${styles.panelCta}`}>
            {primaryAction.label}
          </Link>
        </nav>
      </div>
    </header>
  )
}
