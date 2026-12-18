// Trainers: generatoren met telkens nieuwe getallen of een andere casus (waarheid in code, gen/).
import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { StopKnop } from '../../../components/Oefen'
import { PaginaTitel } from '../../../components/Pagina'
import { GENERATOREN, GENERATOR_BY_ID } from '../gen'
import { GROEP_LABEL, VAARDIGHEID_LABEL, type TrainerGroep } from '../types'
import { Reeks } from '../ui/Reeks'

const GROEPEN: TrainerGroep[] = ['redeneren', 'emd', 'kwaliteit']

export default function Trainers() {
  const [params, setParams] = useSearchParams()
  const gen = params.get('gen')
  const [aantal, setAantal] = useState(5)
  const [nr, setNr] = useState(0)
  const g = gen ? GENERATOR_BY_ID.get(gen) : undefined
  if (g)
    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between gap-2"><PaginaTitel>{g.naam}</PaginaTitel><StopKnop onClick={() => setParams({})}>Andere trainer</StopKnop></div>
        <Reeks key={`${g.id}-${nr}`} ids={Array.from({ length: aantal }, () => g.id)} bron="oefenen" naKlaar={<button className="btn btn-primary" onClick={() => setNr(nr + 1)}>Nog {aantal}</button>} />
      </div>
    )
  return (
    <div className="space-y-5">
      <PaginaTitel>Trainers</PaginaTitel>
      <p className="text-sm text-slate-600 dark:text-slate-400">Elke trainer maakt telkens een nieuwe opgave: andere getallen, een andere casus, andere opties. Het juiste antwoord wordt berekend uit de regels van de samenvatting (woordscores, formules, tabellen), en elke foute optie is een fout die je echt kan maken.</p>
      <label className="flex items-center gap-2 text-sm">Opgaven per reeks
        <select className="input !w-auto !py-1" value={aantal} onChange={(e) => setAantal(Number(e.target.value))}>{[3, 5, 10, 20].map((n) => <option key={n}>{n}</option>)}</select>
      </label>
      {GROEPEN.map((gr) => (
        <section key={gr} className="space-y-2">
          <h2 className="text-lg font-semibold">{GROEP_LABEL[gr]}</h2>
          <ul className="grid gap-2 sm:grid-cols-2">
            {GENERATOREN.filter((x) => x.groep === gr).map((x) => (
              <li key={x.id}>
                <button className="card flex h-full w-full flex-col items-start gap-1 !p-4 text-left hover:border-teal-500" onClick={() => setParams({ gen: x.id })}>
                  <span className="font-semibold">{x.naam}</span>
                  <span className="text-xs text-slate-500">H{x.hoofdstuk} · {VAARDIGHEID_LABEL[x.vaardigheid]}</span>
                </button>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  )
}
