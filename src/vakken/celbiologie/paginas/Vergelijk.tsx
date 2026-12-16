import { PaginaTitel } from '../../../components/Pagina'
// Vergelijkingstabellen om te studeren; de vragen komen uit dezelfde gegevens.
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { TABELLEN, heeft } from '../matrix'

export default function Vergelijk() {
  const [id, setId] = useState(TABELLEN[0].id)
  const [verberg, setVerberg] = useState(false)
  const [getoond, setGetoond] = useState<Set<string>>(new Set())
  const t = TABELLEN.find((x) => x.id === id)!
  return (
    <div className="space-y-4">
      <PaginaTitel>Vergelijken</PaginaTitel>
      <div className="flex flex-wrap gap-2">
        {TABELLEN.map((x) => <button key={x.id} className={`btn !py-1 text-sm ${x.id === id ? 'btn-primary' : ''}`} onClick={() => { setId(x.id); setGetoond(new Set()) }}>{x.titel}</button>)}
      </div>
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" checked={verberg} onChange={(e) => { setVerberg(e.target.checked); setGetoond(new Set()) }} /> Overhoor mezelf (tik op een vakje om het te tonen)
      </label>
      <div className="card overflow-x-auto !p-2">
        <table className="w-full border-collapse text-sm">
          <thead>
            <tr>
              <th className="sticky left-0 bg-white p-1 text-left dark:bg-slate-900" />
              {t.eigenschappen.map((_, i) => <th key={i} className="w-8 p-1 text-center">{i + 1}</th>)}
            </tr>
          </thead>
          <tbody>
            {t.rijen.map(([naam], r) => (
              <tr key={naam} className="border-t border-slate-200 dark:border-slate-700">
                <th className="sticky left-0 max-w-[11rem] bg-white p-1 text-left font-medium dark:bg-slate-900">{naam}</th>
                {t.eigenschappen.map((eig, i) => {
                  const w = heeft(t, r, i)
                  const sleutel = `${r}-${i}`
                  const dicht = verberg && !getoond.has(sleutel) && w !== null
                  return (
                    <td key={i} className="p-0 text-center">
                      <button className="h-8 w-8" aria-label={`${naam}: ${eig}`} onClick={() => setGetoond((s) => new Set(s).add(sleutel))}>
                        {w === null ? <span className="text-slate-400">·</span> : dicht ? '?' : w ? <span className="font-bold text-emerald-600">✓</span> : <span className="text-slate-300 dark:text-slate-600">–</span>}
                      </button>
                    </td>
                  )
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <ol className="list-decimal pl-5 text-sm">{t.eigenschappen.map((e) => <li key={e}>{e}</li>)}</ol>
      <p className="text-xs text-slate-500">· = hangt van de situatie af of staat niet in de samenvatting; daar wordt niet op gevraagd.</p>
      <div className="flex flex-wrap gap-2">
        <Link className="btn btn-primary !py-1 text-sm" to={`/cel/trainer/verg-${t.id}`}>Vragen over deze tabel</Link>
        <Link className="btn !py-1 text-sm" to="/cel/trainer/vergelijken">Alle vergelijkvragen</Link>
      </div>
    </div>
  )
}
