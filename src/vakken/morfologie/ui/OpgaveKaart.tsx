// Weergave van één opgave (meerkeuze, klikken op het FDI-gebit, tandenboog, beeld, stellingen I/II). Na het antwoord:
// juist/fout, waarom bij de gekozen optie, waarom bij de andere opties, uitleg en bron. Logt via onKlaar het label
// `lab:<gekozen>@<juist>` (verwarringsparen in het rapport).
import { useEffect, useRef, useState } from 'react'
import Icoon from '../../../components/Icoon'
import type { Opgave } from '../opgave'
import Beeld from './Beeld'
import Tandenboog, { FdiGebit } from './Tandenboog'

export type Uitkomst = { juist: boolean; gekozen: string | null; gegeven?: string; ms: number }
export const labelVan = (gekozen: string, juist: string) => `lab:${gekozen}@${juist}`

export function TeControleren({ twijfel }: { twijfel?: string }) {
  return <span className="chip !bg-amber-100 !text-amber-900 dark:!bg-amber-900/50 dark:!text-amber-100" title={twijfel ?? 'Antwoord of bron is onzeker: zie TE_CONTROLEREN.md'}>Te controleren</span>
}

export function Boog({ boog, markeer }: { boog: NonNullable<Opgave['boog']>; markeer?: Record<number, 'juist' | 'fout' | 'gekozen'> }) {
  const [labels, setLabels] = useState(!!boog.labels)
  const m: Record<number, 'juist' | 'fout' | 'gekozen'> = { ...Object.fromEntries((boog.markeer ?? []).map((n) => [n, 'gekozen' as const])), ...markeer }
  return (
    <div className="space-y-1">
      <Tandenboog aanwezig={boog.aanwezig} inBot={boog.inBot} labels={labels} markeer={m} titel="Gebit bij deze vraag" />
      {!boog.labels && <p className="text-center"><button type="button" className="text-xs text-slate-500 underline dark:text-slate-400" onClick={() => setLabels((x) => !x)}>{labels ? 'Nummers verbergen' : 'Nummers tonen (maakt het makkelijker)'}</button></p>}
    </div>
  )
}

export default function OpgaveKaart({ opgave, onKlaar }: { opgave: Opgave; onKlaar: (u: Uitkomst) => void }) {
  const [keuze, setKeuze] = useState<string | null>(null)
  const [klaar, setKlaar] = useState(false)
  const [klik, setKlik] = useState<number | null>(null)
  const start = useRef(Date.now())
  useEffect(() => { setKeuze(null); setKlaar(false); setKlik(null); start.current = Date.now() }, [opgave])
  const juist = opgave.opties.find((o) => o.juist)
  const isKlik = !!opgave.klikGebit
  const goed = isKlik ? klik === opgave.klikGebit!.juist : keuze === juist?.id

  const afronden = () => {
    if (isKlik) onKlaar({ juist: goed, gekozen: klik === null ? null : `f${klik}`, gegeven: klik === null ? undefined : labelVan(`f${klik}`, `f${opgave.klikGebit!.juist}`), ms: Date.now() - start.current })
    else onKlaar({ juist: goed, gekozen: keuze, gegeven: keuze && juist ? labelVan(keuze, juist.id) : undefined, ms: Date.now() - start.current })
  }

  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return
      if (!klaar && /^[1-5]$/.test(e.key)) { const o = opgave.opties[Number(e.key) - 1]; if (o) setKeuze(o.id) }
      else if (!klaar && e.key === 'Enter' && keuze) { e.preventDefault(); setKlaar(true) }
      else if (klaar && e.key === 'Enter') { e.preventDefault(); afronden() }
    }
    window.addEventListener('keydown', h)
    return () => window.removeEventListener('keydown', h)
  })

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <span className="chip">{opgave.titel}</span>
        {opgave.teControleren && <TeControleren twijfel={opgave.twijfel} />}
      </div>
      {opgave.beeld && <Beeld bestand={opgave.beeld} maskers={opgave.maskers} gespiegeld={opgave.gespiegeld} alt="Beeld bij de vraag" />}
      {opgave.boog && <Boog boog={opgave.boog} />}
      <h2 className="whitespace-pre-line text-lg font-bold leading-snug">{opgave.vraag}</h2>
      {opgave.stellingen && (
        <ol className="space-y-1.5 text-sm">
          {opgave.stellingen.map((s, i) => <li key={i} className="rounded-lg border border-slate-200 px-3 py-2 dark:border-slate-700"><b>{i === 0 ? 'I' : 'II'}.</b> {s}</li>)}
        </ol>
      )}

      {isKlik && (
        <FdiGebit gebit={opgave.klikGebit!.gebit} labels={klaar} onKies={klaar ? undefined : (n) => { setKlik(n); setKlaar(true) }}
          markeer={klaar ? { [opgave.klikGebit!.juist]: 'juist', ...(klik !== null && !goed ? { [klik]: 'fout' } : {}) } : undefined} />
      )}

      {!isKlik && (
        <div className="grid gap-2" role="radiogroup">
          {opgave.opties.map((o, i) => {
            const aan = keuze === o.id
            const kleur = klaar ? (o.juist ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-900/20' : aan ? 'border-rose-500 bg-rose-50 dark:bg-rose-900/20' : 'border-slate-200 dark:border-slate-700') : aan ? 'border-teal-600 bg-teal-50 ring-1 ring-teal-600 dark:border-teal-400 dark:bg-teal-500/10' : 'border-slate-200 bg-white hover:border-slate-300 dark:border-slate-700 dark:bg-slate-900'
            return (
              <button key={o.id} type="button" role="radio" aria-checked={aan} disabled={klaar} onClick={() => setKeuze(o.id)} className={`flex min-h-11 items-start gap-3 rounded-xl border px-3.5 py-3 text-left transition ${kleur}`}>
                <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-xs font-bold text-slate-600 dark:bg-slate-800 dark:text-slate-300">{i + 1}</span>
                <span className="min-w-0 flex-1 pt-0.5">
                  {o.tekst}
                  {klaar && aan && !o.juist && o.waarom && <span className="mt-1 block text-xs text-slate-600 dark:text-slate-400">{o.waarom}</span>}
                </span>
              </button>
            )
          })}
        </div>
      )}

      {!klaar && !isKlik && <button className="btn btn-primary" disabled={!keuze} onClick={() => setKlaar(true)}>Controleer</button>}
      {!klaar && isKlik && <button className="btn" onClick={() => setKlaar(true)}>Ik weet het niet</button>}

      {klaar && (
        <div className={`space-y-2 rounded-2xl border p-4 text-sm ${goed ? 'border-emerald-200 bg-emerald-50/60 dark:border-emerald-500/30 dark:bg-emerald-500/5' : 'border-rose-200 bg-rose-50/60 dark:border-rose-500/30 dark:bg-rose-500/5'}`}>
          <p className={`flex items-center gap-1.5 font-semibold ${goed ? 'text-emerald-700 dark:text-emerald-400' : 'text-rose-700 dark:text-rose-400'}`}><Icoon naam={goed ? 'Check' : 'X'} size={16} />{goed ? 'Juist' : 'Fout'}</p>
          <p className="whitespace-pre-line">{opgave.uitleg}</p>
          {!isKlik && opgave.opties.some((o) => !o.juist) && (
            <details>
              <summary className="cursor-pointer font-medium">Waarom de andere opties niet</summary>
              <ul className="mt-1 space-y-1">{opgave.opties.filter((o) => !o.juist).map((o) => <li key={o.id}><b>{o.tekst}</b>: {o.waarom}</li>)}</ul>
            </details>
          )}
          <p className="text-xs text-slate-500 dark:text-slate-400">Bron: {opgave.bron}</p>
          <button className="btn btn-primary" onClick={afronden}>Volgende<Icoon naam="ArrowRight" size={16} /></button>
        </div>
      )}
    </div>
  )
}
