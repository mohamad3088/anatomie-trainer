// Dagelijkse sessie: FSRS plant per concept (sp:concept:*), de vraag zelf wisselt (zoals biostatistiek/epidemiologie).
import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import type { Resultaat } from '../../../components/VraagRunner'
import { db } from '../../../lib/db'
import { nieuweKaart, pasToe } from '../../../lib/srs'
import { useApp } from '../../../state'
import { K, conceptKaartId, type SpijsSpec } from '../kaarten'
import { laadPlan } from '../laad'
import { useSpijsInstellingen } from '../opslag'
import type { PlanItem } from '../plan'
import Reeks from '../ui/Reeks'

export default function SpijsSessie() {
  const { inst: algemeen } = useApp()
  const [inst, , instKlaar] = useSpijsInstellingen()
  const [rij, setRij] = useState<PlanItem[] | null>(null)
  const nav = useNavigate()
  /** concepten die in deze sessie al een herhaling kregen; true = daarna ook al als fout teruggezet */
  const gepland = useRef(new Map<string, boolean>())

  useEffect(() => {
    if (instKlaar) void laadPlan(inst).then((p) => setRij(p.volgorde))
  }, [instKlaar])

  if (!rij) return <p>Laden…</p>
  if (!rij.length) return <div className="card">Niets te doen vandaag. <Link to="/spijs" className="underline">Terug</Link></div>

  const naAntwoord = async (_spec: SpijsSpec, r: Resultaat, i: number) => {
    const item = rij[i]
    const nu = new Date()
    const spec = K.byId.get(conceptKaartId(item.concept))
    if (!spec) return
    const plan = async (rating: 1 | 2 | 3 | 4) => {
      const rec = (await db.kaarten.get(spec.id)) ?? nieuweKaart(spec, nu)
      await db.kaarten.put(pasToe(rec, rating, nu, algemeen.retentie).rec)
    }
    const al = gepland.current.get(item.concept)
    if (al === undefined) {
      gepland.current.set(item.concept, r.rating === 1)
      await plan(r.rating)
    } else if (r.rating === 1 && !al) {
      gepland.current.set(item.concept, true)
      await plan(1)
    }
  }
  return <Reeks specs={rij.map((x) => x.spec)} bron="sessie" titel="Sessie" fsrsKnoppen naAntwoord={naAntwoord} onStop={() => nav('/spijs')} />
}
