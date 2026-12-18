// Een reeks oefenvragen van Filosofie in SessieKader, met logging (en in de sessie FSRS per concept).
import { useMemo, useState, type ReactNode } from 'react'
import { SessieKader, SessieKlaar } from '../../../components/Pagina'
import { db } from '../../../lib/db'
import { mulberry32 } from '../../../lib/questions'
import { logVan, nieuweKaart, pasToe } from '../../../lib/srs'
import { useApp } from '../../../state'
import { conceptNaam } from '../bank'
import { SPEC_BY_ID, conceptKaart, type Item } from '../kaarten'
import { maakOpgave } from '../opgaven'
import { maakVorm } from '../vormen'
import { InvulKaart, OmgekeerdKaart, StellingKaart, type FiUitslag } from './Kaarten'
import { VormKaart } from './Vormen'

/** Een antwoord bewaren: altijd een log (soort = de vorm); met `plan` (sessie) ook het concept herplannen. */
export async function bewaar(u: FiUitslag, bron: 'sessie' | 'oefenen' | 'leren', retentie: number, plan?: { concept: string }) {
  const spec = SPEC_BY_ID.get(u.kaartId)
  if (!spec) return
  const nu = new Date()
  const rating = u.uitslag === 'juist' ? 3 : u.uitslag === 'bijna' ? 2 : 1
  await db.logs.add(logVan({ ...spec, soort: u.vorm }, rating, u.punten, u.ms, bron, nu, u.gegeven))
  if (!plan) return
  const c = SPEC_BY_ID.get(conceptKaart(plan.concept))
  if (!c) return
  const rec = (await db.kaarten.get(c.id)) ?? nieuweKaart(c, nu)
  await db.kaarten.put(pasToe(rec, u.uitslag === 'juist' ? 3 : 1, nu, retentie).rec)
}

export function FiloReeks({ items, onKlaar, bron = 'oefenen', naAntwoord, einde, titel = 'Reeks klaar' }: {
  items: Item[]
  onKlaar?: (r: { juist: number; bijna: number; totaal: number }) => void
  /** 'sessie': de pagina plant zelf het concept via `naAntwoord` */
  bron?: 'sessie' | 'oefenen'
  naAntwoord?: (u: FiUitslag, i: number) => void | Promise<void>
  /** extra stap onder het slotscherm (bv. het essay van de sessie) */
  einde?: ReactNode
  titel?: string
}) {
  const { inst } = useApp()
  const [seed] = useState(() => Math.floor(Math.random() * 2 ** 31))
  const [i, setI] = useState(0)
  const [stand, setStand] = useState({ juist: 0, bijna: 0, fout: 0 })
  const [laatste, setLaatste] = useState<FiUitslag | null>(null)
  const opgave = useMemo(() => (items[i] ? (maakVorm(items[i], mulberry32(seed + i * 7919)) ?? maakOpgave(items[i], mulberry32(seed + i * 7919))) : null), [items, i, seed])

  if (i >= items.length || !opgave) {
    return (
      <div className="card text-center">
        <SessieKlaar res={{ totaal: items.length, ...stand }} titel={titel} />
        {einde}
      </div>
    )
  }
  const antwoord = async (u: FiUitslag) => {
    setLaatste(u)
    const n = { ...stand, [u.uitslag]: stand[u.uitslag] + 1 }
    setStand(n)
    if (i + 1 >= items.length) onKlaar?.({ juist: n.juist, bijna: n.bijna, totaal: items.length })
    await bewaar(u, bron, inst.retentie)
    await naAntwoord?.(u, i)
  }
  const volgende = () => {
    setLaatste(null)
    setI(i + 1)
  }
  const sleutel = `${items[i].sleutel}-${i}`
  return (
    <SessieKader positie={i + 1} totaal={items.length} stand={stand} zonderKaart>
      {laatste && <p className="text-xs text-slate-500 dark:text-slate-400">Concepten: {laatste.tags.map(conceptNaam).join(', ')}</p>}
      {opgave.soort === 'invul' && <InvulKaart key={sleutel} opgave={opgave} onAntwoord={antwoord} onVolgende={volgende} />}
      {opgave.soort === 'omgekeerd' && <OmgekeerdKaart key={sleutel} opgave={opgave} onAntwoord={antwoord} onVolgende={volgende} />}
      {(opgave.soort === 'keuze' || opgave.soort === 'koppel' || opgave.soort === 'volgorde') && <VormKaart key={sleutel} opgave={opgave} onAntwoord={antwoord} onVolgende={volgende} />}
      {opgave.soort === 'stelling' && <StellingKaart key={sleutel} opgave={opgave.stelling} kaartId={opgave.kaartId} label={opgave.label} onAntwoord={antwoord} onVolgende={volgende} />}
    </SessieKader>
  )
}
