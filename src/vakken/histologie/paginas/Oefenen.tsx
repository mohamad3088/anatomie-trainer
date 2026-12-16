import { PaginaTitel, Stap, StapKop, SessieKlaar } from '../../../components/Pagina'
import { AantalVeld, OefenStart, OnderwerpKiezer, StopKnop } from '../../../components/Oefen'
import Icoon from '../../../components/Icoon'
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
        <StopKnop onClick={() => setRij(null)} />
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
      <PaginaTitel>Oefenen</PaginaTitel>
      {res && <div className="card text-center"><SessieKlaar res={res} titel="Reeks klaar" /></div>}
      <Stap nr={1} titel="Kies een onderwerp">
        <OnderwerpKiezer eenheid="kaarten" onderwerpen={HOOFDSTUKKEN.map((h) => ({ id: h.id, kort: h.id.replace('HS', 'H'), titel: h.titel, ids: HISTO_SPECS.filter((s) => s.hoofdstuk === h.id).map((s) => s.id) }))} gekozen={(id) => f.hoofdstuk === id} kies={(id) => setF({ ...f, hoofdstuk: f.hoofdstuk === id ? '' : id })} alles={{ aan: !f.hoofdstuk, kies: () => setF({ ...f, hoofdstuk: '' }) }} />
      </Stap>
      <StapKop nr={2} titel="Verfijn" onder="mag je overslaan" />
      <div className="flex gap-2">
        <button className={`btn ${!f.klassieker ? 'btn-primary' : ''}`} onClick={() => setF({ ...f, klassieker: false })}>Alles</button>
        <button className={`btn ${f.klassieker ? 'btn-primary' : ''}`} onClick={() => setF({ ...f, klassieker: true })}><Icoon naam="Star" size={16} className="inline-block align-[-0.15em]" /> Klassiekers</button>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        {keuze('Vaardigheid', 'vaardigheid', [['', 'Alle'], ...VAARDIGHEDEN.map((v) => [v, VAARDIGHEID_LABEL[v]] as [string, string])])}
        {keuze('Soort vraag', 'soort', [['', 'Alle'], ['foto', 'Alleen met foto'], ['duel', 'Lookalikes (twee foto’s)'], ['tekst', 'Alleen zonder foto']])}
        {keuze('Herkomst', 'herkomst', [['', 'Oud en gegenereerd'], ['oud', 'Uit oude examens'], ['nieuw', 'Gegenereerd']])}
        {keuze('Moeilijkheid', 'moeilijkheid', [['', 'Gemengd'], ['1', 'Basis (met kijktips)'], ['2', 'Examenniveau'], ['3', 'Pittig (eerst een detail)']])}
      </div>
      <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={f.slepen} onChange={(e) => setF({ ...f, slepen: e.target.checked })} />Volgordevragen zelf slepen in plaats van een code kiezen</label>
      <OefenStart aantal={pool.length} tekst="kaarten in de selectie" onStart={start} links={<AantalVeld waarde={f.aantal} zet={(n) => setF({ ...f, aantal: n })} />}>Oefenen telt mee in het rapport, maar verandert je herhaalplanning niet.</OefenStart>
    </div>
  )
}
