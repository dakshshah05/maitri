import { useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { Instagram, MessageCircle, Phone, X } from 'lucide-react'
import { useCart } from '../cart-context'
import { cartMessage } from '../cart-model'
import { CartButton } from '../cart'
import { assets, business, imageSet, navigation, whatsappUrl } from '../data'
import { Link, goTo, usePath } from '../router'

export function VegMark({ label = '100% pure veg' }: { label?: string }) {
  return <span className="veg-mark"><span className="veg-icon" aria-hidden="true"><i /></span>{label}</span>
}

export function Logo({ size = 64, className = '' }: { size?: number; className?: string }) {
  return <img className={`logo ${className}`} src={assets.logo.src} srcSet={assets.logo.srcSet} sizes={`${size}px`} width={size} height={Math.round(size * 0.94)} alt="Maitri, homemade with love" />
}

export function FoodImage({ name, alt, priority = false, className = '', sizes = '(max-width: 700px) 92vw, 560px' }: { name: string; alt: string; priority?: boolean; className?: string; sizes?: string }) {
  const set = imageSet(name)
  return <img className={className} src={set.src} srcSet={set.srcSet} sizes={sizes} width="1536" height="1024" alt={alt} loading={priority ? 'eager' : 'lazy'} fetchPriority={priority ? 'high' : 'auto'} decoding="async" />
}

export function WhatsAppLink({ message, children = 'Order on WhatsApp', className = 'btn btn-primary' }: { message?: string; children?: ReactNode; className?: string }) {
  const { lines } = useCart()
  return <a href={whatsappUrl(message ?? (lines.length ? cartMessage(lines) : undefined))} className={className} target="_blank" rel="noopener noreferrer"><MessageCircle size={18} aria-hidden="true" />{children}</a>
}

export function Header() {
  const path = usePath()
  const onHome = path === '/'
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [hidden, setHidden] = useState(false)
  const [active, setActive] = useState('')
  const toggle = useRef<HTMLButtonElement>(null)
  const reduced = useReducedMotion()
  useEffect(() => {
    let last = window.scrollY
    const onScroll = () => {
      const y = window.scrollY
      setScrolled(y > 24)
      setHidden(y > 400 && y > last + 4)
      if (y < last - 4) setHidden(false)
      last = y
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])
  useEffect(() => {
    if (!onHome) return
    const observer = new IntersectionObserver(entries => { for (const entry of entries) if (entry.isIntersecting) setActive(entry.target.id) }, { rootMargin: '-40% 0px -55% 0px' })
    const timer = window.setTimeout(() => navigation.forEach(({ id }) => { const el = document.getElementById(id); if (el) observer.observe(el) }), 100)
    return () => { window.clearTimeout(timer); observer.disconnect() }
  }, [onHome])
  useEffect(() => {
    if (!open) return
    document.documentElement.classList.add('is-locked')
    const escape = (event: KeyboardEvent) => { if (event.key === 'Escape') { setOpen(false); toggle.current?.focus() } }
    document.addEventListener('keydown', escape)
    return () => { document.removeEventListener('keydown', escape); document.documentElement.classList.remove('is-locked') }
  }, [open])
  const [lastPath, setLastPath] = useState(path)
  if (lastPath !== path) { setLastPath(path); setOpen(false) }
  return <>
    <header className={`site-header ${scrolled ? 'is-scrolled' : ''} ${hidden && !open ? 'is-hidden' : ''}`}>
      <div className="header-pill">
        <Link to="/" className="brand-link" aria-label="Maitri home"><Logo size={52} /><span className="brand-name">Maitri</span></Link>
        <nav className="desktop-nav" aria-label="Main">
          {navigation.map(link => <Link key={link.id} to={link.href ?? `/#${link.id}`} aria-current={link.href ? (path === link.href ? 'page' : undefined) : onHome && active === link.id ? 'location' : undefined}>{link.label}</Link>)}
        </nav>
        <div className="header-actions">
          <CartButton />
          <button ref={toggle} className={`menu-toggle ${open ? 'is-open' : ''}`} aria-expanded={open} aria-controls="overlay-nav" aria-label={open ? 'Close navigation' : 'Open navigation'} onClick={() => setOpen(!open)}><span /><span /></button>
        </div>
      </div>
    </header>
    <AnimatePresence>
      {open && <motion.div id="overlay-nav" className="overlay-nav" initial={reduced ? { opacity: 0 } : { clipPath: 'circle(0% at calc(100% - 44px) 44px)' }} animate={reduced ? { opacity: 1 } : { clipPath: 'circle(150% at calc(100% - 44px) 44px)' }} exit={reduced ? { opacity: 0 } : { clipPath: 'circle(0% at calc(100% - 44px) 44px)' }} transition={{ duration: 0.6, ease: [0.76, 0, 0.24, 1] }}>
        <button className="overlay-close icon-btn" type="button" aria-label="Close navigation" onClick={() => setOpen(false)}><X /></button>
        <nav aria-label="Mobile">
          {[{ id: 'home', label: 'Home' }, ...navigation].map((link, index) => <motion.div key={link.id} className="overlay-link-wrap" initial={{ y: 60, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.15 + index * 0.06, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}>
            <Link to={link.id === 'home' ? '/' : 'href' in link && link.href ? link.href : `/#${link.id}`} className="overlay-link" onClick={() => setOpen(false)}>{link.label}</Link>
          </motion.div>)}
        </nav>
        <motion.div className="overlay-foot" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }}>
          <WhatsAppLink />
          <a className="overlay-small" href={business.telephone}><Phone size={16} />{business.phone}</a>
          <a className="overlay-small" href={business.instagram} target="_blank" rel="noopener noreferrer"><Instagram size={16} />{business.instagramHandle}</a>
        </motion.div>
      </motion.div>}
    </AnimatePresence>
  </>
}

export function Footer() {
  return <footer className="site-footer">
    <div className="footer-top">
      <div className="footer-brand"><Logo size={120} /><p>Homemade vegetarian food from Neetu Shah’s kitchen. Cakes, snacks and ready-to-eat favourites, made fresh.</p></div>
      <nav className="footer-col" aria-label="Footer">
        <h2>Explore</h2>
        {navigation.map(link => <Link key={link.id} to={link.href ?? `/#${link.id}`}>{link.label}</Link>)}
        <Link to="/guide">Ready-to-eat guides</Link>
      </nav>
      <div className="footer-col">
        <h2>Order</h2>
        <a href={whatsappUrl()} target="_blank" rel="noopener noreferrer">WhatsApp Neetu</a>
        <a href={business.telephone}>{business.phone}</a>
        <a href={business.instagram} target="_blank" rel="noopener noreferrer">Instagram {business.instagramHandle}</a>
      </div>
    </div>
    <div className="footer-bottom">
      <VegMark />
      <span>© {new Date().getFullYear()} Maitri · Made at home by {business.owner}</span>
      <Link to="/qr-stickers" className="footer-faint">QR stickers</Link>
    </div>
  </footer>
}

export function BackHome({ children = 'Back to Maitri' }: { children?: ReactNode }) {
  return <button type="button" className="text-btn back-link" onClick={() => goTo('/')}>{children}</button>
}
