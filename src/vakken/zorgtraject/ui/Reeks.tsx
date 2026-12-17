// Een reeks kaarten na elkaar (sessie, oefenen, flashcards, controlevragen): vragen, bouwstenen en trainer-opgaven door elkaar.
import { useMemo, useRef, useState } from 'react'
import { SessieKader, SessieKlaar } from '../../../components/Pagina'
import { mulberry32 } from '../../../lib/questions'
import { BOUWSTEEN_BY_ID, ITEM_BY_ID } from '../bank'
import { GENERATOR_BY_ID } from '../gen'
import { bewaar } from '../kaarten'
import { logOpgave } from '../trainers'
import { TrainerKaart } from './Trainer'
import { BouwsteenKaart, ItemKaart, type Uitkomst } from './Vragen'

export type ReeksUitslag = { totaal: number; juist: number; bijna: number; fout: number }

export function Reeks({ ids, bron, onKlaar, kort = false, retentie = 0.9 }: { ids: string[]; bron: 'sessie' | 'oefenen' | 'leren'; onKlaar?: (r: ReeksUitslag) => void; kort?: boolean; retentie?: number }) {
  const [pos, setPos] = useState(0)
  const [stand, setStand] = useState({ juist: 0, fout: 0 })
  const begin = useRef(Date.now())
  const start = useRef(Date.now())
  const opgaven = useMemo(() => new Map(ids.filter((id) => id.startsWith('zt:gen:')).map((id, i) => [`${id}#${i}`, GENERATOR_BY_ID.get(id)?.maak(mulberry32(Math.floor(Math.random() * 2 ** 31)))])), [ids])
  // half juist (bv. stelling goed herkend maar verbetering fout) telt als fout: de teller toont alleen juist en fout
  const tel = (f: number) => setStand((s) => (f >= 0.8 ? { ...s, juist: s.juist + 1 } : { ...s, fout: s.fout + 1 }))
  const volgende = () => {
    start.current = Date.now()
    if (pos + 1 >= ids.length) onKlaar?.({ totaal: ids.length, bijna: 0, ...stand })
    setPos(pos + 1)
    if (!kort) window.scrollTo(0, 0)
  }
  if (pos >= ids.length) {
    if (kort) return null
    return <div className="card text-center"><SessieKlaar res={{ totaal: ids.length, ...stand, ms: Date.now() - begin.current }} /></div>
  }
  const id = ids[pos]
  const antwoord = (u: Uitkomst) => {
    tel(u.punten)
    void bewaar(id, { ...u, ms: Date.now() - start.current }, bron, retentie)
  }
  let inhoud
  const [, soort, rest] = /^zt:(v|bs|gen):(.+)$/.exec(id) ?? []
  if (soort === 'v' && ITEM_BY_ID.get(rest)) inhoud = <ItemKaart key={id + pos} item={ITEM_BY_ID.get(rest)!} onAntwoord={antwoord} onVolgende={volgende} />
  else if (soort === 'bs' && BOUWSTEEN_BY_ID.get(rest)) inhoud = <BouwsteenKaart key={id + pos} b={BOUWSTEEN_BY_ID.get(rest)!} onAntwoord={antwoord} onVolgende={volgende} />
  else if (soort === 'gen') {
    const sleutel = [...opgaven.keys()].filter((k) => k.startsWith(`${id}#`))[ids.slice(0, pos).filter((x) => x === id).length]
    const o = opgaven.get(sleutel)
    inhoud = o ? (
      <TrainerKaart key={id + pos} opgave={o} onKlaar={(juist) => { const f = juist / o.stappen.length; tel(f); void logOpgave(o, juist, Date.now() - start.current, bron); volgende() }} />
    ) : null
  }
  if (!inhoud) {
    // onbekende kaart (bv. na een nieuwe import): overslaan
    queueMicrotask(volgende)
    return null
  }
  if (kort) return <div className="space-y-2"><p className="text-xs text-slate-500">Vraag {pos + 1} van {ids.length}</p>{inhoud}</div>
  return <SessieKader positie={pos + 1} totaal={ids.length} stand={stand}>{inhoud}</SessieKader>
}
