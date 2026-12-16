import { PaginaTitel } from '../../../components/Pagina'
// Oude examenvragen (Z2): per deel en herkomst; onzekere antwoorden worden wel geoefend maar tellen nergens mee.
import { useMemo, useState } from 'react'
import { shuffle } from '../../../lib/questions'
import { BANK } from '../bouw'
import Md from '../ui/Md'
import { EpiReeks } from '../ui/Runner'

const DEEL: Record<string, string> = { A: 'Deel A: examen Leuven januari 2026', B: 'Deel B: examen Kulak januari 2026', C: 'Deel C: oudere examens (2014–2025)', D: 'Deel D: oefeningen en quizvragen' }

export default function EpiOud() {
  const [delen, setDelen] = useState(new Set(Object.keys(DEEL)))
  const [metOnzeker, setMetOnzeker] = useState(true)
  const [klassiekers, setKlassiekers] = useState(false)
  const [reeks, setReeks] = useState<{ ids: string[]; nr: number } | null>(null)
  const pool = useMemo(() => BANK.oud.filter((v) => delen.has(v.deel) && (metOnzeker || !v.onzeker) && (!klassiekers || v.klassieker > 1)), [delen, metOnzeker, klassiekers])
  const id = (v: { id: string }) => `ep:ex:${v.id.replace(/^ep-ex-/, '')}`
  if (!BANK.oud.length) return <p className="card">De oude examenvragen zitten nog niet in de vragenbank.</p>
  if (reeks)
    return (
      <div className="space-y-3">
        <button className="btn" onClick={() => setReeks(null)}>← Terug</button>
        <EpiReeks key={reeks.nr} ids={reeks.ids} />
      </div>
    )
  return (
    <div className="space-y-4">
      <PaginaTitel>Oude examens</PaginaTitel>
      <p className="text-slate-600 dark:text-slate-400">Reconstructies door studenten. De antwoorden zijn beredeneerd uit de samenvatting, geen officiële oplossing. Vragen met een onzeker antwoord kan je oefenen; ze tellen niet mee in het proefexamen of het rapport.</p>
      <div className="card space-y-2">
        {Object.entries(DEEL).map(([d, naam]) => (
          <label key={d} className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={delen.has(d)} onChange={() => { const n = new Set(delen); if (n.has(d)) n.delete(d); else n.add(d); setDelen(n) }} />
            {naam} ({BANK.oud.filter((v) => v.deel === d).length})
          </label>
        ))}
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={metOnzeker} onChange={(e) => setMetOnzeker(e.target.checked)} />Ook vragen met een onzeker antwoord ({BANK.oud.filter((v) => v.onzeker).length})</label>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={klassiekers} onChange={(e) => setKlassiekers(e.target.checked)} />Alleen klassiekers (kwamen meer dan één keer terug)</label>
        <div className="flex gap-2">
          <button className="btn btn-primary" disabled={!pool.length} onClick={() => setReeks((r) => ({ ids: shuffle(pool).map(id), nr: (r?.nr ?? 0) + 1 }))}>Oefen alle {pool.length} door elkaar</button>
          <button className="btn" disabled={!pool.length} onClick={() => setReeks((r) => ({ ids: [...pool].sort((a, b) => a.deel.localeCompare(b.deel) || a.nr - b.nr).map(id), nr: (r?.nr ?? 0) + 1 }))}>In volgorde</button>
        </div>
      </div>
      <details className="card">
        <summary className="cursor-pointer font-semibold">Lijst van de vragen</summary>
        <ul className="mt-2 space-y-2 text-sm">
          {pool.map((v) => (
            <li key={v.id} className="border-b border-slate-200 pb-2 dark:border-slate-700">
              <span className="chip">{v.deel}{v.nr}</span> <span className="chip">{v.herkomst}</span>
              {v.klassieker > 1 && <span className="chip">klassieker {v.klassieker}×</span>}
              {v.onzeker && <span className="chip !bg-amber-200 dark:!bg-amber-800" title={v.onzekerReden}>onzeker</span>}
              <Md tekst={v.vraag.length > 220 ? `${v.vraag.slice(0, 220)}…` : v.vraag} />
            </li>
          ))}
        </ul>
      </details>
    </div>
  )
}
