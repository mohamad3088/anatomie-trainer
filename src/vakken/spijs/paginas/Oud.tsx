// Oude examens (/spijs/oud): de vragen uit Z2 per zitting, met label "betwist" en "klassieker".
// Vragen zonder (zekere) opties zijn "toon antwoord"-kaarten. Klassieker = concept in minstens 3 examenperiodes (twee momenten in dezelfde januari = één periode).
import { useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { PaginaTitel } from '../../../components/Pagina'
import { kort, sectieTitel } from '../inhoud'
import { DATA, K, conceptNaam, oudKaartId } from '../kaarten'
import { keren, oefenLijst, useSpijsLogs } from '../statistiek'
import { ZITTINGEN } from '../types'
import Reeks from '../ui/Reeks'

export default function SpijsOud() {
  const [params, setParams] = useSearchParams()
  const sectie = params.get('sectie') ?? ''
  const [zitting, setZitting] = useState('')
  const [alleenKlassiek, setAlleenKlassiek] = useState(false)
  const [metBetwist, setMetBetwist] = useState(true)
  const [v, setV] = useState(0)
  const logs = useSpijsLogs(v)
  const [rij, setRij] = useState<typeof K.vragen[number][] | null>(null)
  const lijst = useMemo(
    () => DATA.oud.filter((o) => (!sectie || o.sectie === sectie) && (!zitting || o.zitting === zitting) && (!alleenKlassiek || K.klassiekers.has(o.concept)) && (metBetwist || !o.betwist)),
    [sectie, zitting, alleenKlassiek, metBetwist],
  )
  const specs = useMemo(() => lijst.map((o) => K.byId.get(oudKaartId(o.id))!).filter(Boolean), [lijst])
  if (rij) return <Reeks specs={rij} titel="Oude examenvragen" onStop={() => { setRij(null); setV((x) => x + 1) }} />

  const perZitting = ZITTINGEN.map((z) => ({ ...z, vragen: lijst.filter((o) => o.zitting === z.id) })).filter((z) => z.vragen.length)
  return (
    <div className="space-y-4">
      <PaginaTitel>Oude examens</PaginaTitel>
      <p className="text-sm text-slate-600 dark:text-slate-400">De gereconstrueerde vragen uit de samenvatting (Z2), per zitting, met het antwoord en de uitleg. Reconstructies zijn onvolledig en de antwoorden zijn niet officieel. "Betwist" = de studenten waren het niet eens: wel oefenen, maar niet in de sessie, het proefexamen of het rapport. Een klassieker gaat over een concept dat in minstens 3 examenperiodes terugkwam (twee momenten in dezelfde januari tellen als één; voorbeeldvragen tellen niet).</p>
      {sectie && <div className="card flex flex-wrap items-center justify-between gap-2"><span>Alleen over: <b>{sectieTitel(sectie)}</b></span><button className="btn" onClick={() => setParams({})}>Alles tonen</button></div>}
      <div className="flex flex-wrap items-end gap-4">
        <label className="text-sm">Zitting
          <select className="input mt-1" value={zitting} onChange={(e) => setZitting(e.target.value)}>
            <option value="">Alle zittingen</option>
            {ZITTINGEN.map((z) => <option key={z.id} value={z.id}>{z.naam}</option>)}
          </select>
        </label>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={alleenKlassiek} onChange={(e) => setAlleenKlassiek(e.target.checked)} />Alleen klassiekers</label>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={metBetwist} onChange={(e) => setMetBetwist(e.target.checked)} />Betwiste vragen tonen</label>
      </div>
      <button className="btn btn-primary" disabled={!specs.length} onClick={() => { setRij(oefenLijst(specs, 20, keren(logs))); window.scrollTo(0, 0) }}>Oefen (max. 20 van {specs.length})</button>

      {K.klassiekers.size > 0 && !sectie && (
        <details className="card">
          <summary className="cursor-pointer font-semibold">Klassiekers ({K.klassiekers.size} concepten in ≥ 3 examenperiodes)</summary>
          <ul className="mt-2 columns-1 text-sm sm:columns-2">
            {[...K.klassiekers].map(([c, n]) => <li key={c} className="mb-1 break-inside-avoid" title={c}>{conceptNaam(c)} <span className="text-slate-500">· {n} examenperiodes</span></li>)}
          </ul>
        </details>
      )}

      {perZitting.map((z) => (
        <section key={z.id} className="card space-y-2">
          <h2 className="font-semibold">{z.naam} <span className="text-sm font-normal text-slate-500">· {z.vragen.length} vragen</span></h2>
          <ul className="divide-y divide-slate-200 dark:divide-slate-700">
            {z.vragen.map((o) => (
              <li key={o.id} className="py-2 text-sm">
                <p>{o.nr}. {o.vraag.slice(0, 180)}{o.vraag.length > 180 ? '…' : ''}</p>
                <p className="mt-0.5 flex flex-wrap gap-1 text-xs text-slate-500">
                  {o.hoofdstuk > 0 && <span>{kort(`SP${o.hoofdstuk}`)}</span>}
                  {o.docent && <span>· {o.docent}</span>}
                  {!o.opties.length || o.juist === null ? <span>· toon antwoord</span> : null}
                  {K.klassiekers.has(o.concept) && <span className="chip !py-0">klassieker</span>}
                  {o.betwist && <span className="chip !bg-amber-100 !py-0 !text-amber-900 dark:!bg-amber-900/40 dark:!text-amber-100">betwist</span>}
                  {o.sectie && <Link className="underline" to={`/spijs/lezen/${o.sectie}`}>lees</Link>}
                </p>
              </li>
            ))}
          </ul>
        </section>
      ))}
      {!lijst.length && <p className="text-sm text-slate-500">{DATA.oud.length ? 'Geen vragen met deze keuze.' : 'De oude examenvragen zijn nog niet ingeladen (OUD.json wordt nog geschreven).'}</p>}
    </div>
  )
}
