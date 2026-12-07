import { useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import SessieRunner, { type Samenvatting } from '../../../components/SessieRunner'
import { shuffle, type MaakOpties } from '../../../lib/questions'
import { KLASSIEKERS } from '../data/klassiekers'
import { spreid } from '../examen'
import { HOOFDSTUKKEN } from '../inhoud'
import { CEL_SPECS, type CelSpec } from '../kaarten'
import { VAARDIGHEDEN, VAARDIGHEID_LABEL, VORM_LABEL, type Moeilijkheid, type Vaardigheid, type VraagVorm } from '../types'

type Filter = { hoofdstuk: string; vaardigheid: string; vorm: string; herkomst: string; moeilijkheid: string; klassieker: string; slepen: boolean; aantal: number }

function selecteer(f: Filter, klassiekers: boolean): CelSpec[] {
  return CEL_SPECS.filter(
    (s) =>
      (!f.hoofdstuk || s.hoofdstuk === f.hoofdstuk) &&
      (!f.vaardigheid || s.soort === f.vaardigheid) &&
      (!f.vorm || s.vormen.includes(f.vorm as VraagVorm)) &&
      (!f.herkomst || (f.herkomst === 'oud' ? s.kaartSoort === 'examen' : s.kaartSoort !== 'examen')) &&
      (!klassiekers || (f.klassieker ? s.klassieker === f.klassieker : !!s.klassieker)),
  )
}

export default function CelOefenen() {
  const [params, setParams] = useSearchParams()
  const klassiekers = params.get('klassiekers') === '1'
  const [f, setF] = useState<Filter>({ hoofdstuk: '', vaardigheid: '', vorm: '', herkomst: '', moeilijkheid: '', klassieker: '', slepen: false, aantal: 20 })
  const [rij, setRij] = useState<CelSpec[] | null>(null)
  const [res, setRes] = useState<Samenvatting | null>(null)
  const pool = useMemo(() => selecteer(f, klassiekers), [f, klassiekers])
  const opties = useMemo<MaakOpties>(() => ({ moeilijkheid: f.moeilijkheid ? (Number(f.moeilijkheid) as Moeilijkheid) : undefined, slepen: f.slepen }), [f.moeilijkheid, f.slepen])

  const start = () => {
    const lijst = shuffle([...pool]).slice(0, f.aantal)
    const gen = pool.filter((s) => s.kaartSoort === 'generator')
    while (lijst.length < f.aantal && gen.length) lijst.push(...shuffle([...gen]).slice(0, f.aantal - lijst.length))
    setRes(null)
    setRij(spreid(shuffle(lijst)))
  }

  if (rij && !res)
    return (
      <div className="space-y-3">
        <button className="btn !py-1 text-sm" onClick={() => setRij(null)}>← Stoppen</button>
        <SessieRunner specs={rij} modus="oefenen" onKlaar={setRes} maakOpties={opties} />
      </div>
    )

  const keuze = (label: string, sleutel: keyof Filter, lijst: [string, string][]) => (
    <label className="text-sm">{label}
      <select className="input mt-1" value={String(f[sleutel])} onChange={(e) => setF({ ...f, [sleutel]: e.target.value })}>
        {lijst.map(([w, n]) => <option key={w} value={w}>{n}</option>)}
      </select>
    </label>
  )

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Oefenen</h1>
      {res && <div className="card">Reeks klaar: {res.juist} van {res.totaal} juist.</div>}
      <div className="flex gap-2">
        <button className={`btn ${!klassiekers ? 'btn-primary' : ''}`} onClick={() => setParams({})}>Alles</button>
        <button className={`btn ${klassiekers ? 'btn-primary' : ''}`} onClick={() => setParams({ klassiekers: '1' })}>⭐ Klassiekers</button>
      </div>
      <div className="grid grid-cols-2 gap-3">
        {klassiekers && <div className="col-span-2">{keuze('Welke klassieker', 'klassieker', [['', 'Alle klassiekers'], ...KLASSIEKERS.map((k) => [k.id, k.naam] as [string, string])])}</div>}
        {keuze('Hoofdstuk', 'hoofdstuk', [['', 'Alle'], ...HOOFDSTUKKEN.map((h) => [h.id, `${h.id.replace('CB', 'H')} ${h.titel}`] as [string, string])])}
        {keuze('Vaardigheid', 'vaardigheid', [['', 'Alle'], ...VAARDIGHEDEN.map((v: Vaardigheid) => [v, VAARDIGHEID_LABEL[v]] as [string, string])])}
        {keuze('Vraagvorm', 'vorm', [['', 'Alle'], ...Object.entries(VORM_LABEL)])}
        {keuze('Herkomst', 'herkomst', [['', 'Oud en gegenereerd'], ['oud', 'Uit oude examens'], ['nieuw', 'Gegenereerd en feiten']])}
        {keuze('Moeilijkheid', 'moeilijkheid', [['', 'Gemengd'], ['1', 'Basis'], ['2', 'Examenniveau'], ['3', 'Pittig']])}
        <label className="text-sm">Aantal vragen<input type="number" min={1} max={100} className="input mt-1" value={f.aantal} onChange={(e) => setF({ ...f, aantal: Math.max(1, Number(e.target.value) || 20) })} /></label>
      </div>
      <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={f.slepen} onChange={(e) => setF({ ...f, slepen: e.target.checked })} />Volgordevragen zelf slepen in plaats van een code kiezen</label>
      <button className="btn btn-primary !px-8 !py-3" disabled={!pool.length} onClick={start}>Start ({pool.length} kaarten in de selectie)</button>
      <p className="text-sm text-slate-500">Oefenen telt mee in het rapport, maar verandert je herhaalplanning niet. Wil je één soort vraag eindeloos oefenen? Ga naar <Link className="underline" to="/cel/trainer">Trainers</Link>.</p>
    </div>
  )
}
