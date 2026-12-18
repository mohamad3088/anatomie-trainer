// Planning tot het examen (/filo/planning): nieuwe concepten gespreid tot 7 dagen voor het examen (dagPlanning in
// plan.ts), daarna alleen herhalen. Zonder examendatum: uitleg en een datumveld.
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { State } from 'ts-fsrs'
import { PaginaTitel } from '../../../components/Pagina'
import type { KaartRec } from '../../../lib/db'
import { CONCEPTEN, conceptNaam } from '../bank'
import { kort } from '../inhoud'
import { NIEUW_VOLGORDE, laadData } from '../laad'
import { useFiloInstellingen } from '../opslag'
import { MARGE_DAGEN, dagPlanning } from '../plan'

const datum = (d: Date) => d.toLocaleDateString('nl-BE', { weekday: 'short', day: 'numeric', month: 'short' })

export default function FiloPlanning() {
  const [inst, setInst, klaar] = useFiloInstellingen()
  const [kaarten, setKaarten] = useState<Map<string, KaartRec> | null>(null)
  useEffect(() => {
    void laadData().then((d) => setKaarten(d.kaarten))
  }, [])
  if (!klaar || !kaarten) return <p className="text-slate-500">Laden…</p>

  const k = (t: string) => kaarten.get(`fi:concept:${t}`)
  const gestart = NIEUW_VOLGORDE.filter((t) => k(t))
  const nogNieuw = NIEUW_VOLGORDE.filter((t) => !k(t))
  const herhaald3 = gestart.filter((t) => (k(t)!.reps ?? 0) >= 3).length
  const vervallen = gestart.filter((t) => k(t)!.state !== State.New && k(t)!.due.getTime() <= Date.now()).length
  const datumVeld = <label className="text-sm">Examendatum<input type="date" className="input mt-1 max-w-xs" value={inst.examendatum} onChange={(e) => setInst({ examendatum: e.target.value })} /></label>

  const kern = (
    <section className="kerncijfers">
      <div className="card"><p className="text-2xl font-bold">{gestart.length}/{NIEUW_VOLGORDE.length}</p><p className="text-xs text-slate-500">concepten gestart</p></div>
      <div className="card"><p className="text-2xl font-bold">{herhaald3}</p><p className="text-xs text-slate-500">al ≥ 3 keer herhaald</p></div>
      <div className="card"><p className="text-2xl font-bold">{vervallen}</p><p className="text-xs text-slate-500">nu te herhalen</p></div>
    </section>
  )

  if (!inst.examendatum)
    return (
      <div className="space-y-5">
        <PaginaTitel>Planning tot het examen</PaginaTitel>
        {kern}
        <div className="card space-y-3 text-sm">
          <p><b>Vul een examendatum in.</b> De datum van het examen is nog niet gekend. Zodra je hem invult, verdeelt de planning de {nogNieuw.length} concepten die je nog niet startte over de dagen tot {MARGE_DAGEN} dagen voor het examen, en zie je hoeveel nieuwe concepten je per dag nodig hebt.</p>
          {datumVeld}
          <p>Tot dan: <Link className="underline" to="/filo/sessie">de sessie</Link> start elke dag {inst.nieuwPerDag} nieuwe concepten (instelbaar op <Link className="underline" to="/filo">Start</Link>).</p>
        </div>
      </div>
    )

  const { dagen, deadline, perDag, dagenTotExamen } = dagPlanning(nogNieuw, new Date(), inst.examendatum)
  const teLaag = perDag > inst.nieuwPerDag
  return (
    <div className="space-y-5">
      <PaginaTitel>Planning tot het examen</PaginaTitel>
      {kern}
      <div className="card space-y-2 text-sm">
        {datumVeld}
        <p>Nog <b>{dagenTotExamen} dagen</b>. Alle nieuwe concepten uiterlijk op <b>{deadline.toLocaleDateString('nl-BE', { day: 'numeric', month: 'long' })}</b> ({MARGE_DAGEN} dagen voor het examen): <b>{perDag} per dag</b>. Daarna alleen herhalen.</p>
        <p>Volgorde: eerst de concepten van het voorbeeldexamen, dan de centrale begrippen (met de meeste opgaven), om beurt uit elk hoofdstuk.</p>
        {teLaag && <p className="text-rose-600 dark:text-rose-400">Je instelling ({inst.nieuwPerDag} nieuw per dag) is te laag. <button className="underline" onClick={() => setInst({ nieuwPerDag: perDag })}>Zet op {perDag}</button></p>}
        <p><Link className="btn btn-primary" to="/filo/sessie">Start de sessie van vandaag</Link></p>
      </div>
      <section className="space-y-2">
        <h2 className="font-semibold">Per dag</h2>
        <ol className="space-y-1.5">
          {dagen.map((d, i) => (
            <li key={i} className="card !p-3 text-sm">
              <details>
                <summary className="flex cursor-pointer flex-wrap justify-between gap-2"><span className="font-medium">{i === 0 ? 'Vandaag' : datum(d.datum)}</span><span className="text-slate-500">{d.nieuw.length ? `${d.nieuw.length} nieuw + herhalen` : 'herhalen'}</span></summary>
                {d.nieuw.length > 0 && <ul className="mt-2 list-disc pl-5 text-slate-600 dark:text-slate-300">{d.nieuw.map((c) => <li key={c}>{kort(CONCEPTEN.get(c)?.hoofdstuk ?? '')} · {conceptNaam(c)}</li>)}</ul>}
              </details>
            </li>
          ))}
        </ol>
      </section>
    </div>
  )
}
