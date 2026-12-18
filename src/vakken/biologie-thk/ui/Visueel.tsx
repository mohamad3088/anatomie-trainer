// Eigen SVG-tekeningen (fase 3): grafieken uit gen/visueel.ts, structuurformules, embryostadia, het hart en de
// O₂-verkenner met schuifjes. Kleuren volgen het thema (currentColor, accent = teal-klassen = blauw).
import { useId, useState, type ReactNode } from 'react'
import { O2_X, O2_Y, P50_NORMAAL, o2Lijn, p50Van, verzadiging, type MoleculeId, type Paneel, type Punt, type Stadium, type Visueel as V } from '../gen/visueel'

const KLEUR = ['stroke-teal-600 dark:stroke-teal-400', 'stroke-rose-500', 'stroke-slate-500 dark:stroke-slate-400', 'stroke-amber-500']
const TEKST = 'fill-slate-600 dark:fill-slate-300'

// ---------- grafieken ----------
function GrafiekPaneel({ p }: { p: Paneel }) {
  const W = 320, H = 190, L = 46, R = 10, T = 14, B = p.x.label ? 34 : 26
  const sx = (x: number) => L + ((x - p.x.min) / (p.x.max - p.x.min)) * (W - L - R)
  const sy = (y: number) => T + (1 - (y - p.y.min) / (p.y.max - p.y.min)) * (H - T - B)
  const pad = (pts: Punt[]) => pts.map(([x, y]) => `${sx(x).toFixed(1)},${sy(Math.max(p.y.min, Math.min(p.y.max, y))).toFixed(1)}`).join(' ')
  const metLabel = p.lijnen.filter((l) => l.label)
  return (
    <figure className="min-w-0">
      {p.titel && <figcaption className="mb-0.5 text-center text-xs font-semibold text-slate-700 dark:text-slate-200">{p.titel}</figcaption>}
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label={p.titel ?? 'grafiek'}>
        <line x1={L} y1={T} x2={L} y2={H - B} className="stroke-slate-400" strokeWidth={1} />
        <line x1={L} y1={H - B} x2={W - R} y2={H - B} className="stroke-slate-400" strokeWidth={1} />
        {p.y.ticks?.map((t) => (
          <g key={`y${t.v}`}>
            <line x1={L - 3} x2={L} y1={sy(t.v)} y2={sy(t.v)} className="stroke-slate-400" />
            <text x={L - 5} y={sy(t.v) + 3} textAnchor="end" fontSize={9} className={TEKST}>{t.t.replace('-', '−')}</text>
          </g>
        ))}
        {p.x.ticks?.map((t) => (
          <g key={`x${t.v}`}>
            <line x1={sx(t.v)} x2={sx(t.v)} y1={H - B} y2={H - B + 3} className="stroke-slate-400" />
            <text x={sx(t.v)} y={H - B + 12} textAnchor="middle" fontSize={8.5} className={TEKST}>{t.t}</text>
          </g>
        ))}
        <text x={10} y={(T + H - B) / 2} fontSize={9} textAnchor="middle" transform={`rotate(-90 10 ${(T + H - B) / 2})`} className={TEKST}>{p.y.label}</text>
        {p.x.label && <text x={(L + W - R) / 2} y={H - 4} fontSize={9} textAnchor="middle" className={TEKST}>{p.x.label}</text>}
        {p.hlijnen?.map((h) => (
          <g key={`h${h.y}`}>
            <line x1={L} x2={W - R} y1={sy(h.y)} y2={sy(h.y)} className="stroke-slate-400" strokeDasharray="3 3" />
            <text x={W - R - 2} y={sy(h.y) - 3} textAnchor="end" fontSize={8.5} className={TEKST}>{h.label}</text>
          </g>
        ))}
        {p.vlijnen?.map((v) => (
          <g key={`v${v.x}`}>
            <line x1={sx(v.x)} x2={sx(v.x)} y1={T} y2={H - B} className="stroke-slate-400" strokeDasharray="2 3" />
            <text x={sx(v.x) + 3} y={T + 8} fontSize={8.5} className={TEKST}>{v.label}</text>
          </g>
        ))}
        {p.lijnen.map((l, i) => (
          <polyline key={i} points={pad(l.punten)} fill="none" strokeWidth={2} strokeLinejoin="round" strokeDasharray={l.stip ? '5 4' : undefined} className={KLEUR[l.kleur ?? 0]} />
        ))}
      </svg>
      {metLabel.length > 0 && (
        <div className="mt-0.5 flex flex-wrap justify-center gap-x-3 gap-y-0.5 text-xs text-slate-600 dark:text-slate-300">
          {metLabel.map((l) => (
            <span key={l.label} className="inline-flex items-center gap-1">
              <svg width="22" height="8" aria-hidden><line x1="1" y1="4" x2="21" y2="4" strokeWidth={2.5} strokeDasharray={l.stip ? '4 3' : undefined} className={KLEUR[l.kleur ?? 0]} /></svg>
              {l.label}
            </span>
          ))}
        </div>
      )}
    </figure>
  )
}

// ---------- moleculen ----------
type P = [number, number]
const poly = (pts: P[]) => pts.map((p) => p.map((v) => v.toFixed(1)).join(',')).join(' ')
const Ring = ({ pts, aromatisch }: { pts: P[]; aromatisch?: boolean }) => {
  const cx = pts.reduce((s, p) => s + p[0], 0) / pts.length, cy = pts.reduce((s, p) => s + p[1], 0) / pts.length
  return (
    <g>
      <polygon points={poly(pts)} fill="none" />
      {aromatisch && <circle cx={cx} cy={cy} r={9} fill="none" />}
    </g>
  )
}
const At = ({ x, y, t, anker = 'middle' }: { x: number; y: number; t: string; anker?: 'start' | 'middle' | 'end' }) => (
  <text x={x} y={y + 4} textAnchor={anker} fontSize={12} stroke="none" className="fill-slate-800 dark:fill-slate-100" style={{ paintOrder: 'stroke' }}>{t}</text>
)
const zigzag = (x: number, y: number, n: number, stap = 14, op = 7): string => Array.from({ length: n + 1 }, (_, i) => `${x + i * stap},${y + (i % 2 ? -op : op) * 0.5}`).join(' ')

function Molecule({ id }: { id: MoleculeId }) {
  const lijn = 'stroke-slate-800 dark:stroke-slate-100'
  let inhoud: ReactNode
  if (id === 'steroid') {
    const hex = (cx: number, cy: number): P[] => [[cx, cy - 20], [cx + 17.3, cy - 10], [cx + 17.3, cy + 10], [cx, cy + 20], [cx - 17.3, cy + 10], [cx - 17.3, cy - 10]]
    const D: P[] = [[139.2, 70], [158.3, 63.8], [170, 80], [158.3, 96.2], [139.2, 90]]
    inhoud = (
      <g transform="translate(20 10)">
        <Ring pts={hex(70, 110)} /><Ring pts={hex(104.6, 110)} /><Ring pts={hex(121.9, 80)} /><Ring pts={D} />
        <line x1={52.7} y1={120} x2={38} y2={128} /><At x={26} y={129} t="HO" />
        <polyline points="170,80 186,72 200,80 216,72" fill="none" />
        <line x1={121.9} y1={100} x2={121.9} y2={114} /><line x1={139.2} y1={70} x2={139.2} y2={56} />
      </g>
    )
  } else if (id === 'schildklier') {
    const hex = (cx: number, cy: number): P[] => [[cx - 20, cy], [cx - 10, cy - 17.3], [cx + 10, cy - 17.3], [cx + 20, cy], [cx + 10, cy + 17.3], [cx - 10, cy + 17.3]]
    inhoud = (
      <g transform="translate(10 0)">
        <Ring pts={hex(70, 90)} aromatisch /><Ring pts={hex(146, 90)} aromatisch />
        <line x1={50} y1={90} x2={34} y2={90} /><At x={30} y={90} t="HO" anker="end" />
        <line x1={90} y1={90} x2={102} y2={90} /><At x={108} y={90} t="O" /><line x1={114} y1={90} x2={126} y2={90} />
        {([[60, 72.7, -1], [60, 107.3, 1], [136, 72.7, -1], [136, 107.3, 1]] as const).map(([x, y, r], i) => (
          <g key={i}><line x1={x} y1={y} x2={x} y2={y + r * 13} /><At x={x} y={y + r * 21} t="I" /></g>
        ))}
        <line x1={166} y1={90} x2={178} y2={90} />
        <At x={180} y={90} t="CH₂–CH–COOH" anker="start" />
        <line x1={219} y1={97} x2={219} y2={110} /><At x={219} y={119} t="NH₂" />
      </g>
    )
  } else if (id === 'aminozuur') {
    inhoud = (
      <g>
        <At x={70} y={90} t="H₂N" /><line x1={84} y1={90} x2={110} y2={90} />
        <At x={120} y={90} t="C" /><line x1={130} y1={90} x2={156} y2={90} />
        <At x={170} y={90} t="C" /><line x1={170} y1={82} x2={170} y2={60} /><line x1={174} y1={82} x2={174} y2={60} /><At x={172} y={52} t="O" />
        <line x1={180} y1={90} x2={204} y2={90} /><At x={214} y={90} t="OH" />
        <line x1={120} y1={82} x2={120} y2={62} /><At x={120} y={54} t="H" />
        <line x1={120} y1={98} x2={120} y2={118} /><At x={120} y={128} t="R" />
      </g>
    )
  } else if (id === 'nucleotide') {
    const wit = 'fill-white dark:fill-slate-900'
    const ring: P[] = [[175, 60], [205, 82], [193, 118], [157, 118], [145, 82]]
    const base: P[] = [[230, 82], [250, 70], [270, 82], [270, 106], [250, 118], [230, 106]]
    inhoud = (
      <g>
        <At x={22} y={95} t="⁻O" anker="end" /><line x1={24} y1={95} x2={38} y2={95} />
        <circle cx={50} cy={95} r={12} fill="none" /><At x={50} y={95} t="P" />
        <line x1={48} y1={83} x2={48} y2={68} /><line x1={52} y1={83} x2={52} y2={68} /><At x={50} y={60} t="O" />
        <line x1={50} y1={107} x2={50} y2={120} /><At x={50} y={130} t="O⁻" />
        <line x1={62} y1={95} x2={74} y2={95} /><At x={80} y={95} t="O" /><line x1={86} y1={95} x2={98} y2={95} />
        <At x={114} y={95} t="CH₂" /><line x1={128} y1={92} x2={145} y2={82} />
        <polygon points={poly(ring)} fill="none" />
        <circle cx={175} cy={60} r={7} className={wit} /><At x={175} y={60} t="O" />
        <line x1={157} y1={118} x2={157} y2={138} /><At x={157} y={147} t="OH" />
        <line x1={193} y1={118} x2={193} y2={138} /><At x={193} y={147} t="OH" />
        <line x1={205} y1={82} x2={230} y2={82} />
        <polygon points={poly(base)} fill="none" />
        {[base[0], base[2]].map((q, i) => <g key={i}><circle cx={q[0]} cy={q[1]} r={7} className={wit} /><At x={q[0]} y={q[1]} t="N" /></g>)}
      </g>
    )
  } else if (id === 'monosacharide') {
    const wit = 'fill-white dark:fill-slate-900'
    const S: P[] = [[160, 55], [200, 75], [200, 115], [160, 135], [120, 115], [120, 75]]
    inhoud = (
      <g>
        <polygon points={poly(S)} fill="none" />
        <circle cx={160} cy={55} r={7} className={wit} /><At x={160} y={55} t="O" />
        <line x1={200} y1={75} x2={224} y2={75} /><At x={236} y={75} t="OH" />
        <line x1={200} y1={115} x2={200} y2={138} /><At x={200} y={148} t="OH" />
        <line x1={160} y1={135} x2={160} y2={158} /><At x={160} y={168} t="OH" />
        <line x1={120} y1={115} x2={96} y2={115} /><At x={84} y={115} t="HO" />
        <line x1={120} y1={75} x2={120} y2={50} /><At x={120} y={40} t="CH₂OH" />
      </g>
    )
  } else {
    const fosfo = id === 'fosfolipide'
    const ketens = fosfo ? [0, 1] : [0, 1, 2]
    inhoud = (
      <g>
        {[0, 1, 2].map((i) => <At key={i} x={44} y={50 + i * 45} t={i === 1 ? 'HC' : 'H₂C'} />)}
        <line x1={44} y1={58} x2={44} y2={86} /><line x1={44} y1={103} x2={44} y2={131} />
        {ketens.map((i) => (
          <g key={i}>
            <line x1={58} y1={50 + i * 45} x2={70} y2={50 + i * 45} /><At x={76} y={50 + i * 45} t="O" /><line x1={82} y1={50 + i * 45} x2={94} y2={50 + i * 45} />
            <At x={100} y={50 + i * 45} t="C" /><line x1={98} y1={42 + i * 45} x2={98} y2={30 + i * 45} /><line x1={102} y1={42 + i * 45} x2={102} y2={30 + i * 45} /><At x={100} y={23 + i * 45} t="O" />
            <polyline points={zigzag(106, 50 + i * 45, 12)} fill="none" />
          </g>
        ))}
        {fosfo && (
          <g>
            <line x1={58} y1={140} x2={70} y2={140} /><At x={76} y={140} t="O" /><line x1={82} y1={140} x2={94} y2={140} />
            <circle cx={104} cy={140} r={11} fill="none" /><At x={104} y={140} t="P" />
            <line x1={115} y1={140} x2={128} y2={140} /><At x={134} y={140} t="O" /><line x1={140} y1={140} x2={152} y2={140} />
            <At x={156} y={140} t="CH₂–CH₂–N⁺(CH₃)₃" anker="start" />
            <line x1={104} y1={151} x2={104} y2={162} /><At x={104} y={170} t="O⁻" />
          </g>
        )}
      </g>
    )
  }
  return (
    <svg viewBox="0 0 300 190" className="mx-auto w-full max-w-md" role="img" aria-label="structuurformule">
      <g className={lijn} strokeWidth={1.6} strokeLinejoin="round" strokeLinecap="round" fill="none">{inhoud}</g>
    </svg>
  )
}

// ---------- embryo ----------
function Embryo({ stadium, nadruk }: { stadium: Stadium; nadruk?: 'icm' | 'trofoblast' }) {
  const c = 'fill-slate-100 stroke-slate-500 dark:fill-slate-800 dark:stroke-slate-400'
  const cellen: [number, number, number][] =
    stadium === 'zygote' ? [[0, 0, 52]]
      : stadium === 'twee' ? [[-27, 0, 27], [27, 0, 27]]
        : stadium === 'vier' ? [[-24, -24, 23], [24, -24, 23], [-24, 24, 23], [24, 24, 23]]
          : stadium === 'acht' ? Array.from({ length: 8 }, (_, i) => [Math.cos((i * Math.PI) / 4) * 32, Math.sin((i * Math.PI) / 4) * 32, 19] as [number, number, number])
            : stadium === 'morula' ? [[0, 0, 13], ...Array.from({ length: 6 }, (_, i) => [Math.cos((i * Math.PI) / 3) * 24, Math.sin((i * Math.PI) / 3) * 24, 12] as [number, number, number]), ...Array.from({ length: 9 }, (_, i) => [Math.cos((i * 2 * Math.PI) / 9 + 0.3) * 44, Math.sin((i * 2 * Math.PI) / 9 + 0.3) * 44, 12] as [number, number, number])]
              : []
  return (
    <svg viewBox="-80 -80 160 160" className="mx-auto w-full max-w-[220px]" role="img" aria-label="embryo">
      {stadium !== 'blastocyst' && <circle r={66} className="fill-none stroke-slate-400" strokeWidth={5} opacity={0.5} />}
      {cellen.map(([x, y, r], i) => (
        <g key={i}>
          <circle cx={x} cy={y} r={r} className={c} strokeWidth={1.2} />
          <circle cx={x} cy={y} r={Math.max(3, r * 0.22)} className="fill-slate-400 dark:fill-slate-500" />
        </g>
      ))}
      {stadium === 'blastocyst' && (
        <g>
          <circle r={68} className="fill-sky-50 stroke-slate-500 dark:fill-slate-900 dark:stroke-slate-400" strokeWidth={9} opacity={nadruk === 'trofoblast' ? 1 : 0.9} />
          {Array.from({ length: 18 }, (_, i) => <circle key={i} cx={Math.cos((i * Math.PI) / 9) * 68} cy={Math.sin((i * Math.PI) / 9) * 68} r={2} className="fill-slate-700 dark:fill-slate-300" />)}
          {[[-18, -44], [0, -48], [18, -44], [-9, -32], [9, -32], [-26, -32], [26, -32], [0, -22]].map(([x, y], i) => (
            <circle key={`i${i}`} cx={x} cy={y} r={10} className={nadruk === 'icm' ? 'fill-teal-200 stroke-teal-700 dark:fill-teal-700 dark:stroke-teal-300' : c} strokeWidth={1.2} />
          ))}
          {nadruk === 'icm' && <g><line x1={40} y1={20} x2={18} y2={-24} className="stroke-teal-700 dark:stroke-teal-300" strokeWidth={1.5} /><circle cx={40} cy={20} r={2.5} className="fill-teal-700 dark:fill-teal-300" /></g>}
        </g>
      )}
    </svg>
  )
}

// ---------- hart ----------
function Hart({ nadruk }: { nadruk?: 'mitralis' }) {
  const wand = 'fill-rose-50 stroke-slate-600 dark:fill-slate-800 dark:stroke-slate-300'
  const klep = (x: number, accent: boolean) => <line x1={x - 22} y1={92} x2={x + 22} y2={92} strokeWidth={5} strokeLinecap="round" className={accent ? 'stroke-teal-600 dark:stroke-teal-400' : 'stroke-slate-500'} />
  return (
    <svg viewBox="0 0 320 230" className="mx-auto w-full max-w-md" role="img" aria-label="schema van het hart">
      <rect x={40} y={40} width={110} height={50} rx={14} className={wand} strokeWidth={2} />
      <rect x={170} y={40} width={110} height={50} rx={14} className={wand} strokeWidth={2} />
      <path d="M40 96 h110 v84 q-40 30 -110 -10 z" className={wand} strokeWidth={2} />
      <path d="M170 96 h110 v74 q-50 50 -110 10 z" className={wand} strokeWidth={3} />
      {klep(95, false)}
      {klep(225, nadruk === 'mitralis')}
      {[['rechter atrium', 95, 69], ['linker atrium', 225, 69], ['rechter ventrikel', 95, 140], ['linker ventrikel', 225, 140]].map(([t, x, y]) => (
        <text key={t as string} x={x as number} y={y as number} textAnchor="middle" fontSize={11} className={TEKST}>{t}</text>
      ))}
      <text x={95} y={110} textAnchor="middle" fontSize={9} className={TEKST}>tricuspidalisklep</text>
      <text x={225} y={110} textAnchor="middle" fontSize={10} fontWeight={nadruk === 'mitralis' ? 700 : 400} className={nadruk === 'mitralis' ? 'fill-teal-700 dark:fill-teal-300' : TEKST}>mitralisklep</text>
      <text x={160} y={22} textAnchor="middle" fontSize={9} className={TEKST}>rechts en links vanuit de patiënt</text>
    </svg>
  )
}

export default function Visueel({ v }: { v: V }) {
  if (v.soort === 'grafiek')
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-2 dark:border-slate-700 dark:bg-slate-950">
        <div className={`grid gap-3 ${v.panelen.length === 1 ? '' : v.panelen.length === 3 ? 'sm:grid-cols-3' : 'sm:grid-cols-2'}`}>{v.panelen.map((p, i) => <GrafiekPaneel key={i} p={p} />)}</div>
        {v.onderschrift && <p className="mt-1 text-xs text-slate-500">{v.onderschrift}</p>}
      </div>
    )
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-3 dark:border-slate-700 dark:bg-slate-950">
      {v.soort === 'molecule' ? <Molecule id={v.id} /> : v.soort === 'embryo' ? <Embryo stadium={v.stadium} nadruk={v.nadruk} /> : <Hart nadruk={v.nadruk} />}
    </div>
  )
}

/** O₂-dissociatie met schuifjes voor pH, CO₂ en temperatuur (schematisch: alleen de richting komt uit H8). */
export function O2Verkenner() {
  const [ph, setPh] = useState(7.4)
  const [co2, setCo2] = useState(40)
  const [temp, setTemp] = useState(37)
  const id = useId()
  const p50 = Math.max(10, Math.min(50, p50Van({ ph, co2, temp })))
  const richting = Math.abs(p50 - P50_NORMAAL) < 0.5 ? 'niet verschoven' : p50 > P50_NORMAAL ? 'naar rechts: meer O₂-afgifte bij dezelfde PO₂' : 'naar links: hogere affiniteit, minder afgifte'
  const afgifte = (q: number) => Math.round(verzadiging(100, q) - verzadiging(40, q))
  const schuif = (label: string, waarde: number, zet: (n: number) => void, min: number, max: number, stap: number, eenheid: string) => (
    <label className="block text-sm" htmlFor={`${id}${label}`}>
      <span className="flex justify-between"><span>{label}</span><span className="tabular-nums font-medium">{waarde.toFixed(stap < 1 ? 2 : 0).replace('.', ',')} {eenheid}</span></span>
      <input id={`${id}${label}`} type="range" className="w-full" min={min} max={max} step={stap} value={waarde} onChange={(e) => zet(Number(e.target.value))} />
    </label>
  )
  return (
    <div className="space-y-2 rounded-xl border border-slate-200 p-3 dark:border-slate-700">
      <p className="text-sm font-semibold">Probeer zelf: verschuif de curve</p>
      <GrafiekPaneel p={{ x: O2_X, y: O2_Y, lijnen: [o2Lijn(P50_NORMAAL, { stip: true, kleur: 2, label: 'normaal (pH 7,4, 37 °C)' }), o2Lijn(p50, { label: 'nu' })], vlijnen: [{ x: 40, label: 'weefsel' }, { x: 100, label: 'long' }] }} />
      <div className="grid gap-2 sm:grid-cols-3">
        {schuif('pH', ph, setPh, 7.0, 7.8, 0.05, '')}
        {schuif('CO₂', co2, setCo2, 20, 80, 5, 'mmHg')}
        {schuif('Temperatuur', temp, setTemp, 34, 42, 1, '°C')}
      </div>
      <p className="text-sm">Curve {richting}. Afgifte tussen long (100) en weefsel in rust (40 mmHg): ±{afgifte(p50)} % (normaal ±{afgifte(P50_NORMAAL)} %).</p>
      <p className="text-xs text-slate-500">Schematisch: de richting (zuur, warm, veel CO₂ = rechts) komt uit de samenvatting, de exacte verschuiving niet.</p>
    </div>
  )
}
