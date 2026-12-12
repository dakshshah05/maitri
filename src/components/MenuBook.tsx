import { useCallback, useEffect, useRef, useState } from 'react'
import type { ReactNode, TouchEvent as ReactTouchEvent } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import { BookOpen, Cake, ChevronLeft, ChevronRight, LayoutGrid, MessageCircle } from 'lucide-react'
import { AddToCart } from '../cart'
import { business, products, whatsappUrl } from '../data'
import type { Product } from '../data'
import { Link, useMediaQuery } from '../router'
import { Logo, VegMark } from './layout'
import { ProductVisual } from './PackArt'
import { Tilt } from './effects'

type Page =
  | { kind: 'cover' }
  | { kind: 'contents' }
  | { kind: 'divider'; title: string; text: string }
  | { kind: 'product'; product: Product }
  | { kind: 'order' }
  | { kind: 'back' }

const everyday = products.filter(product => product.kind === 'everyday')
const ready = products.filter(product => product.kind === 'ready')
const weekend = products.filter(product => product.kind === 'weekend')
/** Even number of pages so every leaf has a front and a back in spread view. */
const pages: Page[] = [
  { kind: 'cover' },
  { kind: 'contents' },
  ...everyday.map(product => ({ kind: 'product', product }) as Page),
  { kind: 'divider', title: 'Ready to eat', text: 'Homemade, packed to travel. Add hot water, wait a few minutes, eat. Every pack has a QR sticker with the exact steps.' },
  ...ready.map(product => ({ kind: 'product', product }) as Page),
  { kind: 'divider', title: 'Weekend specials', text: 'Made in small batches on Saturdays and Sundays. Order early, they go quickly.' },
  ...weekend.map(product => ({ kind: 'product', product }) as Page),
  { kind: 'order' },
  { kind: 'back' },
]
const pageOf = (slug: string) => pages.findIndex(page => page.kind === 'product' && page.product.slug === slug)

function DesignCta({ to }: { to: string }) {
  return <div className="design-cta"><p>Choose size, flavour, design and extras. See the estimate instantly.</p><Link to={to} className="btn btn-primary"><Cake size={17} />Design your cake</Link></div>
}

function PageShell({ number, children, tone = 'paper' }: { number?: number; children: ReactNode; tone?: 'paper' | 'cover' }) {
  return <div className={`page page-${tone}`}>
    <div className="page-inner">{children}</div>
    {number !== undefined && <span className="page-number">{number}</span>}
  </div>
}

function PageContent({ page, index, go }: { page: Page; index: number; go: (page: number) => void }) {
  switch (page.kind) {
    case 'cover':
      return <PageShell tone="cover"><div className="cover-art">
        <div className="cover-frame" aria-hidden="true" />
        <Logo size={230} className="cover-logo" />
        <h3 className="cover-title">The Menu</h3>
        <p className="cover-sub">Sweet bakes. Savoury bites.</p>
        <button type="button" className="btn btn-gold cover-open" onClick={() => go(1)}><BookOpen size={17} />Open the menu</button>
      </div></PageShell>
    case 'contents':
      return <PageShell number={index}>
        <h3 className="page-title">Inside</h3>
        <p className="hand">what’s cooking at Maitri</p>
        <ol className="contents-list">
          {products.map(product => <li key={product.slug}><button type="button" onClick={() => go(pageOf(product.slug))}><span>{product.name}</span><i aria-hidden="true" /><span>{pageOf(product.slug)}</span></button></li>)}
          <li><button type="button" onClick={() => go(pages.length - 2)}><span>How to order</span><i aria-hidden="true" /><span>{pages.length - 2}</span></button></li>
        </ol>
        <VegMark />
      </PageShell>
    case 'divider':
      return <PageShell number={index}><div className="divider-page">
        <span className="divider-ornament" aria-hidden="true">❦</span>
        <h3 className="page-title">{page.title}</h3>
        <p>{page.text}</p>
        <p className="hand">{page.title === 'Ready to eat' ? 'just add hot water' : 'limited every weekend'}</p>
      </div></PageShell>
    case 'product': {
      const { product } = page
      return <PageShell number={index}><article className="menu-page" aria-label={product.name}>
        <figure className="taped-photo"><ProductVisual product={product} sizes="(max-width: 900px) 80vw, 420px" /><span className="tape" aria-hidden="true" /></figure>
        <p className="hand menu-note">{product.note}</p>
        <h3 className="menu-name">{product.name}</h3>
        <p className="menu-desc">{product.description}</p>
        <p className="menu-price">{product.regularPrice && <s aria-label={`Regular price ${product.regularPrice}`}>{product.regularPrice}</s>}{product.priceLabel}</p>
        {product.designer ? <DesignCta to={product.designer} /> : <AddToCart cartIds={product.cartIds} compact />}
        {product.guide && <Link to={`/guide/${product.slug}`} className="guide-link">How to prepare it ({product.guide.waterPerPackMl} ml water, {product.guide.restMinutes} min)</Link>}
      </article></PageShell>
    }
    case 'order':
      return <PageShell number={index}><div className="order-page">
        <h3 className="page-title">How to order</h3>
        <ol className="order-steps">
          <li><strong>Pick your favourites</strong><span>Add items to your cart from any page.</span></li>
          <li><strong>Send it on WhatsApp</strong><span>Your cart becomes one message with quantities and prices.</span></li>
          <li><strong>Neetu confirms</strong><span>She replies with availability, the final total and pickup or delivery.</span></li>
        </ol>
        <a className="btn btn-primary" href={whatsappUrl()} target="_blank" rel="noopener noreferrer"><MessageCircle size={17} />Message Neetu</a>
        <p className="hand">thank you for choosing homemade</p>
      </div></PageShell>
    case 'back':
      return <PageShell tone="cover"><div className="cover-art back-cover">
        <div className="cover-frame" aria-hidden="true" />
        <Logo size={150} className="cover-logo" />
        <p className="cover-sub">{business.phone}</p>
        <p className="cover-sub">{business.instagramHandle}</p>
        <button type="button" className="btn btn-gold" onClick={() => go(0)}>Back to the cover</button>
      </div></PageShell>
  }
}

function Book() {
  const spread = useMediaQuery('(min-width: 900px)')
  const reduced = useReducedMotion()
  const [page, setPage] = useState(0)
  const [turning, setTurning] = useState<number | null>(null)
  const timer = useRef(0)
  const touch = useRef<{ x: number; y: number } | null>(null)
  const last = pages.length - 1
  const leaves: [Page, Page | null][] = spread ? Array.from({ length: pages.length / 2 }, (_, i) => [pages[i * 2], pages[i * 2 + 1]]) : pages.map(item => [item, null])
  /** How many leaves have been turned over to the left. */
  const flipped = spread ? Math.ceil(page / 2) : page
  const go = useCallback((target: number) => {
    const next = Math.max(0, Math.min(last, target))
    if (next === page) return
    const leafNow = spread ? Math.ceil(page / 2) : page
    const leafNext = spread ? Math.ceil(next / 2) : next
    setTurning(next > page ? leafNow : leafNext)
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setTurning(null), reduced ? 0 : 900)
    setPage(next)
  }, [last, spread, reduced, page])
  const next = () => go(spread ? Math.min(last, (flipped + 1) * 2) : page + 1)
  const prev = () => go(spread ? Math.max(0, (flipped - 1) * 2) : page - 1)
  useEffect(() => () => window.clearTimeout(timer.current), [])
  const isVisible = (leaf: number, side: 'front' | 'back') => spread ? (side === 'front' ? leaf === flipped : leaf === flipped - 1) : side === 'front' && leaf === page
  const atStart = page === 0, atEnd = spread ? flipped === leaves.length : page === last
  const position = spread ? (flipped === 0 ? 'is-closed' : flipped === leaves.length ? 'is-closed-back' : 'is-open') : 'is-single'
  const ignoreSwipe = (target: EventTarget) => (target as Element).closest('button, a, input, select, textarea')
  const label = spread ? (flipped === 0 ? 'Cover' : flipped === leaves.length ? 'Back cover' : `Pages ${flipped * 2 - 1} and ${Math.min(flipped * 2, last)}`) : page === 0 ? 'Cover' : page === last ? 'Back cover' : `Page ${page}`
  return <div className="book-wrap">
    <div className={`book ${position} ${reduced ? 'no-motion' : ''}`} role="region" aria-roledescription="menu book" aria-label={`Maitri menu book, ${label}`} tabIndex={0} data-cursor="Turn"
      onKeyDown={event => { if (event.key === 'ArrowRight') { event.preventDefault(); next() } if (event.key === 'ArrowLeft') { event.preventDefault(); prev() } }}
      onTouchStart={(event: ReactTouchEvent) => { touch.current = ignoreSwipe(event.target) ? null : { x: event.touches[0].clientX, y: event.touches[0].clientY } }}
      onTouchEnd={(event: ReactTouchEvent) => {
        if (!touch.current) return
        const dx = event.changedTouches[0].clientX - touch.current.x, dy = event.changedTouches[0].clientY - touch.current.y
        touch.current = null
        if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.3) { if (dx < 0) next(); else prev() }
      }}>
      <div className="book-stage">
        {leaves.map(([front, back], i) => {
          const isFlipped = i < flipped
          const z = turning === i ? leaves.length + 5 : isFlipped ? i + 1 : leaves.length - i
          return <div key={`${spread}-${i}`} className={`leaf ${isFlipped ? 'is-flipped' : ''} ${turning === i ? 'is-turning' : ''}`} style={{ zIndex: z }}>
            <div className="face face-front" inert={!isVisible(i, 'front')} onClick={event => { if (!spread || ignoreSwipe(event.target) || !isVisible(i, 'front')) return; next() }}>
              <PageContent page={front} index={pages.indexOf(front)} go={go} />
            </div>
            <div className="face face-back" inert={!isVisible(i, 'back')} onClick={event => { if (!spread || ignoreSwipe(event.target) || !isVisible(i, 'back')) return; prev() }}>
              {back ? <PageContent page={back} index={pages.indexOf(back)} go={go} /> : <div className="page page-paper page-blank" />}
            </div>
          </div>
        })}
      </div>
    </div>
    <div className="book-controls">
      <button type="button" className="round-btn" onClick={prev} disabled={atStart} aria-label="Previous page"><ChevronLeft /></button>
      <div className="book-progress" aria-live="polite">
        <span>{label}</span>
        <div className="book-dots" aria-hidden="true">{pages.map((_, i) => <i key={i} className={(spread ? Math.ceil(i / 2) === flipped || (flipped === leaves.length && i === last) : i === page) ? 'on' : ''} />)}</div>
      </div>
      <button type="button" className="round-btn" onClick={next} disabled={atEnd} aria-label="Next page"><ChevronRight /></button>
    </div>
    <div className="book-tabs" aria-label="Jump to a dish">
      {products.map(product => <button type="button" key={product.slug} className={pages[page]?.kind === 'product' && (pages[page] as { product: Product }).product.slug === product.slug ? 'is-current' : ''} onClick={() => go(pageOf(product.slug))}>{product.name}</button>)}
    </div>
    <p className="book-hint">{spread ? 'Click a page or use the arrow keys to turn it.' : 'Swipe the page to turn it.'}</p>
  </div>
}

function MenuGrid() {
  return <div className="bento">
    {products.map((product, index) => <Tilt key={product.slug} className={`bento-card bento-${index}`} max={6}>
      <div className="bento-photo"><ProductVisual product={product} sizes="(max-width: 700px) 92vw, 420px" /></div>
      <div className="bento-body">
        <p className="hand">{product.note}</p>
        <h3>{product.name}</h3>
        <p className="menu-desc">{product.description}</p>
        <p className="menu-price">{product.regularPrice && <s aria-label={`Regular price ${product.regularPrice}`}>{product.regularPrice}</s>}{product.priceLabel}</p>
        {product.designer ? <DesignCta to={product.designer} /> : <AddToCart cartIds={product.cartIds} />}
        {product.guide && <Link to={`/guide/${product.slug}`} className="guide-link">How to prepare it</Link>}
      </div>
    </Tilt>)}
  </div>
}

export function MenuSection() {
  const [view, setView] = useState<'book' | 'grid'>('book')
  return <section id="menu" tabIndex={-1} className="menu-section" aria-labelledby="menu-heading">
    <div className="menu-head">
      <div>
        <p className="hand hand-light">turn the pages</p>
        <h2 id="menu-heading">The Maitri menu</h2>
        <p className="lead">Every dish is made at home, in small batches. Add what you like to your cart and send it to Neetu on WhatsApp.</p>
      </div>
      <div className="view-toggle" role="tablist" aria-label="Menu layout">
        <button role="tab" type="button" aria-selected={view === 'book'} onClick={() => setView('book')}><BookOpen size={16} />Book</button>
        <button role="tab" type="button" aria-selected={view === 'grid'} onClick={() => setView('grid')}><LayoutGrid size={16} />All dishes</button>
        <motion.span className="view-toggle-pill" layout transition={{ type: 'spring', stiffness: 400, damping: 32 }} style={{ left: view === 'book' ? 4 : '50%' }} />
      </div>
    </div>
    {view === 'book' ? <Book /> : <MenuGrid />}
  </section>
}
