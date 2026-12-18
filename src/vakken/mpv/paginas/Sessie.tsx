// Dagelijkse sessie: FSRS plant per concept; per concept komen tot 2 vragen (bank en trainer).
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { laadPlan } from '../laad'
import { useMpvInstellingen } from '../opslag'
import { Reeks } from '../ui/Reeks'

export default function MpvSessie() {
  const [inst, , instKlaar] = useMpvInstellingen()
  const [ids, setIds] = useState<string[] | null>(null)
  useEffect(() => {
    if (instKlaar) void laadPlan(inst).then((p) => setIds(p.volgorde.map((x) => x.id)))
  }, [instKlaar])
  if (!ids) return <p>Laden…</p>
  if (!ids.length) return <div className="card">Niets te doen vandaag. <Link to="/mpv" className="underline">Terug</Link></div>
  return <Reeks ids={ids} bron="sessie" concepten naKlaar={<div className="flex justify-center gap-2"><Link to="/mpv" className="btn btn-primary">Terug naar start</Link><Link to="/mpv/rapport" className="btn">Rapport</Link></div>} />
}
