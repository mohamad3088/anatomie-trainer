import { SessieKlaar } from '../../../components/Pagina'
// Dagelijkse sessie: FSRS plant per concept, de vraag zelf wisselt.
import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import VraagRunner, { type Resultaat } from '../../../components/VraagRunner'
import type { Vraag } from '../../../lib/questions'
import { db } from '../../../lib/db'
import { logVan, nieuweKaart, pasToe } from '../../../lib/srs'
import { useApp } from '../../../state'
import type { Concept } from '../concepten'
import { SPEC_BY_ID, conceptKaartId, maakBiostatVraag } from '../kaarten'
import { useBiostatInstellingen } from '../opslag'
import type { PlanItem } from '../plan'
import { laadPlan } from '../laad'

export default function BiostatSessie() {
  const { ctx, inst: algemeen } = useApp()
  const [inst, , instKlaar] = useBiostatInstellingen()
  const [rij, setRij] = useState<PlanItem[] | null>(null)
  const [i, setI] = useState(0)
  const [huidig, setHuidig] = useState<{ i: number; vraag: Vraag | null } | null>(null)
  const stand = useRef({ juist: 0, fout: 0, ms: 0 })
  /** concepten die in deze sessie al een herhaling kregen; true = daarna ook al als fout teruggezet */
  const gepland = useRef(new Map<Concept, boolean>())

  useEffect(() => {
    if (instKlaar) void laadPlan(inst).then((p) => setRij(p.volgorde))
  }, [instKlaar])
  const item = rij?.[i]
  useEffect(() => {
    setHuidig(item ? { i, vraag: maakBiostatVraag(item.spec) } : null)
  }, [item])

  if (!rij) return <p>Laden…</p>
  if (!rij.length) return <div className="card">Niets te doen vandaag. <Link to="/biostat" className="underline">Terug</Link></div>
  if (!item)
    return (
      <div className="card space-y-3 text-center">
        <SessieKlaar res={{ totaal: stand.current.juist + stand.current.fout, juist: stand.current.juist, fout: stand.current.fout, ms: stand.current.ms }} />
        <p className="text-sm text-slate-500">{gepland.current.size} concepten herhaald</p>
        <div className="flex justify-center gap-2">
          <Link to="/biostat" className="btn btn-primary">Terug naar start</Link>
          <Link to="/biostat/rapport" className="btn">Rapport</Link>
        </div>
      </div>
    )

  const klaar = async (r: Resultaat) => {
    const nu = new Date()
    stand.current.ms += r.ms
    stand.current[r.b.oordeel === 'juist' ? 'juist' : 'fout']++
    await db.logs.add(logVan(item.spec, r.rating, r.b.punten, r.ms, 'sessie', nu, r.gegevenId))

    /** herhaling van een conceptkaart bijwerken */
    const plan = async (c: Concept, rating: 1 | 2 | 3 | 4, maakAan: boolean) => {
      const spec = SPEC_BY_ID.get(conceptKaartId(c))
      if (!spec) return
      const rec = (await db.kaarten.get(spec.id)) ?? (maakAan ? nieuweKaart(spec, nu) : null)
      if (rec) await db.kaarten.put(pasToe(rec, rating, nu, algemeen.retentie).rec)
    }
    const al = gepland.current.get(item.concept)
    if (al === undefined) {
      gepland.current.set(item.concept, r.rating === 1)
      await plan(item.concept, r.rating, true)
    } else if (r.rating === 1 && !al) {
      gepland.current.set(item.concept, true)
      await plan(item.concept, 1, true)
    }
    // een vraag met twee concepten: fout telt ook voor het tweede, als dat al loopt
    if (r.rating === 1) for (const c of item.spec.concepten) if (c !== item.concept && !gepland.current.get(c)) await plan(c, 1, false)
    setI((x) => x + 1)
    window.scrollTo(0, 0)
  }

  return (
    <div className="space-y-4">
      <div className="h-2 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800"><div className="h-full bg-teal-600 transition-all" style={{ width: `${(100 * i) / rij.length}%` }} /></div>
      <p className="text-xs text-slate-500">Vraag {i + 1} van {rij.length}</p>
      {huidig?.i === i && huidig.vraag && <VraagRunner key={i} vraag={huidig.vraag} ctx={ctx} onKlaar={klaar} />}
    </div>
  )
}
