// Dagelijkse sessie (/filo/sessie): FSRS plant per concept (fi:concept:*), de opgave zelf wisselt van vorm.
// Na de laatste opgave van een concept volgt zijn rating uit de resultaten (conceptRating). Daarna het essay van vandaag.
import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import Icoon from '../../../components/Icoon'
import { PaginaTitel } from '../../../components/Pagina'
import { StopKnop } from '../../../components/Oefen'
import { db } from '../../../lib/db'
import { nieuweKaart, pasToe } from '../../../lib/srs'
import { useApp } from '../../../state'
import { ESSAY_BY_ID } from '../bank'
import { SPEC_BY_ID, conceptKaart } from '../kaarten'
import { laadPlan } from '../laad'
import { useFiloInstellingen } from '../opslag'
import { conceptRating, type Plan } from '../plan'
import type { FiUitslag } from '../ui/Kaarten'
import { FiloReeks } from '../ui/Reeks'

/** De aparte stap "Open dit essay". */
export function EssayStap({ id, compact = false }: { id: string; compact?: boolean }) {
  const e = ESSAY_BY_ID.get(id)
  if (!e) return null
  return (
    <div className={`mt-4 rounded-xl border border-slate-200 p-4 text-left dark:border-slate-700 ${compact ? '' : 'space-y-2'}`}>
      <p className="kicker">Essay van vandaag</p>
      <p className="font-medium">{e.vraag}</p>
      <p className="text-xs text-slate-500">{e.punten} punten · in vijf à tien volzinnen · blurten, skelet, opbouw en schrijven</p>
      <Link className="btn btn-primary mt-2" to={`/filo/essays/${e.id}`}>Open dit essay<Icoon naam="ArrowRight" size={16} /></Link>
    </div>
  )
}

export default function FiloSessie() {
  const { inst: algemeen } = useApp()
  const [inst, , klaar] = useFiloInstellingen()
  const [plan, setPlan] = useState<Plan | null>(null)
  const nav = useNavigate()
  /** uitslagen per concept in deze sessie */
  const uitslagen = useRef(new Map<string, FiUitslag['uitslag'][]>())

  useEffect(() => {
    if (klaar) void laadPlan(inst).then(setPlan)
    // alleen bij het openen plannen: een gewijzigde instelling geldt vanaf de volgende sessie
  }, [klaar])

  if (!plan) return <p className="text-slate-500">Laden…</p>
  if (!plan.volgorde.length)
    return (
      <div className="space-y-4">
        <PaginaTitel>Sessie</PaginaTitel>
        <div className="card space-y-2">
          <p>Niets meer te herhalen vandaag.</p>
          <p className="text-sm">
            <Link className="underline" to="/filo/oefenen">Vrij oefenen</Link> · <Link className="underline" to="/filo/examen">Proefexamen</Link> · <Link className="underline" to="/filo">Terug naar Start</Link>
          </p>
        </div>
      </div>
    )

  const totaal = new Map<string, number>()
  for (const x of plan.volgorde) totaal.set(x.concept, (totaal.get(x.concept) ?? 0) + 1)

  const naAntwoord = async (u: FiUitslag, i: number) => {
    const concept = plan.volgorde[i].concept
    const l = [...(uitslagen.current.get(concept) ?? []), u.uitslag]
    uitslagen.current.set(concept, l)
    if (l.length < (totaal.get(concept) ?? 1)) return
    const spec = SPEC_BY_ID.get(conceptKaart(concept))
    if (!spec) return
    const nu = new Date()
    const rec = (await db.kaarten.get(spec.id)) ?? nieuweKaart(spec, nu)
    await db.kaarten.put(pasToe(rec, conceptRating(l), nu, algemeen.retentie).rec)
  }

  return (
    <div className="space-y-3">
      <StopKnop onClick={() => nav('/filo')}>Stoppen</StopKnop>
      <FiloReeks items={plan.volgorde.map((x) => x.item)} bron="sessie" naAntwoord={naAntwoord} titel="Sessie klaar" einde={plan.essay ? <EssayStap id={plan.essay} /> : undefined} />
    </div>
  )
}
