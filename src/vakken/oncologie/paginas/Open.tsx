import { PaginaTitel } from '../../../components/Pagina'
import { useMemo, useState } from 'react'
import { DOCENTEN, LEERSTOF, kort } from '../inhoud'
import { ONCO_SPECS, kaartTekst } from '../kaarten'
import { useOudVak } from '../opslag'
import { keren, oefenLijst, openGemiddelde, useOncoLogs } from '../statistiek'
import Reeks from '../ui/Reeks'

/** Open vragen: je typt je antwoord, ziet het model en vinkt de kernpunten aan die je had. De score is het gewogen aandeel kernpunten. */
export default function OncoOpen() {
  const [hoofdstuk, setHoofdstuk] = useState('')
  const [docent, setDocent] = useState('')
  const [oud] = useOudVak()
  const [rij, setRij] = useState<typeof ONCO_SPECS[number][] | null>(null)
  const [v, setV] = useState(0)
  const logs = useOncoLogs(v)
  const pool = useMemo(() => ONCO_SPECS.filter((s) => s.soort === 'open' && (!s.oudVak || oud) && (!hoofdstuk || s.hoofdstuk === hoofdstuk) && (!docent || s.docent === docent)), [hoofdstuk, docent, oud])
  const gem = openGemiddelde(logs)
  if (rij) return <Reeks specs={rij} onStop={() => { setRij(null); setV((x) => x + 1) }} titel="Open vragen" />
  const laatste = new Map<string, number>()
  for (const l of [...logs].sort((a, b) => a.ts - b.ts)) laatste.set(l.kaartId, l.punten)
  return (
    <div className="space-y-4">
      <PaginaTitel>Open vragen</PaginaTitel>
      <p className="text-sm text-slate-600 dark:text-slate-400">Typ je antwoord zoals op het examen (30 % van de punten). Daarna zie je het model en vink je zelf de kernpunten aan die je had; je score is het gewogen aandeel.{gem.pct !== null && <> Tot nu toe gemiddeld <b>{gem.pct} %</b> van de kernpunten ({gem.n} pogingen).</>}</p>
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="text-sm">Hoofdstuk<select className="input mt-1" value={hoofdstuk} onChange={(e) => setHoofdstuk(e.target.value)}><option value="">Alle</option>{LEERSTOF.map((h) => <option key={h.id} value={h.id}>{kort(h.id)} {h.titel}</option>)}</select></label>
        <label className="text-sm">Docent<select className="input mt-1" value={docent} onChange={(e) => setDocent(e.target.value)}><option value="">Alle</option>{DOCENTEN.map((d) => <option key={d}>{d}</option>)}</select></label>
      </div>
      <button className="btn btn-primary" disabled={!pool.length} onClick={() => setRij(oefenLijst(pool, 5, keren(logs)))}>Start 5 open vragen ({pool.length} beschikbaar)</button>
      <ul className="divide-y divide-slate-200 dark:divide-slate-700">
        {pool.map((s) => (
          <li key={s.id} className="flex items-center justify-between gap-2 py-2 text-sm">
            <span>{kaartTekst(s.id)} <span className="text-slate-500">· {kort(s.hoofdstuk)} · {s.docent}</span></span>
            <span className="flex shrink-0 items-center gap-2">{laatste.has(s.id) && <span className="chip">{Math.round(100 * laatste.get(s.id)!)} %</span>}<button className="btn !px-2 !py-1" onClick={() => setRij([s])}>Oefen</button></span>
          </li>
        ))}
      </ul>
    </div>
  )
}
