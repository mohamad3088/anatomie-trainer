// Trainers: zes tegels met generatoren (telkens nieuwe getallen of tekeningen). `?g=<trainer of generator>` start
// meteen een reeks. Een reeks logt zoals Oefenen (rapport, geziene varianten), zonder herhaalplanning.
import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import Icoon from '../../../components/Icoon'
import { AantalVeld } from '../../../components/Oefen'
import { PaginaTitel } from '../../../components/Pagina'
import { GENERATOREN, TRAINERS, type Trainer } from '../gen'
import Reeks, { type ReeksItem } from '../ui/Reeks'

/** Een reeks van n opgaven: de generatoren om beurt, in een willekeurige startvolgorde. */
export function reeksVoor(generatoren: string[], n: number): ReeksItem[] {
  const volg = [...generatoren].sort(() => Math.random() - 0.5)
  return Array.from({ length: n }, (_, i) => ({ kaartId: `tbs:gen:${volg[i % volg.length]}` }))
}

/** Trainer of losse generator bij een `?g=`-waarde. */
export function kiesUitParam(g: string | null): { titel: string; generatoren: string[] } | null {
  if (!g) return null
  const t = TRAINERS.find((x) => x.id === g)
  if (t) return { titel: t.naam, generatoren: t.generatoren }
  const gen = GENERATOREN.find((x) => x.id === g)
  return gen ? { titel: gen.naam, generatoren: [gen.id] } : null
}

function Tegel({ t, aantal, onStart }: { t: Trainer; aantal: number; onStart: (g: string) => void }) {
  const namen = t.generatoren.map((id) => GENERATOREN.find((g) => g.id === id)!)
  return (
    <div className="card flex flex-col gap-2">
      <div className="flex items-center gap-2">
        <span className="vak-badge"><Icoon naam={t.icoon} size={18} /></span>
        <h2 className="text-lg font-semibold">{t.naam}</h2>
      </div>
      <p className="text-sm text-slate-600 dark:text-slate-300">{t.uitleg}</p>
      {namen.length > 1 && (
        <details className="text-sm">
          <summary className="cursor-pointer text-slate-500 dark:text-slate-400">Eén onderdeel kiezen ({namen.length})</summary>
          <ul className="mt-1 flex flex-wrap gap-1.5">
            {namen.map((g) => (
              <li key={g.id}>
                <button className="chip" onClick={() => onStart(g.id)}>{g.naam}</button>
              </li>
            ))}
          </ul>
        </details>
      )}
      <button className="btn btn-primary mt-auto self-start" onClick={() => onStart(t.id)}>
        Start {aantal} opgaven
      </button>
    </div>
  )
}

export default function ThkBiostatTrainers() {
  const [params, setParams] = useSearchParams()
  const [aantal, setAantal] = useState(10)
  const g = params.get('g') ?? ''
  const [rij, setRij] = useState<{ sleutel: string; titel: string; items: ReeksItem[] } | null>(() => {
    const k = kiesUitParam(g)
    return k ? { sleutel: g, titel: k.titel, items: reeksVoor(k.generatoren, 10) } : null
  })
  // `?g=` kan ook veranderen terwijl de pagina al open staat (adresbalk, vooruit/terug, een link): dan de reeks opnieuw maken.
  if (g && rij?.sleutel !== g) {
    const k = kiesUitParam(g)
    if (k) setRij({ sleutel: g, titel: k.titel, items: reeksVoor(k.generatoren, aantal) })
  }
  const start = (sleutel: string) => {
    const k = kiesUitParam(sleutel)
    if (!k) return
    setRij({ sleutel, titel: k.titel, items: reeksVoor(k.generatoren, aantal) })
    setParams({ g: sleutel })
    window.scrollTo(0, 0)
  }

  if (rij && rij.sleutel === g) {
    return (
      <div className="space-y-4">
        <PaginaTitel>Trainer: {rij.titel}</PaginaTitel>
        <Reeks key={rij.items.map((x) => x.kaartId).join()} items={rij.items} titel={rij.titel} onStop={() => { setRij(null); setParams({}) }} />
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <PaginaTitel>Trainers</PaginaTitel>
      <p className="text-slate-600 dark:text-slate-300">
        Elke opgave wordt nieuw gemaakt: andere getallen, andere tabellen, andere tekeningen. Het juiste antwoord wordt telkens uitgerekend, en bij elke foute keuze lees je welke vergissing je maakte.
      </p>
      <div className="flex justify-end">
        <AantalVeld waarde={aantal} zet={setAantal} max={50} />
      </div>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {TRAINERS.map((t) => (
          <Tegel key={t.id} t={t} aantal={aantal} onStart={start} />
        ))}
      </div>
    </div>
  )
}
