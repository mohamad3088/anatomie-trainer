import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import SessieRunner, { type Samenvatting } from '../../../components/SessieRunner'
import { HOOFDSTUKKEN, sectieTitel } from '../inhoud'
import { PSY_SPECS, type PsySpec } from '../kaarten'
import { KLASSIEKERS } from '../klassiekers'
import { oefenLijst } from '../oefenen'
import { usePsyInstellingen, usePsyLogs } from '../opslag'
import { DEEL_LABEL, PSY_TYPES, TYPE_LABEL, deelVan, type Deel } from '../types'

type Filter = { hoofdstuk: string; deel: string; type: string; herkomst: string; klassieker: string; aantal: number }
type Vast = { klassiekers: boolean; sectie: string; familie: string; oudCurriculum: boolean }

function selecteer(f: Filter, v: Vast): PsySpec[] {
  return PSY_SPECS.filter((s) => {
    const n = Number(s.hoofdstuk.slice(2))
    if (v.sectie) return s.sectie === v.sectie && (v.oudCurriculum || !s.oud)
    if (v.familie) return s.familie === v.familie
    return (
      (!f.hoofdstuk || s.hoofdstuk === f.hoofdstuk) &&
      (!f.deel || deelVan(n) === f.deel) &&
      (!f.type || s.vormen.includes(f.type as PsySpec['vormen'][number])) &&
      (!f.herkomst || (f.herkomst === 'oud' ? s.kaartSoort === 'examen' : f.herkomst === 'oudcurriculum' ? !!s.oud : s.kaartSoort !== 'examen')) &&
      (f.herkomst === 'oudcurriculum' || v.oudCurriculum || !s.oud) &&
      (!v.klassiekers || (f.klassieker ? s.klassieker === f.klassieker : !!s.klassieker))
    )
  })
}

export default function PsyOefenen() {
  const [params, setParams] = useSearchParams()
  const klassiekers = params.get('klassiekers') === '1'
  const sectie = params.get('sectie') ?? ''
  const familie = params.get('familie') ?? ''
  const [inst] = usePsyInstellingen()
  usePsyLogs() // zet de persoonlijke verwarringen klaar als afleiders
  const [f, setF] = useState<Filter>({ hoofdstuk: params.get('hoofdstuk') ?? '', deel: '', type: '', herkomst: '', klassieker: '', aantal: 20 })
  const [rij, setRij] = useState<PsySpec[] | null>(null)
  const [res, setRes] = useState<Samenvatting | null>(null)
  const pool = useMemo(() => selecteer(f, { klassiekers, sectie, familie, oudCurriculum: inst.oudCurriculum }), [f, klassiekers, sectie, familie, inst.oudCurriculum])

  const start = () => {
    setRes(null)
    setRij(oefenLijst(pool, f.aantal))
    window.scrollTo(0, 0)
  }

  if (rij && !res)
    return (
      <div className="space-y-3">
        <button className="btn !py-1 text-sm" onClick={() => setRij(null)}>← Stoppen</button>
        <SessieRunner specs={rij} modus="oefenen" onKlaar={setRes} />
      </div>
    )

  const keuze = (label: string, sleutel: keyof Filter, lijst: [string, string][]) => (
    <label className="text-sm">{label}
      <select className="input mt-1" value={String(f[sleutel])} onChange={(e) => setF({ ...f, [sleutel]: e.target.value })}>
        {lijst.map(([w, n]) => <option key={w} value={w}>{n}</option>)}
      </select>
    </label>
  )
  const gericht = sectie || familie

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Oefenen</h1>
      {res && <div className="card">Reeks klaar: {res.juist} van {res.totaal} juist.</div>}
      {gericht ? (
        <div className="card flex flex-wrap items-center justify-between gap-2">
          <span>Je oefent nu: <b>{sectie ? sectieTitel(sectie) : 'één begrippenfamilie'}</b></span>
          <button className="btn" onClick={() => setParams({})}>Alles tonen</button>
        </div>
      ) : (
        <>
          <div className="flex gap-2">
            <button className={`btn ${!klassiekers ? 'btn-primary' : ''}`} onClick={() => setParams({})}>Alles</button>
            <button className={`btn ${klassiekers ? 'btn-primary' : ''}`} onClick={() => setParams({ klassiekers: '1' })}>⭐ Klassiekers</button>
          </div>
          <div className="grid grid-cols-2 gap-3">
            {klassiekers && <div className="col-span-2">{keuze('Welke klassieker', 'klassieker', [['', 'Alle klassiekers'], ...Object.entries(KLASSIEKERS)])}</div>}
            {keuze('Hoofdstuk', 'hoofdstuk', [['', 'Alle'], ...HOOFDSTUKKEN.map((h) => [h.id, `${h.id.replace('PS', 'H')} ${h.titel}`] as [string, string])])}
            {keuze('Deel', 'deel', [['', 'Alle'], ...(['I', 'II', 'III'] as Deel[]).map((d) => [d, DEEL_LABEL[d]] as [string, string])])}
            {keuze('Vraagtype', 'type', [['', 'Alle'], ...PSY_TYPES.map((t) => [t, TYPE_LABEL[t]] as [string, string])])}
            {keuze('Herkomst', 'herkomst', [['', 'Alles door elkaar'], ['oud', 'Uit oude examens'], ['nieuw', 'Nieuwe vragen'], ['oudcurriculum', 'Oud curriculum (vóór 2023)']])}
          </div>
        </>
      )}
      <label className="block w-40 text-sm">Aantal vragen<input type="number" min={1} max={200} className="input mt-1" value={f.aantal} onChange={(e) => setF({ ...f, aantal: Math.max(1, Number(e.target.value) || 20) })} /></label>
      <button className="btn btn-primary !px-8 !py-3" disabled={!pool.length} onClick={start}>Start ({pool.length} kaarten in de selectie)</button>
      <p className="text-sm text-slate-500">Oefenen telt mee in het rapport, maar verandert je herhaalplanning niet. Je krijgt eerst varianten die je nog niet zag.</p>
    </div>
  )
}
