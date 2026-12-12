import { useState } from 'react'
import { Download, Printer } from 'lucide-react'
import { readyToEat, shortName } from '../data'
import { useDocumentTitle } from '../router'
import { Logo } from './layout'
import { QrCode, guideUrl, qrPng } from './QrCode'

/** Print-ready QR stickers. Each code opens that product's guide. */
export function StickersPage() {
  useDocumentTitle('QR stickers | Maitri')
  const [origin, setOrigin] = useState(window.location.origin)
  const [size, setSize] = useState(6)
  const [copies, setCopies] = useState(1)
  const base = origin.trim().replace(/\/+$/, '')
  const validBase = /^https?:\/\/[^\s/]+/.test(base)
  const download = async (slug: string) => {
    const link = document.createElement('a')
    link.href = await qrPng(guideUrl(slug, base))
    link.download = `maitri-qr-${slug}.png`
    link.click()
  }
  return <main id="main" className="stickers-page">
    <header className="stickers-head no-print">
      <h1>QR stickers</h1>
      <p className="lead">Print these and stick one on each ready-to-eat pack. Scanning a sticker opens that product’s guide: how much water to add and how long to wait.</p>
      <div className="sticker-controls">
        <label>Website address<input value={origin} onChange={event => setOrigin(event.target.value)} spellCheck={false} inputMode="url" aria-invalid={!validBase} /></label>
        <label>Sticker size<select value={size} onChange={event => setSize(Number(event.target.value))}>{[4, 5, 6, 7, 8].map(cm => <option key={cm} value={cm}>{cm} cm</option>)}</select></label>
        <label>Copies of each<select value={copies} onChange={event => setCopies(Number(event.target.value))}>{[1, 2, 4, 6, 8, 12].map(n => <option key={n} value={n}>{n}</option>)}</select></label>
        <button type="button" className="btn btn-primary" onClick={() => window.print()} disabled={!validBase}><Printer size={17} />Print stickers</button>
      </div>
      {!validBase && <p className="field-error">Enter the full website address, starting with https://</p>}
      <p className="fine">Use your live website address (for example https://tasteofmaitri.com) before printing, so the codes keep working. Codes from a local preview address only work on this computer.</p>
    </header>
    <div className="sticker-sheet" style={{ '--sticker': `${size}cm` } as React.CSSProperties}>
      {readyToEat.flatMap(product => Array.from({ length: copies }, (_, copy) => <div className="print-sticker" key={`${product.slug}-${copy}`}>
        <Logo size={120} />
        <p className="print-sticker-name">{shortName(product)}</p>
        {validBase && <QrCode value={guideUrl(product.slug, base)} label={`QR code for the ${product.name} guide`} className="print-sticker-qr" />}
        <p className="print-sticker-cta">Scan to prepare</p>
        {copy === 0 && <button type="button" className="text-btn no-print" onClick={() => download(product.slug)} disabled={!validBase}><Download size={14} />PNG</button>}
      </div>))}
    </div>
  </main>
}
