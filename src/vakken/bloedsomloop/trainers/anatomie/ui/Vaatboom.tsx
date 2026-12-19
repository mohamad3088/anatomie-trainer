// Eigen vaatboomschema (vooraanzicht, rechts van de patiënt = links op het scherm). Arterieel of veneus paneel; een
// route licht op tot en met station `tot`. Onder het schema de stations als lijst (de exacte weg, ook de takjes die
// in het schema niet getekend zijn). Posities in data/posities.ts.
import { kaal, naam } from '../data/graaf'
import { getekend, lijnen, POS, type Paneel } from '../data/posities'

type Props = {
  paneel: Paneel
  pad?: string[]
  /** aantal stations dat oplicht (standaard alle) */
  tot?: number
  /** route tonen (anders alleen begin- en eindpunt) */
  toon?: boolean
  start?: string
  doel?: string
  /** stationlijst onder het schema tonen */
  lijst?: boolean
  /** kleinere tekening (in een opgave) */
  klein?: boolean
}

const HART: Record<Paneel, string> = {
  art: 'M128 128 C 120 150 140 178 166 180 C 196 176 204 146 192 128 C 176 116 142 116 128 128 Z',
  ven: 'M120 130 C 112 152 134 182 160 182 C 190 178 198 148 186 130 C 170 118 136 118 120 130 Z',
}

export default function Vaatboom({ paneel, pad = [], tot, toon = true, start, doel, lijst = true, klein = false }: Props) {
  const pos = POS[paneel]
  const n = Math.max(0, Math.min(tot ?? pad.length, pad.length))
  const zicht = toon ? pad.slice(0, n) : []
  const punten = zicht.map((id) => getekend(id, paneel)).filter((x): x is string => !!x)
  const segmenten: [string, string][] = []
  for (let i = 1; i < punten.length; i++) if (punten[i] !== punten[i - 1]) segmenten.push([punten[i - 1], punten[i]])
  const aan = new Set(punten)
  const s = start ? getekend(start, paneel) : undefined
  const d = doel ? getekend(doel, paneel) : undefined
  const huidig = toon && n > 0 ? getekend(pad[n - 1], paneel) : undefined
  const label = (id: string | undefined, tekst: string, sterk: boolean) => {
    if (!id || !pos[id]) return null
    const [x, y] = pos[id]
    const links = x < 150
    return (
      <text x={x + (links ? -7 : 7)} y={y + 3} textAnchor={links ? 'end' : 'start'} className={`text-[9px] ${sterk ? 'fill-slate-900 font-semibold dark:fill-white' : 'fill-slate-600 dark:fill-slate-300'}`}>
        {tekst}
      </text>
    )
  }
  return (
    <figure className="space-y-2">
      <svg viewBox="0 0 300 420" className={`mx-auto block h-auto w-full select-none ${klein ? 'max-w-60' : 'max-w-sm'}`} role="img" aria-label={paneel === 'art' ? 'Schema van de arteriële vaatboom' : 'Schema van de veneuze vaatboom'}>
        <path d={HART[paneel]} className="fill-slate-100 stroke-slate-300 dark:fill-slate-800 dark:stroke-slate-600" strokeWidth={1} />
        {paneel === 'ven' && <ellipse cx={104} cy={200} rx={26} ry={14} className="fill-slate-100 stroke-slate-300 dark:fill-slate-800 dark:stroke-slate-600" />}
        {lijnen(paneel).map(([a, b]) => (
          <line key={`${a}-${b}`} x1={pos[a][0]} y1={pos[a][1]} x2={pos[b][0]} y2={pos[b][1]} strokeWidth={2.5} strokeLinecap="round" className={paneel === 'art' ? 'stroke-slate-300 dark:stroke-slate-600' : 'stroke-slate-300 dark:stroke-slate-600'} />
        ))}
        {segmenten.map(([a, b], i) => (
          <line key={`r${i}`} x1={pos[a][0]} y1={pos[a][1]} x2={pos[b][0]} y2={pos[b][1]} strokeWidth={5} strokeLinecap="round" className="stroke-teal-600 dark:stroke-teal-400" />
        ))}
        {Object.entries(pos).map(([id, [x, y]]) => (
          <circle key={id} cx={x} cy={y} r={aan.has(id) ? 4 : 2.5} className={aan.has(id) ? 'fill-teal-600 dark:fill-teal-400' : 'fill-slate-400 dark:fill-slate-500'}>
            <title>{naam(id)}</title>
          </circle>
        ))}
        {[s, d].map((id, i) => id && pos[id] && (
          <circle key={`m${i}`} cx={pos[id][0]} cy={pos[id][1]} r={7} fill="none" strokeWidth={2} strokeDasharray={i === 1 ? '3 2' : undefined} className="stroke-slate-900 dark:stroke-white" />
        ))}
        {huidig && pos[huidig] && <circle cx={pos[huidig][0]} cy={pos[huidig][1]} r={9} fill="none" strokeWidth={2} className="stroke-teal-600 dark:stroke-teal-400" />}
        {label(s, start ? kaal(start) : '', true)}
        {d !== s && label(d, doel ? kaal(doel) : '', true)}
        {huidig && huidig !== s && huidig !== d && label(huidig, kaal(pad[n - 1]), false)}
      </svg>
      <figcaption className="text-center text-xs text-slate-500 dark:text-slate-400">
        Schema, vooraanzicht: rechts van de patiënt staat links. Volle cirkel = begin, gestippeld = eindpunt.
      </figcaption>
      {lijst && toon && n > 0 && (
        <ol className="flex flex-wrap items-center gap-1 text-sm">
          {pad.slice(0, n).map((id, i) => (
            <li key={id} className="flex items-center gap-1">
              {i > 0 && <span aria-hidden className="text-slate-400">→</span>}
              <span className={`rounded-lg px-1.5 py-0.5 ${i === n - 1 ? 'bg-teal-600 text-white dark:bg-teal-500' : 'bg-slate-100 dark:bg-slate-800'}`}>{naam(id)}</span>
            </li>
          ))}
        </ol>
      )}
    </figure>
  )
}
