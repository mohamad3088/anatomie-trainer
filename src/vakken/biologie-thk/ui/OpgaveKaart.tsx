// Weergave van één opgave: stam, eventueel labowaarden en figuur, opties; na het antwoord bij elke optie het waarom.
// Toetsen: 1–9 kiest, Enter controleert en gaat verder.
import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { diaPad } from '../bank'
import type { Opgave } from '../opgaven'
import { Volgorde as Sleeplijst } from './Sleeplijst'
import Visueel, { O2Verkenner } from './Visueel'

export type Antwoord = { juist: boolean; gekozen: string | null; ms: number }

export function Figuur({ figuur }: { figuur: NonNullable<Opgave['figuur']> }) {
  if (figuur.dia)
    return (
      <figure className="space-y-1">
        <img src={diaPad(figuur.dia)} alt={figuur.beschrijving} loading="lazy" className="mx-auto max-h-80 rounded-lg border border-slate-200 bg-white dark:border-slate-700" />
        <figcaption className="text-xs text-slate-500">Dia die het meest lijkt op de figuur van de vraag. Op het examen: {figuur.beschrijving}</figcaption>
      </figure>
    )
  return <div className="rounded-xl border border-dashed border-slate-300 p-3 text-sm text-slate-600 dark:border-slate-600 dark:text-slate-300"><span className="font-medium">Figuur bij deze vraag (nog niet nagetekend): </span>{figuur.beschrijving}</div>
}

function Kop({ opgave }: { opgave: Opgave }) {
  return (
    <div className="flex flex-wrap items-center gap-1.5 text-xs">
      <span className="chip">{opgave.label}</span>
      {opgave.chips.map((c) => <span key={c} className="chip">{c}</span>)}
      {opgave.tand && <span className="chip">tand</span>}
      {opgave.teControleren && <span className="chip !bg-amber-100 !text-amber-900 dark:!bg-amber-900/40 dark:!text-amber-100" title={opgave.teControleren}>te controleren</span>}
    </div>
  )
}

/** Sleeplijst: juist als elk item op zijn plaats staat. */
function VolgordeKaart({ opgave, onKlaar }: { opgave: Opgave; onKlaar: (a: Antwoord) => void }) {
  const [items, setItems] = useState(opgave.items ?? [])
  const [klaar, setKlaar] = useState(false)
  const start = useRef(Date.now())
  useEffect(() => { setItems(opgave.items ?? []); setKlaar(false); start.current = Date.now() }, [opgave])
  const juist = opgave.volgorde ?? []
  const aantal = items.filter((t, i) => t === juist[i]).length
  const goed = aantal === juist.length
  return (
    <div className="space-y-4">
      <Kop opgave={opgave} />
      <h2 className="text-lg font-bold leading-snug">{opgave.stam}</h2>
      <p className="text-xs text-slate-500">Sleep aan het handvat of gebruik de pijltjes. Bovenaan = eerst.</p>
      <Sleeplijst items={items} zet={setItems} toon={klaar} juist={juist} />
      {!klaar ? (
        <button className="btn btn-primary" onClick={() => setKlaar(true)}>Controleer</button>
      ) : (
        <div className={`space-y-2 rounded-2xl border p-4 text-sm ${goed ? 'border-emerald-200 bg-emerald-50/60 dark:border-emerald-500/30 dark:bg-emerald-500/5' : 'border-rose-200 bg-rose-50/60 dark:border-rose-500/30 dark:bg-rose-500/5'}`}>
          <p className={`font-semibold ${goed ? 'text-emerald-600' : 'text-rose-600'}`}>{goed ? 'Juist!' : `${aantal} van ${juist.length} op de juiste plaats`}</p>
          {!goed && <ol className="list-decimal space-y-0.5 pl-5">{juist.map((t) => <li key={t}>{t}</li>)}</ol>}
          <p className="whitespace-pre-line">{opgave.uitleg}</p>
          {opgave.sectie && <p><Link className="font-medium text-teal-700 underline dark:text-teal-400" to={`/thk-bio/lezen/${opgave.sectie}`}>Lees dit na</Link></p>}
          <button className="btn btn-primary" onClick={() => onKlaar({ juist: goed, gekozen: null, ms: Date.now() - start.current })}>Volgende</button>
        </div>
      )}
    </div>
  )
}

export default function OpgaveKaart({ opgave, onKlaar }: { opgave: Opgave; onKlaar: (a: Antwoord) => void }) {
  if (opgave.volgorde) return <VolgordeKaart opgave={opgave} onKlaar={onKlaar} />
  return <KeuzeKaart opgave={opgave} onKlaar={onKlaar} />
}

function KeuzeKaart({ opgave, onKlaar }: { opgave: Opgave; onKlaar: (a: Antwoord) => void }) {
  const [keuze, setKeuze] = useState<string | null>(null)
  const [klaar, setKlaar] = useState(false)
  const start = useRef(Date.now())
  useEffect(() => { setKeuze(null); setKlaar(false); start.current = Date.now() }, [opgave])
  const juist = opgave.opties.find((o) => o.juist)
  const geen = !juist // onvolledige oude vraag zonder juiste optie: alleen uitleg
  const goed = !geen && keuze === juist.id

  const verder = () => onKlaar({ juist: goed, gekozen: keuze, ms: Date.now() - start.current })
  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return
      if (!klaar && /^[1-9]$/.test(e.key)) { const o = opgave.opties[Number(e.key) - 1]; if (o) setKeuze(o.id) }
      else if (e.key === 'Enter' && (keuze || geen)) { e.preventDefault(); if (klaar) verder(); else setKlaar(true) }
    }
    window.addEventListener('keydown', h)
    return () => window.removeEventListener('keydown', h)
  })

  return (
    <div className="space-y-4">
      <Kop opgave={opgave} />
      {opgave.visueel ? <Visueel v={opgave.visueel} /> : opgave.figuur && <Figuur figuur={opgave.figuur} />}
      {opgave.waarden && (
        <div className="flex flex-wrap gap-2">
          {opgave.waarden.map((w) => <span key={w.naam} className="rounded-lg border border-slate-200 px-3 py-1.5 text-sm font-medium dark:border-slate-700">{w.naam} <span className="font-bold">{w.pijl}</span></span>)}
        </div>
      )}
      <h2 className="whitespace-pre-line text-lg font-bold leading-snug">{opgave.stam}</h2>
      <div className="grid gap-2" role="radiogroup">
        {opgave.opties.map((o, i) => {
          const aan = keuze === o.id
          const kleur = klaar
            ? o.juist ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-900/20' : aan ? 'border-rose-500 bg-rose-50 dark:bg-rose-900/20' : 'border-slate-200 dark:border-slate-700'
            : aan ? 'border-teal-600 bg-teal-50 ring-1 ring-teal-600 dark:border-teal-400 dark:bg-teal-500/10' : 'border-slate-200 bg-white hover:border-slate-300 dark:border-slate-700 dark:bg-slate-900'
          return (
            <button key={o.id} type="button" role="radio" aria-checked={aan} disabled={klaar} onClick={() => setKeuze(o.id)} className={`flex items-start gap-3 rounded-xl border px-3.5 py-3 text-left transition ${kleur}`}>
              <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-xs font-bold text-slate-600 dark:bg-slate-800 dark:text-slate-300">{i + 1}</span>
              <span className="min-w-0 flex-1 pt-0.5">
                {o.tekst}
                {klaar && <span className="mt-1 block text-xs text-slate-600 dark:text-slate-400">{o.waarom}</span>}
              </span>
            </button>
          )
        })}
      </div>
      {!klaar ? (
        <button className="btn btn-primary" disabled={!keuze && !geen} onClick={() => setKlaar(true)}>{geen ? 'Toon uitleg' : 'Controleer'}</button>
      ) : (
        <div className={`space-y-2 rounded-2xl border p-4 text-sm ${geen ? 'border-slate-200 bg-slate-50 dark:border-slate-800 dark:bg-slate-950/40' : goed ? 'border-emerald-200 bg-emerald-50/60 dark:border-emerald-500/30 dark:bg-emerald-500/5' : 'border-rose-200 bg-rose-50/60 dark:border-rose-500/30 dark:bg-rose-500/5'}`}>
          {geen ? <p className="font-semibold">Het antwoord hangt af van een figuur die niet overgeleverd is.</p> : <p className={`font-semibold ${goed ? 'text-emerald-600' : 'text-rose-600'}`}>{goed ? 'Juist!' : 'Fout'}</p>}
          {opgave.uitleg && <p className="whitespace-pre-line">{opgave.uitleg}</p>}
          {opgave.sectie && <p><Link className="font-medium text-teal-700 underline dark:text-teal-400" to={`/thk-bio/lezen/${opgave.sectie}`}>Lees dit na</Link></p>}
          <button className="btn btn-primary" onClick={verder}>Volgende</button>
        </div>
      )}
      {klaar && opgave.verkenner === 'o2' && <O2Verkenner />}
    </div>
  )
}
