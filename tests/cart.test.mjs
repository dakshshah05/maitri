import { URL } from 'node:url'
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { cartReducer, cartMessage, readCart, pricedSubtotal, cartProducts, cartUnits, hasUnpriced, hasFixed } from '../src/cart-model.ts'
import { whatsappUrl } from '../src/data.ts'

test('two Theple vacuum packs retain quantity and exact price in WhatsApp URL', () => {
  const lines = cartReducer([], { type: 'add', id: 'theple-pack', quantity: 2 })
  const message = new URL(whatsappUrl(cartMessage(lines))).searchParams.get('text')
  assert.match(message, /Theple — 2 vacuum pack\(s\) — ₹50/)
  assert.match(message, /Priced items subtotal: ₹50/)
})
test('options stay separate, repeated additions merge and quantities can change or be removed', () => {
  let lines = cartReducer([], { type: 'add', id: 'theple-pack', quantity: 2 })
  lines = cartReducer(lines, { type: 'add', id: 'theple-piece', quantity: 3 })
  lines = cartReducer(lines, { type: 'add', id: 'theple-pack', quantity: 1 })
  assert.equal(lines.length, 2)
  assert.equal(pricedSubtotal(lines), 105)
  lines = cartReducer(lines, { type: 'set', id: 'theple-pack', quantity: 4 })
  assert.equal(pricedSubtotal(lines), 130)
  lines = cartReducer(lines, { type: 'remove', id: 'theple-piece' })
  assert.deepEqual(lines, [{ id: 'theple-pack', quantity: 4 }])
})
test('every product is represented; quote-only and starting prices do not masquerade as final totals', () => {
  const lines = cartProducts.map(product => ({ id: product.id, quantity: 2 }))
  const message = cartMessage(lines, 'Please confirm cake options.')
  assert.equal(pricedSubtotal(lines), 4310)
  assert.doesNotMatch(message, /Cake/)
  assert.match(message, /Aloo Pyaaz Sabzi — 2 requested portion\(s\), size to confirm — Price to confirm/)
  assert.match(message, /2 double-tub offer\(s\), 2 tubs each — ₹2,000/)
  assert.match(message, /excludes items needing a final price/)
  assert.match(message, /Please confirm availability and the final total/)
  assert.match(message, /Note: Please confirm cake options\./)
})
test('invalid stored cart data cannot introduce products or invalid quantities', () => {
  assert.deepEqual(readCart('{broken'), [])
  assert.deepEqual(readCart('{}'), [])
  const saved = JSON.stringify([{ id:'theple-pack', quantity:2 }, { id:'theple-pack', quantity:9 }, { id:'unknown', quantity:1 }, { id:'cake', quantity:-1 }, { id:'mathri', quantity:0.5 }, { id:'sabzi', quantity:100 }])
  assert.deepEqual(readCart(saved), [{ id:'theple-pack', quantity:2 }])
  for (const quantity of [0, -1, 1.5, Infinity, NaN, 100]) assert.deepEqual(cartReducer([], { type:'add', id:'cake', quantity }), [])
})
test('empty cart cannot create an order and unknown prices do not create a zero total', () => {
  assert.equal(cartMessage([]), '')
  const message = cartMessage([{ id:'sabzi', quantity:1 }])
  assert.doesNotMatch(message, /subtotal|₹0/)
  assert.match(message, /Price to confirm/)
})
test('customer name is included and helpers count units correctly', () => {
  const lines = [{ id: 'mathri', quantity: 3 }, { id: 'sabzi', quantity: 1 }]
  const message = cartMessage(lines, '', '  Riya  ')
  assert.match(message, /^Hi Neetu.*\nName: Riya\n/)
  assert.equal(cartUnits(lines), 4)
  assert.equal(pricedSubtotal(lines), 1350)
  assert.equal(hasUnpriced(lines), true)
  assert.equal(hasFixed([{ id: 'sabzi', quantity: 1 }]), false)
})
test('adding past the 99 limit caps the quantity instead of overflowing', () => {
  let lines = cartReducer([], { type: 'add', id: 'paratha', quantity: 98 })
  lines = cartReducer(lines, { type: 'add', id: 'paratha', quantity: 5 })
  assert.deepEqual(lines, [{ id: 'paratha', quantity: 99 }])
  assert.equal(pricedSubtotal(lines), 1980)
})
test('every menu product links to real cart options and every cart option is on the menu', async () => {
  const { products, productBySlug } = await import('../src/data.ts')
  const linked = products.flatMap(product => product.cartIds)
  for (const id of linked) assert.ok(cartProducts.some(product => product.id === id), `${id} missing from cart`)
  for (const product of cartProducts) assert.ok(linked.includes(product.id), `${product.id} not on menu`)
  assert.equal(new Set(products.map(product => product.slug)).size, products.length)
  for (const product of products) assert.ok(productBySlug(product.slug) === product)
  for (const product of products) assert.ok(product.cartIds.length > 0 || product.designer, `${product.slug} can be ordered`)
  const ready = products.filter(product => product.guide)
  assert.ok(ready.length >= 1, 'at least one ready-to-eat guide')
  for (const product of ready) {
    assert.equal(product.kind, 'ready')
    assert.ok(product.guide.waterPerPackMl > 0 && product.guide.restMinutes > 0)
    assert.ok(product.guide.steps.some(step => step.timerSeconds), `${product.slug} has a timed step`)
  }
  for (const product of products.filter(item => !item.guide)) assert.notEqual(product.kind, 'ready')
})
