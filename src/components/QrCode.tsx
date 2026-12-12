import { useEffect, useState } from 'react'
import QRCode from 'qrcode'

export const guideUrl = (slug: string, origin = window.location.origin) => `${origin}/guide/${slug}?src=qr`

/** Renders a scannable QR code as inline SVG (high error correction so stickers survive smudges). */
export function QrCode({ value, className = '', dark = '#3B0A0F', light = '#FFFFFF', label }: { value: string; className?: string; dark?: string; light?: string; label: string }) {
  const [svg, setSvg] = useState('')
  useEffect(() => {
    let live = true
    QRCode.toString(value, { type: 'svg', errorCorrectionLevel: 'H', margin: 1, color: { dark, light } }).then(result => { if (live) setSvg(result) })
    return () => { live = false }
  }, [value, dark, light])
  return <div className={`qr ${className}`} role="img" aria-label={label} dangerouslySetInnerHTML={{ __html: svg }} />
}

export async function qrPng(value: string, size = 1024) {
  return QRCode.toDataURL(value, { errorCorrectionLevel: 'H', margin: 2, width: size, color: { dark: '#3B0A0F', light: '#FFFFFF' } })
}
