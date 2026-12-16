import { PaginaTitel } from '../../../components/Pagina'
import { useMemo, useState } from 'react'
import { OUD, ONCO_SPECS } from '../kaarten'
import { kort } from '../inhoud'
import { useOudVak } from '../opslag'
import { keren, oefenLijst, useOncoLogs } from '../statistiek'
import Reeks from '../ui/Reeks'

/** Oude examenvragen met herkomst en jaar. De set "oud vak" (hematologie-oncologie) staat standaard uit. */
export default function OncoOud() {
  const [oud, setOud] = useOudVak()
  const [klassiekers, setKlassiekers] = useState(false)
  const [rij, setRij] = useState<typeof ONCO_SPECS[number][] | null>(null)
  const [v, setV] = useState(0)
  const logs = useOncoLogs(v)
  const lijst = useMemo(() => OUD.filter((x) => (oud || x.set === 'huidig') && (!klassiekers || (x.keer ?? 1) > 1)).sort((a, b) => (b.keer ?? 1) - (a.keer ?? 1) || b.jaar - a.jaar), [oud, klassiekers])
  const specs = useMemo(() => { const ids = new Set(lijst.map((x) => `on:ex:${x.id.replace(/^on-ex-/, '')}`)); return ONCO_SPECS.filter((s) => ids.has(s.id)) }, [lijst])
  if (rij) return <Reeks specs={rij} onStop={() => { setRij(null); setV((x) => x + 1) }} titel="Oude examenvragen" />
  return (
    <div className="space-y-4">
      <PaginaTitel>Oude examens</PaginaTitel>
      <p className="text-sm text-slate-600 dark:text-slate-400">Vragen uit eerdere examens, in eigen woorden herschreven, met herkomst en jaar. Een klassieker kwam in meerdere jaren terug.</p>
      <div className="flex flex-wrap items-center gap-4">
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={oud} onChange={(e) => setOud(e.target.checked)} />Set “oud vak” (hematologie-oncologie, vóór 2026)</label>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={klassiekers} onChange={(e) => setKlassiekers(e.target.checked)} />Alleen klassiekers</label>
      </div>
      <button className="btn btn-primary" disabled={!specs.length} onClick={() => setRij(oefenLijst(specs, 20, keren(logs)))}>Start (max. 20 van {specs.length})</button>
      <ul className="divide-y divide-slate-200 dark:divide-slate-700">
        {lijst.map((x) => (
          <li key={x.id} className="py-2 text-sm">
            <p>{x.vraag.slice(0, 160)}{x.vraag.length > 160 ? '…' : ''}</p>
            <p className="text-xs text-slate-500">{x.herkomst} · {x.jaar}{(x.keer ?? 1) > 1 ? ` · klassieker ${x.keer}×` : ''}{x.hoofdstuk ? ` · ${kort(`ON${x.hoofdstuk}`)}` : ' · oud vak'}{x.onzeker ? ' · antwoord onzeker' : ''}</p>
          </li>
        ))}
        {!lijst.length && <li className="py-2 text-sm text-slate-500">Nog geen oude examenvragen geladen.</li>}
      </ul>
    </div>
  )
}
