// Het model bij een open vraag: eigen tekening, tekenbeschrijving, dia en modelantwoord.
import { TEKENINGEN, type TekeningNaam, type Tekening } from '../data/modellen'
import Beeld from './Beeld'
import Grafiek from './Grafiek'
import { Compressie, West } from './Schema'

export type AdemModel = { tekeningen: TekeningNaam[]; beschrijving?: string; antwoord?: string; figuren: string[] }

export const Teken = ({ t }: { t: Tekening }) => (t === 'west' ? <West /> : t === 'compressie' ? <Compressie /> : <Grafiek g={t} hoogte={t.y[1] <= 2 ? 150 : 220} />)

export default function Model({ model }: { model: AdemModel }) {
  const tekeningen = model.tekeningen.flatMap((n) => TEKENINGEN[n] as Tekening[])
  return (
    <div className="space-y-3">
      {tekeningen.length > 0 && (
        <section className="space-y-3 rounded-xl border border-slate-200 p-3 dark:border-slate-700">
          <h3 className="font-semibold">Modeltekening (schematisch)</h3>
          {tekeningen.map((t, i) => <Teken key={i} t={t} />)}
        </section>
      )}
      {model.figuren.length > 0 && (
        <section className="space-y-2">
          <h3 className="font-semibold">Uit de dia’s</h3>
          {model.figuren.map((f) => <Beeld key={f} beeld={{ bestand: f, maskers: [] }} />)}
        </section>
      )}
      {model.beschrijving && (
        <details className="card !p-3 text-sm" open={tekeningen.length === 0}>
          <summary className="cursor-pointer font-semibold">Zo hoort je tekening eruit te zien</summary>
          <p className="mt-2">{model.beschrijving}</p>
        </details>
      )}
      {model.antwoord && (
        <details className="card !p-3 text-sm" open>
          <summary className="cursor-pointer font-semibold">Modelantwoord</summary>
          <p className="mt-2 whitespace-pre-line">{model.antwoord}</p>
        </details>
      )}
    </div>
  )
}
