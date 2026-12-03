import { useEffect, useId, useReducer, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { Check, Minus, Plus, ShoppingBag, Trash2, X, MessageCircle } from 'lucide-react'
import { CartContext, useCart } from './cart-context'
import { cartMessage, cartProducts, cartReducer, currency, linePrice, MAX_QUANTITY, pricedSubtotal, productFor, readCart } from './cart-model'
import { whatsappUrl } from './data'

const STORAGE_KEY = 'maitri-cart-v1'

function Quantity({ value, onChange, label }: { value: number; onChange: (value: number) => void; label: string }) {
  return <div className="quantity-control" role="group" aria-label={label}>
    <button type="button" disabled={value <= 1} onClick={() => onChange(value - 1)} aria-label={`Decrease ${label}`}><Minus size={16}/></button>
    <input type="number" min="1" max={MAX_QUANTITY} step="1" aria-label={label} value={value} onChange={event => {
      const next = Number(event.target.value)
      if (Number.isInteger(next) && next >= 1 && next <= MAX_QUANTITY) onChange(next)
    }}/>
    <button type="button" disabled={value >= MAX_QUANTITY} onClick={() => onChange(value + 1)} aria-label={`Increase ${label}`}><Plus size={16}/></button>
  </div>
}

export function AddToCart({ productName, optionId }: { productName: string; optionId?: string }) {
  const products = cartProducts.filter(product => optionId ? product.id === optionId : product.name === productName)
  const [selectedId, setSelectedId] = useState(products[0].id)
  const [quantity, setQuantity] = useState(1)
  const [added, setAdded] = useState(false)
  const { lines, dispatch, announce } = useCart()
  const id = useId()
  const product = productFor(selectedId)!
  const existing = lines.find(line => line.id === selectedId)?.quantity ?? 0
  const exceedsLimit = existing + quantity > MAX_QUANTITY
  useEffect(() => {
    if (!added) return
    const timeout = window.setTimeout(() => setAdded(false), 1800)
    return () => window.clearTimeout(timeout)
  }, [added])
  return <div className="add-to-cart">
    {products.length > 1 ? <label htmlFor={id} className="option-label">Choose an option<select id={id} value={selectedId} onChange={event => { setSelectedId(event.target.value); setAdded(false) }}>{products.map(item => <option value={item.id} key={item.id}>{item.option} · {linePrice(item, 1)}</option>)}</select></label> : <span className="cart-unit">Quantity · {product.option}</span>}
    <div className="add-cart-row"><Quantity value={quantity} onChange={value => { setQuantity(value); setAdded(false) }} label={`${product.name} ${product.option} quantity`}/>
      <button type="button" className="button button-green add-cart-button" disabled={exceedsLimit} onClick={() => { dispatch({ type: 'add', id: selectedId, quantity }); setAdded(true); announce(`Added ${quantity} ${product.unit} of ${product.name} to your cart.`) }}>{added ? <Check size={17}/> : <Plus size={17}/>} {added ? 'Added' : 'Add to cart'}</button>
    </div>
    {exceedsLimit && <p className="quantity-limit">Maximum {MAX_QUANTITY} per option. Edit your cart to adjust.</p>}
  </div>
}

export function CartButton() {
  const { lines, openCart } = useCart()
  const count = lines.reduce((sum, line) => sum + line.quantity, 0)
  return <button className="cart-trigger" type="button" onClick={openCart} aria-haspopup="dialog" aria-label={`Open cart, ${count} selected units`}><ShoppingBag size={19}/><span>Cart</span><span className="cart-count">{count}</span></button>
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [lines, dispatch] = useReducer(cartReducer, undefined, () => { try { return readCart(localStorage.getItem(STORAGE_KEY)) } catch { return [] } })
  const [open, setOpen] = useState(false)
  const [note, setNote] = useState('')
  const [announcement, setAnnouncement] = useState('')
  const dialog = useRef<HTMLDialogElement>(null)
  const closeButton = useRef<HTMLButtonElement>(null)
  useEffect(() => { try { localStorage.setItem(STORAGE_KEY, JSON.stringify(lines)) } catch { /* Cart still works when storage is unavailable. */ } }, [lines])
  useEffect(() => {
    if (!open) return
    const element = dialog.current!
    const previousOverflow = document.body.style.overflow
    element.showModal()
    closeButton.current?.focus()
    document.body.style.overflow = 'hidden'
    return () => { element.close(); document.body.style.overflow = previousOverflow }
  }, [open])
  const fixed = lines.some(line => productFor(line.id)?.pricing === 'fixed')
  const unpriced = lines.some(line => productFor(line.id)?.pricing !== 'fixed')
  return <CartContext.Provider value={{ lines, dispatch, openCart: () => setOpen(true), announce: setAnnouncement }}>
    {children}
    <p className="sr-only" role="status" aria-live="polite">{announcement}</p>
    <dialog className="cart-dialog" ref={dialog} aria-labelledby="cart-title" onCancel={event => { event.preventDefault(); setOpen(false) }} onClick={event => { if (event.target === event.currentTarget) setOpen(false) }}>
      <div className="cart-panel"><div className="cart-heading"><div><span className="eyebrow">A LITTLE HOMEMADE HAPPINESS</span><h2 id="cart-title">Your cart<span>.</span></h2></div><button ref={closeButton} className="icon-button" type="button" onClick={() => setOpen(false)} aria-label="Close cart"><X/></button></div>
        {lines.length ? <>
          <div className="cart-lines">{lines.map(line => { const product = productFor(line.id)!; return <article className="cart-line" key={line.id}><div className="cart-line-heading"><div><h3>{product.name}</h3><p>{product.option}</p></div><strong>{linePrice(product, line.quantity)}</strong></div><div className="cart-line-controls"><Quantity value={line.quantity} onChange={quantity => dispatch({ type: 'set', id: line.id, quantity })} label={`Cart ${product.name} ${product.option} quantity`}/><button type="button" className="remove-item" aria-label={`Remove ${product.name} ${product.option}`} onClick={() => { dispatch({ type: 'remove', id: line.id }); setAnnouncement(`Removed ${product.name} ${product.option} from cart.`) }}><Trash2 size={16}/>Remove</button></div></article> })}</div>
          <label className="order-note">Anything Neetu should know? <span>(optional)</span><textarea maxLength={500} value={note} onChange={event => setNote(event.target.value)} placeholder="Cake preferences, questions, or a note about your order" rows={3}/></label>
          <div className="cart-summary">{fixed && <div className="subtotal"><span>Priced items subtotal</span><strong>{currency(pricedSubtotal(lines))}</strong></div>}{unpriced && <p>Cake final pricing and sabzi pricing are confirmed by Neetu and are excluded from this subtotal.</p>}<p>Availability and the final total are confirmed on WhatsApp. This is an enquiry, not a confirmed order.</p><a className="button button-green cart-checkout" href={whatsappUrl(cartMessage(lines, note))} target="_blank" rel="noopener noreferrer"><MessageCircle size={19}/>Send cart on WhatsApp</a><button className="continue-shopping" type="button" onClick={() => setOpen(false)}>Continue shopping</button></div>
        </> : <div className="cart-empty"><ShoppingBag size={44} strokeWidth={1}/><h3>Something delicious awaits.</h3><p>Add your favourites from the menu, then send everything to Neetu in one WhatsApp message.</p><a className="button button-green" href="#menu" onClick={() => { setOpen(false); document.getElementById('menu')?.focus({ preventScroll: true }) }}>Explore the menu</a></div>}
      </div>
    </dialog>
  </CartContext.Provider>
}

