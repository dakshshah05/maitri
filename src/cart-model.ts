export interface CartProduct {
  id: string
  name: string
  option: string
  unit: string
  price: number | null
  pricing: 'fixed' | 'from' | 'ask'
}

export const cartProducts: CartProduct[] = [
  { id: 'theple-piece', name: 'Theple', option: 'Piece', unit: 'piece(s)', price: 10, pricing: 'fixed' },
  { id: 'theple-pack', name: 'Theple', option: 'Vacuum pack', unit: 'vacuum pack(s)', price: 25, pricing: 'fixed' },
  { id: 'cake', name: 'Cake', option: 'Cake', unit: 'cake(s)', price: 300, pricing: 'from' },
  { id: 'khamni', name: 'Sev Khamni', option: '250 g box', unit: 'box(es), 250 g each', price: 100, pricing: 'fixed' },
  { id: 'paratha', name: 'Plain Paratha', option: 'Piece', unit: 'piece(s)', price: 20, pricing: 'fixed' },
  { id: 'mathri', name: 'Mathri', option: '1 kg', unit: 'kg', price: 450, pricing: 'fixed' },
  { id: 'poha', name: 'Ready-to-eat Poha', option: 'Pack', unit: 'pack(s)', price: null, pricing: 'ask' },
  { id: 'brownie-single', name: 'Brownie Tub', option: 'Weekend single tub', unit: 'single-tub offer(s)', price: 550, pricing: 'fixed' },
  { id: 'brownie-double', name: 'Brownie Tub', option: 'Weekend double tub', unit: 'double-tub offer(s), 2 tubs each', price: 1000, pricing: 'fixed' },
  { id: 'sabzi', name: 'Aloo Pyaaz Sabzi', option: 'Portion size & price to confirm', unit: 'requested portion(s), size to confirm', price: null, pricing: 'ask' },
]
export interface CartLine { id: string; quantity: number }
export const MAX_QUANTITY = 99
export const currency = (amount: number) => `₹${amount.toLocaleString('en-IN')}`
export const productFor = (id: string) => cartProducts.find(product => product.id === id)
export const validQuantity = (quantity: number) => Number.isInteger(quantity) && quantity >= 1 && quantity <= MAX_QUANTITY

export function readCart(value: string | null): CartLine[] {
  try {
    const parsed: unknown = JSON.parse(value ?? '[]')
    if (!Array.isArray(parsed)) return []
    const result: CartLine[] = []
    for (const row of parsed) {
      if (row && typeof row === 'object' && typeof row.id === 'string' && productFor(row.id) && validQuantity(row.quantity) && !result.some(line => line.id === row.id)) result.push({ id: row.id, quantity: row.quantity })
    }
    return result
  } catch { return [] }
}

export type CartAction = { type: 'add' | 'set'; id: string; quantity: number } | { type: 'remove'; id: string } | { type: 'clear' } | { type: 'replace'; lines: CartLine[] }
export function cartReducer(lines: CartLine[], action: CartAction): CartLine[] {
  if (action.type === 'clear') return []
  if (action.type === 'replace') return action.lines
  if (action.type === 'remove') return lines.filter(line => line.id !== action.id)
  if (!productFor(action.id) || !validQuantity(action.quantity)) return lines
  const existing = lines.find(line => line.id === action.id)
  if (!existing) return [...lines, { id: action.id, quantity: action.quantity }]
  return lines.map(line => line.id === action.id ? { ...line, quantity: action.type === 'add' ? Math.min(MAX_QUANTITY, line.quantity + action.quantity) : action.quantity } : line)
}

export function pricedSubtotal(lines: CartLine[]) {
  return lines.reduce((sum, line) => { const product = productFor(line.id); return sum + (product?.pricing === 'fixed' ? (product.price ?? 0) * line.quantity : 0) }, 0)
}
export function linePrice(product: CartProduct, quantity: number) {
  if (product.pricing === 'ask') return 'Price to confirm'
  return `${product.pricing === 'from' ? 'From ' : ''}${currency((product.price ?? 0) * quantity)}`
}
export const cartUnits = (lines: CartLine[]) => lines.reduce((sum, line) => sum + line.quantity, 0)
export const hasUnpriced = (lines: CartLine[]) => lines.some(line => productFor(line.id)?.pricing !== 'fixed')
export const hasFixed = (lines: CartLine[]) => lines.some(line => productFor(line.id)?.pricing === 'fixed')

export function cartMessage(lines: CartLine[], note = '', name = '') {
  const entries = lines.flatMap(line => {
    const product = productFor(line.id)
    if (!product || !validQuantity(line.quantity)) return []
    return [`• ${product.name} — ${line.quantity} ${product.unit} — ${linePrice(product, line.quantity)}${product.id.startsWith('brownie') ? ' (weekend offer)' : ''}`]
  })
  if (!entries.length) return ''
  const fixed = lines.some(line => productFor(line.id)?.pricing === 'fixed')
  const unpriced = lines.some(line => productFor(line.id)?.pricing !== 'fixed')
  return [
    'Hi Neetu, I’d like to enquire about this order from Maitri:',
    ...(name.trim() ? [`Name: ${name.trim().slice(0, 80)}`] : []),
    '', ...entries, '',
    ...(fixed ? [`Priced items subtotal: ${currency(pricedSubtotal(lines))}${unpriced ? ' (excludes items needing a final price)' : ''}.`] : []),
    ...(note.trim() ? [`Note: ${note.trim().slice(0, 500)}`] : []),
    'Please confirm availability and the final total before confirming my order.',
  ].join('\n')
}
