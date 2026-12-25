import { PaginaTitel, Stap, StapKop, SessieKlaar } from '../../../components/Pagina'
import { AantalVeld, OefenStart, OnderwerpKiezer, StopKnop } from '../../../components/Oefen'
import Icoon from '../../../components/Icoon'
import { useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import SessieRunner, { type Samenvatting } from '../../../components/SessieRunner'
import { db } from '../../../lib/db'
import { shuffle, type MaakOpties } from '../../../lib/questions'
import { KLASSIEKERS } from '../data/klassiekers'
import { spreid } from '../examen'
import { HOOFDSTUKKEN } from '../inhoud'
import { CEL_SPECS, type CelSpec } from '../kaarten'
import '../stijl'
import { VAARDIGHEDEN, VAARDIGHEID_LABEL, VORM_LABEL, type Moeilijkheid, type Vaardigheid, type VraagVorm } from '../types'

type Filter = { hoofdstuk: string; vaardigheid: string; vorm: string; herkomst: string; moeilijkheid: string; klassieker: string; slepen: boolean; aantal: number }

const HERKOMST: Record<string, CelSpec['kaartSoort'][]> = { oud: ['examen'], stijl: ['stijl'], nieuw: ['generator', 'feit'] }

function selecteer(f: Filter, klassiekers: boolean): CelSpec[] {
  return CEL_SPECS.filter(
    (s) =>
      (!f.hoofdstuk || s.hoofdstuk === f.hoofdstuk) &&
      (!f.vaardigheid || s.soort === f.vaardigheid) &&
      (!f.vorm || s.vormen.includes(f.vorm as VraagVorm)) &&
      (!f.herkomst || HERKOMST[f.herkomst].includes(s.kaartSoort)) &&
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

  const start = async () => {
    // eerst wat je nog niet (of het minst vaak) maakte; trainers geven telkens een nieuwe variant en blijven dus altijd meedoen
    const keer = new Map<string, number>()
    await db.logs.where('kaartId').startsWith('cb:').eachKey((k) => void keer.set(String(k), (keer.get(String(k)) ?? 0) + 1)).catch(() => undefined)
    const vaak = (s: CelSpec) => (s.kaartSoort === 'generator' ? 0 : (keer.get(s.id) ?? 0))
    const lijst = shuffle([...pool]).sort((a, b) => vaak(a) - vaak(b)).slice(0, f.aantal)
    const gen = pool.filter((s) => s.kaartSoort === 'generator')
    while (lijst.length < f.aantal && gen.length) lijst.push(...shuffle([...gen]).slice(0, f.aantal - lijst.length))
    setRes(null)
    setRij(spreid(shuffle(lijst)))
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
        <OnderwerpKiezer eenheid="kaarten" onderwerpen={HOOFDSTUKKEN.map((h) => ({ id: h.id, kort: h.id.replace('CB', 'H'), titel: h.titel, ids: CEL_SPECS.filter((s) => s.hoofdstuk === h.id).map((s) => s.id) }))} gekozen={(id) => f.hoofdstuk === id} kies={(id) => setF({ ...f, hoofdstuk: f.hoofdstuk === id ? '' : id })} alles={{ aan: !f.hoofdstuk, kies: () => setF({ ...f, hoofdstuk: '' }) }} />
      </Stap>
      <StapKop nr={2} titel="Verfijn" onder="mag je overslaan" />
      <div className="flex gap-2">
        <button className={`btn ${!klassiekers ? 'btn-primary' : ''}`} onClick={() => setParams({})}>Alles</button>
        <button className={`btn ${klassiekers ? 'btn-primary' : ''}`} onClick={() => setParams({ klassiekers: '1' })}><Icoon naam="Star" size={16} className="inline-block align-[-0.15em]" /> Klassiekers</button>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        {klassiekers && <div className="col-span-2">{keuze('Welke klassieker', 'klassieker', [['', 'Alle klassiekers'], ...KLASSIEKERS.map((k) => [k.id, k.naam] as [string, string])])}</div>}
        {keuze('Vaardigheid', 'vaardigheid', [['', 'Alle'], ...VAARDIGHEDEN.map((v: Vaardigheid) => [v, VAARDIGHEID_LABEL[v]] as [string, string])])}
        {keuze('Vraagvorm', 'vorm', [['', 'Alle'], ...Object.entries(VORM_LABEL)])}
        {keuze('Herkomst', 'herkomst', [['', 'Alles door elkaar'], ['oud', 'Uit oude examens'], ['stijl', 'Nieuw, in examenstijl'], ['nieuw', 'Trainers en casussen']])}
        {keuze('Moeilijkheid', 'moeilijkheid', [['', 'Gemengd'], ['1', 'Basis'], ['2', 'Examenniveau'], ['3', 'Pittig']])}
      </div>
      <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={f.slepen} onChange={(e) => setF({ ...f, slepen: e.target.checked })} />Volgordevragen zelf slepen in plaats van een code kiezen</label>
      <OefenStart aantal={pool.length} tekst="kaarten in de selectie" onStart={start} links={<AantalVeld waarde={f.aantal} zet={(n) => setF({ ...f, aantal: n })} />}>Oefenen telt mee in het rapport, maar verandert je herhaalplanning niet. Wil je één soort vraag eindeloos oefenen? Ga naar <Link className="underline" to="/cel/trainer">Trainers</Link>.</OefenStart>
    </div>
  )
}
