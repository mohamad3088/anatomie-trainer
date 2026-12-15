// Tabellen zoals in de SPSS-uitvoer van de werkzittingen. Brede tabellen schuiven binnen hun kader.
import type { BsVisual, Tabel } from '../types'
import Formule from '../../celbiologie/ui/Formule'

export function SpssTabel({ t }: { t: Tabel }) {
  return (
    <figure className="max-w-full">
      {t.titel && <figcaption className="mb-1 text-sm font-semibold">{t.titel}</figcaption>}
      <div className="overflow-x-auto rounded-lg border border-slate-300 dark:border-slate-600">
        <table className="!my-0 w-full border-collapse text-xs sm:text-sm">
          <thead>
            <tr className="bg-slate-100 dark:bg-slate-700">
              {t.kop.map((k, i) => <th key={i} scope="col" className={`px-2 py-1 font-medium ${i ? 'text-right' : 'text-left'}`}>{k}</th>)}
            </tr>
          </thead>
          <tbody>
            {t.rijen.map((r, i) => (
              <tr key={i} className="border-t border-slate-200 dark:border-slate-700">
                {r.map((c, k) => (k ? <td key={k} className="whitespace-nowrap px-2 py-1 text-right tabular-nums">{c}</td> : <th key={k} scope="row" className="px-2 py-1 text-left font-medium">{c}</th>))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {t.voet && <p className="mt-1 text-xs text-slate-500">{t.voet}</p>}
    </figure>
  )
}

export default function Visueel({ visual }: { visual: BsVisual }) {
  return (
    <div className="space-y-3">
      {visual.tabellen?.map((t, i) => <SpssTabel key={i} t={t} />)}
      {visual.formule && <Formule tex={visual.formule} blok />}
    </div>
  )
}
