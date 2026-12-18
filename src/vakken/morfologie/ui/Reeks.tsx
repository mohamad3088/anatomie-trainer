// Een reeks morfologiekaarten in SessieKader: herkennen in stappen (HerkenKaart) of een opgave (OpgaveKaart).
// De sessie werkt FSRS bij; oefenen en de trainers loggen alleen (rapport), tenzij `fsrs` aan staat.
import { useMemo, useRef, useState } from 'react'
import { StopKnop } from '../../../components/Oefen'
import { SessieKader, SessieKlaar } from '../../../components/Pagina'
import type { LogRec } from '../../../lib/db'
import { mulberry32 } from '../../../lib/questions'
import { useApp } from '../../../state'
import { maakHerk, maakOpgave, type Filters, type MorfSpec } from '../kaarten'
import { bewaar } from '../laad'
import HerkenKaart from './HerkenKaart'
import OpgaveKaart from './OpgaveKaart'
import type { Herkenning } from '../gen/herkennen'
import type { Opgave } from '../opgave'

export type Uitslag = { totaal: number; juist: number; fout: number; ms: number }

export default function Reeks({ specs, bron = 'oefenen', fsrs = false, filters = {}, herkMc = false, onStop, titel = 'Reeks' }: {
  specs: readonly MorfSpec[]
  bron?: LogRec['bron']
  fsrs?: boolean
  filters?: Filters
  /** herkennen als gewone meerkeuzevraag in plaats van in stappen */
  herkMc?: boolean
  onStop: (res?: Uitslag) => void
  titel?: string
}) {
  const { inst } = useApp()
  const [i, setI] = useState(0)
  const [stand, setStand] = useState({ juist: 0, fout: 0 })
  const ms = useRef(0)
  const seed = useRef(Math.floor(Math.random() * 2 ** 30))
  const spec = specs[i]
  const ding = useMemo((): { h: Herkenning; o?: undefined } | { o: Opgave; h?: undefined } | null => {
    if (!spec) return null
    const rng = mulberry32(seed.current + i * 7919)
    if (spec.vorm === 'herk' && !herkMc) {
      const h = maakHerk(spec, rng, filters)
      return h ? { h } : null
    }
    const o = maakOpgave(spec, rng, filters)
    return o ? { o } : null
  }, [spec, i])

  const res: Uitslag = { totaal: stand.juist + stand.fout, juist: stand.juist, fout: stand.fout, ms: ms.current }
  if (!spec)
    return (
      <div className="card space-y-3 text-center">
        <SessieKlaar res={res} titel={`${titel} klaar`} />
        <button className="btn btn-primary" onClick={() => onStop(res)}>Terug</button>
      </div>
    )

  const volgende = async (a: { rating: 1 | 2 | 3 | 4; punten: number; ms: number; gegeven?: string }) => {
    ms.current += a.ms
    setStand((s) => (a.rating >= 3 ? { ...s, juist: s.juist + 1 } : { ...s, fout: s.fout + 1 }))
    await bewaar(spec, { ...a, bron, fsrs, retentie: inst.retentie })
    setI((x) => x + 1)
    window.scrollTo(0, 0)
  }

  return (
    <div className="space-y-3">
      <StopKnop onClick={() => onStop(res)} />
      <SessieKader positie={i + 1} totaal={specs.length} stand={stand}>
        {ding?.h ? (
          <HerkenKaart key={`${spec.id}-${i}`} h={ding.h} onKlaar={(u) => void volgende({ rating: u.rating, punten: u.punten, ms: u.ms, gegeven: u.gegeven })} />
        ) : ding?.o ? (
          <OpgaveKaart key={`${spec.id}-${i}`} opgave={ding.o} onKlaar={(u) => void volgende({ rating: u.juist ? 3 : 1, punten: u.juist ? 1 : 0, ms: u.ms, gegeven: u.gegeven })} />
        ) : (
          <div className="space-y-2"><p>Voor deze kaart kon geen vraag gemaakt worden (filters te streng?).</p><button className="btn" onClick={() => setI((x) => x + 1)}>Overslaan</button></div>
        )}
      </SessieKader>
    </div>
  )
}
