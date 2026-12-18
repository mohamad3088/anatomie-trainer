// Eenvoudig tekenvlak (canvas) met pointer events: muis, vinger en stylus. Pen, gum, wissen en ongedaan maken.
// De lijnen staan in relatieve coördinaten (0–1), zodat ze bij een andere schermgrootte op dezelfde plaats blijven;
// geef `lijnen` + `zetLijnen` mee om de tekening te bewaren als het vlak verdwijnt (examen: vorige/volgende vraag).
import { useEffect, useRef, useState, type PointerEvent, type ReactNode } from 'react'
import Icoon from '../../../components/Icoon'

export type Lijn = { gum: boolean; dikte: number; p: [number, number][] }

const PEN = '#1d4ed8'

function teken(ctx: CanvasRenderingContext2D, l: Lijn, b: number, h: number) {
  ctx.save()
  ctx.globalCompositeOperation = l.gum ? 'destination-out' : 'source-over'
  ctx.strokeStyle = PEN
  ctx.fillStyle = PEN
  ctx.lineWidth = l.dikte
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
  ctx.beginPath()
  l.p.forEach(([x, y], i) => (i ? ctx.lineTo(x * b, y * h) : ctx.moveTo(x * b, y * h)))
  if (l.p.length === 1) {
    ctx.arc(l.p[0][0] * b, l.p[0][1] * h, l.dikte / 2, 0, Math.PI * 2)
    ctx.fill()
  } else ctx.stroke()
  ctx.restore()
}

export default function Tekenvlak({ breedte, hoogte, lijnen: extern, zetLijnen, children, uit }: {
  breedte: number
  hoogte: number
  lijnen?: Lijn[]
  zetLijnen?: (l: Lijn[]) => void
  /** achtergrond (het kader) onder het canvas */
  children?: ReactNode
  /** tekenen uitgeschakeld (bv. tijdens het vergelijken) */
  uit?: boolean
}) {
  const [eigen, setEigen] = useState<Lijn[]>([])
  const lijnen = extern ?? eigen
  const zet = zetLijnen ?? setEigen
  const [gum, setGum] = useState(false)
  const [dik, setDik] = useState(false)
  const canvas = useRef<HTMLCanvasElement>(null)
  const huidig = useRef<Lijn | null>(null)

  const herteken = (extra?: Lijn | null) => {
    const c = canvas.current
    if (!c) return
    const ctx = c.getContext('2d')
    if (!ctx) return
    const d = window.devicePixelRatio || 1
    ctx.setTransform(d, 0, 0, d, 0, 0)
    ctx.clearRect(0, 0, breedte, hoogte)
    for (const l of lijnen) teken(ctx, l, breedte, hoogte)
    if (extra) teken(ctx, extra, breedte, hoogte)
  }

  useEffect(() => {
    const c = canvas.current
    if (!c) return
    const d = window.devicePixelRatio || 1
    c.width = Math.round(breedte * d)
    c.height = Math.round(hoogte * d)
    herteken()
  }, [breedte, hoogte, lijnen])

  const punt = (e: PointerEvent<HTMLCanvasElement>): [number, number] => {
    const r = e.currentTarget.getBoundingClientRect()
    return [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height]
  }
  const neer = (e: PointerEvent<HTMLCanvasElement>) => {
    if (uit) return
    e.preventDefault()
    e.currentTarget.setPointerCapture(e.pointerId)
    const druk = e.pointerType === 'pen' && e.pressure > 0 ? 0.6 + e.pressure : 1
    huidig.current = { gum, dikte: (gum ? 16 : dik ? 4 : 2.2) * druk, p: [punt(e)] }
    herteken(huidig.current)
  }
  const beweeg = (e: PointerEvent<HTMLCanvasElement>) => {
    if (!huidig.current) return
    e.preventDefault()
    huidig.current.p.push(punt(e))
    herteken(huidig.current)
  }
  const op = () => {
    if (!huidig.current) return
    const l = huidig.current
    huidig.current = null
    zet([...lijnen, l])
  }

  const knop = (actief: boolean) => `btn !min-h-8 !px-2.5 !py-1 text-sm ${actief ? '!border-teal-600 !bg-teal-50 !text-teal-800 dark:!bg-teal-500/15 dark:!text-teal-200' : ''}`
  return (
    <div className="space-y-2">
      {!uit && <div className="flex flex-wrap items-center gap-1.5" role="toolbar" aria-label="Tekengereedschap">
        <button type="button" className={knop(!gum && !dik)} aria-pressed={!gum && !dik} onClick={() => { setGum(false); setDik(false) }}><Icoon naam="PenLine" size={14} />Pen</button>
        <button type="button" className={knop(!gum && dik)} aria-pressed={!gum && dik} onClick={() => { setGum(false); setDik(true) }}><Icoon naam="Pencil" size={14} />Dik</button>
        <button type="button" className={knop(gum)} aria-pressed={gum} onClick={() => setGum(true)}><Icoon naam="Eraser" size={14} />Gum</button>
        <button type="button" className={knop(false)} disabled={!lijnen.length} onClick={() => zet(lijnen.slice(0, -1))}><Icoon naam="History" size={14} />Ongedaan</button>
        <button type="button" className={knop(false)} disabled={!lijnen.length} onClick={() => zet([])}><Icoon naam="X" size={14} />Wissen</button>
      </div>}
      <div className="relative overflow-hidden rounded-lg border border-slate-300 bg-white dark:border-slate-600" style={{ width: breedte, height: hoogte }}>
        {children}
        <canvas
          ref={canvas}
          className={`absolute inset-0 ${uit ? 'pointer-events-none' : 'cursor-crosshair'}`}
          style={{ width: breedte, height: hoogte, touchAction: 'none' }}
          onPointerDown={neer}
          onPointerMove={beweeg}
          onPointerUp={op}
          onPointerCancel={op}
          aria-label="Tekenvlak"
        />
      </div>
    </div>
  )
}

/** Afmetingen voor een tekenvlak met beeldverhouding `b/h` dat op het scherm past. */
export function pasIn(b: number, h: number, maxB: number, maxH: number) {
  const s = Math.min(maxB / b, maxH / h)
  return { breedte: Math.round(b * s), hoogte: Math.round(h * s) }
}

/** Beschikbare ruimte op het scherm (eenvoudig: bij het laden en bij draaien/vergroten). */
export function useSchermMaat() {
  const lees = () => ({ b: typeof window === 'undefined' ? 800 : window.innerWidth, h: typeof window === 'undefined' ? 800 : window.innerHeight })
  const [m, setM] = useState(lees)
  useEffect(() => {
    const f = () => setM(lees())
    window.addEventListener('resize', f)
    return () => window.removeEventListener('resize', f)
  }, [])
  return m
}
