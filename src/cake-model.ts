/**
 * Custom cake options and ESTIMATED prices.
 * Every price is a [low, high] range in rupees. Neetu confirms the final price on WhatsApp,
 * so edit these numbers freely: the designer, cart and WhatsApp message all read from here.
 */
export type Range = [number, number]

export interface CakeSize { id: string; label: string; kg: number; serves: string; price: Range }
export interface CakeFlavour { id: string; label: string; /** Extra per kg on top of the base price. */ perKg: number; sponge: string; cream: string; note?: string }
export interface CakeDesign { id: string; label: string; text: string; price: Range; noticeDays: number }
export interface CakeExtra { id: string; label: string; text: string; price: Range; max: number }

export const cakeSizes: CakeSize[] = [
  { id: '0.5kg', label: '½ kg', kg: 0.5, serves: '4–6', price: [300, 400] },
  { id: '1kg', label: '1 kg', kg: 1, serves: '8–10', price: [550, 700] },
  { id: '1.5kg', label: '1½ kg', kg: 1.5, serves: '12–15', price: [800, 1000] },
  { id: '2kg', label: '2 kg', kg: 2, serves: '16–20', price: [1050, 1300] },
  { id: '3kg', label: '3 kg', kg: 3, serves: '25–30', price: [1550, 1900] },
]

export const cakeFlavours: CakeFlavour[] = [
  { id: 'vanilla', label: 'Vanilla', perKg: 0, sponge: '#f3d9a4', cream: '#fbf1dc' },
  { id: 'chocolate', label: 'Chocolate', perKg: 0, sponge: '#5a3220', cream: '#7a4329' },
  { id: 'pineapple', label: 'Pineapple', perKg: 50, sponge: '#f3d9a4', cream: '#f8e7a1' },
  { id: 'butterscotch', label: 'Butterscotch', perKg: 50, sponge: '#e8b96b', cream: '#f2d3a0' },
  { id: 'black-forest', label: 'Black Forest', perKg: 100, sponge: '#3b2118', cream: '#fbf3ea' },
  { id: 'mango', label: 'Mango', perKg: 100, sponge: '#f3d9a4', cream: '#f6b94a', note: 'seasonal' },
  { id: 'red-velvet', label: 'Red Velvet', perKg: 150, sponge: '#a3202b', cream: '#fbf6ee' },
  { id: 'chocolate-truffle', label: 'Chocolate Truffle', perKg: 150, sponge: '#3a1d12', cream: '#4a2414' },
  { id: 'rasmalai', label: 'Rasmalai', perKg: 200, sponge: '#f1dfb8', cream: '#f6ead0' },
]

export const cakeDesigns: CakeDesign[] = [
  { id: 'simple', label: 'Simple', text: 'Smooth cream finish, piped border and your message.', price: [0, 0], noticeDays: 1 },
  { id: 'decorated', label: 'Decorated', text: 'Chocolate drip, sprinkles, fresh fruit or flowers.', price: [150, 300], noticeDays: 2 },
  { id: 'theme', label: 'Theme or custom', text: 'Fondant work, characters or a design copied from your photo.', price: [500, 1200], noticeDays: 3 },
]

export const cakeExtras: CakeExtra[] = [
  { id: 'topper', label: 'Happy Birthday topper', text: 'Ready-made cake topper', price: [50, 100], max: 1 },
  { id: 'name-topper', label: 'Custom name topper', text: 'Cut-out topper with a name', price: [150, 250], max: 1 },
  { id: 'photo', label: 'Edible photo print', text: 'Your photo printed on the cake', price: [200, 350], max: 1 },
  { id: 'figure', label: 'Fondant figures', text: 'Hand-made characters or shapes, priced each', price: [150, 300], max: 5 },
  { id: 'candles', label: 'Candles', text: 'A set of regular candles', price: [20, 40], max: 1 },
  { id: 'sparkler', label: 'Sparkler candles', text: 'Priced each', price: [60, 100], max: 4 },
]

export const MESSAGE_LIMIT = 40
export const NOTES_LIMIT = 300

export interface CakeSpec {
  size: string
  flavour: string
  design: string
  /** extra id -> count (only counts ≥ 1 are kept) */
  extras: Record<string, number>
  /** Text written on the cake. */
  message: string
  /** Date needed, YYYY-MM-DD. */
  date: string
  notes: string
}

export const sizeOf = (id: string) => cakeSizes.find(item => item.id === id)
export const flavourOf = (id: string) => cakeFlavours.find(item => item.id === id)
export const designOf = (id: string) => cakeDesigns.find(item => item.id === id)
export const extraOf = (id: string) => cakeExtras.find(item => item.id === id)

const roundTo = (value: number, step = 10) => Math.round(value / step) * step

/** Estimated price range for ONE cake. */
export function cakeEstimate(spec: CakeSpec): Range {
  const size = sizeOf(spec.size), flavour = flavourOf(spec.flavour), design = designOf(spec.design)
  if (!size || !flavour || !design) return [0, 0]
  let low = size.price[0] + flavour.perKg * size.kg + design.price[0]
  let high = size.price[1] + flavour.perKg * size.kg + design.price[1]
  for (const [id, count] of Object.entries(spec.extras)) {
    const extra = extraOf(id)
    if (!extra) continue
    low += extra.price[0] * count
    high += extra.price[1] * count
  }
  return [roundTo(low), roundTo(high)]
}

export const formatRange = ([low, high]: Range) => low === high ? `₹${low.toLocaleString('en-IN')}` : `₹${low.toLocaleString('en-IN')}–₹${high.toLocaleString('en-IN')}`

const pad = (n: number) => String(n).padStart(2, '0')
export const isoDate = (date: Date) => `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
/** Earliest date Neetu can usually make this design, counting from `today`. */
export function earliestDate(designId: string, today = new Date()) {
  const date = new Date(today.getFullYear(), today.getMonth(), today.getDate())
  date.setDate(date.getDate() + (designOf(designId)?.noticeDays ?? 1))
  return isoDate(date)
}
export function prettyDate(iso: string) {
  const [y, m, d] = iso.split('-').map(Number)
  if (!y || !m || !d) return iso
  return new Date(y, m - 1, d).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })
}

/** Readable one-line-per-detail summary used in the cart and WhatsApp message. */
export function describeCake(spec: CakeSpec): string[] {
  const size = sizeOf(spec.size), flavour = flavourOf(spec.flavour), design = designOf(spec.design)
  const extras = Object.entries(spec.extras).flatMap(([id, count]) => { const extra = extraOf(id); return extra && count > 0 ? [`${extra.label}${extra.max > 1 ? ` × ${count}` : ''}`] : [] })
  return [
    `Size: ${size?.label ?? spec.size}${size ? ` (serves ${size.serves})` : ''}`,
    `Flavour: ${flavour?.label ?? spec.flavour}`,
    `Design: ${design?.label ?? spec.design}`,
    ...(extras.length ? [`Extras: ${extras.join(', ')}`] : []),
    ...(spec.message.trim() ? [`Message on cake: “${spec.message.trim()}”`] : []),
    ...(spec.date ? [`Needed on: ${prettyDate(spec.date)}`] : []),
    ...(spec.notes.trim() ? [`Notes: ${spec.notes.trim()}`] : []),
  ]
}

/** Stable id so the same cake added twice merges into one line. */
export function cakeLineId(spec: CakeSpec) {
  const key = JSON.stringify([spec.size, spec.flavour, spec.design, Object.entries(spec.extras).filter(([, n]) => n > 0).sort(), spec.message.trim(), spec.date, spec.notes.trim()])
  let hash = 5381
  for (let i = 0; i < key.length; i++) hash = ((hash << 5) + hash + key.charCodeAt(i)) >>> 0
  return `cake:${hash.toString(36)}`
}

/** Returns a clean spec, or null if anything is unknown or out of range. */
export function validCakeSpec(value: unknown): CakeSpec | null {
  if (!value || typeof value !== 'object') return null
  const raw = value as Record<string, unknown>
  if (typeof raw.size !== 'string' || !sizeOf(raw.size)) return null
  if (typeof raw.flavour !== 'string' || !flavourOf(raw.flavour)) return null
  if (typeof raw.design !== 'string' || !designOf(raw.design)) return null
  if (typeof raw.message !== 'string' || raw.message.length > MESSAGE_LIMIT) return null
  if (typeof raw.notes !== 'string' || raw.notes.length > NOTES_LIMIT) return null
  if (typeof raw.date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(raw.date)) return null
  if (!raw.extras || typeof raw.extras !== 'object' || Array.isArray(raw.extras)) return null
  const extras: Record<string, number> = {}
  for (const [id, count] of Object.entries(raw.extras as Record<string, unknown>)) {
    const extra = extraOf(id)
    if (!extra || typeof count !== 'number' || !Number.isInteger(count) || count < 0 || count > extra.max) return null
    if (count > 0) extras[id] = count
  }
  return { size: raw.size, flavour: raw.flavour, design: raw.design, extras, message: raw.message, date: raw.date, notes: raw.notes }
}
