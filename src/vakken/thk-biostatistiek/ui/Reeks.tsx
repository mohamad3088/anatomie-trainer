// Een reeks opgaven in SessieKader, met logging (`lab:<gekozen>@<juist>`) en, in de sessie, FSRS per concept.
import { useEffect, useMemo, useRef, useState } from 'react'
import { StopKnop } from '../../../components/Oefen'
import { SessieKader, SessieKlaar } from '../../../components/Pagina'
import { db, type LogRec } from '../../../lib/db'
import { logVan, nieuweKaart, pasToe } from '../../../lib/srs'
import { useApp } from '../../../state'
import { K } from '../bank'
import { conceptKaartId } from '../kaarten'
import type { Opgave } from '../types'
import Kaart, { type Uitslag } from './Kaart'

export type ReeksItem = { kaartId: string; /** in de sessie: het concept dat FSRS bijwerkt */ concept?: string; /** Oefenen: gekozen hoofdstukken (generatoren kiezen dan een variant daaruit) */ hoofdstukken?: number[] }

/** Een antwoord loggen; met `concept` ook dat concept herplannen (FSRS per concept). */
export async function bewaar(u: Uitslag, bron: LogRec['bron'], retentie: number, concept?: { tag: string; rating: 1 | 3 }) {
  const nu = new Date()
  const spec = K.byId.get(u.kaartId)
  if (!spec) return
  await db.logs.add(logVan(spec, u.juist ? 3 : 1, u.juist ? 1 : 0, u.ms, bron, nu, u.gegeven))
  if (!concept) return
  const c = K.byId.get(conceptKaartId(concept.tag))
  if (!c) return
  const rec = (await db.kaarten.get(c.id)) ?? nieuweKaart(c, nu)
  await db.kaarten.put(pasToe(rec, concept.rating, nu, retentie).rec)
}

export default function Reeks({ items, bron = 'oefenen', moeilijk = false, onStop, titel = 'Reeks' }: { items: ReeksItem[]; bron?: 'oefenen' | 'sessie'; moeilijk?: boolean; onStop: () => void; titel?: string }) {
  const { inst } = useApp()
  const [i, setI] = useState(0)
  const [stand, setStand] = useState({ juist: 0, fout: 0 })
  const ms = useRef(0)
  /** concepten die in deze sessie al herpland zijn; true = daarna ook al eens als fout teruggezet */
  const gepland = useRef(new Map<string, boolean>())
  const item = items[i]
  const opgave: Opgave | null = useMemo(() => (item ? K.opgave(item.kaartId, { moeilijk, hoofdstukken: item.hoofdstukken }) : null), [item, moeilijk])
  useEffect(() => {
    if (item && !opgave) setI((x) => x + 1)
  }, [item, opgave])

  if (!item) {
    const res = { totaal: stand.juist + stand.fout, juist: stand.juist, fout: stand.fout, ms: ms.current }
    return (
      <div className="card space-y-3 text-center">
        <SessieKlaar res={res} titel={`${titel} klaar`} />
        <button className="btn btn-primary" onClick={onStop}>Terug</button>
      </div>
    )
  }

  const opAntwoord = async (u: Uitslag) => {
    ms.current += u.ms
    // onzekere oude vragen (antwoord onzeker of zonder opties): antwoord tonen, niet tellen en niet loggen
    if (opgave?.onzeker) return
    setStand((s) => (u.juist ? { ...s, juist: s.juist + 1 } : { ...s, fout: s.fout + 1 }))
    let concept: { tag: string; rating: 1 | 3 } | undefined
    if (bron === 'sessie' && item.concept) {
      const al = gepland.current.get(item.concept)
      if (al === undefined) {
        gepland.current.set(item.concept, !u.juist)
        concept = { tag: item.concept, rating: u.juist ? 3 : 1 }
      } else if (!u.juist && !al) {
        gepland.current.set(item.concept, true)
        concept = { tag: item.concept, rating: 1 }
      }
    }
    await bewaar(u, bron, inst.retentie, concept)
  }

  return (
    <div className="space-y-3">
      <StopKnop onClick={onStop} />
      <SessieKader positie={i + 1} totaal={items.length} stand={stand} zonderKaart>
        {opgave ? (
          <Kaart
            key={`${item.kaartId}-${i}`}
            opgave={opgave}
            onAntwoord={opAntwoord}
            onVolgende={() => {
              setI((x) => x + 1)
              window.scrollTo(0, 0)
            }}
          />
        ) : (
          <p>Laden…</p>
        )}
      </SessieKader>
    </div>
  )
}
