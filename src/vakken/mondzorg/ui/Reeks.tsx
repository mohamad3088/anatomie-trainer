// Eindeloze reeks meerkeuzevragen (generatoren en dossiers) met de gedeelde VraagRunner.
// Elk antwoord wordt gelogd (geen FSRS-schema per vraag: dat komt per concept in de sessie).
import { useState } from 'react'
import VraagRunner, { type Resultaat } from '../../../components/VraagRunner'
import { StopKnop } from '../../../components/Oefen'
import { db } from '../../../lib/db'
import type { Vraag } from '../../../lib/questions'
import { logVan } from '../../../lib/srs'
import { useApp } from '../../../state'
import type { PmzLogSpec } from '../bouw'

export type Item = { vraag: Vraag; spec: PmzLogSpec }

export default function Reeks({ volgende, onStop, totaal }: { volgende: (vorige?: string) => Item; onStop: () => void; totaal?: number }) {
  const { ctx } = useApp()
  const [huidig, setHuidig] = useState(() => ({ ...volgende(), nr: 1 }))
  const [stand, setStand] = useState({ juist: 0, totaal: 0 })
  const klaar = async (r: Resultaat) => {
    await db.logs.add(logVan(huidig.spec, r.rating, r.b.punten, r.ms, 'oefenen', new Date(), r.gegevenId))
    setStand((s) => ({ juist: s.juist + (r.b.oordeel === 'juist' ? 1 : 0), totaal: s.totaal + 1 }))
    if (totaal && huidig.nr >= totaal) return onStop()
    setHuidig((h) => ({ ...volgende(h.spec.id), nr: h.nr + 1 }))
    window.scrollTo(0, 0)
  }
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-2 text-sm">
        <StopKnop onClick={onStop} />
        <span className="tabular-nums">{totaal ? `Vraag ${huidig.nr} van ${totaal} · ` : ''}{stand.juist} van {stand.totaal} juist</span>
      </div>
      <div className="card !p-4 sm:!p-6"><VraagRunner key={huidig.nr} vraag={huidig.vraag} ctx={ctx} fsrsKnoppen={false} onKlaar={klaar} /></div>
    </div>
  )
}
