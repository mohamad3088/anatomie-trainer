// Rekenwerkplaats (/chem/reken): vrije trainers per type berekening, met de rekengeneratoren (waarheid in code).
// Hints stap voor stap vóór je antwoordt; na het antwoord de volledige uitwerking. Telt niet mee voor FSRS
// (gelogd met bron "leren").
import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import Icoon from '../../../components/Icoon'
import { PaginaTitel } from '../../../components/Pagina'
import { bewaar } from '../bewaar'
import { kort } from '../inhoud'
import { KAART, volgendeOpgave } from '../kaarten'
import { kwaliteit } from '../score'
import type { Moeilijkheid } from '../types'
import OpgaveKaart from '../ui/OpgaveKaart'
import { Sub } from '../ui/Sub'

/** De rekentrainers: generatoren met een berekening (id zonder "ch:gen:"). */
export const REKEN: string[] = [
  'foton', 'lambda-energie', 'karaat', 'fd-hefboom', 'aghg-vloeibaar-hg', 'gaswet',
  'dh-bindingen', 'dh-hess', 'k-uit-dg', 'omzettingsgraad', 'k-andere-t',
  'ph-zuur', 'ph-base', 'buffer', 'titratie', 'aminozuur', 'ladingsbalans',
  'ks-oplosbaarheid', 'neerslag', 'gemeenschappelijk-ion', 'colligatief', 'toniciteit', 'henry', 'raoult',
]
const TRAINERS = REKEN.map((n) => KAART.get(`ch:gen:${n}`)!).filter(Boolean)

export default function Werkplaats() {
  const [params, setParams] = useSearchParams()
  const id = params.get('t') ?? TRAINERS[0].id
  const kaart = KAART.get(id) ?? TRAINERS[0]
  const [m, setM] = useState<Moeilijkheid>(2)
  const [nr, setNr] = useState(0)
  const [hints, setHints] = useState(0)
  const [stand, setStand] = useState({ n: 0, goed: 0 })
  const opgave = useMemo(() => volgendeOpgave(kaart, Math.random, m), [kaart, m, nr])
  const kies = (x: string) => { setParams({ t: x }); setHints(0); setNr((n) => n + 1) }
  return (
    <div className="space-y-4">
      <PaginaTitel>Rekenwerkplaats</PaginaTitel>
      <p className="max-w-2xl text-sm text-slate-600 dark:text-slate-400">Kies een type berekening en oefen zoveel je wil: elke opgave heeft nieuwe getallen. Vast? Vraag een hint: je krijgt de uitwerking stap voor stap.</p>
      <div className="flex flex-wrap gap-1.5">
        {TRAINERS.map((k) => (
          <button key={k.id} onClick={() => kies(k.id)} className={`chip ${k.id === kaart.id ? '!bg-teal-600 !text-white' : ''}`}>{kort(k.hoofdstuk)} · {k.titel}</button>
        ))}
      </div>
      <div className="flex flex-wrap items-center gap-3 text-sm">
        <label className="flex items-center gap-2">Niveau
          <select className="input !w-auto" value={m} onChange={(e) => { setM(Number(e.target.value) as Moeilijkheid); setHints(0) }}><option value={1}>Makkelijk</option><option value={2}>Gemiddeld</option><option value={3}>Moeilijk</option></select>
        </label>
        {stand.n > 0 && <span className="tabular-nums text-slate-600 dark:text-slate-400">{stand.goed}/{stand.n} helemaal juist</span>}
      </div>
      <section className="card space-y-3">
        {hints > 0 && (
          <ol className="list-decimal space-y-1 rounded-xl bg-amber-50 p-3 pl-8 text-sm dark:bg-amber-900/20">
            {opgave.stappen.slice(0, hints).map((s, i) => <li key={i}><Sub t={s} /></li>)}
          </ol>
        )}
        {hints < opgave.stappen.length - 1 && <button className="btn" onClick={() => setHints((h) => h + 1)}><Icoon naam="Lightbulb" size={16} />{hints ? 'Volgende stap' : 'Hint: eerste stap'}</button>}
        <OpgaveKaart key={`${kaart.id}-${nr}`} opgave={opgave} vorm="kies" onKlaar={async (u, ms) => {
          setStand((s) => ({ n: s.n + 1, goed: s.goed + (kwaliteit(u) >= 1 && !hints ? 1 : 0) }))
          await bewaar(kaart.id, u, ms, 'leren')
          setHints(0)
          setNr((n) => n + 1)
          window.scrollTo(0, 0)
        }} />
      </section>
    </div>
  )
}
