import { useEffect, useState, useSyncExternalStore } from 'react'
import type { AnchorHTMLAttributes, MouseEvent } from 'react'
import type Lenis from 'lenis'

/** Set by the smooth-scroll setup so in-page jumps glide instead of snapping. */
export const scroller: { lenis: Lenis | null } = { lenis: null }

const subscribe = (callback: () => void) => { window.addEventListener('popstate', callback); return () => window.removeEventListener('popstate', callback) }
export const usePath = () => useSyncExternalStore(subscribe, () => window.location.pathname.replace(/\/+$/, '') || '/')

export function scrollToId(id: string, instant = false) {
  const element = document.getElementById(id)
  if (!element) return false
  if (scroller.lenis && !instant) scroller.lenis.scrollTo(element, { offset: -80 })
  else element.scrollIntoView({ behavior: instant ? 'instant' : 'smooth' })
  element.focus({ preventScroll: true })
  return true
}

/** Client-side navigation. Supports "/path", "/#section" and "#section". */
export function goTo(to: string) {
  const url = new URL(to, window.location.href)
  const samePage = url.pathname === window.location.pathname
  if (samePage && url.hash) { history.replaceState(null, '', url.pathname + url.search + url.hash); scrollToId(url.hash.slice(1)); return }
  history.pushState(null, '', url.pathname + url.search + url.hash)
  window.dispatchEvent(new PopStateEvent('popstate'))
}

/** After a route change, scroll to the hash target (waiting for it to render) or to the top. */
export function useScrollOnRoute(path: string) {
  useEffect(() => {
    const hash = window.location.hash.slice(1)
    if (!hash) { scroller.lenis?.scrollTo(0, { immediate: true }); window.scrollTo(0, 0); return }
    let tries = 0
    const attempt = () => { if (!scrollToId(hash, true) && tries++ < 30) requestAnimationFrame(attempt) }
    requestAnimationFrame(attempt)
  }, [path])
}

export function Link({ to, onClick, ...props }: AnchorHTMLAttributes<HTMLAnchorElement> & { to: string }) {
  return <a href={to} {...props} onClick={(event: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(event)
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || props.target === '_blank') return
    event.preventDefault()
    goTo(to)
  }} />
}

export function useMediaQuery(query: string) {
  const [matches, setMatches] = useState(() => typeof window !== 'undefined' && window.matchMedia(query).matches)
  useEffect(() => {
    const media = window.matchMedia(query)
    const update = () => setMatches(media.matches)
    update()
    media.addEventListener('change', update)
    return () => media.removeEventListener('change', update)
  }, [query])
  return matches
}

export function useDocumentTitle(title: string, description?: string) {
  useEffect(() => {
    document.title = title
    if (description) document.querySelector('meta[name="description"]')?.setAttribute('content', description)
  }, [title, description])
}
