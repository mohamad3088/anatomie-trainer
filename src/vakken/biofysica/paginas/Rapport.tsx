// Rapport Biofysica: hoofdstuk × vaardigheid (laatste 40 antwoorden per cel), jouw klassieke fouten en een voorspelde score.
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { PaginaTitel } from '../../../components/Pagina'
import { db, type ExamRec } from '../../../lib/db'
import { isBiofysExamen } from '../../../lib/vakken'
import { MIN_PER_DEEL } from '../../fundamenten/regel'
import { biofysLogs } from '../laad'
import { maakRapport, type Rapport } from '../rapport'
import { HOOFDSTUK_CODES, HOOFDSTUK_NAAM, VAARDIGHEID_NAAM, type Vaardigheid } from '../types'

const KOLOMMEN: Vaardigheid[] = ['concept', 'symbolisch', 'numeriek', 'rangschikken', 'grafiek', 'argumentatie']
const kleur = (g: number) => (g >= 0.8 ? 'bg-emerald-500/80 text-white' : g >= 0.6 ? 'bg-emerald-300/70 dark:bg-emerald-700/60' : g >= 0.4 ? 'bg-amber-300/70 dark:bg-amber-700/60' : 'bg-rose-400/70 text-white dark:bg-rose-700/70')

export default function BiofysRapport() {
  const [r, setR] = useState<Rapport | null>(null)
  const [examens, setExamens] = useState<ExamRec[]>([])
  useEffect(() => {
    void Promise.all([biofysLogs(), db.examens.toArray()]).then(([logs, ex]) => {
      const eigen = ex.filter(isBiofysExamen).sort((a, b) => a.ts - b.ts)
      setExamens(eigen)
      setR(maakRapport(logs, eigen.map((e) => e.score)))
    })
  }, [])
  if (!r) return <p>Laden…</p>
  const hoofdstukken = HOOFDSTUK_CODES.filter((h) => h !== 'H0')
  return (
    <div className="space-y-5">
      <PaginaTitel>Rapport</PaginaTitel>
      <section className="card text-center">
        <p className="text-sm text-slate-500">Voorspelde score voor het deel Biofysica</p>
        <p className="text-4xl font-bold tabular-nums">{r.voorspelling === null ? '–' : `${r.voorspelling.toLocaleString('nl-BE')}/20`}</p>
        <p className="text-xs text-slate-500">{r.voorspelling === null ? 'Nog te weinig antwoorden (minstens 20, of een proefexamen).' : `Uit ${r.basis} antwoorden, gewogen zoals het proefexamen${examens.length ? `, samen met je laatste proefexamens` : ''}. Nodig: ≥ ${MIN_PER_DEEL}/20. Een schatting.`}</p>
      </section>
      <section className="card space-y-2">
        <h2 className="font-bold">Hoofdstuk × vaardigheid</h2>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[34rem] text-center text-xs">
            <thead><tr><th className="p-1 text-left">Hoofdstuk</th>{KOLOMMEN.map((k) => <th key={k} className="p-1">{VAARDIGHEID_NAAM[k]}</th>)}</tr></thead>
            <tbody>
              {hoofdstukken.map((h) => (
                <tr key={h}>
                  <td className="p-1 text-left">{h} {HOOFDSTUK_NAAM[h]}</td>
                  {KOLOMMEN.map((k) => {
                    const c = r.matrix[h][k]
                    return <td key={k} className="p-0.5">{c ? <span className={`block rounded px-1 py-1 tabular-nums ${kleur(c.gemiddeld)}`} title={`${c.n} antwoorden`}>{Math.round(100 * c.gemiddeld)} %</span> : <span className="block rounded bg-slate-100 py-1 text-slate-400 dark:bg-slate-800">–</span>}</td>
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
      <section className="card space-y-2">
        <h2 className="font-bold">Jouw klassieke fouten</h2>
        {r.fouten.length ? (
          <ol className="ml-5 list-decimal space-y-0.5 text-sm">{r.fouten.slice(0, 15).map((f) => <li key={f.id}>{f.naam} <span className="text-slate-500">({f.aantal}×)</span></li>)}</ol>
        ) : <p className="text-sm text-slate-500">Nog geen benoemde fouten. Ze verschijnen als je een afleider kiest die een klassieke fout is.</p>}
      </section>
      {examens.length > 0 && (
        <section className="card space-y-1 text-sm">
          <h2 className="font-bold">Proefexamens</h2>
          {examens.slice(-10).reverse().map((e) => <p key={e.ts}>{new Date(e.ts).toLocaleDateString('nl-BE')}: <b>{e.score.toLocaleString('nl-BE')}/20</b> ({e.aantal} vragen)</p>)}
        </section>
      )}
      <p className="text-sm"><Link className="underline" to="/biofys/oefenen">Oefenen</Link> · <Link className="underline" to="/biofys/proefexamen">Proefexamen</Link></p>
    </div>
  )
}
