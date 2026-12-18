// De tandenboog als SVG: boven- en onderboog, vier kwadranten, "je kijkt naar de patiënt" (de rechterkant van de patiënt,
// kwadrant 1/4/5/8, staat LINKS). Melktanden en definitieve tanden in een andere kleur (licht en donker thema), tanden die
// nog in het bot zitten gestippeld (iets naar binnen getekend), klikbaar (callback met het FDI-nummer), labels aan/uit.
// Ook bruikbaar als klikbaar FDI-gebit: zie `FdiGebit`.
import type { KeyboardEvent } from 'react'
import { alleNummers, isMelk, kaakVan, naam, plaats, zijdeSchema, type Gebit } from '../fdi'

export type Markering = 'juist' | 'fout' | 'gekozen'

type Props = {
  /** FDI-nummers in de mond */
  aanwezig: number[]
  /** nog niet doorgebroken (in het bot), gestippeld */
  inBot?: number[]
  /** nummers in de tanden tonen */
  labels?: boolean
  /** klikbaar: geeft het FDI-nummer terug */
  onKies?: (fdi: number) => void
  markeer?: Partial<Record<number, Markering>>
  /** kwadrantnummers en "rechts/links van de patiënt" tonen */
  hulplijnen?: boolean
  /** toegankelijke naam van de figuur */
  titel?: string
  className?: string
}

const W = 360
const H = 330
const CX = W / 2
// boven: kroon van de boog bovenaan; onder: gespiegeld
const BOVEN_Y = 150
const ONDER_Y = 180
const RX = 128
const RY = 118

// relatieve breedte per plaats (bepaalt de hoek op de boog); melktanden staan op de plaats van hun opvolger
const BREEDTE = [0, 8.6, 6.8, 7.8, 7.1, 6.8, 10.6, 9.8, 9]
const STRAAL_DEF = [0, 10, 8.6, 9.6, 9.6, 9.4, 12.6, 11.8, 11]
const STRAAL_MELK = [0, 8, 7, 8, 9, 10.4]
const TOTAAL = BREEDTE.reduce((s, x) => s + x, 0)
const MAX_HOEK = (86 * Math.PI) / 180

/** Hoek (radialen) vanaf de middellijn voor een plaats 1–8. */
function hoek(p: number): number {
  let voor = 0
  for (let i = 1; i < p; i++) voor += BREEDTE[i]
  return ((voor + BREEDTE[p] / 2) / TOTAAL) * MAX_HOEK
}

/** Middelpunt van een tand; `naarBinnen` schuift hem naar de binnenkant van de boog (tand in het bot). */
export function positie(fdi: number, naarBinnen = 0): { x: number; y: number; draai: number } {
  const t = hoek(plaats(fdi))
  const teken = zijdeSchema(fdi) === 'links' ? -1 : 1
  const boven = kaakVan(fdi) === 'boven'
  const rx = RX - naarBinnen
  const ry = RY - naarBinnen
  const x = CX + teken * rx * Math.sin(t)
  const y = boven ? BOVEN_Y - ry * Math.cos(t) : ONDER_Y + ry * Math.cos(t)
  const draai = (teken * (boven ? 1 : -1) * t * 180) / Math.PI
  return { x, y, draai }
}

const KLEUR: Record<'def' | 'melk', string> = {
  def: 'fill-white stroke-slate-500 dark:fill-slate-800 dark:stroke-slate-400',
  melk: 'fill-sky-100 stroke-sky-600 dark:fill-sky-900/70 dark:stroke-sky-300',
}
const MARK: Record<Markering, string> = {
  juist: '!fill-emerald-200 !stroke-emerald-600 dark:!fill-emerald-800 dark:!stroke-emerald-300',
  fout: '!fill-rose-200 !stroke-rose-600 dark:!fill-rose-900 dark:!stroke-rose-300',
  gekozen: '!fill-teal-200 !stroke-teal-700 dark:!fill-teal-700 dark:!stroke-teal-200',
}

function Tand({ fdi, bot, labels, onKies, markering }: { fdi: number; bot: boolean; labels: boolean; onKies?: (n: number) => void; markering?: Markering }) {
  const melk = isMelk(fdi)
  const r = (melk ? STRAAL_MELK : STRAAL_DEF)[plaats(fdi)]
  const { x, y, draai } = positie(fdi, bot ? 24 : 0)
  const klik = onKies ? () => onKies(fdi) : undefined
  const toets = onKies
    ? (e: KeyboardEvent) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          onKies(fdi)
        }
      }
    : undefined
  const beschrijving = `${fdi} ${naam(fdi)}${bot ? ' (nog in het bot)' : ''}`
  return (
    <g
      transform={`translate(${x.toFixed(1)} ${y.toFixed(1)})`}
      role={onKies ? 'button' : 'img'}
      tabIndex={onKies ? 0 : undefined}
      aria-label={beschrijving}
      onClick={klik}
      onKeyDown={toets}
      className={onKies ? 'cursor-pointer outline-none [&:focus-visible>ellipse]:stroke-[3] [&:hover>ellipse]:stroke-[2.2]' : undefined}
      data-fdi={fdi}
    >
      <title>{beschrijving}</title>
      <ellipse rx={bot ? r * 0.8 : r} ry={(bot ? r * 0.8 : r) * 0.86} transform={`rotate(${draai.toFixed(1)})`} strokeWidth={1.4} strokeDasharray={bot ? '3 2.4' : undefined}
        className={`${bot ? 'fill-transparent stroke-slate-400 dark:stroke-slate-500' : KLEUR[melk ? 'melk' : 'def']} ${markering ? MARK[markering] : ''} transition-colors`} />
      {labels && (
        <text textAnchor="middle" dominantBaseline="central" fontSize={melk ? 7.4 : 8} className={`pointer-events-none select-none font-semibold ${bot ? 'fill-slate-400' : melk ? 'fill-sky-900 dark:fill-sky-100' : 'fill-slate-700 dark:fill-slate-200'}`}>
          {fdi}
        </text>
      )}
    </g>
  )
}

export default function Tandenboog({ aanwezig, inBot = [], labels = true, onKies, markeer, hulplijnen = true, titel = 'Tandenboog', className }: Props) {
  const mond = [...new Set(aanwezig)]
  const bot = [...new Set(inBot)].filter((n) => !mond.includes(n))
  const heeftMelk = mond.some(isMelk)
  const heeftDef = mond.some((n) => !isMelk(n))
  const kw = (def: number, melk: number) => (heeftDef || !heeftMelk ? String(def) : String(melk))
  return (
    <figure className={className}>
      <svg viewBox={`0 0 ${W} ${H}`} role="group" aria-label={titel} className="mx-auto block h-auto w-full max-w-md">
        {hulplijnen && (
          <g className="stroke-slate-300 dark:stroke-slate-700" strokeWidth={1} strokeDasharray="4 4">
            <line x1={CX} y1={12} x2={CX} y2={H - 12} />
            <line x1={20} y1={(BOVEN_Y + ONDER_Y) / 2} x2={W - 20} y2={(BOVEN_Y + ONDER_Y) / 2} />
          </g>
        )}
        {hulplijnen && (
          <g className="fill-slate-500 dark:fill-slate-400" fontSize={11} fontWeight={600}>
            <text x={24} y={26}>{kw(1, 5)}</text>
            <text x={W - 24} y={26} textAnchor="end">{kw(2, 6)}</text>
            <text x={W - 24} y={H - 16} textAnchor="end">{kw(3, 7)}</text>
            <text x={24} y={H - 16}>{kw(4, 8)}</text>
            <text x={24} y={40} fontSize={9.5} fontWeight={500}>rechts</text>
            <text x={W - 24} y={40} fontSize={9.5} fontWeight={500} textAnchor="end">links</text>
            <text x={CX} y={(BOVEN_Y + ONDER_Y) / 2 - 6} fontSize={9} fontWeight={500} textAnchor="middle">bovenkaak</text>
            <text x={CX} y={(BOVEN_Y + ONDER_Y) / 2 + 13} fontSize={9} fontWeight={500} textAnchor="middle">onderkaak</text>
          </g>
        )}
        {bot.map((n) => <Tand key={`b${n}`} fdi={n} bot labels={labels} onKies={onKies} markering={markeer?.[n]} />)}
        {mond.map((n) => <Tand key={n} fdi={n} bot={false} labels={labels} onKies={onKies} markering={markeer?.[n]} />)}
      </svg>
      {hulplijnen && (
        <figcaption className="mt-1 flex flex-wrap justify-center gap-x-4 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
          <span>Je kijkt naar de patiënt: zijn rechterkant staat links.</span>
          {heeftDef && <span className="flex items-center gap-1"><span className="inline-block h-3 w-3 rounded-full border border-slate-500 bg-white dark:border-slate-400 dark:bg-slate-800" />definitief</span>}
          {heeftMelk && <span className="flex items-center gap-1"><span className="inline-block h-3 w-3 rounded-full border border-sky-600 bg-sky-100 dark:border-sky-300 dark:bg-sky-900" />melktand</span>}
          {bot.length > 0 && <span className="flex items-center gap-1"><span className="inline-block h-3 w-3 rounded-full border border-dashed border-slate-400" />nog in het bot</span>}
        </figcaption>
      )}
    </figure>
  )
}

/** Klikbaar FDI-gebit: alle tanden van het definitieve gebit of het melkgebit. */
export function FdiGebit({ gebit, ...rest }: Omit<Props, 'aanwezig'> & { gebit: Gebit }) {
  return <Tandenboog aanwezig={alleNummers(gebit)} titel={gebit === 'melk' ? 'Melkgebit (FDI)' : 'Definitief gebit (FDI)'} {...rest} />
}
