// Oude examenvragen: alle vragen die studenten doorgaven (Apollonia, 2023–2026) en de extra vragen in examenstijl uit
// Z2, met het antwoord en de uitleg achter een knop. Zelf beoordelen; telt mee in het rapport.
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { PaginaTitel } from '../../../components/Pagina'
import { OUD, oudVraag, spec, type OkSpec } from '../kaarten'
import { keren, useThkLogs } from '../statistiek'
import Reeks from '../ui/Reeks'
import { OEFENVRAGEN } from '../inhoud'
import klassiekersRuw from '../inhoud/klassiekers.json'

/** hoe vaak het concept gevraagd werd (examenjaren 2020-2026), uit de examenanalyse: scripts/thk/klassiekers.py */
const KLASSIEK = klassiekersRuw as Record<string, { keer: number; jaren: string[]; concept: string }>

const SPECS: OkSpec[] = OUD.map((o) => spec(`ok:ex:${o.id}`, 'ex', 'H0', 'hoofdhals', 'oud', false, false))
const PER_ID = new Map(OUD.map((o) => [`ok:ex:${o.id}`, o]))
const maak = (s: OkSpec) => { const o = PER_ID.get(s.id); return o ? oudVraag(o, s) : null }
const JAREN = [...new Set(OUD.map((o) => o.jaar))]

export default function ThkOud() {
  const [versie, setVersie] = useState(0)
  const logs = useThkLogs(versie)
  const gezien = keren(logs)
  const [jaar, setJaar] = useState('')
  const [rij, setRij] = useState<OkSpec[] | null>(null)
  const [klassiekEerst, setKlassiekEerst] = useState(false)
  const keer = (s: OkSpec) => KLASSIEK[PER_ID.get(s.id)!.id]?.keer ?? 0
  const lijst = SPECS.filter((s) => !jaar || PER_ID.get(s.id)!.jaar === jaar)
  if (klassiekEerst) lijst.sort((a, b) => keer(b) - keer(a))
  if (rij) return <Reeks specs={rij} maak={maak} titel="Oude examenvragen" onStop={() => { setRij(null); setVersie((v) => v + 1) }} />
  return (
    <div className="space-y-4">
      <PaginaTitel>Oude examenvragen</PaginaTitel>
      <p className="text-sm text-slate-600 dark:text-slate-400">Herinneringen van studenten (Apollonia Leuven), geen officiële vragen. Het label <b>klassieker N×</b> zegt in hoeveel examenjaren (2020–2026) dit onderwerp gevraagd werd. Denk eerst zelf, klik dan op "Toon antwoord" en beoordeel jezelf. De uitleg staat ook in <Link className="underline" to={`/thk-ontleed/lezen/${OEFENVRAGEN.secties[0]?.id}`}>Lezen › Oefenvragen</Link>.</p>
      <div className="flex flex-wrap gap-2">
        {['', ...JAREN].map((j) => <button key={j} className={`chip ${jaar === j ? '!bg-teal-600 !text-white' : ''}`} aria-pressed={jaar === j} onClick={() => setJaar(j)}>{j ? (j === 'extra' ? 'Extra vragen in examenstijl' : j) : `Alle (${OUD.length})`}</button>)}
        <button className={`chip ${klassiekEerst ? '!bg-teal-600 !text-white' : ''}`} aria-pressed={klassiekEerst} onClick={() => setKlassiekEerst((k) => !k)}>Klassiekers eerst</button>
      </div>
      <div className="flex flex-wrap gap-2">
        <button className="btn btn-primary" onClick={() => setRij(lijst)}>Alle {lijst.length} na elkaar</button>
        <button className="btn" onClick={() => setRij(lijst.filter((s) => !gezien.get(s.id)))}>Alleen nog niet geziene ({lijst.filter((s) => !gezien.get(s.id)).length})</button>
      </div>
      <ol className="space-y-1 text-sm">
        {lijst.map((s) => {
          const o = PER_ID.get(s.id)!
          return (
            <li key={s.id}>
              <button className="flex w-full items-start gap-2 rounded-lg px-2 py-1 text-left hover:bg-slate-100 dark:hover:bg-slate-800" onClick={() => setRij([s])}>
                <span className="w-7 shrink-0 text-slate-500">{o.nr}.</span><span className="flex-1">{o.vraag}</span>
                {KLASSIEK[o.id] && <span className={`chip shrink-0 ${KLASSIEK[o.id].keer > 1 ? '!bg-teal-600 !text-white' : ''}`} title={`${KLASSIEK[o.id].concept} · ${KLASSIEK[o.id].jaren.join(', ')}`}>{KLASSIEK[o.id].keer > 1 ? `klassieker ${KLASSIEK[o.id].keer}×` : '1× gevraagd'}</span>}
                {gezien.get(s.id) ? <span className="chip shrink-0">gezien</span> : null}
              </button>
            </li>
          )
        })}
      </ol>
    </div>
  )
}
