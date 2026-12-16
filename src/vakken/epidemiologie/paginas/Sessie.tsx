import { SessieKlaar } from '../../../components/Pagina'
// Dagelijkse sessie: FSRS plant per concept; per concept komen tot 3 vragen van verschillende herkomst.
import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { useApp } from '../../../state'
import type { Tag } from '../concepten'
import { maakEpiVraag } from '../kaarten'
import { laadPlan } from '../laad'
import { useEpiInstellingen } from '../opslag'
import type { PlanItem } from '../plan'
import { EpiKaart, bewaar, foutenPerConcept } from '../ui/Runner'

export default function EpiSessie() {
  const { inst: algemeen } = useApp()
  const [inst, , instKlaar] = useEpiInstellingen()
  const [rij, setRij] = useState<PlanItem[] | null>(null)
  const [i, setI] = useState(0)
  const [fouten, setFouten] = useState<Map<Tag, number>>(new Map())
  const stand = useRef({ juist: 0, fout: 0, ms: 0 })
  /** concepten die in deze sessie al herpland zijn */
  const gepland = useRef(new Set<Tag>())
  useEffect(() => {
    if (instKlaar) void laadPlan(inst).then((p) => setRij(p.volgorde))
    void foutenPerConcept().then(setFouten)
  }, [instKlaar])
  const item = rij?.[i]
  const vraag = useMemo(() => (item ? maakEpiVraag(item.spec.id) : null), [item])

  if (!rij) return <p>Laden…</p>
  if (!rij.length) return <div className="card">Niets te doen vandaag. <Link to="/epi" className="underline">Terug</Link></div>
  if (!item)
    return (
      <div className="card space-y-3 text-center">
        <SessieKlaar res={{ totaal: stand.current.juist + stand.current.fout, juist: stand.current.juist, fout: stand.current.fout, ms: stand.current.ms }} />
        <p className="text-sm text-slate-500">{gepland.current.size} concepten herhaald</p>
        <div className="flex justify-center gap-2">
          <Link to="/epi" className="btn btn-primary">Terug naar start</Link>
          <Link to="/epi/rapport" className="btn">Rapport</Link>
        </div>
      </div>
    )
  if (!vraag) {
    setI(i + 1)
    return null
  }
  return (
    <div className="space-y-4">
      <div className="h-2 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800"><div className="h-full bg-teal-600 transition-all" style={{ width: `${(100 * i) / rij.length}%` }} /></div>
      <p className="text-xs text-slate-500">Vraag {i + 1} van {rij.length}</p>
      <EpiKaart
        key={i}
        vraag={vraag}
        moeilijk={inst.moeilijk}
        eerderFout={fouten.get(item.concept) ?? 0}
        onAntwoord={async (u) => {
          stand.current.ms += u.ms
          stand.current[u.juist ? 'juist' : 'fout']++
          // het eerste antwoord per concept bepaalt de herhaling; een latere fout zet het concept alsnog terug
          const al = gepland.current.has(item.concept) && u.juist
          gepland.current.add(item.concept)
          if (!u.juist) setFouten((m) => new Map(m).set(item.concept, (m.get(item.concept) ?? 0) + 1))
          await bewaar(u, 'sessie', algemeen.retentie, { concept: item.concept, al })
        }}
        onVolgende={() => {
          setI((x) => x + 1)
          window.scrollTo(0, 0)
        }}
      />
    </div>
  )
}
