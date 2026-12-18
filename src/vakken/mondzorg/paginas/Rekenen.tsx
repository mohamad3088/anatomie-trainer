// Rekenen (/pmz/rekenen): eindeloos oefenen met nieuwe getallen (fluoride, ppm, tandpasta, epidemiologie, Stephan).
import { useState } from 'react'
import { PaginaTitel } from '../../../components/Pagina'
import { mulberry32 } from '../../../lib/questions'
import { generatorVraag, logSpec } from '../bouw'
import { REKEN_GENERATOREN } from '../gen/reken'
import Reeks from '../ui/Reeks'

export default function PmzRekenen() {
  const [gekozen, setGekozen] = useState<string | null>(null)
  if (gekozen !== null) {
    const pool = gekozen ? REKEN_GENERATOREN.filter((g) => g.id === gekozen) : REKEN_GENERATOREN
    return (
      <div className="space-y-4">
        <PaginaTitel>Rekenen</PaginaTitel>
        <Reeks onStop={() => setGekozen(null)} volgende={() => {
          const g = pool[Math.floor(Math.random() * pool.length)]
          const vraag = generatorVraag(g, mulberry32(Math.floor(Math.random() * 2 ** 31)))
          return { vraag, spec: logSpec(g.id, g.hoofdstuk, [vraag.prof]) }
        }} />
      </div>
    )
  }
  return (
    <div className="space-y-4">
      <PaginaTitel>Rekenen</PaginaTitel>
      <p className="text-slate-600 dark:text-slate-400">Elke vraag heeft nieuwe getallen. De foute opties zijn de typische rekenfouten; na het antwoord zie je de berekening.</p>
      <button className="btn btn-primary !px-8 !py-3" onClick={() => setGekozen('')}>Alles door elkaar</button>
      <div className="grid gap-2 sm:grid-cols-2">
        {REKEN_GENERATOREN.map((g) => <button key={g.id} className="card !p-3 text-left text-sm font-medium hover:border-teal-500" onClick={() => setGekozen(g.id)}>{g.titel}<span className="block text-xs font-normal text-slate-500">H{g.hoofdstuk}</span></button>)}
      </div>
    </div>
  )
}
