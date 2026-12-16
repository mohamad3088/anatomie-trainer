import Icoon from '../../../components/Icoon'
// Toont een preparaatfoto als SVG: uitsnede, draai, spiegeling, tint, afdekvlakken en pijlen.
import { useId, useState } from 'react'
import type { HistoBeeld } from '../types'

type Punt = [number, number]

/** Van beeldpixels naar de gedraaide/gespiegelde uitsnede, en de bijhorende SVG-transform. */
export function projectie(beeld: HistoBeeld) {
  const [ux, uy, uw, uh] = beeld.uitsnede
  const cx = ux * beeld.b
  const cy = uy * beeld.h
  const cw = uw * beeld.b
  const ch = uh * beeld.h
  const gekanteld = beeld.rot % 180 !== 0
  const breedte = gekanteld ? ch : cw
  const hoogte = gekanteld ? cw : ch
  const punt = (rx: number, ry: number): Punt => {
    let x = rx * beeld.b - cx
    const y = ry * beeld.h - cy
    if (beeld.spiegel) x = cw - x
    if (beeld.rot === 90) return [ch - y, x]
    if (beeld.rot === 180) return [cw - x, ch - y]
    if (beeld.rot === 270) return [y, cw - x]
    return [x, y]
  }
  const draai = { 0: '', 90: `translate(${ch} 0) rotate(90)`, 180: `translate(${cw} ${ch}) rotate(180)`, 270: `translate(0 ${cw}) rotate(-90)` }[beeld.rot]
  const transform = `${draai} ${beeld.spiegel ? `translate(${cw} 0) scale(-1 1)` : ''} translate(${-cx} ${-cy})`
  return { cx, cy, cw, ch, breedte, hoogte, punt, transform }
}

type Props = { beeld: HistoBeeld; zonderMaskers?: boolean; extra?: { x: number; y: number; label: string; actief?: boolean }[]; className?: string }

export default function Foto({ beeld, zonderMaskers, extra, className }: Props) {
  const clip = useId()
  const [uitgezoomd, setUitgezoomd] = useState(false)
  const p = projectie(beeld)

  // zichtbaar venster: het detail (indien nog niet uitgezoomd) of de hele uitsnede
  let venster = { x: 0, y: 0, b: p.breedte, h: p.hoogte }
  if (beeld.detail && !uitgezoomd) {
    const [x, y, w, h] = beeld.detail
    const [a, b] = [p.punt(x, y), p.punt(x + w, y + h)]
    venster = { x: Math.min(a[0], b[0]), y: Math.min(a[1], b[1]), b: Math.abs(a[0] - b[0]), h: Math.abs(a[1] - b[1]) }
  }
  const eenheid = Math.max(venster.b, venster.h) / 100

  const pijl = (rx: number, ry: number, label: string, key: string, kleur = '#111827') => {
    const [x, y] = p.punt(rx, ry)
    // de staart wijst naar het midden toe, zodat ze binnen beeld blijft
    const dx = x > venster.x + venster.b / 2 ? -1 : 1
    const dy = y > venster.y + venster.h / 2 ? -1 : 1
    const lengte = 11 * eenheid
    const punt: Punt = [x + dx * eenheid * 0.8, y + dy * eenheid * 0.8]
    const staart: Punt = [x + dx * lengte * 0.72, y + dy * lengte * 0.72]
    const kop = 3.4 * eenheid
    const hoek = Math.atan2(punt[1] - staart[1], punt[0] - staart[0])
    const vleugel = (d: number): Punt => [punt[0] - kop * Math.cos(hoek + d), punt[1] - kop * Math.sin(hoek + d)]
    const driehoek = [punt, vleugel(0.45), vleugel(-0.45)].map((q) => q.join(',')).join(' ')
    return (
      <g key={key} pointerEvents="none">
        <line x1={staart[0]} y1={staart[1]} x2={punt[0]} y2={punt[1]} stroke="white" strokeWidth={eenheid * 1.9} strokeLinecap="round" />
        <polygon points={driehoek} fill={kleur} stroke="white" strokeWidth={eenheid * 0.5} />
        <line x1={staart[0]} y1={staart[1]} x2={punt[0] - kop * 0.7 * Math.cos(hoek)} y2={punt[1] - kop * 0.7 * Math.sin(hoek)} stroke={kleur} strokeWidth={eenheid * 0.9} strokeLinecap="round" />
        {label && (
          <>
            <circle cx={staart[0]} cy={staart[1]} r={eenheid * 3} fill="white" stroke={kleur} strokeWidth={eenheid * 0.4} />
            <text x={staart[0]} y={staart[1]} textAnchor="middle" dominantBaseline="central" fontSize={eenheid * 4} fontWeight="bold" fill={kleur}>{label}</text>
          </>
        )}
      </g>
    )
  }

  return (
    <figure className={`flex flex-col items-center gap-1 ${className ?? ''}`}>
      <div className="relative w-full" style={{ maxWidth: `min(100%, ${(venster.b / venster.h) * 62}vh)` }}>
        <svg viewBox={`${venster.x} ${venster.y} ${venster.b} ${venster.h}`} className="block h-auto w-full rounded-lg bg-white" role="img" aria-label="Histologisch preparaat">
          <defs>
            <clipPath id={clip}>
              <rect x={p.cx} y={p.cy} width={p.cw} height={p.ch} />
            </clipPath>
          </defs>
          <g transform={p.transform}>
            <g clipPath={`url(#${clip})`}>
              <image href={`${import.meta.env.BASE_URL}figs-histo/${beeld.bestand}`} x={0} y={0} width={beeld.b} height={beeld.h} style={beeld.tint ? { filter: `sepia(${beeld.tint * 0.55}) saturate(${1 + beeld.tint * 0.25})` } : undefined} />
              {!zonderMaskers && beeld.maskers?.map((m, i) => <rect key={i} x={m.x * beeld.b} y={m.y * beeld.h} width={m.w * beeld.b} height={m.h * beeld.h} fill="#e2e8f0" />)}
            </g>
          </g>
          {beeld.markers?.map((m, i) => pijl(m.x, m.y, m.label, `m${i}`))}
          {extra?.map((m, i) => pijl(m.x, m.y, m.label, `e${i}`, m.actief ? '#be123c' : '#0f766e'))}
        </svg>
        {beeld.label && <span className="absolute left-2 top-2 rounded-md bg-black/70 px-2 py-0.5 text-sm font-bold text-white">{beeld.label}</span>}
      </div>
      <figcaption className="flex flex-wrap items-center justify-center gap-2 text-xs text-slate-500">
        {beeld.benaderd && <span>benaderde foto (dia die op de examenfoto lijkt)</span>}
        {beeld.detail && !uitgezoomd && <button type="button" className="btn !px-2 !py-0.5 text-xs" onClick={() => setUitgezoomd(true)}><Icoon naam="Search" size={16} className="inline-block align-[-0.15em]" /> Zoom uit</button>}
      </figcaption>
    </figure>
  )
}

/** Eén of twee beelden naast elkaar (lookalike-duels). */
export function Fotos({ beelden, zonderMaskers }: { beelden: HistoBeeld[]; zonderMaskers?: boolean }) {
  return (
    <div className={`grid gap-2 ${beelden.length > 1 ? 'sm:grid-cols-2' : ''}`}>
      {beelden.map((b, i) => <Foto key={`${b.prep}-${i}`} beeld={b} zonderMaskers={zonderMaskers} />)}
    </div>
  )
}
