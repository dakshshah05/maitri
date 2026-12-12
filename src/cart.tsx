import { useEffect, useId, useReducer, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { Check, Minus, Plus, ShoppingBag, Trash2, X, MessageCircle } from 'lucide-react'
import { CartContext, useCart } from './cart-context'
import { cartMessage, cartProducts, cartReducer, cartUnits, currency, hasFixed, hasUnpriced, linePrice, MAX_QUANTITY, pricedSubtotal, productFor, readCart } from './cart-model'
import { products, whatsappUrl } from './data'
import { goTo } from './router'

const STORAGE_KEY = 'maitri-cart-v1'
const DETAILS_KEY = 'maitri-details-v1'

export function Quantity({ value, onChange, label, size = 'md' }: { value: number; onChange: (value: number) => void; label: string; size?: 'sm' | 'md' }) {
  const [draft, setDraft] = useState(String(value))
  const [synced, setSynced] = useState(value)
  if (synced !== value) { setSynced(value); setDraft(String(value)) }
  const commit = (raw: string) => {
    const next = Math.round(Number(raw))
    if (raw.trim() === '' || !Number.isFinite(next)) { setDraft(String(value)); return }
    const clamped = Math.min(MAX_QUANTITY, Math.max(1, next))
    setDraft(String(clamped))
    if (clamped !== value) onChange(clamped)
  }
  return <div className={`qty qty-${size}`} role="group" aria-label={label}>
    <button type="button" disabled={value <= 1} onClick={() => onChange(value - 1)} aria-label={`Decrease ${label}`}><Minus size={15} /></button>
    <input inputMode="numeric" pattern="[0-9]*" aria-label={label} value={draft}
      onChange={event => {
        const raw = event.target.value.replace(/\D/g, '').slice(0, 2)
        setDraft(raw)
        const next = Number(raw)
        if (raw && next >= 1 && next <= MAX_QUANTITY) onChange(next)
      }}
      onBlur={event => commit(event.target.value)}
      onKeyDown={event => { if (event.key === 'Enter') commit((event.target as HTMLInputElement).value) }} />
    <button type="button" disabled={value >= MAX_QUANTITY} onClick={() => onChange(value + 1)} aria-label={`Increase ${label}`}><Plus size={15} /></button>
  </div>
}

export function AddToCart({ cartIds, compact = false }: { cartIds: string[]; compact?: boolean }) {
  const options = cartProducts.filter(product => cartIds.includes(product.id))
  const [selectedId, setSelectedId] = useState(options[0].id)
  const [quantity, setQuantity] = useState(1)
  const [added, setAdded] = useState(false)
  const { lines, dispatch, announce } = useCart()
  const id = useId()
  const product = productFor(selectedId)!
  const inCart = lines.find(line => line.id === selectedId)?.quantity ?? 0
  const room = MAX_QUANTITY - inCart
  useEffect(() => {
    if (!added) return
    const timeout = window.setTimeout(() => setAdded(false), 1600)
    return () => window.clearTimeout(timeout)
  }, [added])
  const add = () => {
    const amount = Math.min(quantity, room)
    if (amount < 1) return
    dispatch({ type: 'add', id: selectedId, quantity: amount })
    setAdded(true)
    setQuantity(1)
    announce(`Added ${amount} ${product.unit} of ${product.name} to your cart.`)
  }
  return <div className={`add-to-cart ${compact ? 'is-compact' : ''}`}>
    {options.length > 1 && <div className="option-pills" role="radiogroup" aria-labelledby={`${id}-label`}>
      <span id={`${id}-label`} className="sr-only">Choose an option</span>
      {options.map(option => <button key={option.id} type="button" role="radio" aria-checked={option.id === selectedId} className="option-pill" onClick={() => { setSelectedId(option.id); setAdded(false) }}>
        <span>{option.option}</span><strong>{linePrice(option, 1)}</strong>
      </button>)}
    </div>}
    <div className="add-row">
      <Quantity size={compact ? 'sm' : 'md'} value={quantity} onChange={value => { setQuantity(value); setAdded(false) }} label={`${product.name} ${product.option} quantity`} />
      <button type="button" className={`btn btn-primary add-btn ${added ? 'is-added' : ''}`} disabled={room < 1} onClick={add}>
        {added ? <Check size={17} /> : <ShoppingBag size={16} />}
        <span>{room < 1 ? 'Limit reached' : added ? 'Added' : product.pricing === 'ask' ? 'Add to enquiry' : `Add · ${linePrice(product, quantity)}`}</span>
      </button>
    </div>
    {inCart > 0 && <p className="in-cart-note">{inCart} already in your cart{room < 1 ? `, the maximum is ${MAX_QUANTITY}` : ''}.</p>}
  </div>
}

export function CartButton() {
  const { lines, openCart } = useCart()
  const count = cartUnits(lines)
  return <button className="cart-trigger" type="button" onClick={openCart} aria-haspopup="dialog" aria-label={`Open cart, ${count} items`}>
    <ShoppingBag size={19} />
    <AnimatePresence mode="popLayout"><motion.span key={count} className="cart-count" initial={{ scale: 0.4, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.4, opacity: 0 }}>{count}</motion.span></AnimatePresence>
  </button>
}

function MobileCartBar({ onOpen }: { onOpen: () => void }) {
  const { lines } = useCart()
  const count = cartUnits(lines)
  return <AnimatePresence>{count > 0 && <motion.button type="button" className="mobile-cart-bar" onClick={onOpen} initial={{ y: 90 }} animate={{ y: 0 }} exit={{ y: 90 }} transition={{ type: 'spring', stiffness: 320, damping: 30 }}>
    <span className="mcb-count">{count}</span>
    <span className="mcb-label">View cart</span>
    <span className="mcb-total">{hasFixed(lines) ? currency(pricedSubtotal(lines)) : 'Price to confirm'}{hasUnpriced(lines) && hasFixed(lines) ? ' +' : ''}</span>
  </motion.button>}</AnimatePresence>
}

function readDetails() { try { return JSON.parse(localStorage.getItem(DETAILS_KEY) ?? '{}') as { name?: string } } catch { return {} } }

export function CartProvider({ children }: { children: ReactNode }) {
  const [lines, dispatch] = useReducer(cartReducer, undefined, () => { try { return readCart(localStorage.getItem(STORAGE_KEY)) } catch { return [] } })
  const [open, setOpen] = useState(false)
  const [note, setNote] = useState('')
  const [name, setName] = useState(() => readDetails().name ?? '')
  const [announcement, setAnnouncement] = useState('')
  const [confirmClear, setConfirmClear] = useState(false)
  const dialog = useRef<HTMLDialogElement>(null)
  const closeButton = useRef<HTMLButtonElement>(null)
  useEffect(() => { try { localStorage.setItem(STORAGE_KEY, JSON.stringify(lines)) } catch { /* storage blocked: cart still works for this visit */ } }, [lines])
  useEffect(() => { try { localStorage.setItem(DETAILS_KEY, JSON.stringify({ name })) } catch { /* ignore */ } }, [name])
  useEffect(() => {
    const sync = (event: StorageEvent) => { if (event.key === STORAGE_KEY) dispatch({ type: 'replace', lines: readCart(event.newValue) }) }
    window.addEventListener('storage', sync)
    return () => window.removeEventListener('storage', sync)
  }, [])
  useEffect(() => {
    const element = dialog.current!
    if (!open) return
    element.showModal()
    closeButton.current?.focus()
    document.documentElement.classList.add('is-locked')
    return () => { element.close(); document.documentElement.classList.remove('is-locked'); setConfirmClear(false) }
  }, [open])
  const subtotal = pricedSubtotal(lines)
  const units = cartUnits(lines)
  const slugFor = (id: string) => products.find(product => product.cartIds.includes(id))?.slug
  return <CartContext.Provider value={{ lines, dispatch, openCart: () => setOpen(true), announce: setAnnouncement }}>
    {children}
    <MobileCartBar onOpen={() => setOpen(true)} />
    <p className="sr-only" role="status" aria-live="polite">{announcement}</p>
    <dialog className="cart-dialog" ref={dialog} aria-labelledby="cart-title" onCancel={event => { event.preventDefault(); setOpen(false) }} onClick={event => { if (event.target === event.currentTarget) setOpen(false) }}>
      <div className="cart-panel">
        <header className="cart-head">
          <div><h2 id="cart-title">Your order</h2><p>{units ? `${units} ${units === 1 ? 'item' : 'items'} · sent to Neetu on WhatsApp` : 'Nothing here yet'}</p></div>
          <button ref={closeButton} className="icon-btn" type="button" onClick={() => setOpen(false)} aria-label="Close cart"><X /></button>
        </header>
        {lines.length ? <>
          <div className="cart-lines">
            <AnimatePresence initial={false}>
              {lines.map(line => {
                const product = productFor(line.id)!
                const slug = slugFor(line.id)
                const image = products.find(item => item.slug === slug)?.image
                return <motion.article layout className="cart-line" key={line.id} initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -24, height: 0, marginBottom: 0, paddingBlock: 0 }}>
                  {image && <img src={`/images/${image}-480.webp`} alt="" width="64" height="64" />}
                  <div className="cart-line-body">
                    <div className="cart-line-top"><div><h3>{product.name}</h3><p>{product.option}{product.price !== null ? ` · ${product.pricing === 'from' ? 'from ' : ''}${currency(product.price)} each` : ''}</p></div><strong>{linePrice(product, line.quantity)}</strong></div>
                    <div className="cart-line-actions">
                      <Quantity size="sm" value={line.quantity} onChange={quantity => dispatch({ type: 'set', id: line.id, quantity })} label={`${product.name} ${product.option} quantity in cart`} />
                      <button type="button" className="text-btn" aria-label={`Remove ${product.name} ${product.option}`} onClick={() => { dispatch({ type: 'remove', id: line.id }); setAnnouncement(`Removed ${product.name} ${product.option} from cart.`) }}><Trash2 size={15} />Remove</button>
                    </div>
                  </div>
                </motion.article>
              })}
            </AnimatePresence>
          </div>
          <div className="cart-form">
            <label>Your name <span>(optional)</span><input value={name} maxLength={80} autoComplete="name" onChange={event => setName(event.target.value)} placeholder="So Neetu knows who's ordering" /></label>
            <label>Note for Neetu <span>(optional)</span><textarea maxLength={500} value={note} onChange={event => setNote(event.target.value)} placeholder="Cake flavour, delivery time, anything else" rows={2} /></label>
          </div>
          <footer className="cart-summary">
            {hasFixed(lines) && <div className="subtotal"><span>Subtotal</span><motion.strong key={subtotal} initial={{ y: -6, opacity: 0 }} animate={{ y: 0, opacity: 1 }}>{currency(subtotal)}</motion.strong></div>}
            {hasUnpriced(lines) && <p className="fine">{hasFixed(lines) ? 'Subtotal leaves out items whose final price Neetu confirms (cake and sabzi).' : 'Neetu will confirm the price on WhatsApp.'}</p>}
            <p className="fine">Neetu confirms availability and the final total on WhatsApp. No payment is taken here.</p>
            <a className="btn btn-primary btn-block" href={whatsappUrl(cartMessage(lines, note, name))} target="_blank" rel="noopener noreferrer"><MessageCircle size={19} />Send order on WhatsApp</a>
            <div className="cart-secondary">
              <button className="text-btn" type="button" onClick={() => setOpen(false)}>Keep browsing</button>
              {confirmClear
                ? <span className="confirm-clear">Empty the cart? <button className="text-btn danger" type="button" onClick={() => { dispatch({ type: 'clear' }); setConfirmClear(false); setAnnouncement('Cart emptied.') }}>Yes, empty it</button><button className="text-btn" type="button" onClick={() => setConfirmClear(false)}>No</button></span>
                : <button className="text-btn" type="button" onClick={() => setConfirmClear(true)}>Empty cart</button>}
            </div>
          </footer>
        </> : <div className="cart-empty">
          <img src="/images/logo-160.webp" alt="" width="120" height="113" />
          <h3>Your cart is empty</h3>
          <p>Pick your favourites from the menu, then send them to Neetu in one WhatsApp message.</p>
          <button className="btn btn-primary" type="button" onClick={() => { setOpen(false); goTo('/#menu') }}>Open the menu</button>
        </div>}
      </div>
    </dialog>
  </CartContext.Provider>
}
