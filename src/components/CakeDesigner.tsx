import { useEffect, useId, useState } from 'react'
import type { ReactNode } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { CalendarDays, Check, MessageCircle, ShoppingBag } from 'lucide-react'
import { cakeDesigns, cakeEstimate, cakeExtras, cakeFlavours, cakeSizes, describeCake, designOf, earliestDate, flavourOf, formatRange, MESSAGE_LIMIT, NOTES_LIMIT, prettyDate, sizeOf } from '../cake-model'
import type { CakeSpec, Range } from '../cake-model'
import { MAX_CAKES } from '../cart-model'
import { useCart } from '../cart-context'
import { Quantity } from '../cart'
import { whatsappUrl } from '../data'
import { useDocumentTitle } from '../router'
import { CakePreview } from './CakePreview'

const DRAFT_KEY = 'maitri-cake-draft-v1'
const blank: CakeSpec = { size: '1kg', flavour: 'chocolate', design: 'simple', extras: {}, message: '', date: '', notes: '' }
const readDraft = (): CakeSpec => { try { return { ...blank, ...JSON.parse(sessionStorage.getItem(DRAFT_KEY) ?? '{}') } } catch { return blank } }
const plus = ([low, high]: Range, suffix = '') => low === 0 && high === 0 ? 'Included' : `+${formatRange([low, high])}${suffix}`

function Step({ index, title, hint, children }: { index: number; title: string; hint?: string; children: ReactNode }) {
  return <fieldset className="cake-step">
    <legend><span className="cake-step-num" aria-hidden="true">{index}</span>{title}</legend>
    {hint && <p className="cake-step-hint">{hint}</p>}
    {children}
  </fieldset>
}

export function CakeDesigner() {
  useDocumentTitle('Design your cake | Maitri', 'Choose the size, flavour, design and extras for your Maitri cake and see an estimated price instantly.')
  const reduced = useReducedMotion()
  const { dispatch, openCart, announce } = useCart()
  const [spec, setSpec] = useState<CakeSpec>(readDraft)
  const [count, setCount] = useState(1)
  const [added, setAdded] = useState(false)
  const [tried, setTried] = useState(false)
  const id = useId()
  useEffect(() => { try { sessionStorage.setItem(DRAFT_KEY, JSON.stringify(spec)) } catch { /* ignore */ } }, [spec])
  const update = (patch: Partial<CakeSpec>) => { setSpec(current => ({ ...current, ...patch })); setAdded(false) }
  const setExtra = (extra: string, value: number) => update({ extras: { ...spec.extras, [extra]: value } })

  const earliest = earliestDate(spec.design)
  const design = designOf(spec.design)!
  const dateError = !spec.date ? 'Pick the date you need the cake.' : spec.date < earliest ? `${design.label} cakes need ${design.noticeDays} ${design.noticeDays === 1 ? 'day' : 'days'}’ notice. Choose ${prettyDate(earliest)} or later, or message Neetu for an urgent order.` : ''
  const estimate = cakeEstimate(spec)
  const total: Range = [estimate[0] * count, estimate[1] * count]
  const size = sizeOf(spec.size)!, flavour = flavourOf(spec.flavour)!
  const breakdown: [string, Range][] = [
    [`${size.label} base`, size.price],
    ...(flavour.perKg ? [[`${flavour.label} (+₹${flavour.perKg}/kg)`, [flavour.perKg * size.kg, flavour.perKg * size.kg]] as [string, Range]] : []),
    ...(design.price[1] ? [[`${design.label} design`, design.price] as [string, Range]] : []),
    ...cakeExtras.flatMap(extra => { const n = spec.extras[extra.id] ?? 0; return n ? [[`${extra.label}${n > 1 ? ` × ${n}` : ''}`, [extra.price[0] * n, extra.price[1] * n]] as [string, Range]] : [] }),
  ]

  const add = () => {
    setTried(true)
    if (dateError) { document.getElementById(`${id}-date`)?.focus(); return }
    dispatch({ type: 'addCake', cake: spec, quantity: count })
    announce(`Added your ${flavour.label} cake to the cart. Estimate ${formatRange(total)}.`)
    setAdded(true)
  }
  const quickMessage = `Hi Neetu, I’d like a custom cake:\n${describeCake(spec).join('\n')}\nEstimate shown on the website: ${formatRange(total)}${count > 1 ? ` for ${count} cakes` : ''}.\nCould you confirm the price and availability?`

  return <main id="main" className="cake-page">
    <header className="cake-head">
      <p className="hand">designed by you, baked by Neetu</p>
      <h1>Design your cake</h1>
      <p className="lead">Choose the size, flavour, design and extras. The estimate updates as you go. Neetu confirms the final price on WhatsApp before baking.</p>
    </header>

    <div className="cake-layout">
      <div className="cake-mobile-preview" aria-hidden="true"><CakePreview spec={spec} /><span>{formatRange(total)}</span></div>
      <div className="cake-form">
        <Step index={1} title="Size" hint="Serving counts are for regular slices.">
          <div className="choice-grid choice-grid-size" role="radiogroup" aria-label="Cake size">
            {cakeSizes.map(item => <button type="button" role="radio" aria-checked={spec.size === item.id} key={item.id} className="choice" onClick={() => update({ size: item.id })}>
              <strong>{item.label}</strong><span>Serves {item.serves}</span><em>{formatRange(item.price)}</em>
            </button>)}
          </div>
          <p className="cake-step-hint">Need more than 3 kg or a tiered cake? Add it in the notes and Neetu will quote.</p>
        </Step>

        <Step index={2} title="Flavour">
          <div className="chip-grid" role="radiogroup" aria-label="Flavour">
            {cakeFlavours.map(item => <button type="button" role="radio" aria-checked={spec.flavour === item.id} key={item.id} className="flavour-chip" onClick={() => update({ flavour: item.id })}>
              <i style={{ background: `linear-gradient(135deg, ${item.cream} 50%, ${item.sponge} 50%)` }} aria-hidden="true" />
              <span>{item.label}{item.note && <small> ({item.note})</small>}</span>
              <em>{item.perKg ? `+₹${item.perKg}/kg` : 'Included'}</em>
            </button>)}
          </div>
        </Step>

        <Step index={3} title="Design">
          <div className="choice-grid" role="radiogroup" aria-label="Design">
            {cakeDesigns.map(item => <button type="button" role="radio" aria-checked={spec.design === item.id} key={item.id} className="choice choice-design" onClick={() => update({ design: item.id })}>
              <strong>{item.label}</strong><span>{item.text}</span>
              <em>{plus(item.price)}</em><small>{item.noticeDays} {item.noticeDays === 1 ? 'day' : 'days'}’ notice</small>
            </button>)}
          </div>
          {spec.design === 'theme' && <p className="cake-callout">Have a reference picture? After adding the cake, send the photo to Neetu on the same WhatsApp chat.</p>}
        </Step>

        <Step index={4} title="Extras" hint="Optional. Prices are per cake.">
          <ul className="extra-list">
            {cakeExtras.map(extra => {
              const n = spec.extras[extra.id] ?? 0
              return <li key={extra.id} className={n ? 'is-on' : ''}>
                <div className="extra-text"><strong>{extra.label}</strong><span>{extra.text}</span><em>{plus(extra.price, extra.max > 1 ? ' each' : '')}</em></div>
                {extra.max === 1
                  ? <button type="button" role="switch" aria-checked={n === 1} aria-label={extra.label} className="switch" onClick={() => setExtra(extra.id, n ? 0 : 1)}><span /></button>
                  : <div className="extra-count">
                      <button type="button" className="icon-btn icon-btn-sm" disabled={n === 0} aria-label={`Fewer ${extra.label}`} onClick={() => setExtra(extra.id, n - 1)}>−</button>
                      <span aria-live="polite" aria-label={`${n} ${extra.label}`}>{n}</span>
                      <button type="button" className="icon-btn icon-btn-sm" disabled={n >= extra.max} aria-label={`More ${extra.label}`} onClick={() => setExtra(extra.id, n + 1)}>+</button>
                    </div>}
              </li>
            })}
          </ul>
        </Step>

        <Step index={5} title="Details">
          <label className="field">Message on the cake <span>(optional)</span>
            <input value={spec.message} maxLength={MESSAGE_LIMIT} onChange={event => update({ message: event.target.value })} placeholder="Happy Birthday Riya" />
            <small className="counter">{spec.message.length}/{MESSAGE_LIMIT}</small>
          </label>
          <label className="field" htmlFor={`${id}-date`}>Date needed
            <span className="date-wrap"><CalendarDays size={18} aria-hidden="true" /><input id={`${id}-date`} type="date" min={earliest} value={spec.date} onChange={event => update({ date: event.target.value })} aria-invalid={tried && Boolean(dateError)} aria-describedby={`${id}-date-help`} /></span>
            <small id={`${id}-date-help`} className={tried && dateError ? 'field-error' : 'counter'}>{tried && dateError ? dateError : `Earliest for this design: ${prettyDate(earliest)}`}</small>
          </label>
          <label className="field">Notes for Neetu <span>(optional)</span>
            <textarea rows={3} maxLength={NOTES_LIMIT} value={spec.notes} onChange={event => update({ notes: event.target.value })} placeholder="Colours, theme, eggless or other preferences, pickup or delivery" />
            <small className="counter">{spec.notes.length}/{NOTES_LIMIT}</small>
          </label>
        </Step>
      </div>

      <aside className="cake-summary" aria-label="Your cake">
        <div className="cake-stage"><CakePreview spec={spec} /></div>
        <div className="cake-summary-body">
          <p className="cake-title">{size.label} {flavour.label} cake</p>
          <ul className="breakdown">
            {breakdown.map(([label, range]) => <li key={label}><span>{label}</span><span>{formatRange(range)}</span></li>)}
          </ul>
          <div className="cake-qty"><span>Number of cakes</span><Quantity size="sm" max={MAX_CAKES} value={count} onChange={value => { setCount(value); setAdded(false) }} label="Number of cakes" /></div>
          <div className="estimate" aria-live="polite">
            <span>Estimated price</span>
            <motion.strong key={total.join('-')} initial={reduced ? false : { y: -8, opacity: 0 }} animate={{ y: 0, opacity: 1 }}>{formatRange(total)}</motion.strong>
            <small>Final price confirmed by Neetu on WhatsApp</small>
          </div>
          <div className="cake-actions">
            <button type="button" className={`btn btn-primary btn-block ${added ? 'is-added' : ''}`} onClick={add}>{added ? <Check size={18} /> : <ShoppingBag size={18} />}{added ? 'Added to cart' : 'Add cake to cart'}</button>
            <AnimatePresence>{added && <motion.button type="button" className="btn btn-gold btn-block" onClick={openCart} initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}>View cart and send order</motion.button>}</AnimatePresence>
            <a className="text-btn ask-link" href={whatsappUrl(quickMessage)} target="_blank" rel="noopener noreferrer"><MessageCircle size={16} />Just ask Neetu about this cake</a>
          </div>
        </div>
      </aside>
    </div>

    <div className="cake-bar" aria-hidden="true">
      <div><span>Estimate</span><strong>{formatRange(total)}</strong></div>
      <button type="button" className={`btn btn-primary ${added ? 'is-added' : ''}`} tabIndex={-1} onClick={added ? openCart : add}>{added ? 'View cart' : 'Add to cart'}</button>
    </div>
  </main>
}
