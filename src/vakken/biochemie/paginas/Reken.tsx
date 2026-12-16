import { PaginaTitel } from '../../../components/Pagina'
import { useMemo, useState } from 'react'
import VraagRunner, { type Resultaat } from '../../../components/VraagRunner'
import { useApp } from '../../../state'
import { db } from '../../../lib/db'
import { logVan } from '../../../lib/srs'
import { GENERATOREN, SPEC_BY_ID, maakBioVraag } from '../kaarten'
import { VAARDIGHEID_LABEL, type Vaardigheid } from '../types'

const GROEPEN: Vaardigheid[] = ['rekenen', 'sequenties', 'grafieken', 'experimenten']

/** Eindeloos oefenen met nieuwe getallen en sequenties. */
export default function RekenTrainer() {
  const { ctx } = useApp()
  const [keuze, setKeuze] = useState<string[] | null>(null)
  const [teller, setTeller] = useState(0)
  const [score, setScore] = useState({ juist: 0, totaal: 0 })

  const huidig = useMemo(() => {
    if (!keuze) return null
    const g = keuze[Math.floor(Math.random() * keuze.length)]
    const spec = SPEC_BY_ID.get(`bc:gen:${g}`)!
    return { spec, vraag: maakBioVraag(spec)! }
  }, [keuze, teller])

  const klaar = async (r: Resultaat) => {
    await db.logs.add(logVan(huidig!.spec, r.rating, r.b.punten, r.ms, 'oefenen', new Date(), r.gegevenId))
    setScore((s) => ({ juist: s.juist + (r.b.oordeel === 'juist' ? 1 : 0), totaal: s.totaal + 1 }))
    setTeller((t) => t + 1)
    window.scrollTo(0, 0)
  }

  if (huidig)
    return (
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <button className="btn !py-1" onClick={() => setKeuze(null)}>← Andere opgaven</button>
          <span className="text-sm text-slate-500">{score.juist} / {score.totaal} juist</span>
        </div>
        <VraagRunner key={teller} vraag={huidig.vraag} ctx={ctx} fsrsKnoppen={false} onKlaar={klaar} />
      </div>
    )

  const start = (ids: string[]) => { setScore({ juist: 0, totaal: 0 }); setKeuze(ids) }
  return (
    <div className="space-y-4">
      <PaginaTitel>Rekentrainer</PaginaTitel>
      <p className="text-sm text-slate-600 dark:text-slate-400">Elke keer nieuwe waarden. De uitkomst wordt berekend, met stap-voor-stap uitleg.</p>
      {GROEPEN.map((groep) => {
        const lijst = GENERATOREN.filter((g) => g.vaardigheid === groep)
        return (
          <section key={groep} className="card space-y-2">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-semibold">{VAARDIGHEID_LABEL[groep]}</h2>
              <button className="btn btn-primary !py-1" onClick={() => start(lijst.map((g) => g.id))}>Alles door elkaar</button>
            </div>
            <div className="flex flex-wrap gap-2">
              {lijst.map((g) => <button key={g.id} className="btn !py-1 text-left" onClick={() => start([g.id])}>{g.titel}</button>)}
            </div>
          </section>
        )
      })}
    </div>
  )
}
