// Dagelijkse sessie (fase 4): FSRS plant per concept (`bt:concept:<sectie-id>`), de vraag zelf wisselt (zoals spijs).
// Het eerste antwoord op een concept in deze sessie bepaalt de beoordeling (juist = Goed, fout = Opnieuw); een latere
// fout op hetzelfde concept zet het nog één keer op Opnieuw. Vervangt de leessessie van fase 1–3.
import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { db } from '../../../lib/db'
import { pasToe } from '../../../lib/srs'
import { useApp } from '../../../state'
import { laadPlan } from '../laad'
import { conceptKaartId, concepten } from '../meta'
import { useThkBioInstellingen } from '../opslag'
import { nieuweConceptKaart, type PlanItem } from '../plan'
import Reeks from '../ui/Reeks'
import type { Antwoord } from '../ui/OpgaveKaart'

export default function ThkBioSessie() {
  const { inst: algemeen } = useApp()
  const [inst, , instKlaar] = useThkBioInstellingen()
  const [rij, setRij] = useState<PlanItem[] | null>(null)
  const nav = useNavigate()
  const gepland = useRef(new Map<string, boolean>())

  useEffect(() => {
    if (instKlaar) void laadPlan(inst).then((p) => setRij(p.plan.volgorde))
  }, [instKlaar])

  if (!rij) return <p>Laden…</p>
  if (!rij.length) return <div className="card">Niets te herhalen vandaag. <Link to="/thk-bio/oefenen" className="underline">Oefen vrij</Link> of <Link to="/thk-bio" className="underline">ga terug</Link>.</div>

  const naAntwoord = async (i: number, a: Antwoord) => {
    const item = rij[i]
    const c = concepten().find((x) => x.id === item.concept)
    if (!c) return
    const nu = new Date()
    const plan = async (rating: 1 | 3) => {
      const rec = (await db.kaarten.get(conceptKaartId(c.id))) ?? nieuweConceptKaart(c, nu)
      await db.kaarten.put(pasToe(rec, rating, nu, algemeen.retentie).rec)
    }
    const al = gepland.current.get(c.id)
    if (al === undefined) {
      gepland.current.set(c.id, !a.juist)
      await plan(a.juist ? 3 : 1)
    } else if (!a.juist && !al) {
      gepland.current.set(c.id, true)
      await plan(1)
    }
  }
  return <Reeks bronnen={rij.map((x) => x.bron)} bron="sessie" titel="Sessie" naAntwoord={naAntwoord} onStop={() => nav('/thk-bio')} />
}
