import { PaginaTitel } from '../../../components/Pagina'
// Eindeloos één vaardigheid of één generator oefenen: telkens een nieuwe variant.
import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import VraagRunner, { type Resultaat } from '../../../components/VraagRunner'
import { db } from '../../../lib/db'
import { shuffle, type Vraag } from '../../../lib/questions'
import { logVan } from '../../../lib/srs'
import { useApp } from '../../../state'
import { maakUitGenerator } from '../bouw'
import { GENERATOREN } from '../gen'
import { VAARDIGHEDEN, VAARDIGHEID_LABEL, type Generator, type Moeilijkheid, type Vaardigheid } from '../types'

export function TrainerKeuze() {
  return (
    <div className="space-y-4">
      <PaginaTitel>Trainers</PaginaTitel>
      <p className="text-sm text-slate-600 dark:text-slate-400">Elke klik geeft een nieuwe variant met nieuwe getallen, curven of scenario’s.</p>
      {VAARDIGHEDEN.map((v) => {
        const lijst = GENERATOREN.filter((g) => g.vaardigheid === v)
        if (!lijst.length) return null
        return (
          <details key={v} className="card" open={v === 'rekenen'}>
            <summary className="cursor-pointer font-semibold">{VAARDIGHEID_LABEL[v]} <span className="text-sm font-normal text-slate-500">({lijst.length})</span></summary>
            <p className="my-2"><Link className="btn btn-primary !py-1 text-sm" to={`/cel/trainer/${v}`}>Door elkaar oefenen</Link></p>
            <ul className="grid gap-1 sm:grid-cols-2">
              {lijst.map((g) => (
                <li key={g.id}><Link className="block rounded-lg border border-slate-200 px-3 py-2 text-sm hover:border-teal-500 dark:border-slate-700" to={`/cel/trainer/${g.id.replace('cb:gen:', '')}`}>{g.titel}</Link></li>
              ))}
            </ul>
          </details>
        )
      })}
    </div>
  )
}

export function Trainer() {
  const { welke = '' } = useParams()
  const { ctx } = useApp()
  const lijst = GENERATOREN.filter((g) => g.vaardigheid === welke || g.id === `cb:gen:${welke}`)
  const [moeilijkheid, setMoeilijkheid] = useState(0)
  const [nr, setNr] = useState(0)
  const [huidig, setHuidig] = useState<{ g: Generator; vraag: Vraag } | null>(null)
  const [stand, setStand] = useState({ juist: 0, totaal: 0 })

  useEffect(() => {
    if (!lijst.length) return
    const g = lijst.length === 1 ? lijst[0] : shuffle(lijst.filter((x) => x.id !== huidig?.g.id))[0]
    setHuidig({ g, vraag: maakUitGenerator(g, { moeilijkheid: moeilijkheid ? (moeilijkheid as Moeilijkheid) : undefined }) })
  }, [welke, nr, moeilijkheid])

  if (!lijst.length) return <p>Onbekende trainer. <Link className="underline" to="/cel/trainer">Terug</Link></p>

  const klaar = async (r: Resultaat) => {
    const v = huidig!.vraag
    setStand((s) => ({ juist: s.juist + (r.b.oordeel === 'juist' ? 1 : 0), totaal: s.totaal + 1 }))
    await db.logs.add(logVan({ id: v.kaartId, hoofdstuk: v.hoofdstuk, soort: v.soort, type: v.type, prof: v.prof }, r.rating, r.b.punten, r.ms, 'oefenen', new Date(), r.b.oordeel === 'juist' ? undefined : r.gegevenId))
    setNr((n) => n + 1)
    window.scrollTo(0, 0)
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
        <Link className="underline" to="/cel/trainer">← Trainers</Link>
        <span>{stand.juist} / {stand.totaal} juist</span>
        <select className="input !w-auto !py-1" aria-label="Moeilijkheid" value={moeilijkheid} onChange={(e) => setMoeilijkheid(Number(e.target.value))}>
          <option value={0}>Gemengd</option>
          <option value={1}>Basis</option>
          <option value={2}>Examenniveau</option>
          <option value={3}>Pittig</option>
        </select>
      </div>
      <PaginaTitel>{VAARDIGHEID_LABEL[welke as Vaardigheid] ?? lijst[0].titel}</PaginaTitel>
      {huidig && <VraagRunner key={nr} vraag={huidig.vraag} ctx={ctx} onKlaar={(r) => void klaar(r)} fsrsKnoppen={false} />}
    </div>
  )
}
