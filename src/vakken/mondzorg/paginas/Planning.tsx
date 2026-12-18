// Dagplanning tot het examen: nieuwe concepten uiterlijk 14 dagen voor het examen, daarna alleen herhalen (≥ 3 keer).
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { State } from 'ts-fsrs'
import { PaginaTitel } from '../../../components/Pagina'
import type { KaartRec } from '../../../lib/db'
import { ACTIEVE_CONCEPTEN } from '../alle'
import { conceptKaartId, conceptNaam, conceptHoofdstuk, HOOFDSTUK_GEWICHT } from '../concepten'
import { EXAMEN, LEERSTOF, kort, nummer } from '../inhoud'
import { laadData } from '../laad'
import { usePmzInstellingen } from '../opslag'
import { dagPlanning } from '../plan'

const datum = (d: Date) => d.toLocaleDateString('nl-BE', { weekday: 'short', day: 'numeric', month: 'short' })

export default function PmzPlanning() {
  const [inst, setInst, klaar] = usePmzInstellingen()
  const [kaarten, setKaarten] = useState<Map<string, KaartRec> | null>(null)
  useEffect(() => { void laadData().then((d) => setKaarten(d.kaarten)) }, [])
  if (!klaar || !kaarten) return <p>Laden…</p>
  const examendatum = inst.examendatum || EXAMEN.datum
  const gestart = ACTIEVE_CONCEPTEN.filter((c) => kaarten.has(conceptKaartId(c)))
  const nogNieuw = ACTIEVE_CONCEPTEN.filter((c) => !kaarten.has(conceptKaartId(c)))
  const herhaald3 = gestart.filter((c) => (kaarten.get(conceptKaartId(c))!.reps ?? 0) >= 3).length
  const vervallen = gestart.filter((c) => { const k = kaarten.get(conceptKaartId(c))!; return k.state !== State.New && k.due.getTime() <= Date.now() }).length
  const { dagen, deadline, perDag } = dagPlanning(nogNieuw, new Date(), examendatum)
  const teLaag = perDag > inst.nieuwPerDag
  return (
    <div className="space-y-5">
      <PaginaTitel>Planning tot het examen</PaginaTitel>
      <section className="kerncijfers">
        <div className="card"><p className="text-2xl font-bold">{gestart.length}/{ACTIEVE_CONCEPTEN.length}</p><p className="text-xs text-slate-500">concepten gestart</p></div>
        <div className="card"><p className="text-2xl font-bold">{herhaald3}</p><p className="text-xs text-slate-500">al ≥ 3 keer herhaald</p></div>
        <div className="card"><p className="text-2xl font-bold">{vervallen}</p><p className="text-xs text-slate-500">nu te herhalen</p></div>
        <div className="card"><p className="text-2xl font-bold">{perDag}</p><p className="text-xs text-slate-500">nieuwe concepten per dag nodig</p></div>
      </section>
      <div className="card space-y-2 text-sm">
        <p>Alle nieuwe concepten uiterlijk op <b>{deadline.toLocaleDateString('nl-BE', { day: 'numeric', month: 'long' })}</b> (14 dagen voor het examen): zo komt elk concept nog minstens 3 keer terug. Daarna alleen herhalen.</p>
        <p>Volgorde: zwaarste hoofdstuk eerst (omvang in de samenvatting). {ACTIEVE_CONCEPTEN.length} van de 136 concepten hebben al vragen; de rest komt erbij met de vragenbank.</p>
        {teLaag && <p className="text-rose-600">Je instelling ({inst.nieuwPerDag} nieuw per dag) is te laag. <button className="underline" onClick={() => setInst({ nieuwPerDag: perDag })}>Zet op {perDag}</button></p>}
        <p><Link className="btn btn-primary" to="/pmz/sessie">Start de sessie van vandaag</Link></p>
      </div>
      <section className="card space-y-1 text-sm">
        <h2 className="font-semibold">Hoofdstukgewicht</h2>
        {LEERSTOF.map((h) => { const w = HOOFDSTUK_GEWICHT[nummer(h.id)] ?? 0; return <div key={h.id} className="flex items-center gap-2"><span className="w-10 shrink-0">{kort(h.id)}</span><div className="balk flex-1"><div className="bg-teal-600" style={{ width: `${(100 * w) / 0.2}%` }} /></div><span className="w-12 shrink-0 text-right tabular-nums">{Math.round(100 * w)} %</span></div> })}
      </section>
      <section className="space-y-2">
        <h2 className="font-semibold">Per dag</h2>
        <ol className="space-y-1.5">
          {dagen.map((d, i) => (
            <li key={i} className="card !p-3 text-sm">
              <details>
                <summary className="flex cursor-pointer flex-wrap justify-between gap-2"><span className="font-medium">{i === 0 ? 'Vandaag' : datum(d.datum)}</span><span className="text-slate-500">{d.nieuw.length ? `${d.nieuw.length} nieuw + herhalen` : 'herhalen'}</span></summary>
                {d.nieuw.length > 0 && <ul className="mt-2 list-disc pl-5 text-slate-600 dark:text-slate-300">{d.nieuw.map((c) => <li key={c}>H{conceptHoofdstuk(c)} · {conceptNaam(c)}</li>)}</ul>}
              </details>
            </li>
          ))}
        </ol>
      </section>
    </div>
  )
}
