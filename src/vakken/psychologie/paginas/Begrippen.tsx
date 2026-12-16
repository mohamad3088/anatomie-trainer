import { PaginaTitel } from '../../../components/Pagina'
// Begrippenkaarten: per familie van verwarbare begrippen een vergelijkingstabel naast elkaar.
import { Link, useParams } from 'react-router-dom'
import { FAMILIES } from '../data'
import { HOOFDSTUKKEN } from '../inhoud'
import { FAMILIE_BY_ID } from '../kaarten'

export function BegrippenLijst() {
  return (
    <div className="space-y-4">
      <PaginaTitel>Begrippenkaarten</PaginaTitel>
      <p className="text-sm text-slate-600 dark:text-slate-400">Het examen vraagt je het juiste begrip te herkennen tussen buren. Hier staan ze naast elkaar.</p>
      {HOOFDSTUKKEN.map((h) => (
        <details key={h.id} className="card">
          <summary className="cursor-pointer font-semibold">{h.id.replace('PS', 'H')} · {h.titel}</summary>
          <ul className="mt-2 divide-y divide-slate-200 dark:divide-slate-700">
            {FAMILIES.filter((f) => `PS${f.hoofdstuk}` === h.id).map((f) => (
              <li key={f.id}>
                <Link className="flex justify-between gap-2 py-2 text-sm" to={`/psy/begrippen/${f.id}`}>
                  <span>{f.titel}</span>
                  <span className="shrink-0 text-xs text-slate-500">{f.begrippen.length} begrippen</span>
                </Link>
              </li>
            ))}
          </ul>
        </details>
      ))}
    </div>
  )
}

export function BegrippenKaart() {
  const { familie = '' } = useParams()
  const f = FAMILIE_BY_ID.get(familie)
  if (!f) return <p>Niet gevonden. <Link className="underline" to="/psy/begrippen">Terug</Link></p>
  return (
    <div className="space-y-4">
      <p className="text-sm"><Link className="underline" to="/psy/begrippen">Begrippenkaarten</Link> · H{f.hoofdstuk}</p>
      <PaginaTitel>{f.titel}</PaginaTitel>
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-sm">
          <thead>
            <tr className="bg-slate-100 text-left dark:bg-slate-800">
              <th className="border border-slate-300 px-2 py-1 dark:border-slate-600">Begrip</th>
              <th className="border border-slate-300 px-2 py-1 dark:border-slate-600">Wat het is</th>
              <th className="border border-slate-300 px-2 py-1 dark:border-slate-600">Zo herken je het</th>
            </tr>
          </thead>
          <tbody>
            {f.begrippen.map((b) => (
              <tr key={b.id}>
                <th className="border border-slate-300 px-2 py-1 text-left align-top dark:border-slate-600">{b.naam}</th>
                <td className="border border-slate-300 px-2 py-1 align-top dark:border-slate-600">{b.def}</td>
                <td className="border border-slate-300 px-2 py-1 align-top dark:border-slate-600">{b.kenmerk}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="flex flex-wrap gap-2">
        <Link className="btn btn-primary" to={`/psy/oefenen?familie=${f.id}`}>Oefen deze familie</Link>
        <Link className="btn" to={`/psy/lezen/${f.sectie}`}>Lees dit na</Link>
      </div>
    </div>
  )
}
