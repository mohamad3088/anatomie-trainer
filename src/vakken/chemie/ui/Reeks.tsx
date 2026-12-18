// Een reeks chemievragen in SessieKader. Eigen runner (de gedeelde VraagRunner kent geen verantwoording):
// per kaart een ongeziene variant, de verantwoordingsvorm wisselt af, en elk antwoord wordt meteen bewaard.
import { useMemo, useRef, useState } from 'react'
import { StopKnop } from '../../../components/Oefen'
import { SessieKader, SessieKlaar } from '../../../components/Pagina'
import type { LogRec } from '../../../lib/db'
import { bewaar } from '../bewaar'
import { keerGezien } from '../gezien'
import { volgendeOpgave, type ChemKaart } from '../kaarten'
import { goedGegokt, kiesVorm, kwaliteit } from '../score'
import type { Moeilijkheid } from '../types'
import OpgaveKaart from './OpgaveKaart'

export type Uitslag = { totaal: number; juist: number; fout: number; gegokt: number; ms: number }

export default function Reeks({ kaarten, bron = 'oefenen', onStop, titel = 'Reeks', moeilijkheid }: { kaarten: readonly ChemKaart[]; bron?: LogRec['bron']; onStop: (res?: Uitslag) => void; titel?: string; /** generatoren op dit niveau (anders het niveau van de kaart) */ moeilijkheid?: Moeilijkheid }) {
  const [i, setI] = useState(0)
  const [stand, setStand] = useState({ juist: 0, bijna: 0, fout: 0, gegokt: 0 })
  const ms = useRef(0)
  const kaart = kaarten[i]
  // de vorm hangt af van hoe vaak je de kaart al zag (vóór deze keer), dus eerst tellen, dan de opgave maken
  const huidig = useMemo(() => {
    if (!kaart) return null
    const keer = keerGezien(kaart.id)
    const opgave = volgendeOpgave(kaart, Math.random, kaart.herkomst === 'gen' && moeilijkheid ? moeilijkheid : kaart.moeilijkheid)
    return { opgave, vorm: kiesVorm(opgave, kaart.id, keer) }
  }, [kaart, i])

  const res: Uitslag = { totaal: stand.juist + stand.bijna + stand.fout, juist: stand.juist, fout: stand.fout + stand.bijna, gegokt: stand.gegokt, ms: ms.current }
  if (!kaart || !huidig)
    return (
      <div className="card space-y-3 text-center">
        <SessieKlaar res={{ totaal: res.totaal, juist: stand.juist, bijna: stand.bijna, fout: stand.fout, ms: ms.current }} titel={`${titel} klaar`} />
        {stand.gegokt > 0 && <p className="text-sm text-amber-700 dark:text-amber-300">{stand.gegokt}× goed gegokt, fout geredeneerd</p>}
        <button className="btn btn-primary" onClick={() => onStop(res)}>Terug</button>
      </div>
    )

  return (
    <div className="space-y-3">
      <StopKnop onClick={() => onStop()} />
      <SessieKader positie={i + 1} totaal={kaarten.length} stand={stand}>
        <OpgaveKaart key={`${kaart.id}-${i}`} opgave={huidig.opgave} vorm={huidig.vorm} onKlaar={async (u, duur) => {
          ms.current += duur
          const k = kwaliteit(u)
          setStand((s) => ({ juist: s.juist + (k >= 1 ? 1 : 0), bijna: s.bijna + (k >= 0.5 && k < 1 ? 1 : 0), fout: s.fout + (k < 0.5 ? 1 : 0), gegokt: s.gegokt + (goedGegokt(u) ? 1 : 0) }))
          await bewaar(kaart.id, u, duur, bron)
          setI((x) => x + 1)
          window.scrollTo(0, 0)
        }} />
      </SessieKader>
    </div>
  )
}
