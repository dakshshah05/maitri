import { test } from 'node:test'
import assert from 'node:assert/strict'
import { cakeEstimate, cakeLineId, earliestDate, validCakeSpec, cakeSizes, cakeFlavours, cakeDesigns, cakeExtras } from '../src/cake-model.ts'
import { cartReducer, cartMessage, cakeEstimateTotal, pricedSubtotal, readCart, cartUnits, lineTotal } from '../src/cart-model.ts'

const base = { size: '1kg', flavour: 'black-forest', design: 'decorated', extras: { 'name-topper': 1, figure: 2, candles: 1 }, message: 'Happy Birthday Riya', date: '2026-12-20', notes: 'Pink and white' }

test('estimate adds size, flavour per kg, design and every extra', () => {
  // low: 550 + 100 + 150 + 150 + 2*150 + 20 = 1270 ; high: 700 + 100 + 300 + 250 + 2*300 + 40 = 1990
  assert.deepEqual(cakeEstimate(base), [1270, 1990])
  assert.deepEqual(cakeEstimate({ ...base, size: '0.5kg', flavour: 'vanilla', design: 'simple', extras: {} }), [300, 400])
  // flavour surcharge scales with weight: 2 kg rasmalai = 1050+400 .. 1300+400
  assert.deepEqual(cakeEstimate({ ...base, size: '2kg', flavour: 'rasmalai', design: 'simple', extras: {} }), [1450, 1700])
})

test('every option has a sane range', () => {
  for (const item of [...cakeSizes, ...cakeDesigns, ...cakeExtras]) assert.ok(item.price[0] <= item.price[1] && item.price[0] >= 0, item.id)
  for (const flavour of cakeFlavours) assert.ok(flavour.perKg >= 0)
})

test('cakes go in the cart with details, merge when identical and keep the fixed subtotal separate', () => {
  let lines = cartReducer([], { type: 'add', id: 'mathri', quantity: 1 })
  lines = cartReducer(lines, { type: 'addCake', cake: base, quantity: 1 })
  lines = cartReducer(lines, { type: 'addCake', cake: { ...base, extras: { candles: 1, figure: 2, 'name-topper': 1 } }, quantity: 1 })
  assert.equal(lines.length, 2, 'same cake merges')
  assert.equal(lines[1].quantity, 2)
  assert.equal(cartUnits(lines), 3)
  assert.equal(pricedSubtotal(lines), 450)
  assert.deepEqual(cakeEstimateTotal(lines), [2540, 3980])
  assert.equal(lineTotal(lines[1]), 'Est. ₹2,540–₹3,980')
  const message = cartMessage(lines, '', 'Riya')
  assert.match(message, /Custom cake — 2 cake\(s\) — Est\. ₹2,540–₹3,980 \(estimate\)/)
  assert.match(message, /Size: 1 kg \(serves 8–10\)/)
  assert.match(message, /Flavour: Black Forest/)
  assert.match(message, /Design: Decorated/)
  assert.match(message, /Extras: Custom name topper, Fondant figures × 2, Candles/)
  assert.match(message, /Message on cake: “Happy Birthday Riya”/)
  assert.match(message, /Needed on: .*20.*Dec.*2026/)
  assert.match(message, /Priced items subtotal: ₹450\./)
  assert.match(message, /Cake estimate: ₹2,540–₹3,980\./)
  assert.match(message, /Estimated total: ₹2,990–₹4,430\./)
  lines = cartReducer(lines, { type: 'set', id: lines[1].id, quantity: 1 })
  assert.deepEqual(cakeEstimateTotal(lines), [1270, 1990])
  lines = cartReducer(lines, { type: 'set', id: lines[1].id, quantity: 11 })
  assert.equal(lines[1].quantity, 1, 'cakes are capped at 10')
})

test('different details make a separate cake line', () => {
  let lines = cartReducer([], { type: 'addCake', cake: base, quantity: 1 })
  lines = cartReducer(lines, { type: 'addCake', cake: { ...base, message: 'Congrats' }, quantity: 1 })
  assert.equal(lines.length, 2)
})

test('bad cake data is rejected and saved cakes survive a reload', () => {
  for (const bad of [{ ...base, size: '9kg' }, { ...base, flavour: 'durian' }, { ...base, extras: { figure: 9 } }, { ...base, extras: { unicorn: 1 } }, { ...base, date: 'tomorrow' }, { ...base, message: 'x'.repeat(41) }])
    assert.deepEqual(cartReducer([], { type: 'addCake', cake: bad, quantity: 1 }), [], JSON.stringify(bad))
  assert.equal(validCakeSpec(null), null)
  const lines = cartReducer([], { type: 'addCake', cake: base, quantity: 2 })
  assert.deepEqual(readCart(JSON.stringify(lines)), lines)
  assert.deepEqual(readCart(JSON.stringify([{ ...lines[0], id: 'cake:forged' }])), [], 'id must match the spec')
  assert.equal(cakeLineId(base), cakeLineId({ ...base }))
})

test('earliest date respects the notice each design needs', () => {
  const today = new Date(2026, 11, 30)
  assert.equal(earliestDate('simple', today), '2026-12-31')
  assert.equal(earliestDate('decorated', today), '2027-01-01')
  assert.equal(earliestDate('theme', today), '2027-01-02')
})
