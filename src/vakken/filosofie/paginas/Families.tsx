// Verwarbare families: per familie een tabel leden × dimensies met het kenmerk en de valkuil, en een knop om te oefenen.
import { useEffect, useMemo, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import Icoon from '../../../components/Icoon'
import { PaginaTitel } from '../../../components/Pagina'
import { BEGRIP_BY_ID, DENKER_BY_ID, FAMILIES, tagsVanFamilie } from '../bank'
import { kort } from '../inhoud'
import { ITEMS } from '../kaarten'
import { BronLink } from '../ui/Kaarten'

const n = (t: string) => t.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
const nr = (h: string) => Number(h.slice(2))

/** Aantal oefenbare vragen voor een familie (invul, omgekeerd en stellingen met een tag uit de familie). */
const aantalVoor = (id: string) => {
  const tags = tagsVanFamilie(id)
  return ITEMS.filter((it) => !it.examen && it.vorm !== 'gen' && it.tags.some((t) => tags.has(t))).length
}

function LidNaam({ naam, begrip }: { naam: string; begrip: string | null }) {
  // denker of stroming → fiche; een begrip → oefenen met dat concept
  if (begrip && DENKER_BY_ID.has(begrip)) return <Link className="underline decoration-slate-300 underline-offset-2 dark:decoration-slate-600" to={`/filo/denkers/${begrip}`}>{naam}</Link>
  if (begrip && BEGRIP_BY_ID.has(begrip)) return <Link className="underline decoration-slate-300 underline-offset-2 dark:decoration-slate-600" to={`/filo/oefenen?concept=${begrip}`}>{naam}</Link>
  return <>{naam}</>
}

export default function FiloFamilies() {
  const { hash } = useLocation()
  const [q, setQ] = useState('')
  const [h, setH] = useState<string | null>(null)
  const hoofdstukken = [...new Set(FAMILIES.flatMap((f) => f.hoofdstukken))].sort((a, b) => nr(a) - nr(b))
  const lijst = useMemo(() => {
    const w = n(q.trim())
    return FAMILIES.filter((f) => (!h || f.hoofdstukken.includes(h)) && (!w || n(`${f.naam} ${f.leden.map((l) => l.naam).join(' ')}`).includes(w)))
  }, [q, h])
  const aantallen = useMemo(() => new Map(FAMILIES.map((f) => [f.id, aantalVoor(f.id)])), [])
  useEffect(() => {
    if (hash) document.getElementById(decodeURIComponent(hash.slice(1)))?.scrollIntoView()
  }, [hash])
  return (
    <div className="space-y-4">
      <PaginaTitel>Verwarbare families</PaginaTitel>
      <p className="text-sm text-slate-600 dark:text-slate-400">Begrippen, posities en denkers die je makkelijk door elkaar haalt, naast elkaar gezet. Op het examen verwisselt een foute stelling vaak één lid door een ander lid van dezelfde familie.</p>
      <input className="input" type="search" placeholder="Zoek een familie of een lid" aria-label="Zoek een familie" value={q} onChange={(e) => setQ(e.target.value)} />
      <div className="flex flex-wrap gap-1.5" role="group" aria-label="Hoofdstuk">
        <button type="button" aria-pressed={!h} className={`chip cursor-pointer ${!h ? '!bg-teal-600 !text-white' : ''}`} onClick={() => setH(null)}>Alle</button>
        {hoofdstukken.map((x) => (
          <button key={x} type="button" aria-pressed={h === x} className={`chip cursor-pointer ${h === x ? '!bg-teal-600 !text-white' : ''}`} onClick={() => setH(h === x ? null : x)}>{kort(x)}</button>
        ))}
      </div>
      {lijst.length === 0 && <p className="text-slate-500">Niets gevonden.</p>}
      {lijst.map((f) => {
        const aantal = aantallen.get(f.id) ?? 0
        return (
          <section key={f.id} id={f.id} className="card scroll-mt-20 space-y-3">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-start">
              <div className="min-w-0 flex-1">
                <h2 className="text-lg font-bold">{f.naam}</h2>
                <p className="text-xs text-slate-500">{[...f.hoofdstukken].sort((a, b) => nr(a) - nr(b)).map(kort).join(', ')} · {f.leden.length} leden</p>
              </div>
              {aantal > 0 && (
                <Link className="btn btn-primary !min-h-9 self-start !py-1.5 text-sm" to={`/filo/oefenen?familie=${f.id}`}>
                  Oefen deze familie<span className="text-xs opacity-80">({aantal})</span><Icoon naam="ArrowRight" size={14} />
                </Link>
              )}
            </div>
            <div className="-mx-1 overflow-x-auto px-1">
              <table className="w-full min-w-[32rem] text-left text-sm">
                <thead className="border-b border-slate-200 text-xs uppercase tracking-wide text-slate-500 dark:border-slate-800">
                  <tr>
                    <th className="py-2 pr-3">Lid</th>
                    {f.dimensies.map((d) => <th key={d} className="py-2 pr-3">{d}</th>)}
                    <th className="py-2">Kern</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                  {f.leden.map((l) => (
                    <tr key={l.naam} className="align-top">
                      <td className="py-2 pr-3 font-semibold"><LidNaam naam={l.naam} begrip={l.begrip} /></td>
                      {l.waarden.map((w, i) => <td key={i} className="py-2 pr-3">{w}</td>)}
                      <td className="py-2">{l.kern}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <aside className="rounded-r-lg border-l-4 border-amber-500 bg-amber-50 px-3 py-2 text-sm dark:bg-amber-950/40">
              <p className="text-xs font-bold uppercase tracking-wide text-amber-800 dark:text-amber-300">Valkuil</p>
              <p className="mt-0.5">{f.valkuil}</p>
            </aside>
            <BronLink bron={f.bron} />
          </section>
        )
      })}
    </div>
  )
}
