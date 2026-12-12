import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion, useScroll, useSpring } from 'motion/react'
import { Check, Clock, Droplets, Pause, Play, RotateCcw, Share2, Snowflake, ShoppingBasket, Timer as TimerIcon, Users } from 'lucide-react'
import { productBySlug, readyToEat } from '../data'
import type { Product } from '../data'
import { Link, useDocumentTitle } from '../router'
import { AddToCart, Quantity } from '../cart'
import { Logo, WhatsAppLink } from './layout'
import { ProductVisual } from './PackArt'

const fmt = (seconds: number) => `${Math.floor(seconds / 60)}:${String(Math.max(0, seconds % 60)).padStart(2, '0')}`
const cups = (ml: number) => {
  const quarters = Math.round((ml / 240) * 4) / 4
  const whole = Math.floor(quarters), part = quarters - whole
  const fraction = part === 0.25 ? '¼' : part === 0.5 ? '½' : part === 0.75 ? '¾' : ''
  return whole === 0 ? `${fraction || '¼'} cup` : `${whole}${fraction} ${whole === 1 && !fraction ? 'cup' : 'cups'}`
}

function chime() {
  try {
    const context = new AudioContext()
    ;[0, 0.35, 0.7].forEach(offset => {
      const osc = context.createOscillator(), gain = context.createGain()
      osc.frequency.value = 880
      gain.gain.setValueAtTime(0.0001, context.currentTime + offset)
      gain.gain.exponentialRampToValueAtTime(0.3, context.currentTime + offset + 0.02)
      gain.gain.exponentialRampToValueAtTime(0.0001, context.currentTime + offset + 0.3)
      osc.connect(gain).connect(context.destination)
      osc.start(context.currentTime + offset); osc.stop(context.currentTime + offset + 0.32)
    })
  } catch { /* sound not available */ }
}

/** Countdown that stays accurate if the phone locks, keeps the screen awake and buzzes at the end. */
function useCountdown(total: number, onFinish: () => void) {
  const [remaining, setRemaining] = useState(total)
  const [running, setRunning] = useState(false)
  const endAt = useRef(0)
  const finish = useRef(onFinish)
  useEffect(() => { finish.current = onFinish }, [onFinish])
  useEffect(() => {
    if (!running) return
    let lock: WakeLockSentinel | null = null
    navigator.wakeLock?.request('screen').then(sentinel => { lock = sentinel }).catch(() => {})
    const tick = () => {
      const left = Math.max(0, Math.round((endAt.current - Date.now()) / 1000))
      setRemaining(left)
      if (left === 0) { setRunning(false); navigator.vibrate?.([300, 120, 300, 120, 300]); chime(); finish.current() }
    }
    const id = window.setInterval(tick, 250)
    document.addEventListener('visibilitychange', tick)
    return () => { window.clearInterval(id); document.removeEventListener('visibilitychange', tick); lock?.release().catch(() => {}) }
  }, [running])
  return {
    remaining, running, done: remaining === 0,
    start: () => { const from = remaining === 0 ? total : remaining; endAt.current = Date.now() + from * 1000; setRemaining(from); setRunning(true) },
    pause: () => setRunning(false),
    reset: () => { setRunning(false); setRemaining(total) },
  }
}

function StepTimer({ seconds, onDone }: { seconds: number; onDone: () => void }) {
  const timer = useCountdown(seconds, onDone)
  const progress = 1 - timer.remaining / seconds
  return <>
    <div className={`step-timer ${timer.running ? 'is-running' : ''} ${timer.done ? 'is-done' : ''}`}>
      <div className="timer-dial">
        <svg viewBox="0 0 44 44" aria-hidden="true"><circle cx="22" cy="22" r="19" /><circle cx="22" cy="22" r="19" style={{ strokeDashoffset: 119.4 * (1 - progress) }} /></svg>
        <span className="timer-time" role="timer">{timer.done ? 'Ready' : fmt(timer.remaining)}</span>
      </div>
      <div className="timer-actions">
        {timer.running
          ? <button type="button" className="btn btn-ghost btn-sm" onClick={timer.pause}><Pause size={16} />Pause</button>
          : <button type="button" className="btn btn-primary btn-sm" onClick={timer.start}><Play size={16} />{timer.done ? 'Start again' : timer.remaining < seconds ? 'Resume' : `Start ${fmt(seconds)} timer`}</button>}
        {(timer.running || timer.remaining < seconds) && <button type="button" className="icon-btn icon-btn-sm" aria-label="Reset timer" onClick={timer.reset}><RotateCcw size={16} /></button>}
      </div>
    </div>
    <AnimatePresence>{timer.running && <motion.div className="floating-timer" initial={{ y: -60, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -60, opacity: 0 }}>
      <TimerIcon size={16} aria-hidden="true" /><span>Ready in <strong>{fmt(timer.remaining)}</strong></span>
    </motion.div>}</AnimatePresence>
    <p className="sr-only" aria-live="assertive">{timer.done ? 'Time is up. Your food is ready.' : ''}</p>
  </>
}

function ShareButton({ product }: { product: Product }) {
  const [copied, setCopied] = useState(false)
  const share = async () => {
    const url = `${window.location.origin}/guide/${product.slug}`
    try {
      if (navigator.share) { await navigator.share({ title: `${product.name} guide | Maitri`, url }); return }
      await navigator.clipboard.writeText(url)
      setCopied(true); window.setTimeout(() => setCopied(false), 1800)
    } catch { /* share sheet dismissed */ }
  }
  return <button type="button" className="btn btn-ghost-light" onClick={share}>{copied ? <Check size={17} /> : <Share2 size={17} />}{copied ? 'Link copied' : 'Share'}</button>
}

export function GuidePage({ slug }: { slug: string }) {
  const product = productBySlug(slug)
  const reduced = useReducedMotion()
  const fromQr = new URLSearchParams(window.location.search).get('src') === 'qr'
  const [packs, setPacks] = useState(1)
  const [done, setDone] = useState<number[]>([])
  const { scrollYProgress } = useScroll()
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 24 })
  useDocumentTitle(product?.guide ? `${product.name}: how to prepare | Maitri` : 'Page not found | Maitri', product?.guide?.summary)
  if (!product?.guide) return <NotFound />
  const { guide } = product
  const water = guide.waterPerPackMl * packs
  const mark = (index: number, value?: boolean) => setDone(list => (value ?? !list.includes(index)) ? [...new Set([...list, index])] : list.filter(i => i !== index))
  return <main id="main" className="guide-page">
    <motion.div className="read-progress" style={{ scaleX: progress }} aria-hidden="true" />
    {fromQr && <div className="qr-welcome"><Logo size={40} /><p><strong>Thank you for choosing Maitri.</strong> Your {product.name.replace(/^Ready-to-eat\s*/i, '').toLowerCase()} is ready in {guide.totalTime}.</p></div>}

    <header className="guide-hero">
      <div className="guide-hero-copy">
        <p className="hand">ready-to-eat guide</p>
        <h1>{product.name}</h1>
        <p className="lead">{guide.summary}</p>
      </div>
      <div className="guide-hero-photo"><ProductVisual product={product} priority sizes="(max-width: 900px) 92vw, 520px" /></div>
    </header>

    <section className="guide-facts" aria-label="At a glance">
      <div className="fact"><Droplets aria-hidden="true" /><span className="fact-value">{guide.waterPerPackMl} ml</span><span className="fact-label">{guide.waterKind} water a pack</span></div>
      <div className="fact"><TimerIcon aria-hidden="true" /><span className="fact-value">{guide.restMinutes} min</span><span className="fact-label">covered, to soak</span></div>
      <div className="fact"><Clock aria-hidden="true" /><span className="fact-value">{guide.totalTime}</span><span className="fact-label">start to finish</span></div>
      <div className="fact"><Users aria-hidden="true" /><span className="fact-value">{guide.servesPerPack}</span><span className="fact-label">{guide.servesPerPack === 1 ? 'person' : 'people'} a pack</span></div>
    </section>

    <section className="water-calc" aria-labelledby="calc-heading">
      <div className="calc-label">
        <h2 id="calc-heading">How much water?</h2>
        <p>Choose how many packs you’re making</p>
      </div>
      <Quantity value={packs} onChange={value => setPacks(Math.min(10, value))} label="Number of packs" />
      <p className="water-result" aria-live="polite">
        <motion.strong key={water} initial={reduced ? false : { y: -8, opacity: 0 }} animate={{ y: 0, opacity: 1 }}>{water} ml</motion.strong>
        <span>{guide.waterKind} water, about {cups(water)}</span>
      </p>
    </section>

    <div className="guide-body">
      <section className="guide-steps" aria-labelledby="steps-heading">
        <div className="steps-head">
          <h2 id="steps-heading">Steps</h2>
          <p className="steps-progress" aria-live="polite">{done.length === guide.steps.length ? 'All done. Enjoy!' : `${done.length} of ${guide.steps.length} done`}</p>
        </div>
        <ol>
          {guide.steps.map((step, index) => <li key={step.title} className={`step ${done.includes(index) ? 'is-done' : ''}`}>
            <button type="button" className="step-check" aria-pressed={done.includes(index)} aria-label={`Step ${index + 1}, ${step.title}: mark as ${done.includes(index) ? 'not done' : 'done'}`} onClick={() => mark(index)}>
              {done.includes(index) ? <Check size={18} /> : index + 1}
            </button>
            <div className="step-body">
              <h3>{step.title}</h3>
              <p>{step.text.replace('Measure it using the calculator above for the number of packs you’re making.', `You need ${water} ml for ${packs} ${packs === 1 ? 'pack' : 'packs'}.`)}</p>
              {step.timerSeconds && <StepTimer seconds={step.timerSeconds} onDone={() => mark(index, true)} />}
            </div>
          </li>)}
        </ol>
        <div className="guide-tips">
          <h2>Neetu’s tips</h2>
          {guide.tips.map(tip => <p key={tip} className="tip">{tip}</p>)}
        </div>
      </section>
      <aside className="guide-aside">
        <section className="guide-card" aria-labelledby="need-heading">
          <h2 id="need-heading"><ShoppingBasket size={18} aria-hidden="true" />You’ll need</h2>
          <ul>{guide.youNeed.map(item => <li key={item}>{item}</li>)}</ul>
        </section>
        <section className="guide-card" aria-labelledby="store-heading">
          <h2 id="store-heading"><Snowflake size={18} aria-hidden="true" />Storage and shelf life</h2>
          <ul>{guide.storage.map(item => <li key={item}>{item}</li>)}</ul>
        </section>
      </aside>
    </div>

    <section className="guide-reorder" aria-labelledby="reorder-heading">
      <div>
        <p className="hand hand-light">running low?</p>
        <h2 id="reorder-heading">Order more {product.name.replace(/^Ready-to-eat\s*/i, '').toLowerCase()}</h2>
        <p className="menu-price">{product.priceLabel}</p>
      </div>
      <div className="reorder-actions">
        <AddToCart cartIds={product.cartIds} />
        <div className="reorder-row"><WhatsAppLink className="btn btn-ghost-light" message={`Hi Neetu, I’d like to order more ${product.name}. Is it available?`}>Ask Neetu</WhatsAppLink><ShareButton product={product} /></div>
      </div>
    </section>

    <div className="guide-more"><Link to="/#menu" className="btn btn-ghost">See the full Maitri menu</Link></div>
  </main>
}

export function GuideCard({ product }: { product: Product }) {
  return <Link to={`/guide/${product.slug}`} className="guide-tile">
    <div className="guide-tile-photo"><ProductVisual product={product} sizes="(max-width: 700px) 92vw, 320px" /></div>
    <div className="guide-tile-body"><h3>{product.name}</h3><p>{product.guide!.summary}</p>
      <span className="guide-tile-meta"><Droplets size={14} aria-hidden="true" />{product.guide!.waterPerPackMl} ml water <Clock size={14} aria-hidden="true" />{product.guide!.totalTime}</span></div>
  </Link>
}

export function GuidesIndex() {
  useDocumentTitle('Ready-to-eat guides | Maitri', 'How much water to add and how long to wait for every Maitri ready-to-eat pack.')
  return <main id="main" className="guides-index">
    <header className="guides-head">
      <p className="hand">from the stickers on your packs</p>
      <h1>Ready-to-eat guides</h1>
      <p className="lead">How much water to add, how long to wait and how to store each Maitri ready-to-eat pack. Scanning the QR sticker on your pack opens the right guide.</p>
    </header>
    <div className="guide-grid">{readyToEat.map(product => <GuideCard key={product.slug} product={product} />)}</div>
  </main>
}

export function NotFound() {
  useDocumentTitle('Page not found | Maitri')
  return <main id="main" className="not-found">
    <Logo size={180} />
    <h1>This page isn’t on the menu</h1>
    <p className="lead">The link may be mistyped or the page has moved. The menu is a tap away.</p>
    <div className="hero-actions"><Link to="/#menu" className="btn btn-primary">Open the menu</Link><Link to="/guide" className="btn btn-ghost">Ready-to-eat guides</Link></div>
  </main>
}
