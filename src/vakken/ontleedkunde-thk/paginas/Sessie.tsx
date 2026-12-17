// Dagelijkse sessie: vervallen + nieuwe + zwakke kaarten, gemengd over alle trainers (FSRS per kaart).
import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import type { OkSpec } from '../kaarten'
import { laadPlan } from '../laad'
import { useThkInstellingen } from '../opslag'
import Reeks from '../ui/Reeks'

export default function ThkSessie() {
  const [inst, , klaar] = useThkInstellingen()
  const [rij, setRij] = useState<OkSpec[] | null>(null)
  const nav = useNavigate()
  useEffect(() => {
    if (klaar) void laadPlan(inst).then((p) => setRij(p.volgorde))
  }, [klaar])
  if (!rij) return <p>Laden…</p>
  if (!rij.length) return <div className="card">Niets te doen vandaag. <Link to="/thk-ontleed" className="underline">Terug</Link></div>
  return <Reeks specs={rij} bron="sessie" fsrs titel="Sessie" onStop={() => nav('/thk-ontleed')} />
}
