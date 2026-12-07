import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import SessieRunner, { type Samenvatting } from '../../../components/SessieRunner'
import { shuffle, type MaakOpties } from '../../../lib/questions'
import { HOOFDSTUKKEN } from '../inhoud'
import { HISTO_SPECS, type HistoSpec } from '../kaarten'
import { useVerwarringen } from '../opslag'
import { VAARDIGHEDEN, VAARDIGHEID_LABEL, type Moeilijkheid } from '../types'

type Filter = { hoofdstuk: string; vaardigheid: string; herkomst: string; soort: string; moeilijkheid: string; klassieker: boolean; slepen: boolean; aantal: number }

function selecteer(f: Filter): HistoSpec[] {
  return HISTO_SPECS.filter(
    (s) =>
      (!f.hoofdstuk || s.hoofdstuk === f.hoofdstuk) &&
      (!f.vaardigheid || s.soort === f.vaardigheid) &&
      (!f.herkomst || (f.herkomst === 'oud' ? s.groep === 'examen' : s.groep !== 'examen')) &&
      (!f.soort || (f.soort === 'foto' ? s.foto : f.soort === 'duel' ? s.lookalike : !s.foto)) &&
      (!f.klassieker || s.klassieker),
  )
}

export default function HistoOefenen() {
  const [params] = useSearchParams()
  useVerwarringen()
  const [f, setF] = useState<Filter>(() => ({ hoofdstuk: params.get('hoofdstuk') ?? '', vaardigheid: '', herkomst: '', soort: params.get('soort') ?? '', moeilijkheid: '', klassieker: params.get('klassiekers') === '1', slepen: false, aantal: 20 }))
  const [rij, setRij] = useState<HistoSpec[] | null>(null)
  const [res, setRes] = useState<Samenvatting | null>(null)
  const pool = useMemo(() => selecteer(f), [f])
  const opties = useMemo<MaakOpties>(() => ({ moeilijkheid: f.moeilijkheid ? (Number(f.moeilijkheid) as Moeilijkheid) : undefined, slepen: f.slepen }), [f.moeilijkheid, f.slepen])

  const start = () => {
    const lijst = shuffle([...pool]).slice(0, f.aantal)
    const gen = pool.filter((s) => s.groep !== 'examen')
    while (lijst.length < f.aantal && gen.length) lijst.push(...shuffle([...gen]).slice(0, f.aantal - lijst.length))
    setRes(null)
    setRij(shuffle(lijst))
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
        <button className={`btn ${!f.klassieker ? 'btn-primary' : ''}`} onClick={() => setF({ ...f, klassieker: false })}>Alles</button>
        <button className={`btn ${f.klassieker ? 'btn-primary' : ''}`} onClick={() => setF({ ...f, klassieker: true })}>⭐ Klassiekers</button>
      </div>
      <div className="grid grid-cols-2 gap-3">
        {keuze('Hoofdstuk', 'hoofdstuk', [['', 'Alle'], ...HOOFDSTUKKEN.map((h) => [h.id, `${h.id.replace('HS', 'H')} ${h.titel}`] as [string, string])])}
        {keuze('Vaardigheid', 'vaardigheid', [['', 'Alle'], ...VAARDIGHEDEN.map((v) => [v, VAARDIGHEID_LABEL[v]] as [string, string])])}
        {keuze('Soort vraag', 'soort', [['', 'Alle'], ['foto', 'Alleen met foto'], ['duel', 'Lookalikes (twee foto’s)'], ['tekst', 'Alleen zonder foto']])}
        {keuze('Herkomst', 'herkomst', [['', 'Oud en gegenereerd'], ['oud', 'Uit oude examens'], ['nieuw', 'Gegenereerd']])}
        {keuze('Moeilijkheid', 'moeilijkheid', [['', 'Gemengd'], ['1', 'Basis (met kijktips)'], ['2', 'Examenniveau'], ['3', 'Pittig (eerst een detail)']])}
        <label className="text-sm">Aantal vragen<input type="number" min={1} max={100} className="input mt-1" value={f.aantal} onChange={(e) => setF({ ...f, aantal: Math.max(1, Number(e.target.value) || 20) })} /></label>
      </div>
      <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={f.slepen} onChange={(e) => setF({ ...f, slepen: e.target.checked })} />Volgordevragen zelf slepen in plaats van een code kiezen</label>
      <button className="btn btn-primary !px-8 !py-3" disabled={!pool.length} onClick={start}>Start ({pool.length} kaarten in de selectie)</button>
      <p className="text-sm text-slate-500">Oefenen telt mee in het rapport, maar verandert je herhaalplanning niet.</p>
    </div>
  )
}
