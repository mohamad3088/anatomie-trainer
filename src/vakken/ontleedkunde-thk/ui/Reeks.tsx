// Een reeks vragen met de gedeelde VraagRunner in SessieKader (eigen runner: maakVraagVoor geeft null voor "thk").
// `fsrs` = het antwoord werkt ook de planning (db.kaarten) bij; anders wordt alleen gelogd.
import { useEffect, useRef, useState } from 'react'
import { StopKnop } from '../../../components/Oefen'
import { SessieKader, SessieKlaar } from '../../../components/Pagina'
import VraagRunner, { type Resultaat } from '../../../components/VraagRunner'
import { db, type LogRec } from '../../../lib/db'
import type { Vraag } from '../../../lib/questions'
import { logVan, nieuweKaart, pasToe } from '../../../lib/srs'
import { useApp } from '../../../state'
import { maakOkVraag, type OkSpec, type RelVorm } from '../kaarten'

export type Uitslag = { totaal: number; juist: number; fout: number; ms: number }

export default function Reeks({ specs, bron = 'oefenen', vorm, fsrs = false, onStop, titel = 'Reeks', maak }: {
  specs: readonly OkSpec[]
  bron?: LogRec['bron']
  /** vaste vorm voor relatievragen (anders willekeurig) */
  vorm?: RelVorm
  fsrs?: boolean
  onStop: (res?: Uitslag) => void
  titel?: string
  /** eigen vraag per kaart (bv. een hele dia als serie) in plaats van maakOkVraag */
  maak?: (s: OkSpec) => Vraag | null
}) {
  const { ctx, inst } = useApp()
  const [i, setI] = useState(0)
  const [huidig, setHuidig] = useState<{ i: number; vraag: Vraag } | null>(null)
  const [stand, setStand] = useState({ juist: 0, fout: 0 })
  const ms = useRef(0)
  const spec = specs[i]
  useEffect(() => {
    if (!spec) return
    const v = maak ? maak(spec) : maakOkVraag(spec, Math.random, vorm)
    if (v) setHuidig({ i, vraag: v })
    else setI((x) => x + 1)
  }, [spec, i, vorm])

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
    const nu = new Date()
    // meerkeuze: gekozen en juiste optie als lab:<gekozen>@<juist> (verwarringsparen in het rapport; niet bij juist/fout)
    const v = huidig?.vraag
    const kies = v?.vorm === 'mc' && v.mcN !== 2 ? v.opties?.find((o) => o.tekst === r.gegeven)?.id : undefined
    await db.logs.add(logVan(spec, r.rating, r.b.punten, r.ms, bron, nu, kies ? `lab:${kies}@${v?.juisteIds?.[0] ?? ''}` : r.gegevenId))
    if (fsrs && spec.fsrs) {
      const rec = (await db.kaarten.get(spec.id)) ?? nieuweKaart(spec, nu)
      await db.kaarten.put(pasToe(rec, r.rating, nu, inst.retentie).rec)
    }
    setI((x) => x + 1)
    window.scrollTo(0, 0)
  }

  return (
    <div className="space-y-3">
      <StopKnop onClick={() => onStop()} />
      <SessieKader positie={i + 1} totaal={specs.length} stand={stand}>
        {huidig?.i === i ? <VraagRunner key={`${spec.id}-${i}`} vraag={huidig.vraag} ctx={ctx} fsrsKnoppen={fsrs} onKlaar={klaar} /> : <p>Laden…</p>}
      </SessieKader>
    </div>
  )
}
