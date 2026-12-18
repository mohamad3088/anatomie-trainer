// Eigen SVG-figuren voor Biofysica (grafieken, snaren, ladingen, buizen, rollende voorwerpen, geluidsbronnen).
// Kleuren via currentColor en de accentklasse, zodat licht en donker vanzelf kloppen.
import type { Figuur as F, Plot } from '../types'

const ACCENT = 'var(--color-teal-500, #3b82f6)'
const fmt = (x: number) => (Math.abs(x) >= 1e4 || (Math.abs(x) < 1e-2 && x !== 0) ? x.toExponential(0) : String(Number(x.toPrecision(3)))).replace('.', ',')

function ticks(min: number, max: number, gegeven?: number[]) {
  if (gegeven?.length) return gegeven
  const stap = 10 ** Math.floor(Math.log10((max - min) / 4 || 1))
  const kandidaten = [1, 2, 2.5, 5, 10].map((k) => k * stap)
  const s = kandidaten.find((k) => (max - min) / k <= 6) ?? kandidaten[kandidaten.length - 1]
  const uit: number[] = []
  for (let t = Math.ceil(min / s) * s; t <= max + 1e-9; t += s) uit.push(Number(t.toPrecision(6)))
  return uit
}

/** Label met indices als echte subscript ("F_w", "E_{Na}", "V_m (mV)"). */
export function SvgLabel({ tekst }: { tekst: string }) {
  const delen = tekst.split(/(_\{[^}]*\}|_[A-Za-z0-9]+)/g).filter(Boolean)
  return (
    <>
      {delen.map((d, i) =>
        d.startsWith('_') ? (
          <tspan key={i} baselineShift="sub" fontSize="75%">{d.replace(/^_\{?|\}$/g, '')}</tspan>
        ) : (
          <tspan key={i}>{d}</tspan>
        ),
      )}
    </>
  )
}

/** Curvelabels die elkaar niet overlappen: elke lijn op een andere plaats, en schuiven als twee te dicht staan. */
function labelPlaatsen(lijnen: { x: number; y: number }[][], X: (x: number) => number, Y: (y: number) => number): ({ x: number; y: number } | null)[] {
  const fracties = [0.85, 0.55, 0.3, 0.7, 0.45]
  const bezet: { x: number; y: number }[] = []
  return lijnen.map((pts, i) => {
    if (!pts.length) return null
    const p = pts[Math.min(pts.length - 1, Math.floor(pts.length * fracties[i % fracties.length]))]
    const x = X(p.x) + 5
    let y = Y(p.y) - 6
    for (let k = 0; k < 6 && bezet.some((b) => Math.abs(b.x - x) < 46 && Math.abs(b.y - y) < 16); k++) y += 17
    bezet.push({ x, y })
    return { x, y }
  })
}

export function PlotSvg({ plot, klein }: { plot: Plot; klein?: boolean }) {
  // Lettergrootte in viewBox-eenheden: op een gsm (± 340 px breed) blijft tekst minstens ± 11 px.
  const B = klein ? 200 : 360
  const H = klein ? 150 : 250
  const fs = klein ? { tick: 12, as: 13, lijn: 14 } : { tick: 13, as: 14, lijn: 15 }
  const m = klein ? { l: 34, r: 8, t: 10, b: 28 } : { l: 60, r: 16, t: 16, b: 50 }
  const w = B - m.l - m.r
  const h = H - m.t - m.b
  const X = (x: number) => m.l + ((x - plot.x.min) / (plot.x.max - plot.x.min || 1)) * w
  const Y = (y: number) => m.t + h - ((y - plot.y.min) / (plot.y.max - plot.y.min || 1)) * h
  const kleuren = [ACCENT, '#e11d48', '#059669', '#d97706', '#7c3aed']
  const staven = plot.staven
  const klem = (y: number) => Math.max(plot.y.min, Math.min(plot.y.max, y))
  const lijnPunten = plot.lijnen.map((l) => l.punten.filter(([x, y]) => Number.isFinite(x) && Number.isFinite(y)))
  const labels = labelPlaatsen(lijnPunten.map((pts) => pts.map(([x, y]) => ({ x, y: klem(y) }))), X, Y)
  return (
    <svg viewBox={`0 0 ${B} ${H}`} className="w-full max-w-md text-slate-800 dark:text-slate-100" role="img" aria-label={`${plot.y.label} tegen ${plot.x.label}`}>
      <line x1={m.l} y1={m.t + h} x2={m.l + w} y2={m.t + h} stroke="currentColor" strokeWidth={1.2} />
      <line x1={m.l} y1={m.t} x2={m.l} y2={m.t + h} stroke="currentColor" strokeWidth={1.2} />
      {!staven && !klein && ticks(plot.x.min, plot.x.max, plot.x.ticks).map((t) => (
        <g key={`x${t}`}>
          <line x1={X(t)} y1={m.t + h} x2={X(t)} y2={m.t + h + 4} stroke="currentColor" />
          <text x={X(t)} y={m.t + h + 17} fontSize={fs.tick} textAnchor="middle" fill="currentColor">{fmt(t)}</text>
        </g>
      ))}
      {!klein && ticks(plot.y.min, plot.y.max, plot.y.ticks).map((t) => (
        <g key={`y${t}`}>
          <line x1={m.l - 4} y1={Y(t)} x2={m.l} y2={Y(t)} stroke="currentColor" />
          <text x={m.l - 6} y={Y(t) + 4} fontSize={fs.tick} textAnchor="end" fill="currentColor">{fmt(t)}</text>
        </g>
      ))}
      <text x={m.l + w / 2} y={H - (klein ? 6 : 8)} fontSize={fs.as} textAnchor="middle" fill="currentColor" fontWeight="700"><SvgLabel tekst={plot.x.label} /></text>
      <text x={klein ? 12 : 15} y={m.t + h / 2} fontSize={fs.as} textAnchor="middle" fill="currentColor" fontWeight="700" transform={`rotate(-90 ${klein ? 12 : 15} ${m.t + h / 2})`}><SvgLabel tekst={plot.y.label} /></text>
      {staven?.map((s, i) => {
        const bw = w / staven.length
        return (
          <g key={s.label}>
            <rect x={m.l + i * bw + bw * 0.15} y={Y(s.waarde)} width={bw * 0.7} height={m.t + h - Y(s.waarde)} fill={ACCENT} opacity="0.75" />
            <text x={m.l + i * bw + bw / 2} y={m.t + h + 17} fontSize={fs.tick} textAnchor="middle" fill="currentColor"><SvgLabel tekst={s.label} /></text>
          </g>
        )
      })}
      {plot.lijnen.map((l, i) => {
        const pts = lijnPunten[i]
        const pl = labels[i]
        return (
          <g key={i}>
            <polyline points={pts.map(([x, y]) => `${X(x)},${Y(klem(y))}`).join(' ')} fill="none" stroke={kleuren[i % kleuren.length]} strokeWidth={2.2} strokeDasharray={l.stippel ? '6 4' : undefined} />
            {l.label && pl && <text x={Math.min(pl.x, B - 4)} y={Math.max(fs.lijn, pl.y)} fontSize={fs.lijn} fontWeight="700" fill={kleuren[i % kleuren.length]} textAnchor={pl.x > B - 40 ? 'end' : 'start'}><SvgLabel tekst={l.label} /></text>}
          </g>
        )
      })}
      {plot.punten?.map((p) => (
        <g key={p.label}>
          <circle cx={X(p.x)} cy={Y(p.y)} r={4} fill="currentColor" />
          <text x={X(p.x) + 7} y={Y(p.y) - 7} fontSize={fs.lijn} fontWeight="700" fill="currentColor"><SvgLabel tekst={p.label} /></text>
        </g>
      ))}
    </svg>
  )
}

function Snaar({ n, lengte, amplitude }: { n: number; lengte: number; amplitude: number }) {
  const L = 40 + lengte * 120
  const A = amplitude * 10
  const pts = (teken: number) => Array.from({ length: 61 }, (_, i) => `${10 + (L * i) / 60},${30 + teken * A * Math.sin((n * Math.PI * i) / 60)}`).join(' ')
  return (
    <svg viewBox="0 0 200 60" className="w-full max-w-[200px] text-slate-700 dark:text-slate-200" role="img" aria-label={`snaar met ${n} buiken`}>
      <polyline points={pts(1)} fill="none" stroke={ACCENT} strokeWidth="2" />
      <polyline points={pts(-1)} fill="none" stroke={ACCENT} strokeWidth="1.2" strokeDasharray="3 3" />
      <rect x="6" y="18" width="4" height="24" fill="currentColor" />
      <rect x={10 + L} y="18" width="4" height="24" fill="currentColor" />
    </svg>
  )
}

function Ladingen({ ladingen }: { ladingen: { x: number; y: number; q: number }[] }) {
  const X = (x: number) => 20 + x * 120
  const Y = (y: number) => 130 - y * 120
  return (
    <svg viewBox="0 0 160 150" className="w-full max-w-[170px] text-slate-700 dark:text-slate-200" role="img" aria-label="ladingen op een driehoek">
      <polygon points={ladingen.map((l) => `${X(l.x)},${Y(l.y)}`).join(' ')} fill="none" stroke="currentColor" strokeDasharray="4 3" opacity="0.5" />
      {ladingen.map((l, i) => (
        <g key={i}>
          <circle cx={X(l.x)} cy={Y(l.y)} r={8 + 3 * Math.abs(l.q)} fill={l.q > 0 ? '#e11d48' : ACCENT} opacity="0.9" />
          <text x={X(l.x)} y={Y(l.y) + 4} fontSize="11" textAnchor="middle" fill="#fff" fontWeight="700">{l.q > 0 ? '+' : '−'}{Math.abs(l.q) === 1 ? '' : Math.abs(l.q)}</text>
        </g>
      ))}
    </svg>
  )
}

function Buis({ diameters, label }: { diameters: number[]; label?: string }) {
  const max = Math.max(...diameters)
  const bw = 180 / diameters.length
  return (
    <svg viewBox="0 0 200 70" className="w-full max-w-[220px] text-slate-700 dark:text-slate-200" role="img" aria-label="buis">
      {diameters.map((d, i) => {
        const hh = (d / max) * 50
        const actief = !label || String.fromCharCode(65 + i) === label
        return (
          <g key={i}>
            <rect x={10 + i * bw} y={35 - hh / 2} width={bw} height={hh} fill={actief ? ACCENT : 'currentColor'} opacity={actief ? 0.6 : 0.15} stroke="currentColor" strokeWidth="0.8" />
            {diameters.length > 1 && <text x={10 + i * bw + bw / 2} y={68} fontSize="12" textAnchor="middle" fill="currentColor">{String.fromCharCode(65 + i)}</text>}
          </g>
        )
      })}
    </svg>
  )
}

function Rol({ voorwerp }: { voorwerp: string }) {
  const vol = ['volleCilinder', 'schijf', 'volleBol'].includes(voorwerp)
  return (
    <svg viewBox="0 0 120 70" className="w-full max-w-[130px] text-slate-700 dark:text-slate-200" role="img" aria-label={voorwerp}>
      <line x1="5" y1="20" x2="115" y2="66" stroke="currentColor" strokeWidth="2" />
      {voorwerp === 'blok' ? (
        <rect x="26" y="12" width="22" height="16" transform="rotate(22 37 20)" fill={ACCENT} opacity="0.8" />
      ) : (
        <g>
          <circle cx="40" cy="18" r="13" fill={vol ? ACCENT : 'none'} fillOpacity={vol ? 0.75 : 0} stroke={ACCENT} strokeWidth={vol ? 1.5 : 4} />
          {voorwerp.endsWith('Bol') && <ellipse cx="40" cy="18" rx="13" ry="4" fill="none" stroke="currentColor" strokeWidth="0.8" opacity="0.6" />}
        </g>
      )}
    </svg>
  )
}

function Bron({ aantal, afstand }: { aantal: number; afstand: number }) {
  const x0 = 14
  const xL = 30 + afstand * 32
  return (
    <svg viewBox="0 0 170 60" className="w-full max-w-[180px] text-slate-700 dark:text-slate-200" role="img" aria-label={`${aantal} bronnen op ${afstand} m`}>
      {Array.from({ length: Math.min(aantal, 10) }, (_, i) => <rect key={i} x={x0 + (i % 5) * 4} y={14 + Math.floor(i / 5) * 18} width="3" height="14" fill={ACCENT} />)}
      <line x1={x0 + 22} y1="30" x2={xL - 6} y2="30" stroke="currentColor" strokeDasharray="3 3" />
      <circle cx={xL} cy="30" r="6" fill="none" stroke="currentColor" strokeWidth="1.5" />
      <text x={(x0 + xL) / 2 + 10} y="56" fontSize="13" textAnchor="middle" fill="currentColor">{afstand} m</text>
    </svg>
  )
}

function Curve({ helling, afstandX }: { helling: number; afstandX: boolean }) {
  const plot: Plot = {
    soort: 'plot',
    x: afstandX ? { label: 'P', min: 0, max: 4 } : { label: 'V', min: 0, max: 4 },
    y: afstandX ? { label: 'V', min: 0, max: 4 } : { label: 'P', min: 0, max: 4 },
    lijnen: [{ punten: [[0, 0], [4, 4 * helling]] }],
  }
  return <PlotSvg plot={plot} klein />
}

export default function Figuur({ figuur, klein }: { figuur: F; klein?: boolean }) {
  switch (figuur.soort) {
    case 'plot':
      return <PlotSvg plot={figuur} klein={klein} />
    case 'snaar':
      return <Snaar {...figuur} />
    case 'ladingen':
      return <Ladingen ladingen={figuur.ladingen} />
    case 'buis':
      return <Buis diameters={figuur.diameters} label={figuur.label} />
    case 'rol':
      return <Rol voorwerp={figuur.voorwerp} />
    case 'bron':
      return <Bron aantal={figuur.aantal} afstand={figuur.afstand} />
    case 'curve':
      return <Curve helling={figuur.helling} afstandX={figuur.afstandX} />
  }
}
