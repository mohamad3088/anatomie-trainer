import { PaginaTitel, SessieKlaar, Stap, StapKop } from '../../../components/Pagina'
import { OefenStart, OnderwerpKiezer, StopKnop } from '../../../components/Oefen'
import { useEffect, useMemo, useState } from 'react'
import { db } from '../../../lib/db'
import { shuffle, type MaakOpties } from '../../../lib/questions'
import SessieRunner, { type Samenvatting } from '../../../components/SessieRunner'
import { BIO_SPECS, BRUIKBARE_EXAMENVRAGEN, type BioSpec, type KaartSoort } from '../kaarten'
import { LEERHOOFDSTUKKEN, SECTIES, bcCode } from '../inhoud'
import { SESSIES } from '../examen'
import { VAARDIGHEDEN, VAARDIGHEID_LABEL } from '../types'

const SOORT_LABEL: Record<KaartSoort, string> = {
  examen: 'Echte examenvragen',
  stelling: 'Stellingen',
  begrip: 'Begrippen',
  pad: 'Metabole paden',
  netwerk: 'Oorzaak-gevolgketens',
  generator: 'Opgaven (rekenen, sequenties, grafieken, experimenten)',
  callout: 'Concept checks en ezelsbruggetjes',
}

const ZITTING = new Map(BRUIKBARE_EXAMENVRAGEN.map((v) => [`bc:ex:${v.id}`, v]))

export default function BioOefenen() {
  const [hoofdstuk, setHoofdstuk] = useState('')
  const [sectie, setSectie] = useState('')
  const [vaardigheid, setVaardigheid] = useState('')
  const [soort, setSoort] = useState('')
  const [vorm, setVorm] = useState('')
  const [zitting, setZitting] = useState('')
  const [alleenFout, setAlleenFout] = useState(false)
  const [alleenControle, setAlleenControle] = useState(false)
  const [aantal, setAantal] = useState(20)
  const [fout, setFout] = useState(new Set<string>())
  const [rij, setRij] = useState<BioSpec[] | null>(null)
  const [res, setRes] = useState<Samenvatting | null>(null)

  useEffect(() => {
    db.logs.toArray().then((logs) => {
      const laatste = new Map<string, number>()
      for (const l of logs.sort((a, b) => a.ts - b.ts)) laatste.set(l.kaartId, l.rating)
      setFout(new Set([...laatste].filter(([, r]) => r === 1).map(([id]) => id)))
    })
  }, [rij])

  const selectie = useMemo(
    () =>
      BIO_SPECS.filter(
        (s) =>
          (!hoofdstuk || s.hoofdstuk === bcCode(hoofdstuk)) &&
          (!sectie || s.sectie === sectie) &&
          (!vaardigheid || s.soort === vaardigheid) &&
          (!soort || s.kaartSoort === soort) &&
          (!vorm || s.kaartSoort === 'stelling') &&
          (!zitting || ZITTING.get(s.id)?.sessie === zitting) &&
          (!alleenControle || !!ZITTING.get(s.id)?.teControleren) &&
          (!alleenFout || fout.has(s.id)),
      ),
    [hoofdstuk, sectie, vaardigheid, soort, vorm, zitting, alleenFout, alleenControle, fout],
  )

  const opties = useMemo<MaakOpties>(() => ({ bioVorm: (vorm || undefined) as MaakOpties['bioVorm'] }), [vorm])

  if (rij)
    return res ? (
      <div className="card space-y-3 text-center">
        <SessieKlaar res={res} titel="Reeks klaar" />
        <button className="btn btn-primary" onClick={() => { setRij(null); setRes(null) }}>Nieuwe selectie</button>
      </div>
    ) : (
      <div className="space-y-3">
        <StopKnop onClick={() => setRij(null)} />
        <SessieRunner specs={rij} modus="oefenen" onKlaar={setRes} maakOpties={opties} />
      </div>
    )

  const keuze = (label: string, waarde: string, zet: (v: string) => void, opties: [string, string][], leeg = 'Alles') => (
    <label className="block text-sm">
      {label}
      <select className="input mt-1" value={waarde} onChange={(e) => zet(e.target.value)}>
        <option value="">{leeg}</option>
        {opties.map(([v, t]) => <option key={v} value={v}>{t}</option>)}
      </select>
    </label>
  )

  const start = () => {
    const volgorde = zitting ? [...selectie].sort((a, b) => ZITTING.get(a.id)!.nr - ZITTING.get(b.id)!.nr) : shuffle([...selectie])
    setRij(aantal ? volgorde.slice(0, aantal) : volgorde)
  }

  return (
    <div className="space-y-4">
      <PaginaTitel>Oefenen</PaginaTitel>
      <Stap nr={1} titel="Kies een onderwerp">
        <OnderwerpKiezer onderwerpen={LEERHOOFDSTUKKEN.map((h) => ({ id: h.id, kort: h.id, titel: h.titel, ids: BIO_SPECS.filter((s) => s.hoofdstuk === bcCode(h.id)).map((s) => s.id) }))} gekozen={(id) => hoofdstuk === id} kies={(id) => { setHoofdstuk(hoofdstuk === id ? '' : id); setSectie('') }} alles={{ aan: !hoofdstuk, kies: () => { setHoofdstuk(''); setSectie('') } }} />
      </Stap>
      <StapKop nr={2} titel="Verfijn" onder="mag je overslaan" />
      <div className="grid gap-3 sm:grid-cols-2">
        {keuze('Sectie', sectie, setSectie, hoofdstuk ? LEERHOOFDSTUKKEN.find((h) => h.id === hoofdstuk)!.secties.map((s) => [s.id, SECTIES.get(s.id)!.titel]) : [], hoofdstuk ? 'Alle secties' : 'Kies eerst een hoofdstuk')}
        {keuze('Vaardigheid', vaardigheid, setVaardigheid, VAARDIGHEDEN.map((v) => [v, VAARDIGHEID_LABEL[v]]))}
        {keuze('Soort vraag', soort, setSoort, Object.entries(SOORT_LABEL))}
        {keuze('Vraagvorm (stellingen)', vorm, setVorm, [['niet', 'Welke klopt NIET?'], ['klopt', 'Welke klopt?'], ['stellingen', 'Twee stellingen'], ['invul', 'Vul aan']])}
        {keuze('Oud examen', zitting, setZitting, SESSIES.map((s) => [s, s]), 'Geen filter')}
      </div>
      <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={alleenFout} onChange={(e) => setAlleenFout(e.target.checked)} />Alleen wat ik de laatste keer fout had</label>
      <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={alleenControle} onChange={(e) => setAlleenControle(e.target.checked)} />Alleen examenvragen met label “te controleren”</label>
      <OefenStart aantal={selectie.length} tekst="kaarten in de selectie" onStart={start} links={<label className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300">Aantal<select className="input !w-24 !py-1.5" value={aantal} onChange={(e) => setAantal(Number(e.target.value))}>{[10, 20, 50].map((n) => <option key={n} value={n}>{n}</option>)}<option value={0}>Alles</option></select></label>}>Vrij oefenen telt niet mee voor de herhaalplanning, wel voor je rapport.</OefenStart>
    </div>
  )
}
