// Eigen SVG-tekeningen bij de rekengeneratoren (H6–H8). Elke tekenaar krijgt de `data` van `opgave.figuur` en
// toont alleen gegevens van de opgave, nooit het antwoord. Register: TEKENAARS_REKEN (samengevoegd in index.ts).
import type { ReactNode } from 'react'

export type Tekenaar = (data: unknown) => ReactNode

// ---------- evenwicht: vergelijking met mol gas en teken van ΔH ----------
export type EvenwichtData = { vergelijking: string; gasL?: number; gasR?: number; dH?: 'exo' | 'endo' | null }
function Evenwicht({ d }: { d: EvenwichtData }) {
  const [links, rechts] = d.vergelijking.split('⇌').map((s) => s.trim())
  const metGas = d.gasL !== undefined && d.gasR !== undefined
  return (
    <svg viewBox="0 0 360 120" className="w-full max-w-md" role="img" aria-label={`Evenwicht ${d.vergelijking}`}>
      <rect x="4" y="18" width="150" height="56" rx="10" className="fill-sky-50 stroke-sky-600 dark:fill-sky-950/40" strokeWidth="1.5" />
      <rect x="206" y="18" width="150" height="56" rx="10" className="fill-sky-50 stroke-sky-600 dark:fill-sky-950/40" strokeWidth="1.5" />
      <text x="79" y="12" textAnchor="middle" className="fill-slate-500 text-[10px]">links</text>
      <text x="281" y="12" textAnchor="middle" className="fill-slate-500 text-[10px]">rechts</text>
      <foreignObject x="8" y="22" width="142" height="48"><div className="flex h-full items-center justify-center text-center text-[11px] leading-tight text-slate-800 dark:text-slate-100">{links}</div></foreignObject>
      <foreignObject x="210" y="22" width="142" height="48"><div className="flex h-full items-center justify-center text-center text-[11px] leading-tight text-slate-800 dark:text-slate-100">{rechts}</div></foreignObject>
      <path d="M162 40 H198 M192 35 L198 40" className="stroke-slate-700 dark:stroke-slate-200" strokeWidth="1.6" fill="none" />
      <path d="M198 52 H162 M168 57 L162 52" className="stroke-slate-700 dark:stroke-slate-200" strokeWidth="1.6" fill="none" />
      {metGas && (
        <>
          <text x="79" y="92" textAnchor="middle" className="fill-sky-800 text-[11px] font-semibold dark:fill-sky-200">{d.gasL} mol gas</text>
          <text x="281" y="92" textAnchor="middle" className="fill-sky-800 text-[11px] font-semibold dark:fill-sky-200">{d.gasR} mol gas</text>
        </>
      )}
      {d.dH && <text x="180" y="112" textAnchor="middle" className="fill-slate-600 text-[11px] dark:fill-slate-300">heenreactie {d.dH === 'exo' ? 'exotherm (ΔH < 0)' : 'endotherm (ΔH > 0)'}</text>}
    </svg>
  )
}

// ---------- titratiecurve ----------
export type TitratieData = {
  /** punten [V_base in mL, pH] */
  punten: [number, number][]
  /** gemarkeerde punten (gebieden of equivalentiepunt) */
  merk?: { label: string; v: number; ph: number }[]
  xMax: number
  titel?: string
}
function Titratiecurve({ d }: { d: TitratieData }) {
  const W = 340, H = 220, L = 38, R = 12, T = 14, B = 34
  const x = (v: number) => L + (v / d.xMax) * (W - L - R)
  const y = (ph: number) => T + (1 - ph / 14) * (H - T - B)
  const pad = d.punten.map(([v, ph], i) => `${i ? 'L' : 'M'}${x(v).toFixed(1)} ${y(ph).toFixed(1)}`).join(' ')
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full max-w-md" role="img" aria-label={d.titel ?? 'Titratiecurve: pH tegen toegevoegd volume base'}>
      <line x1={L} y1={T} x2={L} y2={H - B} className="stroke-slate-500" />
      <line x1={L} y1={H - B} x2={W - R} y2={H - B} className="stroke-slate-500" />
      {[0, 2, 4, 6, 8, 10, 12, 14].map((p) => (
        <g key={p}>
          <line x1={L - 3} x2={W - R} y1={y(p)} y2={y(p)} className="stroke-slate-200 dark:stroke-slate-700" strokeWidth={0.6} />
          <text x={L - 6} y={y(p) + 3} textAnchor="end" className="fill-slate-500 text-[9px]">{p}</text>
        </g>
      ))}
      {[0, 0.25, 0.5, 0.75, 1].map((f) => (
        <text key={f} x={x(f * d.xMax)} y={H - B + 12} textAnchor="middle" className="fill-slate-500 text-[9px]">{Math.round(f * d.xMax)}</text>
      ))}
      <text x={(L + W - R) / 2} y={H - 6} textAnchor="middle" className="fill-slate-600 text-[10px] dark:fill-slate-300">toegevoegd volume base (mL)</text>
      <text x={10} y={(T + H - B) / 2} textAnchor="middle" transform={`rotate(-90 10 ${(T + H - B) / 2})`} className="fill-slate-600 text-[10px] dark:fill-slate-300">pH</text>
      <path d={pad} fill="none" className="stroke-sky-600 dark:stroke-sky-400" strokeWidth={2} />
      {d.merk?.map((m) => (
        <g key={m.label}>
          <circle cx={x(m.v)} cy={y(m.ph)} r={4} className="fill-slate-900 dark:fill-white" />
          <text x={x(m.v) + 6} y={y(m.ph) - 6} className="fill-slate-900 text-[11px] font-bold dark:fill-white">{m.label}</text>
        </g>
      ))}
    </svg>
  )
}

// ---------- de- en remineralisatiecyclus (schematisch, naar H8 dia 25–26) ----------
export type CyclusData = { /** welke processen met hun nummer tonen */ nummers: boolean; fap: boolean }
function Cyclus({ d }: { d: CyclusData }) {
  const W = 340, H = 220, L = 44, R = 14, T = 14, B = 34
  // x: pH 3–8, y: −log(ionenproduct) 4–10 (groter = minder ionen, naar boven)
  const x = (ph: number) => L + ((ph - 3) / 5) * (W - L - R)
  const y = (v: number) => T + (1 - (v - 4) / 6) * (H - T - B)
  const lijn = (verschuif: number) => `M${x(3)} ${y(4.4 + verschuif)} L${x(8)} ${y(7.6 + verschuif)}`
  // A op de glazuurlijn bij pH 7; B bij pH 4,5 op de lijn
  const glazuur = (ph: number) => 4.4 + ((ph - 3) / 5) * 3.2
  const A = { ph: 7, v: glazuur(7) }
  const PB = { ph: 4.5, v: glazuur(4.5) }
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full max-w-md" role="img" aria-label="Schematische cyclus van demineralisatie en remineralisatie: −log(ionenproduct) tegen pH">
      <line x1={L} y1={T} x2={L} y2={H - B} className="stroke-slate-500" />
      <line x1={L} y1={H - B} x2={W - R} y2={H - B} className="stroke-slate-500" />
      {[3, 4, 5, 6, 7, 8].map((p) => <text key={p} x={x(p)} y={H - B + 12} textAnchor="middle" className="fill-slate-500 text-[9px]">{p}</text>)}
      <text x={(L + W - R) / 2} y={H - 6} textAnchor="middle" className="fill-slate-600 text-[10px] dark:fill-slate-300">pH</text>
      <text x={12} y={(T + H - B) / 2} textAnchor="middle" transform={`rotate(-90 12 ${(T + H - B) / 2})`} className="fill-slate-600 text-[10px] dark:fill-slate-300">−log(ionenproduct)</text>
      <path d={lijn(0)} className="stroke-slate-900 dark:stroke-white" strokeWidth={2} fill="none" />
      <path d={lijn(0.8)} className="stroke-sky-600" strokeWidth={1.5} strokeDasharray="5 3" fill="none" />
      {d.fap && <path d={lijn(1.8)} className="stroke-sky-800 dark:stroke-sky-300" strokeWidth={1.5} strokeDasharray="2 3" fill="none" />}
      <text x={x(8) - 2} y={y(7.6) + 12} textAnchor="end" className="fill-slate-900 text-[9px] dark:fill-white">glazuur</text>
      <text x={x(8) - 2} y={y(8.4) - 4} textAnchor="end" className="fill-sky-700 text-[9px] dark:fill-sky-300">HAP</text>
      {d.fap && <text x={x(8) - 2} y={y(9.4) - 4} textAnchor="end" className="fill-sky-800 text-[9px] dark:fill-sky-300">FAP</text>}
      <text x={x(3.2)} y={y(9.6)} className="fill-slate-500 text-[9px]">onderverzadigd (boven de lijn)</text>
      <text x={x(5.6)} y={y(4.5)} className="fill-slate-500 text-[9px]">oververzadigd (eronder)</text>
      {/* de cyclus */}
      <path d={`M${x(A.ph)} ${y(A.v)} H${x(PB.ph)}`} className="stroke-slate-700 dark:stroke-slate-200" strokeWidth={1.3} fill="none" markerEnd="url(#pijl)" />
      <path d={`M${x(PB.ph)} ${y(A.v)} V${y(PB.v)}`} className="stroke-slate-700 dark:stroke-slate-200" strokeWidth={1.3} fill="none" markerEnd="url(#pijl)" />
      <path d={`M${x(PB.ph)} ${y(PB.v)} H${x(A.ph)}`} className="stroke-slate-700 dark:stroke-slate-200" strokeWidth={1.3} fill="none" markerEnd="url(#pijl)" />
      <path d={`M${x(A.ph)} ${y(PB.v)} V${y(A.v)}`} className="stroke-slate-700 dark:stroke-slate-200" strokeWidth={1.3} fill="none" markerEnd="url(#pijl)" />
      <defs>
        <marker id="pijl" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z" className="fill-slate-700 dark:fill-slate-200" /></marker>
      </defs>
      <circle cx={x(A.ph)} cy={y(A.v)} r={4} className="fill-slate-900 dark:fill-white" />
      <text x={x(A.ph) + 6} y={y(A.v) - 5} className="fill-slate-900 text-[11px] font-bold dark:fill-white">A</text>
      <circle cx={x(PB.ph)} cy={y(PB.v)} r={4} className="fill-slate-900 dark:fill-white" />
      <text x={x(PB.ph) - 14} y={y(PB.v) + 4} className="fill-slate-900 text-[11px] font-bold dark:fill-white">B</text>
      {d.nummers && (
        <>
          <text x={(x(A.ph) + x(PB.ph)) / 2} y={y(A.v) - 5} textAnchor="middle" className="fill-sky-700 text-[11px] font-bold dark:fill-sky-300">1</text>
          <text x={x(PB.ph) - 10} y={(y(A.v) + y(PB.v)) / 2} textAnchor="middle" className="fill-sky-700 text-[11px] font-bold dark:fill-sky-300">2</text>
          <text x={(x(A.ph) + x(PB.ph)) / 2} y={y(PB.v) + 13} textAnchor="middle" className="fill-sky-700 text-[11px] font-bold dark:fill-sky-300">3</text>
          <text x={x(A.ph) + 10} y={(y(A.v) + y(PB.v)) / 2} textAnchor="middle" className="fill-sky-700 text-[11px] font-bold dark:fill-sky-300">4</text>
        </>
      )}
    </svg>
  )
}

export const TEKENAARS_REKEN: Record<string, Tekenaar> = {
  evenwicht: (d) => <Evenwicht d={d as EvenwichtData} />,
  titratiecurve: (d) => <Titratiecurve d={d as TitratieData} />,
  cyclus: (d) => <Cyclus d={d as CyclusData} />,
}
