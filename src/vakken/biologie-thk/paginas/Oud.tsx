// Oude vragen (/thk-bio/oud): de 43 examenvragen en 40 werkzittingvragen uit Z2, per zitting, met labels
// klassieker, eigen uitwerking en onvolledig overgeleverd. Onvolledige vragen zijn oefenvragen met uitleg:
// niet in het proefexamen of het rapport.
import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { PaginaTitel } from '../../../components/Pagina'
import { OUD, SOORT_NAAM, ZITTINGEN, ZITTING_NAAM, sectieId } from '../bank'
import { kort } from '../inhoud'
import { BRON_VAN, type Bron } from '../opgaven'
import Reeks from '../ui/Reeks'
import klassiekersRuw from '../bank/klassiekers.json'

/** hoe vaak het concept gevraagd werd (examenjaren 2020-2026), uit de examenanalyse: scripts/thk/klassiekers.py */
const KLASSIEK = klassiekersRuw as Record<string, { keer: number; jaren: string[]; concept: string }>
import { oefenLijst, useThkBioLogs } from './Oefenen'

export default function ThkBioOud() {
  const [zitting, setZitting] = useState('')
  const [klassiek, setKlassiek] = useState(false)
  const [metOnvolledig, setMetOnvolledig] = useState(true)
  const [v, setV] = useState(0)
  const logs = useThkBioLogs(v)
  const [rij, setRij] = useState<Bron[] | null>(null)
  const lijst = useMemo(() => OUD.filter((o) => (!zitting || o.zitting === zitting) && (!klassiek || o.klassieker) && (metOnvolledig || !o.onvolledig)), [zitting, klassiek, metOnvolledig])
  if (rij) return <Reeks bronnen={rij} titel="Oude vragen" onStop={() => { setRij(null); setV((x) => x + 1) }} />
  const keren = new Map<string, number>()
  for (const l of logs) keren.set(l.kaartId, (keren.get(l.kaartId) ?? 0) + 1)
  const bronnen = lijst.map((o) => BRON_VAN.get(o.id)!)
  const start = (b: Bron[]) => { setRij(b); window.scrollTo(0, 0) }

  return (
    <div className="space-y-4">
      <PaginaTitel>Oude vragen</PaginaTitel>
      <p className="text-sm text-slate-600 dark:text-slate-400">
        De 43 gereconstrueerde examenvragen (2023–2024, januari en herexamen 2024–2025) en de 40 vragen van werkzitting 2 en 3, met de uitleg uit de samenvatting (Z2) en bij elke optie waarom ze (niet) klopt. <b>Klassieker</b> = het concept kwam in minstens 2 zittingen. <b>Eigen uitwerking</b> = er is geen officieel antwoord. <b>Onvolledig overgeleverd</b> = opties of figuur ontbreken: oefen ze met de uitleg, ze tellen niet mee in het proefexamen of het rapport.
      </p>
      <div className="flex flex-wrap items-end gap-4">
        <label className="text-sm">Zitting
          <select className="input mt-1" value={zitting} onChange={(e) => setZitting(e.target.value)}>
            <option value="">Alle zittingen</option>
            {ZITTINGEN.map((z) => <option key={z} value={z}>{ZITTING_NAAM[z]}</option>)}
          </select>
        </label>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={klassiek} onChange={(e) => setKlassiek(e.target.checked)} />Alleen klassiekers</label>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={metOnvolledig} onChange={(e) => setMetOnvolledig(e.target.checked)} />Onvolledige vragen tonen</label>
      </div>
      <button className="btn btn-primary" disabled={!bronnen.length} onClick={() => start(oefenLijst(bronnen, 20, keren))}>Oefen (max. 20 van {bronnen.length})</button>

      {ZITTINGEN.map((z) => ({ z, vragen: lijst.filter((o) => o.zitting === z) })).filter((x) => x.vragen.length).map(({ z, vragen }) => (
        <section key={z} className="card space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-semibold">{ZITTING_NAAM[z]} <span className="text-sm font-normal text-slate-500">· {vragen.length} vragen</span></h2>
            <button className="btn" onClick={() => start(vragen.map((o) => BRON_VAN.get(o.id)!))}>Oefen deze zitting</button>
          </div>
          <ul className="divide-y divide-slate-200 dark:divide-slate-700">
            {vragen.map((o) => (
              <li key={o.id} className="py-2 text-sm">
                <button className="text-left hover:underline" onClick={() => start([BRON_VAN.get(o.id)!])}>{o.nr}. {o.stam.length > 180 ? `${o.stam.slice(0, 180)}…` : o.stam}</button>
                <p className="mt-0.5 flex flex-wrap items-center gap-1 text-xs text-slate-500">
                  <span>{kort(o.hoofdstuk)}</span><span>· {SOORT_NAAM[o.soort]}</span>
                  {KLASSIEK[o.id] ? <span className={`chip !py-0 ${KLASSIEK[o.id].keer > 1 ? '!bg-teal-600 !text-white' : ''}`} title={`${KLASSIEK[o.id].concept} · ${KLASSIEK[o.id].jaren.join(', ')}`}>{KLASSIEK[o.id].keer > 1 ? `klassieker ${KLASSIEK[o.id].keer}×` : '1× gevraagd'}</span>
                    : o.klassieker && <span className="chip !py-0">klassieker</span>}
                  {o.eigenUitwerking && <span className="chip !py-0">eigen uitwerking</span>}
                  {o.onvolledig && <span className="chip !bg-amber-100 !py-0 !text-amber-900 dark:!bg-amber-900/40 dark:!text-amber-100">onvolledig overgeleverd</span>}
                  {o.tand && <span className="chip !py-0">tand</span>}
                  {o.figuur && <span>· figuur</span>}
                  <Link className="underline" to={`/thk-bio/lezen/${sectieId(o)}`}>lees</Link>
                </p>
              </li>
            ))}
          </ul>
        </section>
      ))}
      {!lijst.length && <p className="text-sm text-slate-500">Geen vragen met deze keuze.</p>}
    </div>
  )
}
