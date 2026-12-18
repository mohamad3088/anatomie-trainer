// Een reeks Biofysica-vragen in SessieKader. De vraag wordt pas gebouwd als ze aan de beurt is (generatoren: elke
// keer andere getallen). `naAntwoord` laat de sessie de conceptkaart bijwerken; Oefenen logt alleen.
import { useEffect, useRef, useState } from 'react'
import { StopKnop } from '../../../components/Oefen'
import { SessieKader, SessieKlaar } from '../../../components/Pagina'
import type { LogRec } from '../../../lib/db'
import { maak } from '../alle'
import { bewaar } from '../laad'
import type { BVraag } from '../types'
import Vraag, { type Antwoord } from './Vraag'

export type ReeksUitslag = { totaal: number; juist: number; fout: number; ms: number }

export default function Reeks({ ids, bron = 'oefenen', naAntwoord, onStop, titel = 'Reeks' }: {
  ids: readonly string[]
  bron?: LogRec['bron']
  naAntwoord?: (v: BVraag, a: Antwoord, i: number) => Promise<void>
  onStop: (res?: ReeksUitslag) => void
  titel?: string
}) {
  const [i, setI] = useState(0)
  const [vraag, setVraag] = useState<{ i: number; v: BVraag } | null>(null)
  const [stand, setStand] = useState({ juist: 0, bijna: 0, fout: 0 })
  const ms = useRef(0)
  const id = ids[i]
  useEffect(() => {
    if (!id) return
    const v = maak(id)
    if (v) setVraag({ i, v })
    else setI((x) => x + 1)
  }, [id, i])

  const res: ReeksUitslag = { totaal: stand.juist + stand.bijna + stand.fout, juist: stand.juist, fout: stand.fout + stand.bijna, ms: ms.current }
  if (!id)
    return (
      <div className="card space-y-3 text-center">
        <SessieKlaar res={{ ...res, bijna: stand.bijna, fout: stand.fout }} titel={`${titel} klaar`} />
        <button className="btn btn-primary" onClick={() => onStop(res)}>Terug</button>
      </div>
    )

  const klaar = async (a: Antwoord) => {
    if (!vraag) return
    ms.current += a.ms
    const f = a.uitslag.max ? a.uitslag.punten / a.uitslag.max : 0
    setStand((s) => (a.uitslag.juist ? { ...s, juist: s.juist + 1 } : f >= 0.5 ? { ...s, bijna: s.bijna + 1 } : { ...s, fout: s.fout + 1 }))
    if (naAntwoord) await naAntwoord(vraag.v, a, i)
    else await bewaar(vraag.v, a, bron)
    setI((x) => x + 1)
    window.scrollTo(0, 0)
  }

  return (
    <div className="space-y-3">
      <StopKnop onClick={() => onStop()} />
      <SessieKader positie={i + 1} totaal={ids.length} stand={stand}>
        {vraag?.i === i ? <Vraag key={`${vraag.v.id}-${i}`} v={vraag.v} onKlaar={klaar} /> : <p>Laden…</p>}
      </SessieKader>
    </div>
  )
}
