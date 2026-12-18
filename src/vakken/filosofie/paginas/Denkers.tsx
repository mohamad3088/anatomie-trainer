// Wie zegt wat: de filosofenkaart (denkers en stromingen) als doorzoekbare tabel, en per denker of stroming een fiche.
import { useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import Icoon from '../../../components/Icoon'
import { PaginaTitel } from '../../../components/Pagina'
import { BEGRIP_BY_ID, DENKERS, DENKER_BY_ID, FAMILIES, conceptNaam, sectieVanBron } from '../bank'
import { kort } from '../inhoud'
import { BronLink } from '../ui/Kaarten'

const n = (t: string) => t.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
const hoofdstukken = (hs: string[]) => [...hs].sort((a, b) => Number(a.slice(2)) - Number(b.slice(2))).map(kort).join(', ')

export function DenkersLijst() {
  const [q, setQ] = useState('')
  const [soort, setSoort] = useState<'alle' | 'denker' | 'stroming'>('alle')
  const lijst = useMemo(() => {
    const w = n(q.trim())
    return DENKERS.filter((d) => (soort === 'alle' || d.soort === soort) && (!w || n(`${d.naam} ${d.standpunt} ${d.kernbegrippen.map(conceptNaam).join(' ')}`).includes(w))).sort(
      (a, b) => Number(a.hoofdstukken[0].slice(2)) - Number(b.hoofdstukken[0].slice(2)) || a.naam.localeCompare(b.naam, 'nl'),
    )
  }, [q, soort])
  return (
    <div className="space-y-4">
      <PaginaTitel>Wie zegt wat</PaginaTitel>
      <p className="text-sm text-slate-600 dark:text-slate-400">De filosofenkaart: {DENKERS.filter((d) => d.soort === 'denker').length} denkers en {DENKERS.filter((d) => d.soort === 'stroming').length} stromingen, met hun standpunt. Klik voor de volledige fiche.</p>
      <div className="flex flex-wrap gap-2">
        <input className="input min-w-0 basis-full sm:basis-0 sm:flex-1" type="search" placeholder="Zoek op naam, standpunt of begrip" aria-label="Zoek een denker of stroming" value={q} onChange={(e) => setQ(e.target.value)} />
        <div className="flex gap-1" role="group" aria-label="Soort">
          {(['alle', 'denker', 'stroming'] as const).map((s) => (
            <button key={s} type="button" aria-pressed={soort === s} className={`btn !min-h-9 !px-3 !py-1 text-sm ${soort === s ? '!border-teal-600 !bg-teal-50 dark:!bg-teal-500/10' : ''}`} onClick={() => setSoort(s)}>
              {s === 'alle' ? 'Alle' : s === 'denker' ? 'Denkers' : 'Stromingen'}
            </button>
          ))}
        </div>
      </div>
      <p className="text-xs text-slate-500">{lijst.length} gevonden</p>

      {/* breed scherm: tabel */}
      <div className="card hidden overflow-x-auto !p-0 sm:block">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-200 text-xs uppercase tracking-wide text-slate-500 dark:border-slate-800">
            <tr>
              <th className="px-3 py-2">Naam</th>
              <th className="px-3 py-2">Soort</th>
              <th className="px-3 py-2">Hoofdstuk</th>
              <th className="px-3 py-2">Standpunt</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
            {lijst.map((d) => (
              <tr key={d.id} className="align-top hover:bg-slate-50 dark:hover:bg-slate-800/50">
                <td className="whitespace-nowrap px-3 py-2 font-semibold">
                  <Link className="underline decoration-slate-300 underline-offset-2 dark:decoration-slate-600" to={`/filo/denkers/${d.id}`}>{d.naam}</Link>
                  {d.waarschuwing && <Icoon naam="TriangleAlert" size={14} className="ml-1 inline-block align-[-0.1em] text-amber-600" />}
                </td>
                <td className="px-3 py-2">{d.soort}</td>
                <td className="whitespace-nowrap px-3 py-2">{hoofdstukken(d.hoofdstukken)}</td>
                <td className="px-3 py-2"><span className="line-clamp-2">{d.standpunt}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* gsm: kaartjes */}
      <ul className="space-y-2 sm:hidden">
        {lijst.map((d) => (
          <li key={d.id}>
            <Link to={`/filo/denkers/${d.id}`} className="card block !p-3">
              <span className="flex items-center gap-2">
                <b className="flex-1">{d.naam}</b>
                {d.waarschuwing && <Icoon naam="TriangleAlert" size={14} className="text-amber-600" />}
                <span className="text-xs text-slate-500">{d.soort} · {hoofdstukken(d.hoofdstukken)}</span>
              </span>
              <span className="mt-1 line-clamp-2 text-sm text-slate-600 dark:text-slate-300">{d.standpunt}</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  )
}

/** Een kernbegrip: link naar Lezen (bron van het begrip) en naar Oefenen met dat concept; een denker → zijn fiche. */
function KernBegrip({ id }: { id: string }) {
  const b = BEGRIP_BY_ID.get(id)
  const d = DENKER_BY_ID.get(id)
  const sectie = b ? sectieVanBron(b.bron) : d ? sectieVanBron(d.bron) : null
  return (
    <li className="flex flex-wrap items-baseline gap-x-2">
      <span className="font-medium">{conceptNaam(id)}</span>
      {b && <span className="text-sm text-slate-600 dark:text-slate-300">: {b.omschrijving}</span>}
      <span className="flex gap-2 text-xs">
        {sectie && <Link className="underline" to={`/filo/lezen/${sectie}`}>lezen</Link>}
        {b && <Link className="underline" to={`/filo/oefenen?concept=${id}`}>invulkaart oefenen</Link>}
        {!b && d && <Link className="underline" to={`/filo/denkers/${id}`}>fiche</Link>}
      </span>
    </li>
  )
}

export function DenkerFiche() {
  const { id = '' } = useParams()
  const d = DENKER_BY_ID.get(id)
  if (!d)
    return (
      <div className="space-y-3">
        <PaginaTitel>Wie zegt wat</PaginaTitel>
        <p>Deze denker of stroming staat niet op de filosofenkaart. <Link className="underline" to="/filo/denkers">Terug naar de lijst</Link></p>
      </div>
    )
  const families = FAMILIES.filter((f) => f.leden.some((l) => l.begrip === d.id))
  return (
    <div className="space-y-4">
      <Link className="text-sm underline" to="/filo/denkers">Alle denkers en stromingen</Link>
      <PaginaTitel>{d.naam}</PaginaTitel>
      <div className="flex flex-wrap gap-2 text-xs">
        <span className="chip">{d.soort}</span>
        <span className="chip">{hoofdstukken(d.hoofdstukken)}</span>
        {d.teControleren && <span className="chip !bg-amber-200 dark:!bg-amber-800">wordt nog nagekeken</span>}
      </div>
      {d.waarschuwing && (
        <aside className="rounded-r-lg border-l-4 border-amber-500 bg-amber-50 px-3 py-2 text-sm dark:bg-amber-950/40">
          <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-amber-800 dark:text-amber-300"><Icoon naam="TriangleAlert" size={14} />Let op: niet verwarren</p>
          <p className="mt-1">{d.waarschuwing}</p>
        </aside>
      )}
      <section className="card space-y-2">
        <h2 className="font-bold">Standpunt</h2>
        <p className="leading-relaxed">{d.standpunt}</p>
      </section>
      {d.argumenten.length > 0 && (
        <section className="card space-y-2">
          <h2 className="font-bold">Argumenten</h2>
          <ul className="list-disc space-y-1 pl-5">{d.argumenten.map((a, i) => <li key={i}>{a}</li>)}</ul>
        </section>
      )}
      {d.kritiek.length > 0 && (
        <section className="card space-y-2">
          <h2 className="font-bold">Kritiek</h2>
          <ul className="list-disc space-y-1 pl-5">{d.kritiek.map((a, i) => <li key={i}>{a}</li>)}</ul>
        </section>
      )}
      {d.kernbegrippen.length > 0 && (
        <section className="card space-y-2">
          <h2 className="font-bold">Kernbegrippen</h2>
          <ul className="space-y-1.5">{d.kernbegrippen.map((k) => <KernBegrip key={k} id={k} />)}</ul>
        </section>
      )}
      {families.length > 0 && (
        <p className="text-sm">
          Verwarbaar met: {families.map((f, i) => <span key={f.id}>{i > 0 && ', '}<Link className="underline" to={`/filo/families#${f.id}`}>{f.naam}</Link></span>)}
        </p>
      )}
      <div className="flex flex-wrap gap-2">
        <Link className="btn btn-primary" to={`/filo/oefenen?concept=${d.id}`}>Oefen {d.soort === 'denker' ? 'deze denker' : 'deze stroming'}<Icoon naam="ArrowRight" size={16} /></Link>
      </div>
      <BronLink bron={d.bron} />
    </div>
  )
}
