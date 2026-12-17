// Dagelijkse sessie: FSRS-kaarten (vragen, kernfeiten, bouwstenen) om beurt per onderdeel, met trainer-opgaven ertussen.
import { useEffect, useState } from 'react'
import { StopKnop } from '../../../components/Oefen'
import { PaginaTitel } from '../../../components/Pagina'
import { useNavigate } from 'react-router-dom'
import { laadPlan } from '../laad'
import { useZorgInstellingen } from '../opslag'
import { Reeks } from '../ui/Reeks'

export default function Sessie() {
  const [inst, , klaar] = useZorgInstellingen()
  const [ids, setIds] = useState<string[] | null>(null)
  const nav = useNavigate()
  useEffect(() => {
    if (klaar && ids === null) void laadPlan(inst).then((p) => setIds(p.volgorde))
  }, [klaar, inst, ids])
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-2">
        <PaginaTitel>Dagelijkse sessie</PaginaTitel>
        <StopKnop onClick={() => nav('/zorg')} />
      </div>
      {!ids ? <p>Laden…</p> : ids.length === 0 ? <p className="card">Niets meer te doen vandaag. Oefen verder via Oefenen, Hoofdvragen of de trainers.</p> : <Reeks ids={ids} bron="sessie" />}
    </div>
  )
}
