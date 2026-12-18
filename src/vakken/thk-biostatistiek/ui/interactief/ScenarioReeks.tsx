// Een reeks designscenario's (tbs:sc:*) met een vaste vraagsoort (design, domein, niveau, bias) of alles door elkaar.
// Gebruikt de opgaven van kaarten.ts; logt alleen (tbs:sc:<id>, lab:<gekozen>@<juist>), geen FSRS.
import { useMemo, useState } from 'react'
import { StopKnop } from '../../../../components/Oefen'
import { SessieKader, SessieKlaar } from '../../../../components/Pagina'
import { K } from '../../bank'
import { GEZIEN, type ScenarioVraag } from '../../kaarten'
import { schudOpties } from '../../gezien'
import type { Opgave } from '../../types'
import Kaart from '../Kaart'
import { logOefening } from './log'

const PREFIX: Record<ScenarioVraag, string> = { design: 'design/', vraagtype: 'vraagtype', niveau: 'niveau/', bias: 'bias/' }

export function scenarioOpgave(id: string, soort: ScenarioVraag | 'alle', moeilijk: boolean): Opgave | null {
  if (soort === 'alle') return K.opgave(id, { moeilijk })
  for (let i = 0; i < 60; i++) {
    const o = K.ruw(id, { rng: Math.random, moeilijk })
    if (o?.variant.startsWith(PREFIX[soort])) {
      GEZIEN.noteer(id, o.variant)
      return schudOpties(o, Math.random)
    }
  }
  return null
}

export default function ScenarioReeks({ ids, soort, moeilijk, onStop }: { ids: string[]; soort: ScenarioVraag | 'alle'; moeilijk: boolean; onStop: () => void }) {
  const [i, setI] = useState(0)
  const [stand, setStand] = useState({ juist: 0, fout: 0 })
  const [ms, setMs] = useState(0)
  const id = ids[i]
  const opgave = useMemo(() => (id ? scenarioOpgave(id, soort, moeilijk) : null), [id, soort, moeilijk])
  if (!id) {
    return (
      <div className="card space-y-3 text-center">
        <SessieKlaar res={{ totaal: stand.juist + stand.fout, juist: stand.juist, fout: stand.fout, ms }} titel="Reeks klaar" />
        <button className="btn btn-primary" onClick={onStop}>Terug</button>
      </div>
    )
  }
  return (
    <div className="space-y-3">
      <StopKnop onClick={onStop} />
      <SessieKader positie={i + 1} totaal={ids.length} stand={stand} zonderKaart>
        {opgave ? (
          <Kaart
            key={`${id}-${i}`}
            opgave={opgave}
            onAntwoord={(u) => {
              setMs((m) => m + u.ms)
              setStand((s) => (u.juist ? { ...s, juist: s.juist + 1 } : { ...s, fout: s.fout + 1 }))
              return logOefening(u.kaartId, { juist: u.juist, ms: u.ms, gegeven: u.gegeven, hoofdstuk: opgave.hoofdstuk })
            }}
            onVolgende={() => { setI((x) => x + 1); window.scrollTo(0, 0) }}
          />
        ) : (
          <div className="card space-y-2"><p>Deze vraag kan niet gemaakt worden.</p><button className="btn" onClick={() => setI((x) => x + 1)}>Volgende</button></div>
        )}
      </SessieKader>
    </div>
  )
}
