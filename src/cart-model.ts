import { cakeEstimate, cakeLineId, describeCake, formatRange, sizeOf, flavourOf, validCakeSpec } from './cake-model.ts'
import type { CakeSpec, Range } from './cake-model.ts'

export interface CartProduct {
  id: string
  name: string
  option: string
  unit: string
  price: number | null
  pricing: 'fixed' | 'ask'
}

/** Fixed-option products. Custom cakes are built in the cake designer (see cake-model.ts). */
export const cartProducts: CartProduct[] = [
  { id: 'theple-piece', name: 'Theple', option: 'Piece', unit: 'piece(s)', price: 10, pricing: 'fixed' },
  { id: 'theple-pack', name: 'Theple', option: 'Vacuum pack', unit: 'vacuum pack(s)', price: 25, pricing: 'fixed' },
  { id: 'khamni', name: 'Sev Khamni', option: '250 g box', unit: 'box(es), 250 g each', price: 100, pricing: 'fixed' },
  { id: 'paratha', name: 'Plain Paratha', option: 'Piece', unit: 'piece(s)', price: 20, pricing: 'fixed' },
  { id: 'mathri', name: 'Mathri', option: '1 kg', unit: 'kg', price: 450, pricing: 'fixed' },
  { id: 'poha', name: 'Ready-to-eat Poha', option: 'Pack', unit: 'pack(s)', price: null, pricing: 'ask' },
  { id: 'brownie-single', name: 'Brownie Tub', option: 'Weekend single tub', unit: 'single-tub offer(s)', price: 550, pricing: 'fixed' },
  { id: 'brownie-double', name: 'Brownie Tub', option: 'Weekend double tub', unit: 'double-tub offer(s), 2 tubs each', price: 1000, pricing: 'fixed' },
  { id: 'sabzi', name: 'Aloo Pyaaz Sabzi', option: 'Portion size & price to confirm', unit: 'requested portion(s), size to confirm', price: null, pricing: 'ask' },
]
export interface CartLine { id: string; quantity: number; cake?: CakeSpec }
export const MAX_QUANTITY = 99
export const MAX_CAKES = 10
export const currency = (amount: number) => `₹${amount.toLocaleString('en-IN')}`
export const productFor = (id: string) => cartProducts.find(product => product.id === id)
export const validQuantity = (quantity: number, max = MAX_QUANTITY) => Number.isInteger(quantity) && quantity >= 1 && quantity <= max
export const isCake = (line: CartLine): line is CartLine & { cake: CakeSpec } => Boolean(line.cake)
const maxFor = (line: CartLine) => isCake(line) ? MAX_CAKES : MAX_QUANTITY

export function readCart(value: string | null): CartLine[] {
  try {
    const parsed: unknown = JSON.parse(value ?? '[]')
    if (!Array.isArray(parsed)) return []
    const result: CartLine[] = []
    for (const row of parsed) {
      if (!row || typeof row !== 'object' || typeof row.id !== 'string' || result.some(line => line.id === row.id)) continue
      if (row.cake !== undefined) {
        const cake = validCakeSpec(row.cake)
        if (cake && cakeLineId(cake) === row.id && validQuantity(row.quantity, MAX_CAKES)) result.push({ id: row.id, quantity: row.quantity, cake })
      } else if (productFor(row.id) && validQuantity(row.quantity)) result.push({ id: row.id, quantity: row.quantity })
    }
    return result
  } catch { return [] }
}

export type CartAction =
  | { type: 'add' | 'set'; id: string; quantity: number }
  | { type: 'addCake'; cake: CakeSpec; quantity: number }
  | { type: 'remove'; id: string }
  | { type: 'clear' }
  | { type: 'replace'; lines: CartLine[] }

export function cartReducer(lines: CartLine[], action: CartAction): CartLine[] {
  if (action.type === 'clear') return []
  if (action.type === 'replace') return action.lines
  if (action.type === 'remove') return lines.filter(line => line.id !== action.id)
  if (action.type === 'addCake') {
    const cake = validCakeSpec(action.cake)
    if (!cake || !validQuantity(action.quantity, MAX_CAKES)) return lines
    const id = cakeLineId(cake)
    const existing = lines.find(line => line.id === id)
    if (!existing) return [...lines, { id, quantity: action.quantity, cake }]
    return lines.map(line => line.id === id ? { ...line, quantity: Math.min(MAX_CAKES, line.quantity + action.quantity) } : line)
  }
  const existing = lines.find(line => line.id === action.id)
  if (action.type === 'set') {
    if (!existing || !validQuantity(action.quantity, maxFor(existing))) return lines
    return lines.map(line => line.id === action.id ? { ...line, quantity: action.quantity } : line)
  }
  if (!productFor(action.id) || !validQuantity(action.quantity)) return lines
  if (!existing) return [...lines, { id: action.id, quantity: action.quantity }]
  return lines.map(line => line.id === action.id ? { ...line, quantity: Math.min(MAX_QUANTITY, line.quantity + action.quantity) } : line)
}

/** Total of fixed-price items only. */
export function pricedSubtotal(lines: CartLine[]) {
  return lines.reduce((sum, line) => { const product = productFor(line.id); return sum + (product?.pricing === 'fixed' ? (product.price ?? 0) * line.quantity : 0) }, 0)
}
/** Combined estimate of every custom cake in the cart. */
export function cakeEstimateTotal(lines: CartLine[]): Range {
  return lines.filter(isCake).reduce<Range>(([low, high], line) => { const [l, h] = cakeEstimate(line.cake); return [low + l * line.quantity, high + h * line.quantity] }, [0, 0])
}
export function linePrice(product: CartProduct, quantity: number) {
  if (product.pricing === 'ask') return 'Price to confirm'
  return currency((product.price ?? 0) * quantity)
}
export function lineTotal(line: CartLine) {
  if (isCake(line)) { const [l, h] = cakeEstimate(line.cake); return `Est. ${formatRange([l * line.quantity, h * line.quantity])}` }
  const product = productFor(line.id)
  return product ? linePrice(product, line.quantity) : ''
}
/** Name and short detail for showing a line in the cart. */
export function lineLabel(line: CartLine) {
  if (isCake(line)) return { name: `${flavourOf(line.cake.flavour)?.label ?? ''} cake`.trim(), detail: `${sizeOf(line.cake.size)?.label ?? ''} · custom`, unit: 'cake(s)' }
  const product = productFor(line.id)
  return { name: product?.name ?? '', detail: product?.option ?? '', unit: product?.unit ?? '' }
}
export const cartUnits = (lines: CartLine[]) => lines.reduce((sum, line) => sum + line.quantity, 0)
export const hasUnpriced = (lines: CartLine[]) => lines.some(line => !isCake(line) && productFor(line.id)?.pricing === 'ask')
export const hasFixed = (lines: CartLine[]) => lines.some(line => productFor(line.id)?.pricing === 'fixed')
export const hasCake = (lines: CartLine[]) => lines.some(isCake)

export function cartMessage(lines: CartLine[], note = '', name = '') {
  const entries = lines.flatMap(line => {
    if (!validQuantity(line.quantity, maxFor(line))) return []
    if (isCake(line)) return [`• Custom cake — ${line.quantity} cake(s) — ${lineTotal(line)} (estimate)`, ...describeCake(line.cake).map(detail => `   ${detail}`)]
    const product = productFor(line.id)
    if (!product) return []
    return [`• ${product.name} — ${line.quantity} ${product.unit} — ${linePrice(product, line.quantity)}${product.id.startsWith('brownie') ? ' (weekend offer)' : ''}`]
  })
  if (!entries.length) return ''
  const fixed = hasFixed(lines), cakes = hasCake(lines), unpriced = hasUnpriced(lines)
  const subtotal = pricedSubtotal(lines), estimate = cakeEstimateTotal(lines)
  return [
    'Hi Neetu, I’d like to enquire about this order from Maitri:',
    ...(name.trim() ? [`Name: ${name.trim().slice(0, 80)}`] : []),
    '', ...entries, '',
    ...(fixed ? [`Priced items subtotal: ${currency(subtotal)}${unpriced ? ' (excludes items needing a final price)' : ''}.`] : []),
    ...(cakes ? [`Cake estimate: ${formatRange(estimate)}.`] : []),
    ...(fixed && cakes ? [`Estimated total: ${formatRange([subtotal + estimate[0], subtotal + estimate[1]])}.`] : []),
    ...(note.trim() ? [`Note: ${note.trim().slice(0, 500)}`] : []),
    cakes ? 'Please confirm availability, the cake design and the final total before confirming my order.' : 'Please confirm availability and the final total before confirming my order.',
  ].join('\n')
}
