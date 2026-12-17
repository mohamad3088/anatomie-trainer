// Weergave van een gegenereerde opgave: casus als lijst elementen; na het antwoord lichten de doorslaggevende
// elementen op met hun uitleg. Logt het gekozen label als lab:<gekozen>@<juist> (verwarringsmatrix in het rapport).
import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import FiguurView from '../../../components/FiguurView'
import type { Resultaat } from '../../../components/VraagRunner'
import { MAP } from '../kaarten'
import type { Opgave } from '../gen/types'
import TekenSvg from './TekenSvg'

export const labelVan = (gekozen: string, juist: string) => `lab:${gekozen}@${juist}`

export default function OpgaveKaart({ opgave, onKlaar, label }: { opgave: Opgave; onKlaar: (r: Resultaat) => void; label?: string }) {
  const [keuze, setKeuze] = useState<string | null>(null)
  const [klaar, setKlaar] = useState(false)
  const start = useRef(Date.now())
  useEffect(() => { setKeuze(null); setKlaar(false); start.current = Date.now() }, [opgave])
  const juist = opgave.opties.find((o) => o.juist)
  const kaart = !opgave.opties.length

  const afronden = (goed: boolean, gekozen: string | null) =>
    onKlaar({ b: { punten: goed ? 1 : 0, oordeel: goed ? 'juist' : 'fout', blanco: !kaart && !gekozen }, rating: goed ? 3 : 1, ms: Date.now() - start.current, gegeven: gekozen ? opgave.opties.find((o) => o.id === gekozen)?.tekst : undefined, gegevenId: gekozen && juist ? labelVan(gekozen, juist.id) : undefined })

  const controleer = () => setKlaar(true)

  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return
      if (!klaar && /^[1-9]$/.test(e.key)) { const o = opgave.opties[Number(e.key) - 1]; if (o) setKeuze(o.id) }
      else if (!klaar && e.key === 'Enter' && (keuze || kaart)) { e.preventDefault(); controleer() }
      else if (klaar && !kaart && e.key === 'Enter') { e.preventDefault(); afronden(keuze === juist?.id, keuze) }
    }
    window.addEventListener('keydown', h)
    return () => window.removeEventListener('keydown', h)
  })

  const toonUitkomst = klaar
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
        <span className="chip">{opgave.titel}</span>{label && <span className="chip">{label}</span>}
      </div>
      {opgave.figuur && <div className="flex justify-center"><FiguurView figuur={{ id: opgave.figuur.bestand, bestand: opgave.figuur.bestand, titel: opgave.titel, map: MAP, maskers: opgave.figuur.maskers.map((m) => ({ x: m.x, y: m.y, w: m.b, h: m.h })) }} zonderMaskers={toonUitkomst} /></div>}
      {opgave.teken && <TekenSvg id={opgave.teken} />}
      {opgave.elementen.length > 0 && (
        <ul className="space-y-1.5">
          {opgave.elementen.map((e, i) => {
            const licht = toonUitkomst && e.beslissend
            return (
              <li key={i} className={`rounded-lg border px-3 py-2 text-sm transition ${licht ? 'border-amber-400 bg-amber-50 dark:border-amber-500/60 dark:bg-amber-500/10' : 'border-slate-200 dark:border-slate-700'}`}>
                <span className={licht ? 'font-semibold' : ''}>{e.tekst}</span>
                {licht && e.uitleg && <span className="block text-xs text-amber-900 dark:text-amber-200">→ {e.uitleg}</span>}
              </li>
            )
          })}
        </ul>
      )}
      <h2 className="whitespace-pre-line text-lg font-bold leading-snug">{opgave.vraag}</h2>

      {!kaart && (
        <div className="grid gap-2" role="radiogroup">
          {opgave.opties.map((o, i) => {
            const aan = keuze === o.id
            const kleur = toonUitkomst ? (o.juist ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-900/20' : aan ? 'border-rose-500 bg-rose-50 dark:bg-rose-900/20' : 'border-slate-200 dark:border-slate-700') : aan ? 'border-teal-600 bg-teal-50 ring-1 ring-teal-600 dark:border-teal-400 dark:bg-teal-500/10' : 'border-slate-200 bg-white hover:border-slate-300 dark:border-slate-700 dark:bg-slate-900'
            return (
              <button key={o.id} type="button" role="radio" aria-checked={aan} disabled={klaar} onClick={() => setKeuze(o.id)} className={`flex items-start gap-3 rounded-xl border px-3.5 py-3 text-left transition ${kleur}`}>
                <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-xs font-bold text-slate-600 dark:bg-slate-800 dark:text-slate-300">{i + 1}</span>
                <span className="min-w-0 flex-1 pt-0.5">
                  {o.tekst}
                  {toonUitkomst && (o.juist || aan) && <span className="mt-1 block text-xs text-slate-600 dark:text-slate-400">{o.waarom}</span>}
                </span>
              </button>
            )
          })}
        </div>
      )}

      {!klaar && (
        <div className="flex flex-wrap gap-2">
          <button className="btn btn-primary" disabled={!kaart && !keuze} onClick={controleer}>{kaart ? 'Toon antwoord' : 'Controleer'}</button>
        </div>
      )}

      {toonUitkomst && (
        <div className={`space-y-2 rounded-2xl border p-4 text-sm ${kaart ? 'border-slate-200 bg-slate-50 dark:border-slate-800 dark:bg-slate-950/40' : keuze === juist?.id ? 'border-emerald-200 bg-emerald-50/60 dark:border-emerald-500/30 dark:bg-emerald-500/5' : 'border-rose-200 bg-rose-50/60 dark:border-rose-500/30 dark:bg-rose-500/5'}`}>
          {!kaart && <p className={`font-semibold ${keuze === juist?.id ? 'text-emerald-600' : 'text-rose-600'}`}>{keuze === juist?.id ? 'Juist!' : 'Fout'}</p>}
          {opgave.uitleg && <p className="whitespace-pre-line">{kaart ? <span className="font-medium">Antwoord: </span> : null}{opgave.uitleg}</p>}
          {!kaart && (
            <details>
              <summary className="cursor-pointer font-medium">Waarom de andere opties niet</summary>
              <ul className="mt-1 space-y-1">{opgave.opties.filter((o) => !o.juist).map((o) => <li key={o.id}><b>{o.tekst}</b>: {o.waarom}</li>)}</ul>
            </details>
          )}
          <p className="text-xs text-slate-500">{opgave.bron}</p>
          <p><Link className="font-medium text-teal-700 underline dark:text-teal-400" to={`/spijs/lezen/${opgave.sectie}`}>Lees dit na</Link></p>
          <div className="flex flex-wrap gap-2 pt-1">
            {kaart ? (
              <>
                <button className="btn" onClick={() => afronden(false, null)}>Wist ik niet</button>
                <button className="btn btn-primary" onClick={() => afronden(true, null)}>Wist ik</button>
              </>
            ) : (
              <button className="btn btn-primary" onClick={() => afronden(keuze === juist?.id, keuze)}>Volgende</button>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
