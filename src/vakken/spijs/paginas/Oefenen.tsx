// Oefenen: bankvragen, misvattingen en oude examenvragen met filters hoofdstuk/docent/vaardigheid/klassieker/beeld.
// Oefenen logt alleen (rapport), de herhaalplanning verandert niet.
import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { AantalVeld, OefenStart, OnderwerpKiezer } from '../../../components/Oefen'
import { PaginaTitel, Stap, StapKop } from '../../../components/Pagina'
import { DOCENTEN, LEERSTOF, kort, sectieTitel } from '../inhoud'
import { HERKOMST_LABEL, K, type SpijsSpec } from '../kaarten'
import { fouten, keren, oefenLijst, useSpijsLogs } from '../statistiek'
import { VAARDIGHEDEN, VAARDIGHEID_LABEL } from '../types'
import Reeks from '../ui/Reeks'

type Filter = { hoofdstuk: string; docent: string; vaardigheid: string; herkomst: string; klassieker: boolean; beeld: boolean; alleenFouten: boolean; metBetwist: boolean; aantal: number }

export default function SpijsOefenen() {
  const [params, setParams] = useSearchParams()
  const sectie = params.get('sectie') ?? ''
  const [versie, setVersie] = useState(0)
  const logs = useSpijsLogs(versie)
  const [f, setF] = useState<Filter>({
    hoofdstuk: params.get('hoofdstuk') ?? '', docent: params.get('docent') ?? '', vaardigheid: params.get('vaardigheid') ?? '', herkomst: params.get('herkomst') ?? '',
    klassieker: params.get('klassieker') === '1', beeld: params.get('beeld') === '1', alleenFouten: false, metBetwist: false, aantal: 20,
  })
  const [rij, setRij] = useState<SpijsSpec[] | null>(null)
  const foutSet = useMemo(() => fouten(logs), [logs])
  const pool = useMemo(
    () => K.vragen.filter((s) => {
      if (s.betwist && !f.metBetwist) return false
      if (sectie) return s.sectie === sectie
      return (!f.hoofdstuk || s.hoofdstuk === f.hoofdstuk) && (!f.docent || s.docent === f.docent) && (!f.vaardigheid || s.vaardigheid === f.vaardigheid) && (!f.herkomst || s.herkomst === f.herkomst) &&
        (!f.klassieker || s.klassieker) && (!f.beeld || s.beeld) && (!f.alleenFouten || foutSet.has(s.id))
    }),
    [f, sectie, foutSet],
  )
  if (rij) return <Reeks specs={rij} titel="Reeks" onStop={() => { setRij(null); setVersie((v) => v + 1) }} />

  const keuze = (label: string, sleutel: 'docent' | 'vaardigheid' | 'herkomst', lijst: [string, string][]) => (
    <label className="min-w-0 text-sm">{label}
      <select className="input mt-1" value={f[sleutel]} onChange={(e) => setF({ ...f, [sleutel]: e.target.value })}>{lijst.map(([w, n]) => <option key={w} value={w}>{n}</option>)}</select>
    </label>
  )
  const vink = (label: string, sleutel: 'klassieker' | 'beeld' | 'alleenFouten' | 'metBetwist') => (
    <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={f[sleutel]} onChange={(e) => setF({ ...f, [sleutel]: e.target.checked })} />{label}</label>
  )
  return (
    <div className="space-y-4">
      <PaginaTitel>Oefenen</PaginaTitel>
      {K.vragen.length === 0 && <div className="card text-sm">De vragenbank is nog leeg: de vragen worden nog geschreven. Lees intussen de samenvatting.</div>}
      {sectie ? (
        <div className="card flex flex-wrap items-center justify-between gap-2"><span>Je oefent nu: <b>{sectieTitel(sectie)}</b></span><button className="btn" onClick={() => setParams({})}>Alles tonen</button></div>
      ) : (
        <>
          <Stap nr={1} titel="Kies een onderwerp">
            <OnderwerpKiezer onderwerpen={LEERSTOF.map((h) => ({ id: h.id, kort: kort(h.id), titel: h.titel, ids: K.vragen.filter((s) => s.hoofdstuk === h.id).map((s) => s.id) }))} gekozen={(id) => f.hoofdstuk === id} kies={(id) => setF({ ...f, hoofdstuk: f.hoofdstuk === id ? '' : id })} alles={{ aan: !f.hoofdstuk, kies: () => setF({ ...f, hoofdstuk: '' }) }} />
          </Stap>
          <StapKop nr={2} titel="Verfijn" onder="mag je overslaan" />
          <div className="grid gap-3 sm:grid-cols-3">
            {keuze('Docent', 'docent', [['', 'Alle'], ...DOCENTEN.map((d) => [d, d] as [string, string])])}
            {keuze('Vaardigheid', 'vaardigheid', [['', 'Alle'], ...VAARDIGHEDEN.map((v) => [v, VAARDIGHEID_LABEL[v]] as [string, string])])}
            {keuze('Soort', 'herkomst', [['', 'Alle'], ...Object.entries(HERKOMST_LABEL)])}
          </div>
          <div className="flex flex-wrap items-center gap-4">
            {vink('Alleen klassiekers (in ≥ 3 examenperiodes)', 'klassieker')}
            {vink('Alleen beeldvragen', 'beeld')}
          </div>
        </>
      )}
      <div className="flex flex-wrap items-center gap-4">
        {vink('Alleen mijn fouten', 'alleenFouten')}
        {vink('Betwiste oude vragen erbij', 'metBetwist')}
      </div>
      <OefenStart aantal={pool.length} tekst="vragen in de selectie" onStart={() => { setRij(oefenLijst(pool, f.aantal, keren(logs))); window.scrollTo(0, 0) }} links={<AantalVeld waarde={f.aantal} zet={(n) => setF({ ...f, aantal: n })} />}>Oefenen telt mee in het rapport, maar verandert je herhaalplanning niet. Je krijgt eerst wat je nog niet zag.</OefenStart>
    </div>
  )
}
