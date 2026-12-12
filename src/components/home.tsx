import { useEffect, useRef } from 'react'
import { motion, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform } from 'motion/react'
import type { MotionValue } from 'motion/react'
import { Clock, Droplets, Instagram, MessageCircle, Phone, ScanLine, Sparkles } from 'lucide-react'
import { assets, business, products, readyToEat, whatsappUrl } from '../data'
import { Link, useMediaQuery } from '../router'
import { AddToCart } from '../cart'
import { FoodImage, Logo, VegMark, WhatsAppLink } from './layout'
import { Magnetic, Marquee, Reveal, SplitText, Tilt } from './effects'
import { QrCode, guideUrl } from './QrCode'
import { ProductVisual } from './PackArt'

/* ---------- Hero: motion layers around the badge ---------- */
function useLayer(sx: MotionValue<number>, sy: MotionValue<number>, scroll: MotionValue<number>, depth: number, travel: number) {
  return {
    x: useTransform(sx, value => value * depth),
    y: useTransform(() => sy.get() * depth + scroll.get() * travel),
  }
}
export function Hero() {
  const ref = useRef<HTMLElement>(null)
  const reduced = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] })
  const px = useMotionValue(0), py = useMotionValue(0)
  const sx = useSpring(px, { stiffness: 60, damping: 18 }), sy = useSpring(py, { stiffness: 60, damping: 18 })
  // On phones the photos sit above the headline, so they don't drift on scroll.
  const drift = useMediaQuery('(min-width: 900px)') ? 1 : 0
  const badge = useLayer(sx, sy, scrollYProgress, 14, 60 * drift), back = useLayer(sx, sy, scrollYProgress, -22, -120 * drift)
  const mid = useLayer(sx, sy, scrollYProgress, 30, 200 * drift), front = useLayer(sx, sy, scrollYProgress, 44, 320 * drift)
  const rotateX = useTransform(sy, value => value * -9), rotateY = useTransform(sx, value => value * 9)
  return <section id="home" tabIndex={-1} ref={ref} className="hero" aria-labelledby="hero-heading"
    onPointerMove={event => { if (reduced || event.pointerType !== 'mouse') return; px.set(event.clientX / window.innerWidth - 0.5); py.set(event.clientY / window.innerHeight - 0.5) }}>
    <div className="hero-copy">
      <motion.p className="hand hero-hand" initial={reduced ? false : { opacity: 0, x: -12 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.5, duration: 0.8 }}>from Neetu’s kitchen to yours</motion.p>
      <h1 id="hero-heading"><SplitText text="Food that tastes" immediate delay={0.25} /><br /><SplitText text="like home." immediate delay={0.45} className="hero-line-2" /></h1>
      <motion.p className="hero-lead" initial={reduced ? false : { opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.8, duration: 0.8 }}>
        Theple, sev khamni, mathri, cakes, ready-to-eat poha and weekend specials, cooked by Neetu Shah in her own kitchen. Order on WhatsApp in a few taps.
      </motion.p>
      <motion.div className="hero-actions" initial={reduced ? false : { opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.95, duration: 0.8 }}>
        <Magnetic><Link to="/#menu" className="btn btn-primary btn-lg">Open the menu</Link></Magnetic>
        <Magnetic><WhatsAppLink className="btn btn-ghost btn-lg" /></Magnetic>
      </motion.div>
      <motion.div className="hero-meta" initial={reduced ? false : { opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.2 }}>
        <VegMark /><span>Cakes, snacks and ready-to-eat</span>
      </motion.div>
    </div>
    <div className="hero-visual" aria-hidden="true">
      <motion.div className="hero-blob" style={back} />
      <motion.figure className="polaroid p1" style={mid}><FoodImage name="theple" alt="" priority sizes="240px" /><figcaption className="hand">theple</figcaption></motion.figure>
      <motion.figure className="polaroid p2" style={front}><FoodImage name="cake" alt="" sizes="220px" /><figcaption className="hand">cakes</figcaption></motion.figure>
      <motion.figure className="polaroid p3" style={back}><FoodImage name="khamni" alt="" sizes="200px" /><figcaption className="hand">khamni</figcaption></motion.figure>
      <motion.div className="hero-badge" style={{ ...badge, rotateX, rotateY, transformPerspective: 800 }} initial={reduced ? false : { scale: 0.6, rotate: -12, opacity: 0 }} animate={{ scale: 1, rotate: 0, opacity: 1 }} transition={{ type: 'spring', stiffness: 90, damping: 14, delay: 0.2 }}>
        <Logo size={420} />
      </motion.div>
    </div>
    <a href="#menu" className="scroll-cue" aria-label="Scroll to the menu"><span /></a>
  </section>
}

export function DishMarquee() {
  return <div className="dish-marquee" aria-label="Dishes at Maitri">
    <Marquee speed={38}>
      {products.map(product => <span className="marquee-item" key={product.slug}><img src={product.image ? `/images/${product.image}-480.webp` : '/images/logo-160.webp'} alt="" width="56" height="56" loading="lazy" />{product.name}<span className="marquee-heart" aria-hidden="true">♥</span></span>)}
    </Marquee>
  </div>
}

/* ---------- Immersive zoom: a framed photo opens up to fill the screen ---------- */
export function ZoomStory() {
  const ref = useRef<HTMLElement>(null)
  const reduced = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] })
  const inset = useTransform(scrollYProgress, [0, 0.55], reduced ? [0, 0] : [22, 0])
  const radius = useTransform(scrollYProgress, [0, 0.55], reduced ? [0, 0] : [36, 0])
  const clipPath = useTransform([inset, radius] as MotionValue<number>[], ([i, r]) => `inset(${i}% ${i}% ${i}% ${i}% round ${r}px)`)
  const scale = useTransform(scrollYProgress, [0, 1], reduced ? [1, 1] : [1.25, 1])
  const textOpacity = useTransform(scrollYProgress, [0.35, 0.6], [0, 1])
  const textY = useTransform(scrollYProgress, [0.35, 0.7], [40, 0])
  return <section ref={ref} className="zoom-story" aria-label="Cooked fresh at home">
    <div className="zoom-sticky">
      <motion.div className="zoom-frame" style={{ clipPath }}>
        <motion.div className="zoom-img" style={{ scale }}><FoodImage name={assets.hero} alt="A homestyle Gujarati thali with theple and bowls of vegetarian dishes" sizes="100vw" /></motion.div>
        <div className="zoom-shade" />
      </motion.div>
      <motion.div className="zoom-copy" style={{ opacity: reduced ? 1 : textOpacity, y: reduced ? 0 : textY }}>
        <p className="hand hand-light">no factories, no shortcuts</p>
        <h2>Cooked fresh, in a home kitchen, for your table.</h2>
      </motion.div>
    </div>
  </section>
}

/* ---------- Weekend specials: cards stack as you scroll ---------- */
function StackCard({ index, total, progress, children }: { index: number; total: number; progress: MotionValue<number>; children: React.ReactNode }) {
  const reduced = useReducedMotion()
  const start = index / total
  const scale = useTransform(progress, [start, 1], [1, reduced ? 1 : 1 - (total - index - 1) * 0.05])
  return <div className="stack-slot" style={{ top: `calc(96px + ${index * 26}px)` }}>
    <motion.article className="stack-card" style={{ scale }}>{children}</motion.article>
  </div>
}

export function WeekendStack() {
  const ref = useRef<HTMLElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] })
  const specials = products.filter(product => product.kind === 'weekend')
  const total = specials.length + 1
  return <section id="weekend" tabIndex={-1} ref={ref} className="weekend" aria-labelledby="weekend-heading">
    <div className="weekend-head">
      <p className="hand hand-light">saturdays and sundays</p>
      <h2 id="weekend-heading">Weekend specials</h2>
      <p className="lead">Small batches, made only on weekends. Order early to get yours.</p>
    </div>
    <div className="stack">
      {specials.map((product, index) => <StackCard key={product.slug} index={index} total={total} progress={scrollYProgress}>
        <div className="stack-photo"><ProductVisual product={product} sizes="(max-width: 800px) 92vw, 560px" /><span className="stack-flag"><Sparkles size={14} />Weekend</span></div>
        <div className="stack-body">
          <p className="hand">{product.note}</p>
          <h3>{product.name}</h3>
          <p className="menu-desc">{product.description}</p>
          <p className="menu-price">{product.regularPrice && <s aria-label={`Regular price ${product.regularPrice}`}>{product.regularPrice}</s>}{product.priceLabel}</p>
          <AddToCart cartIds={product.cartIds} />
        </div>
      </StackCard>)}
      <StackCard index={specials.length} total={total} progress={scrollYProgress}>
        <div className="stack-note">
          <Clock size={36} strokeWidth={1.4} />
          <h3>Plan your weekend</h3>
          <p>Weekend specials sell out. Message Neetu early in the week and she’ll keep yours aside once she confirms.</p>
          <WhatsAppLink className="btn btn-gold" message="Hi Neetu, what’s on the weekend menu this week?">Ask what’s on this weekend</WhatsAppLink>
        </div>
      </StackCard>
    </div>
  </section>
}

/* ---------- Ready to eat: products + QR sticker explainer ---------- */
export function ReadyToEat() {
  const origin = window.location.origin
  const first = readyToEat[0]
  return <section id="ready-to-eat" tabIndex={-1} className="qr-section" aria-labelledby="qr-heading">
    <div className="qr-copy">
      <p className="hand">hot water, a few minutes, done</p>
      <h2 id="qr-heading">Ready to eat</h2>
      <p className="lead">Neetu’s homestyle food, packed so you can make it anywhere: hostel, office or on a trip. Every pack has a QR sticker. Scan it to see exactly how much water to add and how long to wait.</p>
      <div className="ready-list">
        {readyToEat.map(product => <article key={product.slug} className="ready-card">
          <div className="ready-card-visual"><ProductVisual product={product} sizes="160px" /></div>
          <div className="ready-card-body">
            <h3>{product.name}</h3>
            <p className="ready-facts"><span><Droplets size={14} aria-hidden="true" />{product.guide!.waterPerPackMl} ml {product.guide!.waterKind} water</span><span><Clock size={14} aria-hidden="true" />{product.guide!.restMinutes} min</span></p>
            <p className="menu-price">{product.priceLabel}</p>
            <AddToCart cartIds={product.cartIds} compact />
            <Link to={`/guide/${product.slug}`} className="guide-link">Open the preparation guide</Link>
          </div>
        </article>)}
      </div>
    </div>
    {first && <Reveal className="qr-visual">
      <Tilt className="sticker" max={14}>
        <div className="sticker-inner">
          <Logo size={88} />
          <p className="sticker-name">{first.name.replace(/^Ready-to-eat\s*/i, '')}</p>
          <QrCode value={guideUrl(first.slug, origin)} label={`QR code that opens the ${first.name} guide`} className="sticker-qr" />
          <p className="sticker-cta">Scan to prepare</p>
        </div>
      </Tilt>
      <ol className="qr-steps">
        <li><ScanLine size={20} aria-hidden="true" /><span>Point your phone camera at the sticker.</span></li>
        <li><Sparkles size={20} aria-hidden="true" /><span>Tap the link to open the guide.</span></li>
        <li><Droplets size={20} aria-hidden="true" /><span>Add the water it shows, start the timer, eat.</span></li>
      </ol>
    </Reveal>}
  </section>
}

/* ---------- Story: parallax storytelling with Neetu ---------- */
const chapters = [
  { title: 'Cooked by Neetu herself', text: 'Every order at Maitri is cooked by Neetu Shah in her own kitchen. When you message, you talk to the person who makes your food.' },
  { title: 'Small batches, freshly made', text: 'Food is made in small quantities so it reaches you fresh. That’s also why some dishes need a day’s notice.' },
  { title: 'Pure vegetarian, always', text: 'Everything on the menu is 100% vegetarian, from the theple in your tiffin to the brownies in your weekend tub.' },
  { title: 'Sweet bakes, savoury bites', text: 'Cakes, snacks and ready-to-eat dishes. A little something for breakfast, chai time and celebrations.' },
]
export function Story() {
  const ref = useRef<HTMLElement>(null)
  const reduced = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] })
  const portraitY = useTransform(scrollYProgress, [0, 1], reduced ? [0, 0] : [60, -60])
  const accentY = useTransform(scrollYProgress, [0, 1], reduced ? [0, 0] : [140, -160])
  const rotate = useTransform(scrollYProgress, [0, 1], reduced ? [0, 0] : [-4, 4])
  return <section id="story" tabIndex={-1} ref={ref} className="story" aria-labelledby="story-heading">
    <div className="story-media">
      <div className="story-sticky">
        <motion.figure className="story-portrait" style={{ y: portraitY, rotate }}>
          <img src={assets.owner.src} srcSet={assets.owner.srcSet} sizes="(max-width: 900px) 80vw, 420px" alt="Neetu Shah, owner and chef of Maitri" width={assets.owner.width} height={assets.owner.height} loading="lazy" decoding="async" />
          <figcaption><span className="hand">Neetu Shah</span>Owner and chef</figcaption>
        </motion.figure>
        <motion.div className="story-accent" style={{ y: accentY }}><FoodImage name="mathri" alt="" sizes="200px" /></motion.div>
      </div>
    </div>
    <div className="story-chapters">
      <p className="hand">the person behind the food</p>
      <h2 id="story-heading">Meet Neetu</h2>
      {chapters.map((chapter, index) => <Reveal key={chapter.title} className="chapter" delay={index * 0.05}>
        <h3>{chapter.title}</h3>
        <p>{chapter.text}</p>
      </Reveal>)}
    </div>
  </section>
}

/* ---------- Dome gallery: a ring of photos you can spin (a swipe strip on phones) ---------- */
const galleryItems = products.filter(product => product.image)
export function DomeGallery() {
  const reduced = useReducedMotion()
  const compact = useMediaQuery('(max-width: 759px)')
  const ring = !reduced && !compact
  const stage = useRef<HTMLDivElement>(null)
  const rotation = useMotionValue(0)
  const spin = useSpring(rotation, { stiffness: 60, damping: 20 })
  const drag = useRef<{ x: number; start: number } | null>(null)
  const items = [...galleryItems, ...galleryItems.slice(0, Math.max(0, 8 - galleryItems.length))].map((product, index) => ({ ...product, key: `${product.slug}-${index}` }))
  const step = 360 / items.length
  useEffect(() => {
    if (!ring || !stage.current) return
    let frame = 0, visible = false
    const loop = () => { if (!drag.current) rotation.set(rotation.get() - 0.06); if (visible) frame = requestAnimationFrame(loop) }
    const observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; cancelAnimationFrame(frame); if (visible) frame = requestAnimationFrame(loop) })
    observer.observe(stage.current)
    return () => { observer.disconnect(); cancelAnimationFrame(frame) }
  }, [ring, rotation])
  const transform = useTransform(spin, value => `translateZ(calc(var(--radius) * -1)) rotateY(${value}deg)`)
  return <section className="dome" aria-labelledby="dome-heading">
    <div className="dome-head">
      <p className="hand hand-light">from the kitchen</p>
      <h2 id="dome-heading">A little of everything</h2>
      <p className="lead">{ring ? 'Drag to spin through the kitchen.' : 'Swipe through the kitchen.'}</p>
    </div>
    {ring
      ? <div ref={stage} className="dome-stage" data-cursor="Drag"
          onPointerDown={event => { drag.current = { x: event.clientX, start: rotation.get() }; (event.currentTarget as HTMLElement).setPointerCapture(event.pointerId) }}
          onPointerMove={event => { if (drag.current) rotation.set(drag.current.start + (event.clientX - drag.current.x) * 0.25) }}
          onPointerUp={() => { drag.current = null }} onPointerCancel={() => { drag.current = null }}>
          <motion.div className="dome-ring" style={{ transform }}>
            {items.map((item, index) => <figure key={item.key} className="dome-card" style={{ transform: `rotateY(${index * step}deg) translateZ(var(--radius))` }}>
              <FoodImage name={item.image!} alt={item.alt} sizes="240px" />
              <figcaption>{item.name}</figcaption>
            </figure>)}
          </motion.div>
        </div>
      : <div className="swipe-strip" tabIndex={0} aria-label="Photos of Maitri dishes, scroll sideways">
          {galleryItems.map(item => <figure key={item.slug} className="dome-card">
            <FoodImage name={item.image!} alt={item.alt} sizes="70vw" />
            <figcaption>{item.name}</figcaption>
          </figure>)}
        </div>}
  </section>
}

/* ---------- Contact ---------- */
export function Contact() {
  return <section id="contact" tabIndex={-1} className="contact" aria-labelledby="contact-heading">
    <Marquee speed={30} className="contact-marquee"><span>Homemade with love ♥ Sweet bakes ♥ Savoury bites ♥ All at Maitri ♥&nbsp;</span></Marquee>
    <div className="contact-inner">
      <Reveal>
        <p className="hand hand-gold">hungry already?</p>
        <h2 id="contact-heading">Message Neetu and she’ll take it from there.</h2>
      </Reveal>
      <Reveal className="contact-cards" delay={0.1}>
        <a className="contact-card" href={whatsappUrl()} target="_blank" rel="noopener noreferrer"><MessageCircle /><span><strong>WhatsApp</strong>The quickest way to order</span></a>
        <a className="contact-card" href={business.telephone}><Phone /><span><strong>Call</strong>{business.phone}</span></a>
        <a className="contact-card" href={business.instagram} target="_blank" rel="noopener noreferrer"><Instagram /><span><strong>Instagram</strong>{business.instagramHandle}</span></a>
      </Reveal>
    </div>
  </section>
}
