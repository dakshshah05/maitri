import { useCart } from './cart-context'
import { cartMessage } from './cart-model'
import { AddToCart, CartButton } from './cart'
import { useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { Menu, MessageCircle, X, Leaf } from 'lucide-react'
import { business, navigation, whatsappUrl } from './data'
import type { MenuItem, Special } from './data'

export function VegMark() { return <span className="veg-mark"><span aria-hidden="true"><i /></span>Pure Veg</span> }
export function Wordmark() { return <a className="wordmark" href="#home" aria-label="Maitri home">maitri<span aria-hidden="true">✳</span></a> }
export function WhatsAppLink({ message, children = 'Order on WhatsApp', className = '', label }: { message?: string; children?: ReactNode; className?: string; label?: string }) { const { lines } = useCart(); return <a href={whatsappUrl(message ?? (lines.length ? cartMessage(lines) : undefined))} className={`whatsapp-link ${className}`} aria-label={label} target="_blank" rel="noopener noreferrer"><MessageCircle size={17} strokeWidth={1.6} aria-hidden="true"/>{children}</a> }
export function FoodImage({ name, alt, priority = false, className = '' }: { name: string; alt: string; priority?: boolean; className?: string }) { return <img className={className} src={`/images/${name}-800.webp`} srcSet={`/images/${name}-480.webp 480w, /images/${name}-800.webp 800w, /images/${name}-1280.webp 1280w`} sizes="(max-width: 640px) 100vw, (max-width: 1000px) 60vw, 640px" width="1536" height="1024" alt={alt} loading={priority ? 'eager' : 'lazy'} fetchPriority={priority ? 'high' : 'auto'} decoding="async"/> }
export function Reveal({ children, className = '' }: { children: ReactNode; className?: string }) {
  const reduced = useReducedMotion()
  return <motion.div className={className} initial={false} whileInView={reduced ? {} : { y: [16, 0], opacity: [0.7, 1] }} viewport={{ once: true, amount: 0.1 }} transition={{ duration: 0.45 }}>{children}</motion.div>
}
export function Header() {
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [active, setActive] = useState('home')
  const toggle = useRef<HTMLButtonElement>(null)
  const reduced = useReducedMotion()
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20)
    onScroll(); window.addEventListener('scroll', onScroll, { passive: true })
    const observer = new IntersectionObserver(entries => { for (const entry of entries) if (entry.isIntersecting) setActive(entry.target.id) }, { rootMargin: '-15% 0px -60% 0px' })
    navigation.forEach(({ id }) => { const el = document.getElementById(id); if (el) observer.observe(el) })
    const media = window.matchMedia('(min-width: 1024px)')
    const onResize = () => { if (media.matches) setOpen(false) }
    media.addEventListener('change', onResize)
    return () => { window.removeEventListener('scroll', onScroll); observer.disconnect(); media.removeEventListener('change', onResize) }
  }, [])
  useEffect(() => {
    if (!open) return
    const escape = (event: KeyboardEvent) => { if (event.key === 'Escape') { setOpen(false); toggle.current?.focus() } }
    document.addEventListener('keydown', escape)
    return () => document.removeEventListener('keydown', escape)
  }, [open])
  const navigate = (id: string) => { setOpen(false); document.getElementById(id)?.focus({ preventScroll: true }) }
  return <header className={`site-header ${scrolled ? 'is-scrolled' : ''}`}><div className="shell header-inner"><Wordmark/><nav className="desktop-nav" aria-label="Main navigation">{navigation.map(link => <a key={link.id} href={`#${link.id}`} aria-current={active === link.id ? 'location' : undefined}>{link.label}</a>)}</nav><CartButton/><button ref={toggle} className="menu-toggle" aria-expanded={open} aria-controls="mobile-navigation" onClick={() => setOpen(!open)}>{open ? <X size={20}/> : <Menu size={20}/>}<span>{open ? 'Close' : 'Menu'}</span></button></div><AnimatePresence>{open && <motion.nav id="mobile-navigation" aria-label="Mobile navigation" className="mobile-nav shell" initial={{ opacity: 0, y: reduced ? 0 : -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.16 }}>{navigation.map(link => <a key={link.id} href={`#${link.id}`} onClick={() => navigate(link.id)}>{link.label}</a>)}<WhatsAppLink className="button button-green"/></motion.nav>}</AnimatePresence></header>
}
export function MenuCard({ item }: { item: MenuItem }) {
  return <article className={`menu-card ${item.className ?? ''}`}>{item.image && <div className="menu-photo"><FoodImage name={item.image} alt={item.imageAlt ?? ''}/></div>}<div className="menu-card-content"><span className="eyebrow">{item.category}</span><h3>{item.name}</h3><p className="price">{item.price}</p><AddToCart productName={item.name}/>{!item.image && <Leaf className="card-leaf" size={68} strokeWidth={0.8} aria-hidden="true"/>}</div></article>
}
export function SpecialCard({ special }: { special: Special }) {
  return <article className={`special-card special-${special.id}`}><div className="special-photo"><FoodImage name={special.image} alt={special.alt}/><span className="photo-note">The weekend edit</span></div><div className="special-content"><span className="eyebrow">{special.eyebrow}</span><h3>{special.name}</h3><p className="special-description">{special.description}</p><div className="special-options">{special.options.map(option => <div className="special-option" key={option.label}><div className="special-option-price"><span>{option.label}</span><p className="special-price">{option.regular && <><span className="sr-only">Regular price </span><s>{option.regular}</s><span className="sr-only"> Weekend price </span></>}{option.price}</p></div><AddToCart productName={special.name} optionId={option.cartId}/></div>)}</div><p className="availability">Confirm availability on WhatsApp.</p></div></article>
}
export function Footer() { return <footer className="footer shell"><Wordmark/><VegMark/><nav aria-label="Footer navigation">{navigation.slice(1).map(link => <a key={link.id} href={`#${link.id}`}>{link.label}</a>)}</nav><span className="footer-credit">Homemade by {business.owner}</span></footer> }
