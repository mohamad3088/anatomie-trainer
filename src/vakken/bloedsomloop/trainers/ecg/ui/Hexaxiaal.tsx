// Het assenstelsel van het frontale vlak (hexaxiaal schema): de zes extremiteitsafleidingen met hun positieve pool,
// de sectoren van de as en (optioneel) de hartvector. Met `zet` kan je de vector slepen (pointer events: muis en touch).
import { useRef, type PointerEvent } from 'react'
import { graden, HOEK, LEDEN, normHoek, projectie, rad } from '../model'

const R = 44
const punt = (a: number, r: number) => [r * Math.cos(rad(a)), r * Math.sin(rad(a))] as const

function boog(van: number, tot: number, r: number) {
  const [x1, y1] = punt(van, r)
  const [x2, y2] = punt(tot, r)
  const groot = (((tot - van) % 360) + 360) % 360 > 180 ? 1 : 0
  return `M0 0L${x1} ${y1}A${r} ${r} 0 ${groot} 1 ${x2} ${y2}Z`
}

export default function Hexaxiaal({ as, toonAs = true, kleur = false, zet, className }: { as: number | null; toonAs?: boolean; /** positieve afleidingen groen, negatieve rood (leermodus; verklapt het antwoord) */ kleur?: boolean; zet?: (a: number) => void; className?: string }) {
  const svg = useRef<SVGSVGElement>(null)
  const sleep = useRef(false)
  const hoekUit = (e: PointerEvent) => {
    const s = svg.current
    if (!s || !zet) return
    const m = s.getScreenCTM()
    if (!m) return
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse())
    if (Math.hypot(p.x, p.y) < 4) return
    zet(normHoek(Math.round((Math.atan2(p.y, p.x) * 180) / Math.PI / 5) * 5))
  }
  return (
    <svg
      ref={svg} viewBox="-64 -60 128 120" className={`mx-auto h-auto w-full max-w-xs touch-none select-none ${zet ? 'cursor-grab' : ''} ${className ?? ''}`}
      role="img" aria-label={`Frontaal assenstelsel${as !== null && toonAs ? `, hartas ${graden(as)}` : ''}`}
      onPointerDown={zet ? (e) => { sleep.current = true; svg.current?.setPointerCapture?.(e.pointerId); hoekUit(e) } : undefined}
      onPointerMove={zet ? (e) => { if (sleep.current) hoekUit(e) } : undefined}
      onPointerUp={() => { sleep.current = false }}
      onPointerCancel={() => { sleep.current = false }}
    >
      <path d={boog(-30, 90, R)} className="fill-emerald-500/10" />
      <path d={boog(-90, -30, R)} className="fill-amber-500/10" />
      <path d={boog(90, 180, R)} className="fill-sky-500/10" />
      <path d={boog(180, 270, R)} className="fill-rose-500/10" />
      <circle r={R} fill="none" className="stroke-slate-300 dark:stroke-slate-700" strokeWidth="0.5" />
      {LEDEN.map((l) => {
        const [x1, y1] = punt(HOEK[l], R)
        const [x2, y2] = punt(HOEK[l] + 180, R)
        const [tx, ty] = punt(HOEK[l], R + 9)
        const pos = as !== null && toonAs ? projectie(as, l) : 0
        const tint = as === null || !toonAs || !kleur ? 'fill-slate-700 dark:fill-slate-200' : pos > 0.05 ? 'fill-emerald-700 dark:fill-emerald-300' : pos < -0.05 ? 'fill-rose-700 dark:fill-rose-300' : 'fill-slate-500'
        return (
          <g key={l}>
            <line x1={x2} y1={y2} x2={x1} y2={y1} className="stroke-slate-400 dark:stroke-slate-500" strokeWidth="0.5" strokeDasharray="0" />
            <circle cx={x1} cy={y1} r="1.2" className="fill-slate-600 dark:fill-slate-300" />
            <text x={tx} y={ty} fontSize="4.6" textAnchor="middle" dominantBaseline="middle" fontWeight="700" className={tint}>{l}</text>
            <text x={tx} y={ty + 4.6} fontSize="3.2" textAnchor="middle" dominantBaseline="middle" className="fill-slate-500 dark:fill-slate-400">{graden(HOEK[l])}</text>
          </g>
        )
      })}
      {as !== null && toonAs && (() => {
        const [x, y] = punt(as, R - 4)
        const [lx, ly] = punt(as - 8, R - 11)
        const [rx, ry] = punt(as + 8, R - 11)
        return (
          <g>
            <line x1={0} y1={0} x2={x} y2={y} className="stroke-teal-600 dark:stroke-teal-400" strokeWidth="2" strokeLinecap="round" />
            <path d={`M${x} ${y}L${lx} ${ly}L${rx} ${ry}Z`} className="fill-teal-600 dark:fill-teal-400" />
          </g>
        )
      })()}
      <circle r="1.6" className="fill-slate-700 dark:fill-slate-200" />
    </svg>
  )
}

export function SectorLegende() {
  const item = (kleur: string, tekst: string) => <span className="inline-flex items-center gap-1"><span className={`inline-block h-3 w-3 rounded-sm ${kleur}`} />{tekst}</span>
  return (
    <p className="flex flex-wrap justify-center gap-x-3 gap-y-1 text-xs text-slate-600 dark:text-slate-400">
      {item('bg-emerald-500/30', 'normaal')}{item('bg-amber-500/30', 'linkerasdeviatie')}{item('bg-sky-500/30', 'rechterasdeviatie')}{item('bg-rose-500/30', 'extreem')}
    </p>
  )
}
