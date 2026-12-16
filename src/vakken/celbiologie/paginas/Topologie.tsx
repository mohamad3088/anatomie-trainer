import { PaginaTitel } from '../../../components/Pagina'
// Bouw zelf een membraaneiwit en volg eiwitten door de cel.
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { EIWITTEN, ROUTE_MUTATIES, eiwitType, nCytoVan, segmentRol, stukNaam, stukken, type Ontwerp } from '../topologie'
import CelVisueel from '../ui/Visueel'

function Bouwer() {
  const [o, setO] = useState<Ontwerp>({ segmenten: 3, signaalpeptide: false, nCyto: true })
  const kanten = stukken(o)
  return (
    <section className="card space-y-3">
      <h2 className="font-semibold">Topologiebouwer</h2>
      <div className="grid gap-3 sm:grid-cols-3">
        <label className="text-sm">Transmembraansegmenten: <b>{o.segmenten}</b>
          <input type="range" className="mt-2 w-full" min={1} max={7} value={o.segmenten} onChange={(e) => setO({ ...o, segmenten: Number(e.target.value) })} />
        </label>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={o.signaalpeptide} onChange={(e) => setO({ ...o, signaalpeptide: e.target.checked })} /> N-terminaal signaalpeptide
        </label>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" disabled={o.signaalpeptide} checked={nCytoVan(o)} onChange={(e) => setO({ ...o, nCyto: e.target.checked })} /> N-terminus in het cytosol
        </label>
      </div>
      <CelVisueel visual={{ soort: 'topologie', segmenten: o.segmenten, nCyto: nCytoVan(o) }} />
      <p className="text-sm">Dit is een <b>{eiwitType(o)}</b>-membraaneiwit.</p>
      <ul className="text-sm">
        {Array.from({ length: o.segmenten }, (_, i) => <li key={i}>TM{i + 1}: {segmentRol(o, i + 1)}</li>)}
      </ul>
      <p className="text-sm">N-glycosylering en disulfidebruggen zijn mogelijk in: {kanten.map((z, i) => (z === 'exo' ? stukNaam(o, i) : null)).filter(Boolean).join(', ') || 'geen enkel stuk'}.</p>
    </section>
  )
}

function Route() {
  const [id, setId] = useState(EIWITTEN[0].id)
  const [mutatie, setMutatie] = useState('')
  const e = EIWITTEN.find((x) => x.id === id)!
  const mutaties = ROUTE_MUTATIES.filter((x) => x.eiwit === id)
  const m = mutaties.find((x) => x.mutatie === mutatie)
  return (
    <section className="card space-y-3">
      <h2 className="font-semibold">De weg van een eiwit</h2>
      <div className="flex flex-wrap gap-2">
        {EIWITTEN.map((x) => (
          <button key={x.id} className={`btn !py-1 text-sm ${x.id === id ? 'btn-primary' : ''}`} onClick={() => { setId(x.id); setMutatie('') }}>{x.naam.split(' (')[0]}</button>
        ))}
      </div>
      <p className="text-sm"><b>{e.naam}</b> · {e.soort}</p>
      <ol className="list-decimal space-y-1 pl-5 text-sm">{e.stappen.map((s) => <li key={s}>{s}</li>)}</ol>
      <p className="text-sm">Eindbestemming: <b>{e.eind}</b></p>
      {mutaties.length > 0 && (
        <label className="block text-sm">Wat als …
          <select className="input mt-1" value={mutatie} onChange={(ev) => setMutatie(ev.target.value)}>
            <option value="">(geen mutatie)</option>
            {mutaties.map((x) => <option key={x.mutatie} value={x.mutatie}>{x.mutatie}</option>)}
          </select>
        </label>
      )}
      {m && <p className="rounded-lg border border-amber-400 bg-amber-50 p-3 text-sm dark:bg-amber-900/30">Het eiwit eindigt in <b>{m.eind}</b>. {m.waarom}</p>}
    </section>
  )
}

export default function TopologiePagina() {
  return (
    <div className="space-y-4">
      <PaginaTitel>Topologie en route</PaginaTitel>
      <div className="flex flex-wrap gap-2">
        <Link className="btn btn-primary !py-1 text-sm" to="/cel/trainer/topologie">Oefenvragen topologie en sortering</Link>
        <Link className="btn !py-1 text-sm" to="/cel/trainer/topo-tekening">Kies de juiste tekening</Link>
      </div>
      <Bouwer />
      <Route />
    </div>
  )
}
