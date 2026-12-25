// Alle grafieken en schema's van celbiologie, als eigen SVG. Werkt in licht en donker thema.
import Index from './Index'
import type { CelVisual, Compartimenten, GrafiekData } from '../types'
import { fmt } from '../basis'

const KLEUREN = ['#0d9488', '#e11d48', '#7c3aed', '#d97706', '#2563eb']
const AS = 'stroke-slate-500 dark:stroke-slate-400'
const TXT = 'fill-slate-700 dark:fill-slate-200'

function mooieTicks(min: number, max: number, n = 5) {
  const stap0 = (max - min) / n || 1
  const m = 10 ** Math.floor(Math.log10(stap0))
  const stap = [1, 2, 2.5, 5, 10].map((f) => f * m).find((s) => s >= stap0) ?? 10 * m
  const uit: number[] = []
  for (let t = Math.ceil(min / stap) * stap; t <= max + stap / 1000; t += stap) uit.push(Number(t.toPrecision(10)))
  return uit
}

function Grafiek({ g, klein }: { g: GrafiekData; klein?: boolean }) {
  const alle = g.reeksen.flatMap((r) => r.punten)
  const xs = alle.map((p) => p[0])
  const ys = alle.map((p) => p[1])
  const [x0, x1] = g.x ?? [Math.min(...xs), Math.max(...xs)]
  let [y0, y1] = g.y ?? [Math.min(0, ...ys), Math.max(...ys)]
  if (!g.y) {
    const marge = (y1 - y0 || 1) * 0.08
    y1 += marge
    if (y0 < 0) y0 -= marge
  }
  const W = 360
  const H = 240
  const L = 44
  const R = 12
  const T = 18
  const B = 36
  const X = (x: number) => L + ((x - x0) / (x1 - x0 || 1)) * (W - L - R)
  const Y = (y: number) => H - B - ((y - y0) / (y1 - y0 || 1)) * (H - T - B)
  const xT = g.xTicks ?? mooieTicks(x0, x1)
  const yT = g.yTicks ?? mooieTicks(y0, y1, 4)
  const nulX = x0 < 0 && x1 > 0 ? X(0) : L
  const nulY = y0 < 0 && y1 > 0 ? Y(0) : H - B
  const fs = klein ? 13 : 11
  return (
    <figure className={`mx-auto w-full ${klein ? "" : "max-w-lg"}`}>
      <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-label={`Grafiek van ${g.yLabel} tegen ${g.xLabel}`}>
        <line x1={L} x2={W - R} y1={nulY} y2={nulY} className={AS} />
        <line x1={nulX} x2={nulX} y1={T} y2={H - B} className={AS} />
        {xT.map((t) => (
          <g key={`x${t}`}>
            <line x1={X(t)} x2={X(t)} y1={nulY} y2={nulY + 4} className={AS} />
            <text x={X(t)} y={H - B + 14} textAnchor="middle" fontSize={fs} className={TXT}>{fmt(t)}</text>
          </g>
        ))}
        {yT.map((t) => (
          <g key={`y${t}`}>
            <line x1={L - 4} x2={L} y1={Y(t)} y2={Y(t)} className={AS} />
            <line x1={L} x2={W - R} y1={Y(t)} y2={Y(t)} className="stroke-slate-200 dark:stroke-slate-700" />
            <text x={L - 6} y={Y(t) + 4} textAnchor="end" fontSize={fs} className={TXT}>{fmt(t)}</text>
          </g>
        ))}
        {g.reeksen.map((r, i) => (
          <polyline key={r.naam} fill="none" stroke={KLEUREN[(r.kleur ?? i) % KLEUREN.length]} strokeWidth={2.5} strokeDasharray={r.streep ? '7 4' : undefined} strokeLinejoin="round" points={r.punten.map(([x, y]) => `${X(x)},${Y(Math.min(y1, Math.max(y0, y)))}`).join(' ')} />
        ))}
        {g.markeringen?.map((m) => (
          <g key={m.tekst}>
            <circle cx={X(m.x)} cy={Y(m.y)} r={4} className="fill-slate-900 dark:fill-white" />
            <text x={X(m.x)} y={Y(m.y) - 8} textAnchor="middle" fontSize={13} fontWeight="bold" className={TXT}>{m.tekst}</text>
          </g>
        ))}
        <text x={(L + W - R) / 2} y={H - 4} textAnchor="middle" fontSize={fs + 1} className={TXT}>{g.xLabel}</text>
        <text x={4} y={11} fontSize={fs + 1} className={TXT}>{g.yLabel}</text>
      </svg>
      {!g.zonderLegende && (
        <figcaption className="flex flex-wrap justify-center gap-x-3 text-xs">
          {g.reeksen.map((r, i) => (
            <span key={r.naam} className="flex items-center gap-1">
              <svg width="22" height="6" aria-hidden="true"><line x1="0" x2="22" y1="3" y2="3" stroke={KLEUREN[(r.kleur ?? i) % KLEUREN.length]} strokeWidth="3" strokeDasharray={r.streep ? '6 3' : undefined} /></svg>
              {r.naam}
            </span>
          ))}
        </figcaption>
      )}
    </figure>
  )
}

function Staven({ yLabel, groepen, reeksen }: { yLabel: string; groepen: { naam: string; waarden: number[] }[]; reeksen: string[] }) {
  const max = Math.max(100, ...groepen.flatMap((g) => g.waarden))
  return (
    <figure className="w-full space-y-2 rounded-lg border border-slate-200 p-3 text-xs dark:border-slate-700">
      <figcaption className="font-medium">{yLabel}</figcaption>
      {groepen.map((g) => (
        <div key={g.naam}>
          <p className="mb-0.5">{g.naam}</p>
          {g.waarden.map((w, i) => (
            <div key={i} className="flex items-center gap-2">
              <div className="h-3 rounded-sm" style={{ width: `${(w / max) * 85}%`, minWidth: 2, background: KLEUREN[i % KLEUREN.length] }} />
              <span className="tabular-nums">{fmt(w)}</span>
            </div>
          ))}
        </div>
      ))}
      {reeksen.length > 1 && (
        <p className="flex flex-wrap gap-3 pt-1">
          {reeksen.map((r, i) => (
            <span key={r} className="flex items-center gap-1"><span className="inline-block size-3 rounded-sm" style={{ background: KLEUREN[i % KLEUREN.length] }} />{r}</span>
          ))}
        </p>
      )}
    </figure>
  )
}

function Darrow({ voor, na }: { voor: Compartimenten; na?: Compartimenten }) {
  const alle = [voor, na ?? voor]
  const maxI = Math.max(...alle.map((c) => c.icv)) * 1.1
  const maxE = Math.max(...alle.map((c) => c.ecv)) * 1.1
  const maxO = Math.max(...alle.map((c) => c.osm)) * 1.15
  const W = 360
  const mid = 40 + (maxI / (maxI + maxE)) * 300
  const sx = 300 / (maxI + maxE)
  const H = 200
  const Y = (o: number) => H - 30 - (o / maxO) * (H - 50)
  const vak = (c: Compartimenten, streep: boolean) => (
    <g fill="none" stroke={streep ? KLEUREN[1] : KLEUREN[0]} strokeWidth={2} strokeDasharray={streep ? '6 4' : undefined}>
      <rect x={mid - c.icv * sx} y={Y(c.osm)} width={c.icv * sx} height={H - 30 - Y(c.osm)} />
      <rect x={mid} y={Y(c.osm)} width={c.ecv * sx} height={H - 30 - Y(c.osm)} />
    </g>
  )
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-label="Darrow-Yannet-diagram">
      <line x1={20} x2={W - 5} y1={H - 30} y2={H - 30} className={AS} />
      <line x1={mid} x2={mid} y1={10} y2={H - 30} className={AS} />
      {vak(voor, false)}
      {na && vak(na, true)}
      <text x={mid - 6} y={H - 12} textAnchor="end" fontSize={12} className={TXT}>ICV</text>
      <text x={mid + 6} y={H - 12} fontSize={12} className={TXT}>ECV</text>
      <text x={4} y={11} fontSize={11} className={TXT}>osmolariteit</text>
      <text x={W - 5} y={H - 2} textAnchor="end" fontSize={10} className={TXT}>volle lijn: vóór{na ? ' · stippellijn: na' : ''}</text>
    </svg>
  )
}

/** Membraaneiwit met genummerde segmenten en lussen; `nCyto` bepaalt waar het N-uiteinde ligt. */
function Topologie({ segmenten, nCyto, lusLabels }: { segmenten: number; nCyto: boolean; lusLabels?: Record<number, string> }) {
  const stap = 46
  const W = 60 + segmenten * stap
  const boven = 55 // exoplasmatisch
  const onder = 105 // cytosol
  let d = `M 14 ${nCyto ? onder + 30 : boven - 30}`
  const lussen: { x: number; y: number; nr: number }[] = []
  let cyto = nCyto
  for (let i = 0; i < segmenten; i++) {
    const x = 45 + i * stap
    const van = cyto ? onder : boven
    const naar = cyto ? boven : onder
    const boog = cyto ? van + 32 : van - 32
    d += i === 0 ? ` Q ${x - 16} ${van} ${x} ${van}` : ` C ${x - stap + 8} ${boog}, ${x - 8} ${boog}, ${x} ${van}`
    lussen.push({ x: i === 0 ? 18 : x - stap / 2, y: cyto ? onder + 40 : boven - 36, nr: i + 1 })
    d += ` L ${x} ${naar}`
    cyto = !cyto
  }
  const xl = 45 + (segmenten - 1) * stap
  const eindY = cyto ? onder + 30 : boven - 30
  d += ` Q ${xl + 4} ${eindY} ${xl + 30} ${eindY}`
  lussen.push({ x: xl + 18, y: cyto ? onder + 40 : boven - 36, nr: segmenten + 1 })
  return (
    <svg viewBox={`0 0 ${W} 170`} className="h-auto w-full" style={{ maxWidth: W * 1.4 }} role="img" aria-label={`Eiwit met ${segmenten} transmembraansegmenten`}>
      <rect x={0} y={boven} width={W} height={onder - boven} className="fill-amber-100 dark:fill-amber-900/40" />
      <text x={W - 4} y={12} textAnchor="end" fontSize={10} className={TXT}>exoplasma / lumen</text>
      <text x={W - 4} y={166} textAnchor="end" fontSize={10} className={TXT}>cytosol</text>
      <path d={d} fill="none" stroke={KLEUREN[0]} strokeWidth={4} strokeLinecap="round" />
      {Array.from({ length: segmenten }, (_, i) => (
        <text key={i} x={45 + i * stap + 11} y={(boven + onder) / 2 + 4} textAnchor="middle" fontSize={11} fontWeight="bold" className={TXT}>S{i + 1}</text>
      ))}
      <text x={12} y={(nCyto ? onder + 30 : boven - 30) - 5} fontSize={12} fontWeight="bold" className={TXT}>N</text>
      <text x={xl + 32} y={eindY + 4} fontSize={12} fontWeight="bold" className={TXT}>C</text>
      {lussen.map((l) => (
        <text key={l.nr} x={l.x} y={l.y} textAnchor="middle" fontSize={11} className="fill-teal-700 dark:fill-teal-300">{lusLabels?.[l.nr] ?? `(${l.nr})`}</text>
      ))}
    </svg>
  )
}

/** Cyclus van een P-type pomp met vier toestanden; X en Y zijn de te benoemen stappen. */
function E1E2({ x, y }: { x: string; y: string }) {
  const vak = (cx: number, cy: number, t: string) => (
    <g key={t}>
      <rect x={cx - 50} y={cy - 18} width={100} height={36} rx={8} className="fill-teal-50 stroke-teal-600 dark:fill-teal-900/40" />
      <text x={cx} y={cy + 5} textAnchor="middle" fontSize={13} fontWeight="bold" className={TXT}>{t}</text>
    </g>
  )
  const pijl = (a: [number, number], b: [number, number], t: string, tx: number, ty: number) => (
    <g key={t}>
      <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} className={AS} strokeWidth={2} markerEnd="url(#cbpijl)" />
      <text x={tx} y={ty} textAnchor="middle" fontSize={12} className="fill-rose-700 dark:fill-rose-300">{t}</text>
    </g>
  )
  return (
    <svg viewBox="0 0 360 220" className="mx-auto h-auto w-full max-w-md" role="img" aria-label="Pompcyclus E1-E2">
      <defs><marker id="cbpijl" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" className="fill-slate-500" /></marker></defs>
      {vak(80, 40, '1: E1')}
      {vak(280, 40, '2: E1·ATP·X')}
      {vak(280, 180, '3: E1~P·X')}
      {vak(80, 180, '4: E2–P')}
      {pijl([132, 40], [226, 40], '1→2: binding', 180, 30)}
      {pijl([280, 60], [280, 160], '2→3', 305, 113)}
      {pijl([228, 180], [134, 180], `3→4: ${y}`, 180, 200)}
      {pijl([80, 160], [80, 60], `4→1: ${x}`, 128, 113)}
    </svg>
  )
}

const MYOSINE: Record<string, string> = {
  rigor: 'vast aan actine, geen nucleotide (rigor)',
  atp: 'ATP gebonden, losgelaten van actine',
  adppi: 'ADP + Pi, kop gespannen (hoge energie), los',
  kracht: 'gebonden aan actine, Pi komt vrij → krachtslag',
}
function Dwarsbrug({ letters }: { letters: string[] }) {
  return (
    <ol className="grid grid-cols-2 gap-2 text-center text-xs">
      {letters.map((sleutel, i) => {
        const los = sleutel === 'atp' || sleutel === 'adppi'
        const hoek = sleutel === 'adppi' ? 35 : sleutel === 'atp' ? 0 : -35
        return (
          <li key={i} className="rounded-lg border border-slate-200 p-2 dark:border-slate-700">
            <svg viewBox="0 0 120 80" className="mx-auto h-20" aria-hidden="true">
              <line x1="5" x2="115" y1="12" y2="12" stroke={KLEUREN[3]} strokeWidth="7" strokeDasharray="9 2" />
              <line x1="5" x2="115" y1="70" y2="70" stroke={KLEUREN[2]} strokeWidth="9" />
              <g transform={`rotate(${hoek} 60 68)`}>
                <line x1="60" x2="60" y1="68" y2={los ? 32 : 24} stroke={KLEUREN[0]} strokeWidth="5" />
                <ellipse cx="60" cy={los ? 28 : 21} rx="12" ry="8" fill={KLEUREN[0]} />
              </g>
              <text x="108" y="45" fontSize="11" textAnchor="end" className={TXT}>{sleutel === 'atp' ? 'ATP' : sleutel === 'adppi' ? 'ADP·Pi' : sleutel === 'kracht' ? 'ADP' : ''}</text>
            </svg>
            <p className="font-bold">{'PQRS'[i]}</p>
          </li>
        )
      })}
    </ol>
  )
}
export const MYOSINE_TOESTANDEN = MYOSINE

function Kinesine({ letters }: { letters: [string, string, string, string] }) {
  const merk = (x: number, y: number, t: string) => (
    <g>
      <circle cx={x} cy={y} r={11} className="fill-white stroke-slate-700 dark:fill-slate-800 dark:stroke-slate-200" />
      <text x={x} y={y + 4} textAnchor="middle" fontSize={12} fontWeight="bold" className={TXT}>{t}</text>
    </g>
  )
  return (
    <svg viewBox="0 0 300 220" className="mx-auto h-auto w-full max-w-xs" role="img" aria-label="Schema van kinesine met vier letters">
      {Array.from({ length: 14 }, (_, i) => <circle key={i} cx={20 + i * 20} cy={196} r={11} fill={i % 2 ? '#64748b' : '#94a3b8'} />)}
      <ellipse cx={100} cy={165} rx={26} ry={18} fill={KLEUREN[0]} />
      <ellipse cx={170} cy={165} rx={26} ry={18} fill={KLEUREN[0]} />
      <path d="M100 150 C110 120 135 130 135 95 L135 70" fill="none" stroke={KLEUREN[2]} strokeWidth={6} />
      <path d="M170 150 C160 120 145 130 145 95 L145 70" fill="none" stroke={KLEUREN[2]} strokeWidth={6} />
      <path d="M135 70 q -20 -10 -18 -25 M145 70 q 20 -10 18 -25" fill="none" stroke={KLEUREN[3]} strokeWidth={8} strokeLinecap="round" />
      <circle cx={140} cy={28} r={24} className="fill-rose-200 stroke-rose-500 dark:fill-rose-900/60" />
      {merk(65, 160, letters[0])}
      {merk(112, 105, letters[1])}
      {merk(185, 62, letters[2])}
      {merk(180, 22, letters[3])}
      <text x={6} y={218} fontSize={11} className={TXT}>(−)</text>
      <text x={280} y={218} fontSize={11} className={TXT}>(+)</text>
    </svg>
  )
}

/** Sarcomeer; `merken` benoemen (in volgorde) de Z-lijn, I-band, A-band, H-zone en M-lijn. */
function Sarcomeer({ merken }: { merken: string[] }) {
  return (
    <svg viewBox="0 0 360 150" className="h-auto w-full" role="img" aria-label="Schema van een sarcomeer">
      {[30, 330].map((x) => <path key={x} d={`M${x} 25 l8 10 l-16 10 l16 10 l-16 10 l16 10 l-16 10 l8 10`} fill="none" className="stroke-slate-800 dark:stroke-slate-100" strokeWidth={3} />)}
      {[40, 60, 80, 100].map((y) => (
        <g key={y}>
          <line x1={30} x2={140} y1={y} y2={y} stroke={KLEUREN[3]} strokeWidth={3} />
          <line x1={220} x2={330} y1={y} y2={y} stroke={KLEUREN[3]} strokeWidth={3} />
        </g>
      ))}
      {[50, 70, 90].map((y) => <line key={y} x1={100} x2={260} y1={y} y2={y} stroke={KLEUREN[2]} strokeWidth={8} strokeLinecap="round" />)}
      <line x1={180} x2={180} y1={40} y2={100} className="stroke-slate-500" strokeWidth={2} strokeDasharray="3 3" />
      {[
        [30, 16, merken[0]],
        [65, 125, merken[1]],
        [180, 142, merken[2]],
        [180, 125, merken[3]],
        [180, 28, merken[4]],
      ].map(([x, y, t], i) => t && <text key={i} x={x as number} y={y as number} textAnchor="middle" fontSize={13} fontWeight="bold" className={TXT}>{t}</text>)}
      {merken[1] && <path d="M32 112 H98" className={AS} />}
      {merken[2] && <path d="M100 133 H260" className={AS} />}
      {merken[3] && <path d="M140 115 H220" className={AS} />}
    </svg>
  )
}

function Axoneem({ cellen }: { cellen: { label: string; buiten: boolean; binnen: boolean }[] }) {
  return (
    <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
      {cellen.map((c) => (
        <figure key={c.label} className="text-center text-xs">
          <svg viewBox="-60 -60 120 120" className="mx-auto h-28" aria-label={`Doorsnede ${c.label}`}>
            <circle r={55} fill="none" className={AS} />
            {Array.from({ length: 9 }, (_, i) => (
              <g key={i} transform={`rotate(${i * 40})`}>
                <circle cx={0} cy={-40} r={6.5} fill={KLEUREN[0]} />
                <circle cx={11} cy={-40} r={5} fill="none" stroke={KLEUREN[0]} strokeWidth={2} />
                {c.buiten && <path d="M3 -46 q 6 -9 14 -4" fill="none" stroke={KLEUREN[1]} strokeWidth={2.5} />}
                {c.binnen && <path d="M3 -34 q 6 9 14 4" fill="none" stroke={KLEUREN[2]} strokeWidth={2.5} />}
              </g>
            ))}
            <circle cx={-7} r={6.5} fill={KLEUREN[0]} />
            <circle cx={7} r={6.5} fill={KLEUREN[0]} />
          </svg>
          <figcaption className="font-bold">{c.label}</figcaption>
        </figure>
      ))}
    </div>
  )
}

/** Getekende "microscoopbeelden": schematisch, geen echte foto's. */
function Foto({ variant }: { variant: string }) {
  const kern = <ellipse cx={110} cy={95} rx={34} ry={28} fill="#1d4ed8" opacity={0.85} />
  const vezels = (kleur: string, vanaf: [number, number]) =>
    Array.from({ length: 22 }, (_, i) => {
      const a = (i / 22) * Math.PI * 2
      return <path key={i} d={`M${vanaf[0]} ${vanaf[1]} Q ${vanaf[0] + 50 * Math.cos(a + 0.4)} ${vanaf[1] + 40 * Math.sin(a + 0.4)} ${vanaf[0] + 110 * Math.cos(a)} ${vanaf[1] + 80 * Math.sin(a)}`} fill="none" stroke={kleur} strokeWidth={1.2} opacity={0.8} />
    })
  return (
    <figure className="mx-auto max-w-sm">
      <svg viewBox="0 0 260 180" className="h-auto w-full rounded-lg bg-black" role="img" aria-label="Schematisch fluorescentiebeeld">
        {variant === 'golgi' && (
          <>
            <ellipse cx={130} cy={90} rx={115} ry={78} fill="#111827" />
            {kern}
            {[0, 8, 16, 24].map((d) => <path key={d} d={`M${140 + d} ${58 - d / 3} q ${30} ${32} ${-2} ${66 + d / 2}`} fill="none" stroke="#22c55e" strokeWidth={5} strokeLinecap="round" strokeDasharray="22 3" />)}
          </>
        )}
        {variant === 'mtoc' && (
          <>
            {vezels('#22c55e', [152, 80])}
            {kern}
            <circle cx={152} cy={80} r={7} fill="#fde047" />
          </>
        )}
        {variant === 'er' && (
          <>
            {kern}
            {Array.from({ length: 70 }, (_, i) => <circle key={i} cx={110 + (46 + (i % 5) * 12) * Math.cos(i * 0.7)} cy={95 + (38 + (i % 4) * 9) * Math.sin(i * 0.7)} r={6} fill="none" stroke="#ef4444" strokeWidth={1.3} />)}
            {[0, 7, 14].map((d) => <path key={d} d={`M${160 + d} 66 q 22 28 -2 56`} fill="none" stroke="#22c55e" strokeWidth={4} />)}
          </>
        )}
        {variant === 'stressvezels' && (
          <>
            <ellipse cx={130} cy={90} rx={118} ry={75} fill="#111827" />
            {Array.from({ length: 14 }, (_, i) => <line key={i} x1={25 + i * 3} y1={45 + i * 7} x2={225 - i * 2} y2={22 + i * 10} stroke="#ef4444" strokeWidth={2} />)}
            {kern}
          </>
        )}
        {variant === 'groeiconus' && (
          <>
            <path d="M0 95 L110 95" stroke="#22c55e" strokeWidth={16} />
            <path d="M105 80 Q150 40 175 70 Q200 95 175 125 Q145 150 105 110 Z" fill="#14532d" />
            {[95, 94, 96, 93].map((y, i) => <path key={i} d={`M100 ${y} q 30 ${(i - 1.5) * 14} 55 ${(i - 1.5) * 26}`} fill="none" stroke="#22c55e" strokeWidth={3} />)}
            {Array.from({ length: 11 }, (_, i) => {
              const a = -1.4 + i * 0.28
              return <line key={i} x1={150 + 28 * Math.cos(a)} y1={95 + 32 * Math.sin(a)} x2={150 + 85 * Math.cos(a)} y2={95 + 75 * Math.sin(a)} stroke="#ef4444" strokeWidth={2.5} />
            })}
          </>
        )}
        {variant === 'lamellipodium' && (
          <>
            <path d="M40 90 Q70 30 160 25 Q240 40 235 90 Q240 140 160 155 Q70 150 40 90 Z" fill="#111827" />
            <path d="M160 25 Q240 40 235 90 Q240 140 160 155" fill="none" stroke="#ef4444" strokeWidth={13} opacity={0.9} />
            {kern}
          </>
        )}
      </svg>
      <figcaption className="text-center text-xs text-slate-500">Schematische tekening van een fluorescentiebeeld</figcaption>
    </figure>
  )
}

function Epitheel({ stof, plaatsen, lumen, cel, bloed }: { stof: string; plaatsen: [string, string, string, string]; lumen: string; cel: string; bloed: string }) {
  const punt = (x: number, y: number, t: string) => (
    <g>
      <circle cx={x} cy={y} r={12} className="fill-teal-600" />
      <text x={x} y={y + 4} textAnchor="middle" fontSize={12} fontWeight="bold" fill="#fff">{t}</text>
    </g>
  )
  return (
    <svg viewBox="0 0 360 150" className="h-auto w-full" role="img" aria-label={`Epitheelcel, transport van ${stof}`}>
      <rect x={100} y={15} width={160} height={120} rx={10} className="fill-amber-50 stroke-amber-600 dark:fill-amber-900/30" strokeWidth={2} />
      <text x={50} y={20} textAnchor="middle" fontSize={11} className={TXT}>{lumen}</text>
      <text x={180} y={80} textAnchor="middle" fontSize={11} className={TXT}>{cel}</text>
      <text x={312} y={20} textAnchor="middle" fontSize={11} className={TXT}>{bloed}</text>
      {punt(100, 50, plaatsen[0])}
      {punt(100, 105, plaatsen[1])}
      {punt(260, 50, plaatsen[2])}
      {punt(260, 105, plaatsen[3])}
      <text x={50} y={80} textAnchor="middle" fontSize={11} className={TXT}>apicaal →</text>
      <text x={312} y={80} textAnchor="middle" fontSize={11} className={TXT}>← basolateraal</text>
    </svg>
  )
}

export default function CelVisueel({ visual: v, klein }: { visual: CelVisual; klein?: boolean }) {
  switch (v.soort) {
    case 'grafiek':
      return <Grafiek g={v} klein={klein} />
    case 'panelen':
      return (
        <div className="grid grid-cols-2 gap-2">
          {v.panelen.map((p) => (
            <div key={p.label} className="rounded-lg border border-slate-200 p-1 dark:border-slate-700">
              <p className="px-1 text-sm font-bold">{p.label}</p>
              <CelVisueel visual={p.visual} klein />
            </div>
          ))}
        </div>
      )
    case 'staven':
      return <Staven {...v} />
    case 'darrow':
      return <Darrow voor={v.voor} na={v.na} />
    case 'topologie':
      return <div className="overflow-x-auto"><Topologie {...v} /></div>
    case 'e1e2':
      return <E1E2 {...v} />
    case 'dwarsbrug':
      return <Dwarsbrug letters={v.letters} />
    case 'kinesine':
      return <Kinesine letters={v.letters} />
    case 'sarcomeer':
      return <Sarcomeer merken={v.merken} />
    case 'axoneem':
      return <Axoneem cellen={v.cellen} />
    case 'foto':
      return <Foto variant={v.variant} />
    case 'epitheel':
      return <Epitheel {...v} />
    case 'tabel':
      return (
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-sm">
            <tbody>
              {v.rijen.map((r, i) => (
                <tr key={i} className={i === 0 ? 'bg-slate-100 font-semibold dark:bg-slate-800' : ''}>
                  {r.map((c, j) => <td key={j} className="border border-slate-300 px-2 py-1 dark:border-slate-600"><Index t={c} /></td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )
  }
}
