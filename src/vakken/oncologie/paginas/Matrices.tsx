import { PaginaTitel } from '../../../components/Pagina'
import { StopKnop } from '../../../components/Oefen'
import { useMemo, useState } from 'react'
import { controleerAntwoord } from '../../../lib/check'
import { db } from '../../../lib/db'
import { logVan } from '../../../lib/srs'
import { LEERSTOF, kort } from '../inhoud'
import { OEFENINGEN, ONCO_SPECS, SPEC_BY_ID } from '../kaarten'
import type { Oefening } from '../types'
import Reeks from '../ui/Reeks'

type Tabel = Extract<Oefening, { type: 'tabel' }>

/** Tabel invullen: een deel van de cellen is leeg; typ de inhoud (lenig nagekeken) of kies. */
function Invullen({ t, onKlaar }: { t: Tabel; onKlaar: () => void }) {
  const cellen = useMemo(() => {
    const alle = t.rijen.flatMap((r, i) => r.slice(1).map((_, k) => `${i}:${k + 1}`))
    const verberg = new Set(alle.filter((_, n) => n % 2 === 0 || alle.length < 6))
    return verberg
  }, [t])
  const [waarde, setWaarde] = useState<Record<string, string>>({})
  const [klaar, setKlaar] = useState(false)
  const goed = (key: string) => { const [i, k] = key.split(':').map(Number); const r = controleerAntwoord(waarde[key] ?? '', [t.rijen[i][k]]); return r.oordeel === 'juist' || r.oordeel === 'bijna' }
  const nakijken = async () => {
    setKlaar(true)
    const n = [...cellen].filter(goed).length
    const spec = SPEC_BY_ID.get(`on:oef:${t.id.replace(/^on-oef-/, '')}`)
    if (spec) await db.logs.add(logVan(spec, n / cellen.size >= 0.8 ? 3 : n / cellen.size >= 0.5 ? 2 : 1, n / cellen.size, 0, 'oefenen', new Date()))
  }
  return (
    <div className="space-y-3">
      <h2 className="text-lg font-semibold">{t.titel}</h2>
      <p className="text-sm text-slate-600 dark:text-slate-400">{t.uitleg} Vul de lege cellen in.</p>
      <div className="overflow-x-auto"><table className="w-full border-collapse text-sm"><thead><tr>{t.kolommen.map((k) => <th key={k} className="border border-slate-300 bg-slate-100 px-2 py-1 text-left dark:border-slate-600 dark:bg-slate-800">{k}</th>)}</tr></thead>
        <tbody>{t.rijen.map((r, i) => <tr key={i}>{r.map((c, k) => { const key = `${i}:${k}`; return <td key={k} className={`border border-slate-300 px-2 py-1 align-top dark:border-slate-600 ${klaar && cellen.has(key) ? (goed(key) ? 'bg-emerald-50 dark:bg-emerald-900/20' : 'bg-rose-50 dark:bg-rose-900/20') : ''}`}>{cellen.has(key) ? (klaar ? <span>{goed(key) ? c : <><s className="opacity-60">{waarde[key] || '—'}</s> <b>{c}</b></>}</span> : <input className="input !py-1" aria-label={`${r[0]}: ${t.kolommen[k]}`} value={waarde[key] ?? ''} onChange={(e) => setWaarde({ ...waarde, [key]: e.target.value })} />) : c}</td> })}</tr>)}</tbody></table></div>
      {klaar ? <div className="flex items-center gap-3"><p>{[...cellen].filter(goed).length} van {cellen.size} cellen juist.</p><button className="btn btn-primary" onClick={onKlaar}>Terug</button></div> : <button className="btn btn-primary" onClick={() => void nakijken()}>Nakijken</button>}
    </div>
  )
}

/** Matrixtrainer voor tabellen (geneesmiddelen, hallmarks, ...), volgordes en koppelingen. */
export default function OncoMatrices() {
  const [hoofdstuk, setHoofdstuk] = useState('')
  const [actief, setActief] = useState<{ modus: 'kies' | 'vul'; id: string } | null>(null)
  const lijst = OEFENINGEN.filter((o) => !hoofdstuk || `ON${o.hoofdstuk}` === hoofdstuk)
  if (actief) {
    const o = OEFENINGEN.find((x) => x.id === actief.id)!
    const spec = SPEC_BY_ID.get(`on:oef:${o.id.replace(/^on-oef-/, '')}`)!
    if (actief.modus === 'vul' && o.type === 'tabel') return <div className="space-y-3"><StopKnop onClick={() => setActief(null)} /><Invullen t={o} onKlaar={() => setActief(null)} /></div>
    return <Reeks specs={[spec]} modus="leren" onStop={() => setActief(null)} titel={o.titel} />
  }
  return (
    <div className="space-y-4">
      <PaginaTitel>Matrices</PaginaTitel>
      <p className="text-sm text-slate-600 dark:text-slate-400">Tabellen (geneesmiddelen, hallmarks, …), volgordes en koppelingen. Bij een tabel kies je per cel uit de opties, of vul je zelf in.</p>
      <label className="block w-64 text-sm">Hoofdstuk<select className="input mt-1" value={hoofdstuk} onChange={(e) => setHoofdstuk(e.target.value)}><option value="">Alle</option>{LEERSTOF.map((h) => <option key={h.id} value={h.id}>{kort(h.id)} {h.titel}</option>)}</select></label>
      <ul className="divide-y divide-slate-200 dark:divide-slate-700">
        {lijst.map((o) => (
          <li key={o.id} className="flex flex-wrap items-center justify-between gap-2 py-2 text-sm">
            <span><b>{o.titel}</b> <span className="text-slate-500">· H{o.hoofdstuk} · {o.type}{o.type === 'tabel' ? ` (${o.rijen.length} rijen)` : ''}</span></span>
            <span className="flex gap-2"><button className="btn !px-2 !py-1" onClick={() => setActief({ modus: 'kies', id: o.id })}>Kiezen</button>{o.type === 'tabel' && <button className="btn !px-2 !py-1" onClick={() => setActief({ modus: 'vul', id: o.id })}>Invullen</button>}</span>
          </li>
        ))}
        {!lijst.length && <li className="py-2 text-sm text-slate-500">Nog geen oefeningen geladen.</li>}
      </ul>
      <p className="text-xs text-slate-500">{ONCO_SPECS.filter((s) => s.kaartSoort === 'oefening').length} oefeningen in totaal.</p>
    </div>
  )
}
