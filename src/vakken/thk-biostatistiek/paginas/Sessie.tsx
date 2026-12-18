// Dagelijkse sessie: FSRS plant per concept (tbs:concept:*), de vraag zelf wisselt; om beurt per blok.
import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { PaginaTitel } from '../../../components/Pagina'
import { laadPlan } from '../laad'
import { useThkBiostatInstellingen } from '../opslag'
import Reeks, { type ReeksItem } from '../ui/Reeks'

export default function ThkBiostatSessie() {
  const [inst, , instKlaar] = useThkBiostatInstellingen()
  const [rij, setRij] = useState<ReeksItem[] | null>(null)
  const nav = useNavigate()
  useEffect(() => {
    if (instKlaar) void laadPlan(inst).then((p) => setRij(p.volgorde.map((x) => ({ kaartId: x.spec.id, concept: x.concept }))))
  }, [instKlaar])
  if (!rij) return <p>Laden…</p>
  if (!rij.length)
    return (
      <div className="space-y-4">
        <PaginaTitel>Sessie</PaginaTitel>
        <div className="card">Niets meer te doen vandaag. <Link to="/thk/biostat/oefenen" className="underline">Vrij oefenen</Link> of <Link to="/thk/biostat" className="underline">terug naar de start</Link>.</div>
      </div>
    )
  return <Reeks items={rij} bron="sessie" titel="Sessie" onStop={() => nav('/thk/biostat')} />
}
