// Dagelijkse sessie: vervallen + nieuwe kaarten, om beurt per vraagsoort (plan.ts). Werkt FSRS bij per kaart.
import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { PaginaTitel } from '../../../components/Pagina'
import type { MorfSpec } from '../kaarten'
import { KAART } from '../kaarten'
import { laadPlan } from '../laad'
import { useMorfInstellingen } from '../opslag'
import Reeks from '../ui/Reeks'

export default function MorfSessie() {
  const [inst, , klaar] = useMorfInstellingen()
  const [rij, setRij] = useState<MorfSpec[] | null>(null)
  const nav = useNavigate()
  useEffect(() => {
    if (klaar) void laadPlan(inst).then((p) => setRij(p.volgorde.map((s) => KAART.get(s.id)!)))
  }, [klaar])
  if (!rij) return <p>Laden…</p>
  if (!rij.length)
    return (
      <div className="space-y-3">
        <PaginaTitel>Sessie</PaginaTitel>
        <div className="card">Niets meer te doen vandaag. <Link to="/morf/oefenen" className="underline">Vrij oefenen</Link> of <Link to="/morf" className="underline">terug</Link>.</div>
      </div>
    )
  return <Reeks specs={rij} bron="sessie" fsrs titel="Sessie" onStop={() => nav('/morf')} />
}
