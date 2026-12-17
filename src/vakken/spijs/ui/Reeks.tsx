// Een reeks spijs-vragen met de gedeelde VraagRunner in SessieKader. Eigen runner omdat de gedeelde SessieRunner
// via maakVraagVoor (lib/vakken.ts) gaat, waar dit vak nog niet in staat. Oefenen logt alleen (geen planning);
// `naAntwoord` laat de sessie de conceptkaart bijwerken.
import { useEffect, useRef, useState } from 'react'
import { StopKnop } from '../../../components/Oefen'
import { SessieKader, SessieKlaar } from '../../../components/Pagina'
import VraagRunner, { type Resultaat } from '../../../components/VraagRunner'
import { db, type LogRec } from '../../../lib/db'
import type { Vraag } from '../../../lib/questions'
import { logVan } from '../../../lib/srs'
import { useApp } from '../../../state'
import type { Opgave } from '../gen/types'
import { K, maakSpijsVraag, type SpijsSpec } from '../kaarten'
import OpgaveKaart from './OpgaveKaart'

export type Uitslag = { totaal: number; juist: number; fout: number; ms: number }

export default function Reeks({ specs, bron = 'oefenen', naAntwoord, onStop, titel = 'Reeks', fsrsKnoppen = false }: {
  specs: readonly SpijsSpec[]
  bron?: LogRec['bron']
  naAntwoord?: (spec: SpijsSpec, r: Resultaat, i: number) => Promise<void>
  onStop: (res?: Uitslag) => void
  titel?: string
  fsrsKnoppen?: boolean
}) {
  const { ctx } = useApp()
  const [i, setI] = useState(0)
  const [huidig, setHuidig] = useState<{ i: number; vraag: Vraag | null; opgave: Opgave | null } | null>(null)
  const [stand, setStand] = useState({ juist: 0, fout: 0 })
  const ms = useRef(0)
  const spec = specs[i]
  useEffect(() => {
    // gegenereerde opgaven krijgen hun eigen weergave (doorslaggevende elementen lichten op)
    const opgave = spec?.herkomst === 'gen' ? K.opgave(spec.id) : null
    const vraag = spec && !opgave ? maakSpijsVraag(spec) : null
    setHuidig(spec ? { i, vraag, opgave } : null)
    if (spec && !vraag && !opgave) setI((x) => x + 1)
  }, [spec, i])

  const res: Uitslag = { totaal: stand.juist + stand.fout, juist: stand.juist, fout: stand.fout, ms: ms.current }
  if (!spec)
    return (
      <div className="card space-y-3 text-center">
        <SessieKlaar res={res} titel={`${titel} klaar`} />
        <button className="btn btn-primary" onClick={() => onStop(res)}>Terug</button>
      </div>
    )

  const klaar = async (r: Resultaat) => {
    ms.current += r.ms
    setStand((s) => (r.b.oordeel === 'juist' ? { ...s, juist: s.juist + 1 } : { ...s, fout: s.fout + 1 }))
    await db.logs.add(logVan(spec, r.rating, r.b.punten, r.ms, bron, new Date(), r.gegevenId))
    if (naAntwoord) await naAntwoord(spec, r, i)
    setI((x) => x + 1)
    if (bron !== 'leren') window.scrollTo(0, 0)
  }

  return (
    <div className="space-y-3">
      <StopKnop onClick={() => onStop()} />
      <SessieKader positie={i + 1} totaal={specs.length} stand={stand}>
        {huidig?.i === i && huidig.opgave ? (
          <OpgaveKaart key={`${spec.id}-${i}`} opgave={huidig.opgave} onKlaar={klaar} />
        ) : huidig?.i === i && huidig.vraag ? (
          <VraagRunner key={`${spec.id}-${i}`} vraag={huidig.vraag} ctx={ctx} fsrsKnoppen={fsrsKnoppen} onKlaar={klaar} />
        ) : (
          <p>Laden…</p>
        )}
      </SessieKader>
    </div>
  )
}
