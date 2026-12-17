// Trainers: bloedgas en ionen, rekenen en scores, shockprofielen. Kies een trainer (5 opgaven) of een mix van de groep.
import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import Icoon from '../../../components/Icoon'
import { StopKnop } from '../../../components/Oefen'
import { PaginaTitel } from '../../../components/Pagina'
import { schud } from '../gen/basis'
import { GENERATOREN, GENERATOR_BY_ID } from '../gen'
import { hoofdstukTitel, sectieVoor } from '../inhoud'
import { laadStand, type TrainerStand } from '../trainers'
import { GROEP_LABEL, type TrainerGroep } from '../types'
import { TrainerReeks } from '../ui/Trainer'

const GROEPEN = Object.keys(GROEP_LABEL) as TrainerGroep[]
const UITLEG: Record<TrainerGroep, string> = {
  bloedgas: 'Een realistisch bloedgas met ionogram: pH, primaire stoornis, compensatie (formules van H13), anion gap, oorzaak en Na⁺/K⁺. Ook gemengde stoornissen met een normale pH.',
  reken: 'Alleen wat met getallen in de samenvatting staat: plasma-expansie, onderhoudsvocht, basisbehoeften, P/F en ARDS, MAP, osmolaliteit, AKI, KCl, Apfel, Aldrete, Lee, Alvarado, ΔSOFA en nuchterheid.',
  shock: 'Profiel (bloeddruk, debiet, CVD, hartfrequentie, SvO₂, acra, capillaire refill) → vorm van shock → oorzaak → causale én supportieve aanpak; daarnaast de mengvormen.',
  medicatie: 'Thuismedicatie rond een ingreep: stoppen, doorgeven, aanpassen, stressdosis of stoppen en overbruggen, met de uitzonderingen (neuraxiale anesthesie, recente stent, oog- en hersenchirurgie, …), met het aantal dagen vooraf en de reden.',
  herkennen: 'Koppelen: semiologische tekens, regio\'s van de buik, de 5 W\'s van postoperatieve koorts en beeldvragen met figuren uit de samenvatting.',
}
const AANTAL = 5

export default function Trainers() {
  const [params, setParams] = useSearchParams()
  const groep = (GROEPEN.includes(params.get('groep') as TrainerGroep) ? params.get('groep') : GENERATOR_BY_ID.get(params.get('gen') ?? '')?.groep ?? 'bloedgas') as TrainerGroep
  const [reeks, setReeks] = useState<{ ids: string[]; nr: number } | null>(null)
  const [stand, setStand] = useState<Map<string, TrainerStand>>(new Map())
  useEffect(() => {
    if (!reeks) void laadStand().then(setStand)
  }, [reeks])
  const lijst = GENERATOREN.filter((g) => g.groep === groep)
  const start = (ids: string[]) => setReeks((r) => ({ ids, nr: (r?.nr ?? 0) + 1 }))
  const eenTrainer = (id: string) => Array.from({ length: AANTAL }, () => id)
  const mix = () => Array.from({ length: AANTAL }, () => schud(lijst, Math.random)[0].id)

  if (reeks)
    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between gap-2">
          <PaginaTitel>{reeks.ids.every((x) => x === reeks.ids[0]) ? GENERATOR_BY_ID.get(reeks.ids[0])!.naam : `Mix: ${GROEP_LABEL[groep]}`}</PaginaTitel>
          <StopKnop onClick={() => setReeks(null)} />
        </div>
        <TrainerReeks key={reeks.nr} ids={reeks.ids} bron="oefenen" onOpnieuw={() => start(reeks.ids.every((x) => x === reeks.ids[0]) ? reeks.ids : mix())} />
      </div>
    )

  return (
    <div className="space-y-4">
      <PaginaTitel>Trainers</PaginaTitel>
      <div className="flex flex-wrap gap-2" role="tablist">
        {GROEPEN.map((g) => (
          <button key={g} role="tab" aria-selected={g === groep} className={`btn ${g === groep ? 'btn-primary' : ''}`} onClick={() => setParams({ groep: g })}>{GROEP_LABEL[g]}</button>
        ))}
      </div>
      <p className="text-sm text-slate-600 dark:text-slate-400">{UITLEG[groep]} Elke stap krijgt meteen uitleg met de bron in de samenvatting.</p>
      {lijst.length > 1 && <button className="btn btn-primary" onClick={() => start(mix())}><Icoon naam="Shuffle" size={16} /> Mix van {AANTAL} opgaven</button>}
      <ul className="grid gap-3 sm:grid-cols-2">
        {lijst.map((g) => {
          const st = stand.get(g.id)
          const gekozen = params.get('gen') === g.id
          return (
            <li key={g.id} className={`card flex flex-col gap-2 ${gekozen ? 'ring-2 ring-teal-500' : ''}`}>
              <div>
                <p className="font-semibold">{g.naam}</p>
                <p className="text-xs text-slate-500">
                  <Link className="underline" to={`/zorg/lezen/${sectieVoor(g.hoofdstuk, g.kop)}`}>H{g.hoofdstuk} {hoofdstukTitel(g.hoofdstuk)} › {g.kop}</Link>
                </p>
              </div>
              <p className="text-xs text-slate-500">{st ? `${st.aantal}× geoefend · laatste 5: ${Math.round(100 * st.gemiddeld)} % juist` : 'Nog niet geoefend'}</p>
              <button className="btn mt-auto self-start" onClick={() => start(eenTrainer(g.id))}>Start {AANTAL} opgaven</button>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
