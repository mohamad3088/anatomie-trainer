import { PaginaTitel } from '../../../components/Pagina'
import { StopKnop } from '../../../components/Oefen'
// Eindeloos oefenen met nieuwe getallen: de SPSS-uitvoerlezer en de hoofdrekensommen.
import { useState } from 'react'
import VraagRunner, { type Resultaat } from '../../../components/VraagRunner'
import { db } from '../../../lib/db'
import type { Vraag } from '../../../lib/questions'
import { logVan } from '../../../lib/srs'
import { useApp } from '../../../state'
import { GENERATOREN, SPEC_BY_ID, maakBiostatVraag } from '../kaarten'

const TEKST = {
  uitvoer: { titel: 'SPSS-uitvoer lezen', uitleg: 'Tabellen zoals in de werkzittingen, met telkens andere getallen. Kies welke uitspraak klopt, of welke niet.' },
  reken: { titel: 'Rekenen zonder rekenmachine', uitleg: 'Kleine sommen zoals ze op het examen kunnen komen: ronde getallen, en de foute opties zijn de klassieke vergissingen.' },
}

type Huidig = { id: string; vraag: Vraag; nr: number }

export default function BiostatGeneratoren({ groep }: { groep: keyof typeof TEKST }) {
  const { ctx } = useApp()
  const lijst = GENERATOREN.filter((g) => g.groep === groep)
  const [keuze, setKeuze] = useState<string | null>(null)
  const [huidig, setHuidig] = useState<Huidig | null>(null)
  const [stand, setStand] = useState({ juist: 0, totaal: 0 })

  const volgende = (gekozen: string, vorige?: string) => {
    const pool = gekozen ? [gekozen] : lijst.map((g) => g.id).filter((id) => id !== vorige)
    const id = pool[Math.floor(Math.random() * pool.length)]
    setHuidig((h) => ({ id, vraag: maakBiostatVraag(SPEC_BY_ID.get(id)!)!, nr: (h?.nr ?? 0) + 1 }))
  }
  const start = (id: string) => {
    setKeuze(id)
    setStand({ juist: 0, totaal: 0 })
    volgende(id)
    window.scrollTo(0, 0)
  }
  const klaar = async (r: Resultaat) => {
    await db.logs.add(logVan(SPEC_BY_ID.get(huidig!.id)!, r.rating, r.b.punten, r.ms, 'oefenen', new Date(), r.gegevenId))
    setStand((s) => ({ juist: s.juist + (r.b.oordeel === 'juist' ? 1 : 0), totaal: s.totaal + 1 }))
    volgende(keuze!, huidig!.id)
    window.scrollTo(0, 0)
  }

  if (huidig && keuze !== null)
    return (
      <div className="space-y-3">
        <div className="flex items-center justify-between gap-2 text-sm">
          <StopKnop onClick={() => setKeuze(null)} />
          <span>{stand.juist} van {stand.totaal} juist</span>
        </div>
        <VraagRunner key={huidig.nr} vraag={huidig.vraag} ctx={ctx} fsrsKnoppen={false} onKlaar={klaar} />
      </div>
    )

  return (
    <div className="space-y-4">
      <PaginaTitel>{TEKST[groep].titel}</PaginaTitel>
      <p className="text-slate-600 dark:text-slate-400">{TEKST[groep].uitleg}</p>
      <button className="btn btn-primary !px-8 !py-3" onClick={() => start('')}>Alles door elkaar</button>
      <div className="grid gap-2 sm:grid-cols-2">
        {lijst.map((g) => (
          <button key={g.id} className="card !p-3 text-left text-sm font-medium hover:border-teal-500" onClick={() => start(g.id)}>
            {g.titel}
          </button>
        ))}
      </div>
    </div>
  )
}
