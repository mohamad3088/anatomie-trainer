// Dagelijkse sessie (/chem/sessie): FSRS per kaart, geïnterleaved over vaardigheden en hoofdstukken, met extra
// vragen voor je zwakste vaardigheden en terugkerende misvattingen (plan.ts). Elke kaart geeft een ongeziene variant.
import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import Icoon from '../../../components/Icoon'
import { PaginaTitel } from '../../../components/Pagina'
import { KAART, type ChemKaart } from '../kaarten'
import { laadPlan } from '../laad'
import { misvattingNaam } from '../misvattingen'
import { useChemInstellingen } from '../opslag'
import type { ChemPlan } from '../plan'
import { VAARDIGHEID_LABEL } from '../types'
import Reeks from '../ui/Reeks'

export default function ChemSessie() {
  const [inst, , klaar] = useChemInstellingen()
  const [plan, setPlan] = useState<ChemPlan | null>(null)
  const [bezig, setBezig] = useState(false)
  const nav = useNavigate()
  useEffect(() => {
    if (klaar) void laadPlan(inst).then((r) => setPlan(r.plan))
  }, [klaar])

  if (!plan) return <p className="text-slate-500">Laden…</p>
  const kaarten = plan.volgorde.map((x) => KAART.get(x.id)).filter((x): x is ChemKaart => !!x)
  if (bezig) return <Reeks kaarten={kaarten} bron="sessie" titel="Sessie" onStop={() => nav('/chem')} />
  return (
    <div className="space-y-4">
      <PaginaTitel>Dagelijkse sessie</PaginaTitel>
      {!kaarten.length ? (
        <section className="card space-y-3">
          <p>Niets te doen vandaag: alles is herhaald en je nieuwe kaarten voor vandaag zijn gestart.</p>
          <div className="flex flex-wrap gap-2"><Link className="btn btn-primary" to="/chem/oefenen"><Icoon naam="Target" size={16} />Vrij oefenen</Link><Link className="btn" to="/chem">Terug</Link></div>
        </section>
      ) : (
        <section className="card space-y-3">
          <p className="text-sm text-slate-600 dark:text-slate-400">
            {kaarten.length} vragen: {plan.due.length} te herhalen, {plan.nieuw.length} nieuw{plan.zwak.length ? `, ${plan.zwak.length} extra voor je zwakste vaardigheden` : ''}{plan.misvatting.length ? `, ${plan.misvatting.length} voor terugkerende misvattingen` : ''}. Hoofdstukken en vaardigheden wisselen elkaar af; bij een herhaalde kaart krijg je een andere variant.
          </p>
          {plan.zwakkeVaardigheden.length > 0 && <p className="text-sm">Zwakste vaardigheden: {plan.zwakkeVaardigheden.map((v) => VAARDIGHEID_LABEL[v]).join(', ')}.</p>}
          {plan.topMisvattingen.length > 0 && <p className="text-sm">Terugkerende misvattingen: {plan.topMisvattingen.map(misvattingNaam).join('; ')}.</p>}
          <button className="btn btn-primary" onClick={() => { setBezig(true); window.scrollTo(0, 0) }}>Start de sessie<Icoon naam="ArrowRight" size={16} /></button>
        </section>
      )}
    </div>
  )
}
