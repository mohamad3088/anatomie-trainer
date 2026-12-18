// Dagelijkse sessie: FSRS plant per concept (bf:concept:*), de vraag zelf wisselt (zoals spijs en epidemiologie).
// Eén herhaling per concept per sessie; een latere fout op hetzelfde concept zet het nog één keer terug.
import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { PaginaTitel } from '../../../components/Pagina'
import { useApp } from '../../../state'
import { bewaar, laadPlan } from '../laad'
import { useBiofysInstellingen } from '../opslag'
import type { PlanItem } from '../plan'
import Reeks from '../ui/Reeks'

export default function BiofysSessie() {
  const { inst: algemeen } = useApp()
  const [inst, , instKlaar] = useBiofysInstellingen()
  const [rij, setRij] = useState<PlanItem[] | null>(null)
  const nav = useNavigate()
  const gepland = useRef(new Map<string, boolean>())

  useEffect(() => {
    if (instKlaar) void laadPlan(inst).then((p) => setRij(p.volgorde))
  }, [instKlaar])

  if (!rij) return <p>Laden…</p>
  if (!rij.length)
    return (
      <div className="space-y-3">
        <PaginaTitel>Sessie</PaginaTitel>
        <div className="card">Niets te doen vandaag. <Link to="/biofys/oefenen" className="underline">Oefenen</Link> of <Link to="/biofys" className="underline">terug</Link>.</div>
      </div>
    )
  return (
    <Reeks
      ids={rij.map((x) => x.item)}
      bron="sessie"
      titel="Sessie"
      onStop={() => nav('/biofys')}
      naAntwoord={async (v, a) => {
        const al = gepland.current.get(v.concept)
        const fout = !a.uitslag.juist && a.uitslag.punten < 0.5
        const fsrs = al === undefined || (fout && !al)
        if (fsrs) gepland.current.set(v.concept, fout)
        await bewaar(v, a, 'sessie', { fsrs, retentie: algemeen.retentie })
      }}
    />
  )
}
