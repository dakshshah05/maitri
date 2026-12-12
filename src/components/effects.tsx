import { Fragment, useEffect, useRef, useState } from 'react'
import type { CSSProperties, ReactNode, PointerEvent as ReactPointerEvent } from 'react'
import { AnimatePresence, motion, useMotionValue, useReducedMotion, useSpring } from 'motion/react'
import Lenis from 'lenis'
import { scroller } from '../router'

/* ---------- Smooth scroll (desktop wheel only; touch keeps native scrolling) ---------- */
export function useSmoothScroll() {
  const reduced = useReducedMotion()
  useEffect(() => {
    if (reduced) return
    const lenis = new Lenis({ lerp: 0.11, smoothWheel: true })
    scroller.lenis = lenis
    let frame = 0
    const loop = (time: number) => { lenis.raf(time); frame = requestAnimationFrame(loop) }
    frame = requestAnimationFrame(loop)
    const lock = new MutationObserver(() => document.documentElement.classList.contains('is-locked') ? lenis.stop() : lenis.start())
    lock.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] })
    return () => { cancelAnimationFrame(frame); lock.disconnect(); lenis.destroy(); scroller.lenis = null }
  }, [reduced])
}

/* ---------- Loader: brand badge + real progress, once per visit ---------- */
export function Loader({ quick = false }: { quick?: boolean }) {
  const reduced = useReducedMotion()
  const [visible, setVisible] = useState(() => { try { return !sessionStorage.getItem('maitri-loaded') } catch { return true } })
  const [progress, setProgress] = useState(0)
  useEffect(() => {
    if (!visible) return
    const started = performance.now()
    const minimum = reduced ? 0 : quick ? 500 : 1300
    let loaded = document.readyState === 'complete'
    const onLoad = () => { loaded = true }
    window.addEventListener('load', onLoad)
    let frame = 0
    const tick = () => {
      const elapsed = performance.now() - started
      const target = loaded ? 100 : Math.min(90, (elapsed / 2400) * 90)
      setProgress(value => Math.min(100, value + Math.max(0.6, (target - value) * 0.12)))
      if ((loaded && elapsed >= minimum) || elapsed > 3200) {
        setProgress(100)
        window.setTimeout(() => { setVisible(false); try { sessionStorage.setItem('maitri-loaded', '1') } catch { /* ignore */ } }, reduced ? 0 : 260)
        return
      }
      frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    document.documentElement.classList.add('is-locked')
    return () => { cancelAnimationFrame(frame); window.removeEventListener('load', onLoad); document.documentElement.classList.remove('is-locked') }
  }, [visible, reduced, quick])
  return <AnimatePresence>{visible && <motion.div className="loader" role="status" aria-label="Loading Maitri" exit={reduced ? { opacity: 0 } : { clipPath: 'inset(0 0 100% 0)' }} transition={{ duration: 0.75, ease: [0.76, 0, 0.24, 1] }}>
    <motion.div className="loader-badge" initial={reduced ? false : { scale: 0.7, rotate: -8, opacity: 0 }} animate={{ scale: 1, rotate: 0, opacity: 1 }} transition={{ type: 'spring', stiffness: 140, damping: 14 }}>
      <svg className="loader-ring" viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="56" /><circle cx="60" cy="60" r="56" style={{ strokeDashoffset: 352 - (352 * progress) / 100 }} /></svg>
      <img src="/images/logo-320.webp" alt="" width="200" height="188" />
    </motion.div>
    <p className="loader-line">Warming the tawa<span>{Math.round(progress)}%</span></p>
  </motion.div>}</AnimatePresence>
}

/* ---------- Cursor: soft ring + flowing gold trail (fine pointers only) ---------- */
export function Cursor() {
  const reduced = useReducedMotion()
  const ring = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const [enabled, setEnabled] = useState(false)
  useEffect(() => {
    const media = window.matchMedia('(pointer: fine) and (min-width: 900px)')
    const update = () => setEnabled(media.matches && !reduced)
    update(); media.addEventListener('change', update)
    return () => media.removeEventListener('change', update)
  }, [reduced])
  useEffect(() => {
    if (!enabled) return
    const el = ring.current!, cv = canvas.current!, ctx = cv.getContext('2d')!
    let w = 0, h = 0
    const dpr = Math.min(2, window.devicePixelRatio || 1)
    const resize = () => { w = window.innerWidth; h = window.innerHeight; cv.width = w * dpr; cv.height = h * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0) }
    resize()
    const mouse = { x: -100, y: -100 }, pos = { x: -100, y: -100 }
    const points: { x: number; y: number; life: number }[] = []
    let label = '', hovering = false, hidden = true, frame = 0
    const move = (event: PointerEvent) => {
      mouse.x = event.clientX; mouse.y = event.clientY
      if (hidden) { pos.x = mouse.x; pos.y = mouse.y; hidden = false; el.style.opacity = '1' }
      points.push({ x: mouse.x, y: mouse.y, life: 1 })
      if (points.length > 26) points.shift()
      const target = (event.target as Element).closest?.('a, button, input, select, textarea, label, [data-cursor]')
      hovering = Boolean(target)
      label = target?.getAttribute('data-cursor') ?? ''
      el.dataset.label = label
      el.classList.toggle('is-hover', hovering)
      el.classList.toggle('has-label', Boolean(label))
      el.classList.toggle('is-text', Boolean(target?.matches('input, textarea')))
    }
    const leave = () => { hidden = true; el.style.opacity = '0' }
    const down = () => el.classList.add('is-down'), up = () => el.classList.remove('is-down')
    const loop = () => {
      pos.x += (mouse.x - pos.x) * 0.2; pos.y += (mouse.y - pos.y) * 0.2
      el.style.transform = `translate3d(${pos.x}px, ${pos.y}px, 0)`
      ctx.clearRect(0, 0, w, h)
      for (let i = 0; i < points.length; i++) points[i].life -= 0.035
      while (points.length && points[0].life <= 0) points.shift()
      if (points.length > 2) {
        for (let i = 1; i < points.length; i++) {
          const a = points[i - 1], b = points[i]
          ctx.strokeStyle = `rgba(200, 146, 47, ${b.life * 0.55})`
          ctx.lineWidth = b.life * 5
          ctx.lineCap = 'round'
          ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke()
        }
      }
      frame = requestAnimationFrame(loop)
    }
    frame = requestAnimationFrame(loop)
    window.addEventListener('pointermove', move, { passive: true })
    document.addEventListener('pointerleave', leave)
    window.addEventListener('pointerdown', down); window.addEventListener('pointerup', up)
    window.addEventListener('resize', resize)
    return () => { cancelAnimationFrame(frame); window.removeEventListener('pointermove', move); document.removeEventListener('pointerleave', leave); window.removeEventListener('pointerdown', down); window.removeEventListener('pointerup', up); window.removeEventListener('resize', resize) }
  }, [enabled])
  if (!enabled) return null
  return <><canvas ref={canvas} className="cursor-trail" aria-hidden="true" /><div ref={ring} className="cursor-ring" aria-hidden="true" /></>
}

/* ---------- Magnetic: element leans toward the pointer ---------- */
export function Magnetic({ children, strength = 0.35, className = '' }: { children: ReactNode; strength?: number; className?: string }) {
  const reduced = useReducedMotion()
  const x = useSpring(useMotionValue(0), { stiffness: 220, damping: 16 })
  const y = useSpring(useMotionValue(0), { stiffness: 220, damping: 16 })
  const move = (event: ReactPointerEvent<HTMLSpanElement>) => {
    if (reduced || event.pointerType !== 'mouse') return
    const rect = event.currentTarget.getBoundingClientRect()
    x.set((event.clientX - rect.left - rect.width / 2) * strength)
    y.set((event.clientY - rect.top - rect.height / 2) * strength)
  }
  return <motion.span className={`magnetic ${className}`} style={{ x, y }} onPointerMove={move} onPointerLeave={() => { x.set(0); y.set(0) }}>{children}</motion.span>
}

/* ---------- Tilt: 3D hover with a moving light ---------- */
export function Tilt({ children, className = '', max = 10, style }: { children: ReactNode; className?: string; max?: number; style?: CSSProperties }) {
  const reduced = useReducedMotion()
  const ref = useRef<HTMLDivElement>(null)
  const rx = useSpring(0, { stiffness: 180, damping: 18 }), ry = useSpring(0, { stiffness: 180, damping: 18 })
  const move = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (reduced || event.pointerType !== 'mouse') return
    const rect = ref.current!.getBoundingClientRect()
    const px = (event.clientX - rect.left) / rect.width, py = (event.clientY - rect.top) / rect.height
    ry.set((px - 0.5) * max * 2); rx.set((0.5 - py) * max * 2)
    ref.current!.style.setProperty('--gx', `${px * 100}%`); ref.current!.style.setProperty('--gy', `${py * 100}%`)
  }
  return <motion.div ref={ref} className={`tilt ${className}`} style={{ ...style, rotateX: rx, rotateY: ry, transformPerspective: 900 }} onPointerMove={move} onPointerLeave={() => { rx.set(0); ry.set(0) }}>{children}<span className="tilt-glare" aria-hidden="true" /></motion.div>
}

/* ---------- Text flow: words rise in one after another ---------- */
export function SplitText({ text, as: Tag = 'span', className = '', delay = 0, immediate = false }: { text: string; as?: 'span' | 'h1' | 'h2' | 'p'; className?: string; delay?: number; immediate?: boolean }) {
  const reduced = useReducedMotion()
  const words = text.split(' ')
  const MotionTag = motion[Tag]
  return <MotionTag className={`split ${className}`} initial={reduced ? false : 'hidden'} {...(immediate ? { animate: 'show' } : { whileInView: 'show', viewport: { once: true, amount: 0.5 } })} transition={{ staggerChildren: 0.06, delayChildren: delay }}>
    <span className="sr-only">{text}</span>
    {words.map((word, index) => <Fragment key={index}><span className="split-mask" aria-hidden="true"><motion.span className="split-word" variants={{ hidden: { y: '110%', rotate: 4 }, show: { y: '0%', rotate: 0, transition: { duration: 0.8, ease: [0.22, 1, 0.36, 1] } } }}>{word}</motion.span></span>{index < words.length - 1 ? ' ' : ''}</Fragment>)}
  </MotionTag>
}

/* ---------- Reveal on scroll ---------- */
export function Reveal({ children, className = '', delay = 0, y = 28 }: { children: ReactNode; className?: string; delay?: number; y?: number }) {
  const reduced = useReducedMotion()
  return <motion.div className={className} initial={reduced ? false : { opacity: 0, y }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.15 }} transition={{ duration: 0.8, delay, ease: [0.22, 1, 0.36, 1] }}>{children}</motion.div>
}

/* ---------- Infinite carousel ---------- */
export function Marquee({ children, reverse = false, speed = 40, className = '' }: { children: ReactNode; reverse?: boolean; speed?: number; className?: string }) {
  return <div className={`marquee ${reverse ? 'is-reverse' : ''} ${className}`} style={{ '--speed': `${speed}s` } as CSSProperties}>
    <div className="marquee-track">{children}</div>
    <div className="marquee-track" aria-hidden="true">{children}</div>
  </div>
}
