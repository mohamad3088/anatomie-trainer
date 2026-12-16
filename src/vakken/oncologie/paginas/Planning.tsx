import { PaginaTitel } from '../../../components/Pagina'
import { Link } from 'react-router-dom'
import { useKaarten } from '../../../lib/hooks'
import { berekenPlanning } from '../../../lib/planning'
import { ONCO_SPECS } from '../kaarten'
import { binnenSelectie, useOncoInstellingen, useOudVak } from '../opslag'
import { vandaagStart } from '../../../lib/hooks'

/** Elke kaart minstens 3 keer herhaald vóór het examen: nieuwe kaarten starten uiterlijk 14 dagen ervoor. */
export default function OncoPlanning() {
  const { kaarten, klaar } = useKaarten(0, 'oncologie')
  const [inst, setInst, instKlaar] = useOncoInstellingen()
  const [oud] = useOudVak()
  if (!klaar || !instKlaar) return <p>Laden…</p>
  const alle = ONCO_SPECS.filter((s) => binnenSelectie(s, inst, oud))
  const ids = new Set(alle.map((s) => s.id))
  const gestart = kaarten.filter((k) => ids.has(k.id)).length
  const vandaag = kaarten.filter((k) => ids.has(k.id) && k.eersteKeer >= vandaagStart()).length
  const p = inst.examendatum ? berekenPlanning(alle.length, gestart, inst.examendatum, inst.startdatum, new Date()) : null
  return (
    <div className="space-y-4">
      <PaginaTitel>Planning</PaginaTitel>
      <div className="grid gap-3 sm:grid-cols-3">
        <label className="text-sm">Examendatum<input type="date" className="input mt-1" value={inst.examendatum} onChange={(e) => setInst({ examendatum: e.target.value })} /></label>
        <label className="text-sm">Startdatum<input type="date" className="input mt-1" value={inst.startdatum} onChange={(e) => setInst({ startdatum: e.target.value })} /></label>
        <label className="text-sm">Nieuwe kaarten per dag (quotum)<input type="number" min={0} className="input mt-1" value={inst.nieuwPerDag} onChange={(e) => setInst({ nieuwPerDag: Number(e.target.value) || 0 })} /></label>
      </div>
      {!p ? <p className="card text-sm">De examendatum is nog niet gekend. Vul ze hierboven in: dan zie je of je op schema zit en hoeveel nieuwe kaarten je per dag nodig hebt.</p> : (
        <>
          <div className={`card text-center text-lg font-semibold ${p.opSchema ? 'text-emerald-600' : 'text-rose-600'}`}>{p.opSchema ? '✓ Op schema: ja' : `✗ Op schema: nee (${Math.abs(p.verschil)} kaarten achter)`}</div>
          <div className="card space-y-1 text-sm">
            <p>{p.dagenTotExamen} dagen tot het examen. Nieuwe kaarten moeten gestart zijn voor <b>{p.deadline}</b> (14 dagen ervoor), zodat elke kaart minstens 3 keer herhaald wordt.</p>
            <p>Gestart: {gestart} van {alle.length}. Nog {p.resterendNieuw} nieuwe kaarten: ongeveer <b>{p.nodigPerDag} per dag</b>. Vandaag al {vandaag} nieuw (quotum {inst.nieuwPerDag}: {vandaag >= inst.nieuwPerDag ? 'gehaald' : 'nog niet gehaald'}).</p>
          </div>
          <div className="card text-sm"><h2 className="mb-1 font-semibold">Komende dagen</h2>
            <table className="w-full"><thead><tr className="text-left text-xs text-slate-500"><th>Dag</th><th>Nieuw</th><th>Totaal gestart</th></tr></thead><tbody>{p.dagen.map((d) => <tr key={d.datum}><td>{d.datum}</td><td>{d.nieuw}</td><td>{d.cumulatief}</td></tr>)}</tbody></table>
          </div>
        </>
      )}
      <p className="text-sm"><Link className="underline" to="/onco">Terug naar start</Link></p>
    </div>
  )
}
