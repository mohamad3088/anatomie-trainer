// SPSS-uitvoer als tabellen, zo dicht mogelijk bij het echte uitzicht (titel, kolomgroepen, voetnoten).
// Op een smal scherm scrolt elke tabel horizontaal; de eerste kolom blijft staan.
import type { SpssTabel } from '../../gen/spss'

function Tabel({ t }: { t: SpssTabel }) {
  return (
    <div className="space-y-1">
      <div className="text-sm font-semibold text-slate-800 dark:text-slate-100">{t.titel}</div>
      <div className="overflow-x-auto rounded-md border border-slate-300 dark:border-slate-600" tabIndex={0} role="region" aria-label={t.titel}>
        <table className="min-w-full border-collapse text-xs tabular-nums sm:text-sm">
          <thead className="bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200">
            {(t.boven ?? []).map((rij, i) => (
              <tr key={i}>
                {rij.map((c, j) => (
                  <th key={j} colSpan={c.span} className={`whitespace-nowrap border-slate-300 px-2 py-1 text-center font-medium dark:border-slate-600 ${c.tekst ? 'border' : ''}`}>
                    {c.tekst}
                  </th>
                ))}
              </tr>
            ))}
            <tr>
              {t.kop.map((k, j) => (
                <th key={j} className={`border border-slate-300 px-2 py-1 font-medium dark:border-slate-600 ${j === 0 ? 'sticky left-0 bg-slate-100 text-left dark:bg-slate-800' : 'text-right'} ${k.length > 14 ? 'min-w-24' : 'whitespace-nowrap'}`}>
                  {k}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="bg-white text-slate-800 dark:bg-slate-900 dark:text-slate-100">
            {t.rijen.map((r, i) => (
              <tr key={i}>
                {r.map((c, j) => (
                  <td key={j} className={`border border-slate-200 px-2 py-1 dark:border-slate-700 ${j === 0 ? 'sticky left-0 bg-white text-left font-medium dark:bg-slate-900' : 'whitespace-nowrap text-right'}`}>
                    {c}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {t.voet?.map((v, i) => (
        <p key={i} className="text-xs text-slate-500 dark:text-slate-400">
          {v}
        </p>
      ))}
    </div>
  )
}

export default function Spss({ tabellen }: { tabellen: SpssTabel[] }) {
  return (
    <div className="space-y-4 rounded-lg bg-slate-50 p-2 dark:bg-slate-950/40 sm:p-3">
      {tabellen.map((t, i) => (
        <Tabel key={i} t={t} />
      ))}
    </div>
  )
}
