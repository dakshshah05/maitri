import { AnimatePresence, motion } from 'motion/react'
import { designOf, flavourOf, sizeOf } from '../cake-model'
import type { CakeSpec } from '../cake-model'

const dark = (hex: string) => { const n = parseInt(hex.slice(1), 16); return ((n >> 16) * 299 + ((n >> 8) & 255) * 587 + (n & 255) * 114) / 1000 < 110 }
const SPRINKLES = ['#e0607e', '#f5c242', '#6cc3d5', '#9bd17b', '#f08a4b', '#b98ce0']

/** A live, illustrative drawing of the cake being designed. Not to scale; it shows the choices. */
export function CakePreview({ spec }: { spec: CakeSpec }) {
  const size = sizeOf(spec.size) ?? { kg: 1 }
  const flavour = flavourOf(spec.flavour) ?? { sponge: '#f3d9a4', cream: '#fbf1dc' }
  const design = designOf(spec.design)?.id ?? 'simple'
  const extras = spec.extras
  const tiers = size.kg >= 3 ? 2 : 1
  const w = Math.min(220, 130 + size.kg * 30), h = 64 + Math.min(size.kg, 2) * 8
  const baseY = 226
  const t1 = { x: 150 - w / 2, top: baseY - h, w, h }
  const t2 = tiers === 2 ? { x: 150 - (w * 0.64) / 2, top: t1.top - h * 0.8, w: w * 0.64, h: h * 0.8 } : null
  const topTier = t2 ?? t1
  const drip = dark(flavour.cream) ? '#fbf1dc' : '#4a2414'
  const topY = topTier.top, topW = topTier.w
  const figures = extras.figure ?? 0, sparklers = extras.sparkler ?? 0
  const word = spec.message.trim().split(/\s+/).pop() || 'Name'

  const tier = (t: { x: number; top: number; w: number; h: number }, key: string) => <g key={key}>
    <ellipse cx="150" cy={t.top + t.h} rx={t.w / 2} ry="13" fill={flavour.cream} />
    <rect x={t.x} y={t.top} width={t.w} height={t.h} fill={flavour.cream} />
    <ellipse cx="150" cy={t.top + t.h} rx={t.w / 2} ry="13" fill="url(#shade)" opacity=".35" />
    {/* cut-away showing the sponge layers */}
    <g clipPath={`url(#clip-${key})`}>
      {[0, 1, 2].map(i => <rect key={i} x={t.x + t.w - 34} y={t.top + 6 + i * (t.h / 3)} width="34" height={t.h / 3 - 6} fill={flavour.sponge} />)}
    </g>
    <clipPath id={`clip-${key}`}><rect x={t.x} y={t.top} width={t.w} height={t.h} /></clipPath>
    <ellipse cx="150" cy={t.top} rx={t.w / 2} ry="13" fill={flavour.cream} stroke="rgba(0,0,0,.06)" />
    {design !== 'theme' && Array.from({ length: Math.round(t.w / 14) }, (_, i) => <circle key={i} cx={t.x + 7 + i * 14} cy={t.top + t.h + 4} r="5" fill={flavour.cream} stroke="rgba(0,0,0,.08)" />)}
    {design === 'theme' && <rect x={t.x} y={t.top + t.h - 14} width={t.w} height="14" fill="#c8922f" opacity=".9" />}
  </g>

  return <svg className="cake-preview" viewBox="0 0 300 260" role="img" aria-label={`Preview of a ${sizeOf(spec.size)?.label ?? ''} ${flavourOf(spec.flavour)?.label ?? ''} cake`}>
    <defs>
      <linearGradient id="shade" x1="0" x2="1"><stop offset="0" stopColor="#000" stopOpacity=".25" /><stop offset=".4" stopColor="#000" stopOpacity="0" /><stop offset="1" stopColor="#000" stopOpacity=".3" /></linearGradient>
      <radialGradient id="plate"><stop offset="0" stopColor="#fff" /><stop offset="1" stopColor="#e9dcc6" /></radialGradient>
    </defs>
    <ellipse cx="150" cy={baseY + 6} rx={w / 2 + 34} ry="16" fill="url(#plate)" stroke="#d8c6a8" />
    <motion.g key={`${spec.size}-${spec.flavour}-${design}`} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }}>
      {tier(t1, 'a')}
      {t2 && tier(t2, 'b')}
      {/* side shading */}
      <rect x={t1.x} y={t1.top} width={t1.w} height={t1.h} fill="url(#shade)" opacity=".18" pointerEvents="none" />
      {t2 && <rect x={t2.x} y={t2.top} width={t2.w} height={t2.h} fill="url(#shade)" opacity=".18" pointerEvents="none" />}

      {design === 'decorated' && <g>
        <rect x={topTier.x} y={topY - 2} width={topW} height="10" rx="5" fill={drip} />
        {Array.from({ length: Math.round(topW / 16) }, (_, i) => <rect key={i} x={topTier.x + 3 + i * 16} y={topY} width="8" height={10 + ((i * 7) % 13)} rx="4" fill={drip} />)}
        <ellipse cx="150" cy={topY} rx={topW / 2 - 2} ry="11" fill={drip} />
        {Array.from({ length: 18 }, (_, i) => <rect key={i} x={150 - topW / 2.6 + ((i * 37) % (topW * 0.75))} y={topY - 7 + ((i * 11) % 13)} width="5" height="2" rx="1" fill={SPRINKLES[i % SPRINKLES.length]} transform={`rotate(${(i * 47) % 180} ${150 - topW / 2.6 + ((i * 37) % (topW * 0.75))} ${topY - 6 + ((i * 11) % 13)})`} />)}
        {[-0.3, 0, 0.3].map(f => <g key={f}><circle cx={150 + f * topW} cy={topY - 6} r="7" fill="#d23447" /><circle cx={150 + f * topW - 2} cy={topY - 8} r="2" fill="#fff" opacity=".6" /></g>)}
      </g>}

      {design === 'theme' && <g>
        <path d={`M${150} ${t1.top + t1.h * 0.25} l6 12 13 2 -9 9 2 13 -12 -6 -12 6 2 -13 -9 -9 13 -2z`} fill="#c8922f" stroke="#fff" strokeWidth="1.5" />
        <g transform={`translate(${150 + topW * 0.22} ${topY - 4})`}>
          <ellipse cx="0" cy="0" rx="14" ry="10" fill="#9b6a43" />
          <circle cx="0" cy="-18" r="11" fill="#9b6a43" />
          <circle cx="-9" cy="-27" r="4.5" fill="#9b6a43" /><circle cx="9" cy="-27" r="4.5" fill="#9b6a43" />
          <circle cx="-4" cy="-19" r="1.5" fill="#2b1416" /><circle cx="4" cy="-19" r="1.5" fill="#2b1416" />
          <ellipse cx="0" cy="-14" rx="4" ry="3" fill="#e8c9a6" />
        </g>
      </g>}
    </motion.g>

    <AnimatePresence>
      {spec.message.trim() && !t2 && <motion.text key="msg" x={t1.x + (t1.w - 38) / 2} y={t1.top + t1.h / 2 + 8} textAnchor="middle" {...(spec.message.trim().length > 14 ? { textLength: t1.w - 52, lengthAdjust: 'spacingAndGlyphs' } : {})} className="cake-msg" fill={dark(flavour.cream) ? '#fbf1dc' : '#7e1a1f'} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>{spec.message.trim().slice(0, 22)}</motion.text>}
      {extras.photo && <motion.g key="photo" initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }} style={{ transformOrigin: `150px ${topY}px` }}>
        <ellipse cx={150 - topW * 0.12} cy={topY} rx={topW * 0.2} ry="7" fill="#fff" />
        <ellipse cx={150 - topW * 0.12} cy={topY} rx={topW * 0.17} ry="5.5" fill="#8fb3c9" />
        <path d={`M${150 - topW * 0.25} ${topY + 3} l10 -6 8 4 9 -5 10 7z`} fill="#4f7b52" />
      </motion.g>}
      {Array.from({ length: figures }, (_, i) => {
        const x = figures === 1 ? 150 - topW * 0.2 : 150 - topW * 0.34 + (i * topW * 0.5) / (figures - 1)
        return <motion.g key={`fig${i}`} initial={{ y: -20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ opacity: 0 }}>
          <ellipse cx={x} cy={topY - 2} rx="7" ry="6" fill={SPRINKLES[i % SPRINKLES.length]} />
          <circle cx={x} cy={topY - 13} r="6" fill={SPRINKLES[(i + 2) % SPRINKLES.length]} />
          <circle cx={x - 2} cy={topY - 14} r="1" fill="#2b1416" /><circle cx={x + 2} cy={topY - 14} r="1" fill="#2b1416" />
        </motion.g>
      })}
      {extras.candles && [-0.18, 0, 0.18].map((f, i) => <motion.g key={`c${i}`} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
        <rect x={150 + f * topW - 2} y={topY - 30} width="4" height="26" rx="1" fill={['#6cc3d5', '#e0607e', '#f5c242'][i]} />
        <path className="flame" d={`M${150 + f * topW} ${topY - 41} q5 7 0 10 q-5 -3 0 -10z`} fill="#f7a823" />
      </motion.g>)}
      {Array.from({ length: sparklers }, (_, i) => {
        const x = 150 + (i - (sparklers - 1) / 2) * 16
        return <motion.g key={`s${i}`} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <line x1={x} y1={topY - 4} x2={x} y2={topY - 46} stroke="#9a9a9a" strokeWidth="1.5" />
          <path className="sparkle" d={`M${x} ${topY - 60} l3 9 9 3 -9 3 -3 9 -3 -9 -9 -3 9 -3z`} fill="#f5c242" />
        </motion.g>
      })}
      {extras.topper && <motion.g key="topper" initial={{ y: -20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ opacity: 0 }}>
        <line x1={150 - 26} y1={topY - 2} x2={150 - 26} y2={topY - 58} stroke="#c8922f" strokeWidth="2" />
        <line x1={150 + 26} y1={topY - 2} x2={150 + 26} y2={topY - 58} stroke="#c8922f" strokeWidth="2" />
        <rect x={150 - 46} y={topY - 82} width="92" height="26" rx="13" fill="#c8922f" />
        <text x="150" y={topY - 64} textAnchor="middle" className="cake-topper-text">Happy Birthday</text>
      </motion.g>}
      {extras['name-topper'] && <motion.g key="name" initial={{ y: -20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ opacity: 0 }}>
        <line x1={150 + topW * 0.32} y1={topY - 2} x2={150 + topW * 0.32} y2={topY - 40} stroke="#7e1a1f" strokeWidth="2" />
        <text x={150 + topW * 0.32} y={topY - 44} textAnchor="middle" className="cake-name-text">{word.slice(0, 10)}</text>
      </motion.g>}
    </AnimatePresence>
  </svg>
}
