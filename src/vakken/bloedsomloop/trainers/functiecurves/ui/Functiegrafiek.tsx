// SVG-grafiek van de cardiale en vasculaire functiecurve (x = RAP, y = CO/VR). Gebruikt in Oefenen (tekenBeeld),
// in de leermodus met schuifjes en in de tekenmodus (met sleepbare handvatten als children).
import { useId, type PointerEventHandler, type ReactNode, type Ref } from 'react'
import type { BeeldCtx } from '../../OefenOpgave'
import type { Beeld } from '../../types'
import type { FcBeeld } from '../generatoren'
import { coHart, veneuzeReturn } from '../model'

export const W = 360
export const H = 270
export const MARGE = { links: 42, rechts: 10, boven: 10, onder: 48 }
export const X_MIN = -2

export const KLEUR = { cardiaal: '#e11d48', vasculair: '#0284c7', model: '#16a34a' }

export type Schaal = { X: (rap: number) => number; Y: (co: number) => number; rap: (px: number) => number; co: (py: number) => number; xMax: number; yMax: number }
export function schaal(xMax: number, yMax: number): Schaal {
  const bw = W - MARGE.links - MARGE.rechts
  const bh = H - MARGE.boven - MARGE.onder
  return {
    X: (r) => MARGE.links + ((r - X_MIN) / (xMax - X_MIN)) * bw,
    Y: (c) => H - MARGE.onder - (c / yMax) * bh,
    rap: (px) => X_MIN + ((px - MARGE.links) / bw) * (xMax - X_MIN),
    co: (py) => ((H - MARGE.onder - py) / bh) * yMax,
    xMax, yMax,
  }
}

const getal = (n: number) => String(n).replace('-', '−')

export type Curve = { soort: 'cardiaal'; c: number } | { soort: 'vasculair'; msfp: number; rvr: number }
export type CurveStijl = Curve & { kleur?: string; streep?: boolean; dikte?: number; doorzichtig?: number }
export type GrafiekPunt = { rap: number; co: number; label?: string; kleur?: string; ring?: boolean }

function pad(c: Curve, s: Schaal): string {
  const pts: string[] = []
  for (let r = X_MIN; r <= s.xMax + 1e-9; r += 0.05) {
    const y = c.soort === 'cardiaal' ? coHart(r, c) : veneuzeReturn(r, c)
    pts.push(`${s.X(r).toFixed(1)},${s.Y(y).toFixed(1)}`)
  }
  return pts.join(' ')
}

export default function Functiegrafiek({
  xMax, yMax, curves, punten = [], xLabel = 'RAP (mmHg)', yLabel = 'CO / veneuze return (l/min)', children, svgRef,
  onPointerDown, onPointerMove, onPointerUp, label, className,
}: {
  xMax: number; yMax: number; curves: CurveStijl[]; punten?: GrafiekPunt[]; xLabel?: string; yLabel?: string
  children?: (s: Schaal) => ReactNode; svgRef?: Ref<SVGSVGElement>
  onPointerDown?: PointerEventHandler<SVGSVGElement>; onPointerMove?: PointerEventHandler<SVGSVGElement>; onPointerUp?: PointerEventHandler<SVGSVGElement>
  label?: string; className?: string
}) {
  const s = schaal(xMax, yMax)
  const clip = useId().replace(/:/g, '')
  const xTicks: number[] = []
  for (let t = X_MIN; t <= xMax; t += xMax > 16 ? 4 : 2) xTicks.push(t)
  const yTicks: number[] = []
  for (let t = 0; t <= yMax; t += yMax > 10 ? 2 : 1) yTicks.push(t)
  return (
    <svg
      ref={svgRef} viewBox={`0 0 ${W} ${H}`} className={`mx-auto block h-auto w-full max-w-lg select-none [--fc-halo:#ffffff] dark:[--fc-halo:#0f172a] ${className ?? ''}`} role="img"
      aria-label={label ?? `Functiecurves: ${yLabel} tegen ${xLabel}`} fill="currentColor" fontSize="11"
      onPointerDown={onPointerDown} onPointerMove={onPointerMove} onPointerUp={onPointerUp} onPointerCancel={onPointerUp}
      style={{ touchAction: onPointerDown ? 'none' : undefined }}
    >
      <defs>
        <clipPath id={clip}><rect x={MARGE.links} y={MARGE.boven} width={W - MARGE.links - MARGE.rechts} height={H - MARGE.boven - MARGE.onder} /></clipPath>
      </defs>
      {yTicks.map((t) => (
        <g key={`y${t}`}>
          <line x1={MARGE.links} x2={W - MARGE.rechts} y1={s.Y(t)} y2={s.Y(t)} stroke="currentColor" opacity="0.1" />
          <text x={MARGE.links - 5} y={s.Y(t) + 4} textAnchor="end" opacity="0.8">{t}</text>
        </g>
      ))}
      {xTicks.map((t) => (
        <g key={`x${t}`}>
          <line x1={s.X(t)} x2={s.X(t)} y1={MARGE.boven} y2={H - MARGE.onder} stroke="currentColor" opacity={t === 0 ? 0.35 : 0.1} />
          <text x={s.X(t)} y={H - MARGE.onder + 14} textAnchor="middle" opacity="0.8">{getal(t)}</text>
        </g>
      ))}
      <line x1={MARGE.links} x2={MARGE.links} y1={MARGE.boven} y2={H - MARGE.onder} stroke="currentColor" />
      <line x1={MARGE.links} x2={W - MARGE.rechts} y1={H - MARGE.onder} y2={H - MARGE.onder} stroke="currentColor" />
      <text x={(MARGE.links + W - MARGE.rechts) / 2} y={H - 10} textAnchor="middle" fontWeight="600">{xLabel}</text>
      <text transform={`translate(12 ${(H - MARGE.onder + MARGE.boven) / 2}) rotate(-90)`} textAnchor="middle" fontWeight="600">{yLabel}</text>
      <g clipPath={`url(#${clip})`}>
        {curves.map((c, i) => (
          <polyline
            key={i} fill="none" points={pad(c, s)} stroke={c.kleur ?? (c.soort === 'cardiaal' ? KLEUR.cardiaal : KLEUR.vasculair)}
            strokeWidth={c.dikte ?? 2.2} strokeDasharray={c.streep ? '6 4' : undefined} opacity={c.doorzichtig ?? 1} strokeLinejoin="round"
          />
        ))}
      </g>
      {punten.map((p, i) => (
        <g key={`p${i}`}>
          {p.ring && <circle cx={s.X(p.rap)} cy={s.Y(p.co)} r="9" fill="none" stroke={p.kleur ?? 'currentColor'} strokeWidth="2" />}
          <circle cx={s.X(p.rap)} cy={s.Y(p.co)} r="4.5" fill={p.kleur ?? 'currentColor'} />
          {p.label && <text x={s.X(p.rap) + 7} y={s.Y(p.co) - 7} fontWeight="700" fontSize="13" fill={p.kleur ?? 'currentColor'} paintOrder="stroke" stroke="var(--fc-halo, white)" strokeWidth="3">{p.label}</text>}
        </g>
      ))}
      {children?.(s)}
    </svg>
  )
}

/** Legenda onder de grafiek. */
export function Legenda({ items }: { items: { tekst: string; kleur: string; streep?: boolean }[] }) {
  return (
    <p className="mt-1 flex flex-wrap justify-center gap-x-4 gap-y-1 text-xs text-slate-600 dark:text-slate-400">
      {items.map((it) => (
        <span key={it.tekst} className="flex items-center gap-1.5">
          <span aria-hidden className="inline-block w-6 border-t-2" style={{ borderColor: it.kleur, borderStyle: it.streep ? 'dashed' : 'solid' }} />{it.tekst}
        </span>
      ))}
    </p>
  )
}

/** Tekening van een opgave (OefenOpgave → tekenBeeld). Na het antwoord krijgt het juiste punt een groene ring. */
export function tekenFunctiecurves(beeld: Beeld, ctx: BeeldCtx): ReactNode {
  if (beeld.soort !== 'functiecurves') return null
  const b = beeld as FcBeeld
  const juistLabel = ctx.klaar && ctx.opgave.vorm === 'mc' && ctx.opgave.id.endsWith('fc-snijpunt') ? ctx.opgave.opties[ctx.opgave.juist].tekst.replace('Punt ', '') : null
  const curves: CurveStijl[] = [
    ...b.cardiaal.map((c) => ({ soort: 'cardiaal' as const, c })),
    ...b.vasculair.map(([msfp, rvr]) => ({ soort: 'vasculair' as const, msfp, rvr })),
  ]
  return (
    <figure className="fc-grafiek">
      <Functiegrafiek
        xMax={b.xMax} yMax={b.yMax} curves={curves}
        punten={b.punten.map((p) => ({ rap: p.rap, co: p.co, label: p.label, ring: p.label === juistLabel, kleur: p.label === juistLabel ? KLEUR.model : undefined }))}
      />
      <Legenda items={[{ tekst: 'cardiale functiecurve(s)', kleur: KLEUR.cardiaal }, { tekst: 'vasculaire functiecurve(s)', kleur: KLEUR.vasculair }]} />
    </figure>
  )
}
