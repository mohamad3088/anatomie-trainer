// De gedeelde weergave van een gesloten vraag van MPV in de vorm van het examen: één juist, kies de k beste,
// rangschik (deelpunten naar afstand) of sorteer in bakken. De optievolgorde wordt gehusseld; na het antwoord
// volgt per optie waarom ze (niet) juist is. In het proefexamen (`examen`) geen feedback.
import { useMemo, useRef, useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import Icoon from '../../../components/Icoon'
import Md from '../../epidemiologie/ui/Md'
import { Volgorde } from '../../zorgtraject/ui/Volgorde'
import { schud } from '../../zorgtraject/gen/basis'
import { sectieBijKop } from '../inhoud'
import { scoreOpgave, verwarLabel, volledig, type Antwoord } from '../score'
import { VAARDIGHEID_LABEL, type Opgave } from '../types'

export type Uitkomst = { punten: number; ms: number; gegeven?: string; antwoord: Antwoord }

/** "H5 › kop; H4 › kop" → links naar Lezen. Z2-verwijzingen blijven tekst. */
export function BronLinks({ bron }: { bron: string }) {
  const delen = bron.split(/;\s*/).filter(Boolean)
  return (
    <p className="text-xs text-slate-600 dark:text-slate-400">
      Bron:{' '}
      {delen.map((d, i) => {
        const m = /^H(\d+)\s*›\s*(.+)$/.exec(d.trim())
        const sectie = m ? sectieBijKop(Number(m[1]), m[2].trim()) : null
        return <span key={i}>{i > 0 && '; '}{sectie ? <Link className="underline" to={`/mpv/lezen/${sectie}`}>{d}</Link> : d}</span>
      })}
    </p>
  )
}

/** Labels bij een vraag: oud examen, onzeker, te controleren, vaardigheid. */
export function Labels({ o, metVaardigheid = true, extra }: { o: Opgave; metVaardigheid?: boolean; extra?: ReactNode }) {
  return (
    <p className="flex flex-wrap gap-1.5 text-xs">
      {metVaardigheid && <span className="chip">{VAARDIGHEID_LABEL[o.vaardigheid]}</span>}
      {o.oud && <span className="chip !bg-sky-100 dark:!bg-sky-900/50">Oud examen{o.oud.jaren.length ? `: ${o.oud.jaren.join(', ')}` : ''}{o.oud.deel === 'C' ? ' (oud curriculum)' : ''}</span>}
      {o.oud?.onzeker && <span className="chip !bg-amber-100 dark:!bg-amber-900/50" title="Het antwoord is onzeker volgens Z2/Z3: telt niet mee in het proefexamen en het rapport">Onzeker antwoord</span>}
      {o.teControleren && <span className="chip !bg-amber-100 dark:!bg-amber-900/50" title="Wordt nog nagekeken: niet in het proefexamen">Te controleren</span>}
      {o.kaart.startsWith('mp:gen:') && <span className="chip">Nieuwe getallen</span>}
      {extra}
    </p>
  )
}

const LETTERS = 'ABCDEFGHIJ'

export function VraagKaart({ opgave: o, onAntwoord, onVolgende, examen = false, beginAntwoord, toonMeteen = false }: {
  opgave: Opgave
  onAntwoord?: (u: Uitkomst) => void
  onVolgende?: () => void
  /** proefexamen: geen feedback, antwoord meteen doorgeven bij elke wijziging */
  examen?: boolean
  beginAntwoord?: Antwoord
  /** meteen nagekeken tonen (uitslag van het proefexamen) */
  toonMeteen?: boolean
}) {
  // getoonde volgorde: een permutatie van de indexen
  const perm = useMemo(() => schud(o.opties.map((_, i) => i), Math.random), [o])
  const start = useRef(Date.now())
  const k = o.juist.length
  const leeg = (): Antwoord => (o.vorm === 'een' ? { vorm: 'een', keuze: null } : o.vorm === 'kies' ? { vorm: 'kies', keuzes: [] } : o.vorm === 'rangschik' ? { vorm: 'rangschik', volgorde: perm } : { vorm: 'sorteer', bakken: o.opties.map(() => null) })
  const [a, setA] = useState<Antwoord>(beginAntwoord ?? leeg)
  const [klaar, setKlaar] = useState(toonMeteen)
  const zet = (n: Antwoord) => {
    setA(n)
    if (examen) onAntwoord?.({ punten: scoreOpgave(o, n), ms: Date.now() - start.current, antwoord: n })
  }
  const bevestig = (n: Antwoord = a) => {
    if (klaar) return
    setKlaar(true)
    onAntwoord?.({ punten: scoreOpgave(o, n), ms: Date.now() - start.current, gegeven: verwarLabel(o, n), antwoord: n })
  }
  const toon = klaar && !examen
  const f = toon ? scoreOpgave(o, a) : 0
  const kanBevestigen = a.vorm === 'een' ? a.keuze !== null : a.vorm === 'kies' ? a.keuzes.length === k : a.vorm === 'sorteer' ? a.bakken.every((b) => b !== null) : true

  const kleur = (i: number) => {
    if (!toon) return 'border-slate-200 dark:border-slate-700'
    const gekozen = a.vorm === 'een' ? a.keuze === i : a.vorm === 'kies' && a.keuzes.includes(i)
    if (o.juist.includes(i)) return 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/30'
    return gekozen ? 'border-rose-500 bg-rose-50 dark:bg-rose-950/30' : 'border-slate-200 opacity-80 dark:border-slate-700'
  }

  return (
    <div className="space-y-4">
      {!examen && <Labels o={o} />}
      {o.casus && <div className="rounded-xl bg-slate-50 px-3 py-2 dark:bg-slate-800/60"><Md tekst={o.casus} /></div>}
      <div className="font-semibold"><Md tekst={o.vraag} /></div>
      {o.vorm === 'kies' && !/duid de/i.test(o.vraag) && <p className="text-sm text-slate-500">Duid de {k} beste aan.</p>}

      {(o.vorm === 'een' || o.vorm === 'kies') && (
        <ul className="space-y-2">
          {perm.map((i, pos) => {
            const gekozen = a.vorm === 'een' ? a.keuze === i : a.vorm === 'kies' && a.keuzes.includes(i)
            const klik = () => {
              if (klaar) return
              if (a.vorm === 'een') {
                const n: Antwoord = { vorm: 'een', keuze: i }
                if (examen) zet(n)
                else { setA(n); bevestig(n) }
              } else if (a.vorm === 'kies') {
                const keuzes = gekozen ? a.keuzes.filter((x) => x !== i) : a.keuzes.length < k ? [...a.keuzes, i] : a.keuzes
                zet({ vorm: 'kies', keuzes })
              }
            }
            return (
              <li key={i}>
                <button type="button" onClick={klik} aria-pressed={gekozen} disabled={toon}
                  className={`flex w-full items-start gap-3 rounded-xl border px-3 py-2.5 text-left text-sm transition ${kleur(i)} ${gekozen && !toon ? '!border-teal-600 bg-teal-50 ring-1 ring-teal-600 dark:bg-teal-500/10' : ''} ${!toon ? 'hover:border-slate-400' : ''}`}>
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-slate-100 text-xs font-bold dark:bg-slate-800">{o.vorm === 'kies' ? (gekozen ? <Icoon naam="Check" size={14} /> : '') : LETTERS[pos]}</span>
                  <span className="min-w-0 flex-1">
                    <Md tekst={o.opties[i]} />
                    {toon && o.waarom[i] && <span className="mt-1 block text-xs text-slate-600 dark:text-slate-400"><Md tekst={o.waarom[i]} /></span>}
                  </span>
                </button>
              </li>
            )
          })}
        </ul>
      )}

      {o.vorm === 'rangschik' && a.vorm === 'rangschik' && (
        <div className="space-y-2">
          <Volgorde items={a.volgorde.map((i) => o.opties[i])} zet={(v) => zet({ vorm: 'rangschik', volgorde: v.map((t) => o.opties.indexOf(t)) })} toon={toon} juist={(o.volgorde ?? []).map((i) => o.opties[i])} render={(t) => <Md tekst={t} />} />
          {toon && <ol className="list-decimal space-y-1 pl-5 text-xs text-slate-600 dark:text-slate-400">{(o.volgorde ?? []).map((i) => <li key={i}><Md tekst={`${o.opties[i]}${o.waarom[i] ? ` — ${o.waarom[i]}` : ''}`} /></li>)}</ol>}
        </div>
      )}

      {o.vorm === 'sorteer' && a.vorm === 'sorteer' && o.bakken && (
        <ul className="space-y-2">
          {perm.map((i) => {
            const b = a.bakken[i]
            const goed = toon && b === o.bakVan![i]
            return (
              <li key={i} className={`rounded-xl border px-3 py-2 text-sm ${toon ? (goed ? 'border-emerald-500' : 'border-rose-500') : 'border-slate-200 dark:border-slate-700'}`}>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="min-w-0 flex-1 basis-48"><Md tekst={o.opties[i]} /></span>
                  <span className="flex flex-wrap gap-1">
                    {o.bakken!.map((naam, j) => (
                      <button key={j} type="button" disabled={toon} aria-pressed={b === j}
                        onClick={() => { const n = [...a.bakken]; n[i] = b === j ? null : j; zet({ vorm: 'sorteer', bakken: n }) }}
                        className={`rounded-lg border px-2 py-1 text-xs font-semibold ${b === j ? 'border-teal-600 bg-teal-600 text-white' : toon && o.bakVan![i] === j ? 'border-emerald-500 text-emerald-700 dark:text-emerald-300' : 'border-slate-300 dark:border-slate-600'}`}>
                        {naam}
                      </button>
                    ))}
                  </span>
                </div>
                {toon && <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">{goed ? '' : `Juist: ${o.bakken![o.bakVan![i]]}. `}{o.waarom[i]}</p>}
              </li>
            )
          })}
        </ul>
      )}

      {!examen && !klaar && o.vorm !== 'een' && (
        <button className="btn btn-primary" disabled={!kanBevestigen} onClick={() => bevestig()}>
          {o.vorm === 'kies' ? `Bevestig (${a.vorm === 'kies' ? a.keuzes.length : 0}/${k})` : 'Controleer'}
        </button>
      )}

      {toon && (
        <div className="space-y-2 border-t border-slate-200 pt-3 dark:border-slate-700">
          <p className={`font-semibold ${volledig(f) ? 'text-emerald-600 dark:text-emerald-400' : f > 0 ? 'text-amber-600 dark:text-amber-400' : 'text-rose-600 dark:text-rose-400'}`}>
            {volledig(f) ? 'Juist' : f > 0 ? `Gedeeltelijk juist: ${Math.round(f * 100)} % van de punten` : 'Fout'}
          </p>
          {o.uitleg && <div className="text-sm"><Md tekst={o.uitleg} /></div>}
          {o.oud?.z2 && <p className="text-xs text-slate-500">Uitgewerkt in {o.oud.z2}</p>}
          <BronLinks bron={o.bron} />
          {onVolgende && <button className="btn btn-primary" onClick={onVolgende} autoFocus>Volgende <Icoon naam="ArrowRight" size={16} className="inline-block align-[-0.15em]" /></button>}
        </div>
      )}
    </div>
  )
}
