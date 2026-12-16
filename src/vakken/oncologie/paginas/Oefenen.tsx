import { AantalVeld, OefenStart, OnderwerpKiezer } from '../../../components/Oefen'
import { PaginaTitel, Stap, StapKop } from '../../../components/Pagina'
import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { DOCENTEN, LEERSTOF, kort, sectieTitel } from '../inhoud'
import { FAMILIES, KAARTSOORTEN, KAARTSOORT_LABEL, ONCO_SPECS, SOORTEN, SOORT_LABEL, type OncoSpec } from '../kaarten'
import { useOudVak } from '../opslag'
import { fouten, keren, oefenLijst, useOncoLogs } from '../statistiek'
import Reeks from '../ui/Reeks'

type Filter = { hoofdstuk: string; docent: string; kaartSoort: string; soort: string; familie: string; marker: string; alleenFouten: boolean; aantal: number }

export default function OncoOefenen() {
  const [params, setParams] = useSearchParams()
  const sectie = params.get('sectie') ?? ''
  const [oud, setOud] = useOudVak()
  const [versie, setVersie] = useState(0)
  const logs = useOncoLogs(versie)
  const [f, setF] = useState<Filter>({ hoofdstuk: params.get('hoofdstuk') ?? '', docent: params.get('docent') ?? '', kaartSoort: params.get('kaartsoort') ?? '', soort: params.get('soort') ?? '', familie: params.get('familie') ?? '', marker: params.get('marker') ?? '', alleenFouten: false, aantal: 20 })
  const [rij, setRij] = useState<OncoSpec[] | null>(null)
  const foutSet = useMemo(() => fouten(logs), [logs])
  const pool = useMemo(
    () => ONCO_SPECS.filter((s) => {
      if (s.oudVak && !oud) return false
      if (sectie) return s.sectie === sectie
      return (!f.hoofdstuk || s.hoofdstuk === f.hoofdstuk) && (!f.docent || s.docent === f.docent) && (!f.kaartSoort || s.kaartSoort === f.kaartSoort) && (!f.soort || s.soort === f.soort) && (!f.familie || s.familie === f.familie) &&
        (!f.marker || (f.marker === 'letop' ? !!s.letop : s.marker === f.marker)) && (!f.alleenFouten || foutSet.has(s.id))
    }),
    [f, sectie, oud, foutSet],
  )
  if (rij)
    return <Reeks specs={rij} onStop={() => { setRij(null); setVersie((v) => v + 1) }} titel="Reeks" />

  const keuze = (label: string, sleutel: keyof Filter, lijst: [string, string][]) => (
    <label className="min-w-0 text-sm">{label}
      <select className="input mt-1" value={String(f[sleutel])} onChange={(e) => setF({ ...f, [sleutel]: e.target.value })}>{lijst.map(([w, n]) => <option key={w} value={w}>{n}</option>)}</select>
    </label>
  )
  return (
    <div className="space-y-4">
      <PaginaTitel>Oefenen</PaginaTitel>
      {sectie ? (
        <div className="card flex flex-wrap items-center justify-between gap-2"><span>Je oefent nu: <b>{sectieTitel(sectie)}</b></span><button className="btn" onClick={() => setParams({})}>Alles tonen</button></div>
      ) : (
        <>
        <Stap nr={1} titel="Kies een onderwerp">
          <OnderwerpKiezer eenheid="kaarten" onderwerpen={LEERSTOF.map((h) => ({ id: h.id, kort: kort(h.id), titel: h.titel, ids: ONCO_SPECS.filter((s) => s.hoofdstuk === h.id).map((s) => s.id) }))} gekozen={(id) => f.hoofdstuk === id} kies={(id) => setF({ ...f, hoofdstuk: f.hoofdstuk === id ? '' : id })} alles={{ aan: !f.hoofdstuk, kies: () => setF({ ...f, hoofdstuk: '' }) }} />
        </Stap>
        <StapKop nr={2} titel="Verfijn" onder="mag je overslaan" />
        <div className="grid gap-3 sm:grid-cols-2">
          {keuze('Docent', 'docent', [['', 'Alle'], ...DOCENTEN.map((d) => [d, d] as [string, string])])}
          {keuze('Soort kaart', 'kaartSoort', [['', 'Alle'], ...KAARTSOORTEN.map((s) => [s, KAARTSOORT_LABEL[s]] as [string, string])])}
          {keuze('Soort vraag', 'soort', [['', 'Alle'], ...SOORTEN.map((s) => [s, SOORT_LABEL[s]] as [string, string])])}
          {keuze('Familie van begrippen', 'familie', [['', 'Alle'], ...FAMILIES.map((x) => [x.id, x.titel] as [string, string])])}
          {keuze('Markering in de tekst', 'marker', [['', 'Alle'], ['les', 'Alleen wat de prof zei (les)'], ['dia', 'Dia'], ['aanvulling', 'Aanvulling'], ['letop', 'Let op']])}
        </div>
        </>
      )}
      <div className="flex flex-wrap items-center gap-4">
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={f.alleenFouten} onChange={(e) => setF({ ...f, alleenFouten: e.target.checked })} />Alleen mijn fouten</label>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={oud} onChange={(e) => setOud(e.target.checked)} />Set “oud vak” (hematologie-oncologie) erbij</label>
      </div>
      <OefenStart aantal={pool.length} tekst="kaarten in de selectie" onStart={() => { setRij(oefenLijst(pool, f.aantal, keren(logs))); window.scrollTo(0, 0) }} links={<AantalVeld waarde={f.aantal} zet={(n) => setF({ ...f, aantal: n })} />}>Oefenen telt mee in het rapport, maar verandert je herhaalplanning niet. Je krijgt eerst wat je nog niet zag; elke kaart toont telkens een andere variant.</OefenStart>
    </div>
  )
}
