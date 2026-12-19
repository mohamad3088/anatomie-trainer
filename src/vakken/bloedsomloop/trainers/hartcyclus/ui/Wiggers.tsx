// Wiggers-diagram uit het model: druk in aorta, LV en LA (boven) en LV-volume (onder) over één hartcyclus.
// Aanklikdoelen: klepmomenten (punten op de drukkruisingen), fasen en systole/diastole (tijdvakken).
// Werkt met muis en touch (klik/tik; slepen voor de cursor in de leermodus via pointer events).
import { useRef, type PointerEvent } from 'react'
import { aortaGetekend, fasenVan, type Cyclus, type FaseNaam } from '../model'
import { KLEUR, Merk, type DoelCtx } from './gedeeld'

export type WiggersAssen = { pMax: number; vMin: number; vMax: number; tMax: number }

export function wiggersAssen(cs: Cyclus[]): WiggersAssen {
  const p = Math.max(...cs.map((c) => Math.max(c.m.plvMax, c.m.aoSys)))
  const vMax = Math.max(...cs.map((c) => c.m.edv))
  const vMin = Math.min(...cs.map((c) => c.m.esv))
  return {
    pMax: Math.max(140, Math.ceil((p + 8) / 20) * 20),
    vMin: Math.max(0, Math.floor((vMin - 10) / 20) * 20),
    vMax: Math.ceil((vMax + 10) / 20) * 20,
    tMax: Math.max(...cs.map((c) => c.periode)),
  }
}

const W = 380
const L = 40
const R = 10
const P_TOP = 46
const P_ONDER = 214
const V_TOP = 232
const V_ONDER = 298
const H = 320

const FASE_ID: Record<string, FaseNaam> = {
  'fase-atriaal': 'atriaal', 'fase-ivc': 'ivc', 'fase-ejectie': 'ejectie', 'fase-ivr': 'ivr', 'fase-snel': 'snel', 'fase-diastase': 'diastase',
}

export default function Wiggers({ c, assen, doelen, ctx, cursor, onCursor, titel, legende = true }: {
  c: Cyclus
  assen?: WiggersAssen
  doelen?: string[]
  ctx?: DoelCtx
  cursor?: number
  onCursor?: (t: number) => void
  titel?: string
  legende?: boolean
}) {
  const a = assen ?? wiggersAssen([c])
  const X = (t: number) => L + (t / a.tMax) * (W - L - R)
  const Yp = (p: number) => P_ONDER - (Math.max(0, p) / a.pMax) * (P_ONDER - P_TOP)
  const Yv = (v: number) => V_ONDER - ((v - a.vMin) / (a.vMax - a.vMin)) * (V_ONDER - V_TOP)
  const pad = (ys: number[], Y: (x: number) => number) => ys.map((y, i) => (i % 3 === 0 || i === ys.length - 1 ? `${X(c.t[i]).toFixed(1)},${Y(y).toFixed(1)}` : '')).filter(Boolean).join(' ')
  const fasen = fasenVan(c)
  const svgRef = useRef<SVGSVGElement>(null)

  const tijdVanPointer = (e: PointerEvent<SVGSVGElement>) => {
    const svg = svgRef.current
    if (!svg) return
    const r = svg.getBoundingClientRect()
    const x = ((e.clientX - r.left) / r.width) * W
    onCursor?.(Math.min(c.periode, Math.max(0, ((x - L) / (W - L - R)) * a.tMax)))
  }

  // tijdvakken van de aanklikbare fasen en perioden
  const vakken = (id: string): [number, number][] => {
    if (FASE_ID[id]) return fasen[FASE_ID[id]]
    if (id === 'per-systole') return [[c.ev.mitralisSluit, c.ev.aortaSluit]]
    if (id === 'per-diastole') return [[c.ev.aortaSluit, c.periode], [0, c.ev.mitralisSluit]].filter(([x, y]) => y - x > 0.005) as [number, number][]
    return []
  }
  const punt = (id: string): [number, number] | null => {
    const i = { 'klep-ms': c.iv.mitralisSluit, 'klep-ao': c.iv.aortaOpent, 'klep-as': c.iv.aortaSluit, 'klep-mo': c.iv.mitralisOpent }[id]
    return i === undefined ? null : [X(c.t[i]), Yp(c.plv[i])]
  }

  const ao = aortaGetekend(c)
  const yTicks = Array.from({ length: a.pMax / 20 + 1 }, (_, i) => i * 20).filter((p) => p % 40 === 0 || a.pMax <= 120)
  const iCur = cursor === undefined ? -1 : Math.min(c.t.length - 1, Math.max(0, Math.round(cursor * 1000)))

  return (
    <figure className="w-full">
      {titel && <figcaption className="mb-1 text-center text-sm font-semibold">{titel}</figcaption>}
      <svg
        ref={svgRef}
        viewBox={`0 0 ${W} ${H}`}
        className={`h-auto w-full select-none ${onCursor ? 'touch-none cursor-ew-resize' : ''}`}
        role="img"
        aria-label={`Wiggers-diagram${titel ? ` ${titel}` : ''}: druk in aorta, linkerventrikel en linkeratrium en het LV-volume over één hartcyclus`}
        fontSize="10"
        fill="currentColor"
        onPointerDown={onCursor ? (e) => { e.currentTarget.setPointerCapture(e.pointerId); tijdVanPointer(e) } : undefined}
        onPointerMove={onCursor ? (e) => { if (e.buttons) tijdVanPointer(e) } : undefined}
      >
        {/* systole lichtjes gekleurd */}
        <rect x={X(c.ev.mitralisSluit)} y={P_TOP} width={X(c.ev.aortaSluit) - X(c.ev.mitralisSluit)} height={V_ONDER - P_TOP} className="fill-slate-400/10" />
        {/* assen */}
        {yTicks.map((p) => (
          <g key={p}>
            <line x1={L} x2={W - R} y1={Yp(p)} y2={Yp(p)} stroke="currentColor" opacity={0.1} />
            <text x={L - 4} y={Yp(p) + 3} textAnchor="end" opacity={0.75}>{p}</text>
          </g>
        ))}
        <text transform={`translate(10 ${(P_TOP + P_ONDER) / 2}) rotate(-90)`} textAnchor="middle" opacity={0.75}>druk (mmHg)</text>
        <text transform={`translate(10 ${(V_TOP + V_ONDER) / 2}) rotate(-90)`} textAnchor="middle" opacity={0.75}>ml</text>
        {[a.vMin, (a.vMin + a.vMax) / 2, a.vMax].map((v) => <text key={v} x={L - 4} y={Yv(v) + 3} textAnchor="end" opacity={0.75}>{Math.round(v)}</text>)}
        <line x1={L} x2={L} y1={P_TOP} y2={P_ONDER} stroke="currentColor" opacity={0.5} />
        <line x1={L} x2={W - R} y1={P_ONDER} y2={P_ONDER} stroke="currentColor" opacity={0.5} />
        <line x1={L} x2={L} y1={V_TOP} y2={V_ONDER} stroke="currentColor" opacity={0.5} />
        <line x1={L} x2={W - R} y1={V_ONDER} y2={V_ONDER} stroke="currentColor" opacity={0.5} />
        <text x={W - R} y={H - 6} textAnchor="end" opacity={0.75}>tijd ({Math.round(c.periode * 1000)} ms per cyclus, {Math.round(c.params.hr)}/min)</text>
        <text x={X(c.qrs)} y={H - 6} textAnchor="middle" opacity={0.75}>QRS</text>
        <line x1={X(c.qrs)} x2={X(c.qrs)} y1={V_ONDER} y2={V_ONDER + 5} stroke="currentColor" />

        {/* aanklikbare tijdvakken */}
        {doelen?.filter((d) => vakken(d).length).map((d) => vakken(d).map(([t0, t1], k) => (
          <rect key={`${d}-${k}`} x={X(t0)} y={P_TOP} width={Math.max(2, X(t1) - X(t0))} height={V_ONDER - P_TOP}
            className={ctx?.klaar ? (d === ctx.juist ? 'fill-emerald-500/15' : d === ctx.gekozen ? 'fill-rose-500/15' : 'fill-transparent') : ctx?.kies ? 'cursor-pointer fill-sky-500/5 hover:fill-sky-500/15' : 'fill-transparent'}
            stroke="currentColor" strokeOpacity={0.15} strokeDasharray="2 3"
            onClick={ctx?.kies ? () => ctx.kies?.(d) : undefined} />
        )))}

        {/* curven */}
        <polyline points={pad(c.pla, Yp)} fill="none" stroke={KLEUR.la} strokeWidth={1.8} />
        <polyline points={pad(ao, Yp)} fill="none" stroke={KLEUR.aorta} strokeWidth={2.2} />
        <polyline points={pad(c.plv, Yp)} fill="none" stroke={KLEUR.lv} strokeWidth={1.8} />
        <polyline points={pad(c.vlv, Yv)} fill="none" stroke={KLEUR.volume} strokeWidth={2} />

        {iCur >= 0 && (
          <g pointerEvents="none">
            <line x1={X(c.t[iCur])} x2={X(c.t[iCur])} y1={P_TOP - 4} y2={V_ONDER} stroke="currentColor" strokeWidth={1.2} opacity={0.6} />
            <circle cx={X(c.t[iCur])} cy={Yp(c.plv[iCur])} r={3.5} fill={KLEUR.lv} />
            <circle cx={X(c.t[iCur])} cy={Yp(ao[iCur])} r={3.5} fill={KLEUR.aorta} />
            <circle cx={X(c.t[iCur])} cy={Yv(c.vlv[iCur])} r={3.5} fill={KLEUR.volume} />
          </g>
        )}

        {/* merktekens van de doelen */}
        {(() => {
          // tijdvakken krijgen een merkteken boven de grafiek; liggen twee te dicht bij elkaar, dan op een tweede rij
          const merken = (doelen ?? []).map((d, k) => {
            const p = punt(d)
            const v = vakken(d)
            if (p) return { d, k, x: p[0], y: p[1], vak: false }
            if (!v.length) return null
            const [t0, t1] = v.reduce((b, z) => (z[1] - z[0] > b[1] - b[0] ? z : b))
            return { d, k, x: X((t0 + t1) / 2), y: 12, vak: true }
          }).filter((x) => x !== null)
          const vakMerken = merken.filter((m) => m.vak).sort((a, b) => a.x - b.x)
          let vorige = -Infinity
          let rij = 0
          for (const m of vakMerken) { rij = m.x - vorige < 22 && rij === 0 ? 1 : 0; m.y = rij ? 34 : 12; vorige = m.x }
          return merken.map((m) => <Merk key={m.d} id={m.d} x={m.x} y={m.y} letter={String.fromCharCode(65 + m.k)} ctx={ctx} />)
        })()}
      </svg>
      {legende && (
        <p className="mt-1 flex flex-wrap justify-center gap-x-3 gap-y-1 text-xs">
          <Leg kleur={KLEUR.aorta} tekst="aorta" />
          <Leg kleur={KLEUR.lv} tekst="linkerventrikel (LV)" />
          <Leg kleur={KLEUR.la} tekst="linkeratrium (LA)" />
          <Leg kleur={KLEUR.volume} tekst="LV-volume" />
        </p>
      )}
    </figure>
  )
}

export function Leg({ kleur, tekst, streep }: { kleur: string; tekst: string; streep?: boolean }) {
  return <span className="flex items-center gap-1"><span aria-hidden className="inline-block w-5 border-t-2" style={{ borderColor: kleur, borderStyle: streep ? 'dashed' : 'solid' }} />{tekst}</span>
}
