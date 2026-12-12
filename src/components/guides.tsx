import { useState } from 'react'
import { motion, useReducedMotion, useScroll, useSpring } from 'motion/react'
import { Check, ChefHat, Clock, Leaf, Share2, Snowflake, ShoppingBasket } from 'lucide-react'
import { products, productBySlug } from '../data'
import type { Product } from '../data'
import { Link, useDocumentTitle } from '../router'
import { AddToCart } from '../cart'
import { FoodImage, Logo, VegMark, WhatsAppLink } from './layout'
import { SplitText, Tilt } from './effects'

function ShareButton({ product }: { product: Product }) {
  const [copied, setCopied] = useState(false)
  const url = `${window.location.origin}/guide/${product.slug}`
  const share = async () => {
    try {
      if (navigator.share) { await navigator.share({ title: `How to make ${product.name} | Maitri`, url }); return }
      await navigator.clipboard.writeText(url)
      setCopied(true); window.setTimeout(() => setCopied(false), 1800)
    } catch { /* share sheet dismissed */ }
  }
  return <button type="button" className="btn btn-ghost" onClick={share}>{copied ? <Check size={17} /> : <Share2 size={17} />}{copied ? 'Link copied' : 'Share this guide'}</button>
}

export function GuidePage({ slug }: { slug: string }) {
  const product = productBySlug(slug)
  const reduced = useReducedMotion()
  const fromQr = new URLSearchParams(window.location.search).get('src') === 'qr'
  const [done, setDone] = useState<number[]>([])
  const { scrollYProgress } = useScroll()
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 24 })
  useDocumentTitle(product ? `How to make ${product.name} | Maitri` : 'Guide not found | Maitri', product?.guide.summary)
  if (!product) return <NotFound />
  const { guide } = product
  const others = products.filter(item => item.slug !== slug).slice(0, 4)
  const toggle = (index: number) => setDone(list => list.includes(index) ? list.filter(i => i !== index) : [...list, index])
  return <main id="main" className="guide-page">
    <motion.div className="read-progress" style={{ scaleX: progress }} aria-hidden="true" />
    {fromQr && <motion.div className="qr-welcome" initial={reduced ? false : { y: -20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.3 }}>
      <Logo size={40} /><p><strong>Thank you for choosing Maitri.</strong> Here’s how to enjoy your {product.name.toLowerCase()}.</p>
    </motion.div>}
    <header className="guide-hero">
      <div className="guide-hero-copy">
        <Link to="/guide" className="crumb">All guides</Link>
        <p className="hand">how to make</p>
        <SplitText as="h1" text={product.name} immediate />
        <p className="lead">{guide.summary}</p>
        <div className="guide-badges">
          <span><Clock size={16} />{guide.time}</span>
          <span><ChefHat size={16} />{guide.steps.length} steps</span>
          <VegMark label="Pure veg" />
        </div>
      </div>
      <Tilt className="guide-hero-photo" max={5}><FoodImage name={product.image} alt={product.alt} priority sizes="(max-width: 900px) 92vw, 560px" /></Tilt>
    </header>

    <div className="guide-body">
      <aside className="guide-aside">
        <section className="guide-card" aria-labelledby="need-heading">
          <h2 id="need-heading"><ShoppingBasket size={18} />You’ll need</h2>
          <ul>{guide.youNeed.map(item => <li key={item}>{item}</li>)}</ul>
        </section>
        <section className="guide-card" aria-labelledby="store-heading">
          <h2 id="store-heading"><Snowflake size={18} />Storage</h2>
          <ul>{guide.storage.map(item => <li key={item}>{item}</li>)}</ul>
        </section>
      </aside>

      <section className="guide-steps" aria-labelledby="steps-heading">
        <h2 id="steps-heading">Steps</h2>
        <p className="steps-progress" aria-live="polite">{done.length} of {guide.steps.length} done{done.length === guide.steps.length ? '. Enjoy your food!' : ''}</p>
        <ol>
          {guide.steps.map((step, index) => <motion.li key={step.title} className={`step ${done.includes(index) ? 'is-done' : ''}`} initial={reduced ? false : { opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.3 }} transition={{ duration: 0.6, delay: index * 0.04 }}>
              <button type="button" className="step-check" aria-pressed={done.includes(index)} aria-label={`Mark step ${index + 1}, ${step.title}, as ${done.includes(index) ? 'not done' : 'done'}`} onClick={() => toggle(index)}>
                {done.includes(index) ? <Check size={18} /> : index + 1}
              </button>
              <div>
                <h3>{step.title}{step.time && <span className="step-time"><Clock size={13} />{step.time}</span>}</h3>
                <p>{step.text}</p>
              </div>
          </motion.li>)}
        </ol>
        <div className="guide-tips">
          <h2><Leaf size={18} />Neetu’s tips</h2>
          {guide.tips.map(tip => <p key={tip} className="tip">{tip}</p>)}
        </div>
      </section>
    </div>

    <section className="guide-reorder" aria-labelledby="reorder-heading">
      <div>
        <p className="hand hand-light">loved it?</p>
        <h2 id="reorder-heading">Order {product.name.toLowerCase()} again</h2>
        <p className="menu-price">{product.regularPrice && <s aria-label={`Regular price ${product.regularPrice}`}>{product.regularPrice}</s>}{product.priceLabel}</p>
      </div>
      <div className="reorder-actions">
        <AddToCart cartIds={product.cartIds} />
        <div className="reorder-row"><WhatsAppLink className="btn btn-ghost-light" message={`Hi Neetu, I’d like to order ${product.name} again. Is it available?`}>Ask Neetu</WhatsAppLink><ShareButton product={product} /></div>
      </div>
    </section>

    <section className="guide-more" aria-labelledby="more-heading">
      <h2 id="more-heading">More guides</h2>
      <div className="guide-grid">{others.map(item => <GuideCard key={item.slug} product={item} />)}</div>
    </section>
  </main>
}

function GuideCard({ product }: { product: Product }) {
  return <Link to={`/guide/${product.slug}`} className="guide-tile">
    <div className="guide-tile-photo"><FoodImage name={product.image} alt="" sizes="(max-width: 700px) 92vw, 320px" /></div>
    <div className="guide-tile-body"><h3>{product.name}</h3><p>{product.guide.summary}</p><span className="guide-tile-meta"><Clock size={14} />{product.guide.time}</span></div>
  </Link>
}

export function GuidesIndex() {
  useDocumentTitle('How to make | Maitri guides', 'Step-by-step guides to warm, serve and store every Maitri dish.')
  return <main id="main" className="guides-index">
    <header className="guides-head">
      <p className="hand">from the stickers on your packs</p>
      <SplitText as="h1" text="How to make it at home" immediate />
      <p className="lead">Short guides for every Maitri dish: how to warm it, serve it and store it. Scanning the QR sticker on your pack brings you straight to the right one.</p>
    </header>
    <div className="guide-grid">{products.map(product => <GuideCard key={product.slug} product={product} />)}</div>
  </main>
}

export function NotFound() {
  useDocumentTitle('Page not found | Maitri')
  return <main id="main" className="not-found">
    <Logo size={180} />
    <h1>This page isn’t on the menu</h1>
    <p className="lead">The link may be mistyped or the page has moved. The menu and every guide are a tap away.</p>
    <div className="hero-actions"><Link to="/#menu" className="btn btn-primary">Open the menu</Link><Link to="/guide" className="btn btn-ghost">See all guides</Link></div>
  </main>
}
