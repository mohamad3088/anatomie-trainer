// Oefenen (/pmz/oefenen): vrij oefenen uit de vragenbank, met filters op hoofdstuk, vorm en concept.
// Telt mee in het logboek (rapport), verandert de conceptplanning niet.
import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { AantalVeld, OefenStart, OnderwerpKiezer } from '../../../components/Oefen'
import { PaginaTitel, Stap, StapKop } from '../../../components/Pagina'
import { BANK, VORMEN, VORM_LABEL, type BankSpec } from '../bank'
import { LEERSTOF, kort, sectieTitel } from '../inhoud'
import conceptLijst from '../inhoud/concepten.json'
import { kiesReeks, volgendeUit } from '../ui/bankReeks'
import Reeks from '../ui/Reeks'

const CONCEPTEN = conceptLijst as { slug: string; naam: string; hoofdstuk: string }[]

export default function PmzOefenen() {
  const [params, setParams] = useSearchParams()
  const sectie = params.get('sectie') ?? ''
  const [hoofdstuk, setHoofdstuk] = useState(params.get('hoofdstuk') ?? '')
  const [vorm, setVorm] = useState(params.get('vorm') ?? '')
  const [concept, setConcept] = useState(params.get('concept') ?? '')
  const [nietMeer, setNietMeer] = useState(false)
  const [aantal, setAantal] = useState(20)
  const [rij, setRij] = useState<BankSpec[] | null>(null)

  const pool = useMemo(() => BANK.filter((s) => {
    if (s.nietMeerGedoceerd && !nietMeer) return false
    if (sectie) return s.sectie === sectie
    return (!hoofdstuk || s.hoofdstuk === hoofdstuk) && (!vorm || s.vorm === vorm) && (!concept || s.concepten.includes(concept))
  }), [sectie, hoofdstuk, vorm, concept, nietMeer])
  const concepten = useMemo(() => CONCEPTEN.filter((c) => !hoofdstuk || c.hoofdstuk === hoofdstuk), [hoofdstuk])

  if (rij)
    return (
      <div className="space-y-4">
        <PaginaTitel>Oefenen</PaginaTitel>
        <Reeks totaal={rij.length} volgende={volgendeUit(rij)} onStop={() => setRij(null)} />
      </div>
    )

  const keuze = (label: string, waarde: string, zet: (w: string) => void, lijst: [string, string][]) => (
    <label className="min-w-0 text-sm">{label}
      <select className="input mt-1" value={waarde} onChange={(e) => zet(e.target.value)}>{lijst.map(([w, n]) => <option key={w} value={w}>{n}</option>)}</select>
    </label>
  )
  return (
    <div className="space-y-4">
      <PaginaTitel>Oefenen</PaginaTitel>
      {sectie ? (
        <div className="card flex flex-wrap items-center justify-between gap-2"><span>Je oefent nu: <b>{sectieTitel(sectie)}</b></span><button className="btn" onClick={() => setParams({})}>Alles tonen</button></div>
      ) : (
        <>
          <Stap nr={1} titel="Kies een hoofdstuk">
            <OnderwerpKiezer onderwerpen={LEERSTOF.map((h) => ({ id: h.id, kort: kort(h.id), titel: h.titel, ids: BANK.filter((s) => s.hoofdstuk === h.id).map((s) => s.id) }))} gekozen={(id) => hoofdstuk === id} kies={(id) => { setHoofdstuk(hoofdstuk === id ? '' : id); setConcept('') }} alles={{ aan: !hoofdstuk, kies: () => setHoofdstuk('') }} />
          </Stap>
          <StapKop nr={2} titel="Verfijn" onder="mag je overslaan" />
          <div className="grid gap-3 sm:grid-cols-2">
            {keuze('Vorm', vorm, setVorm, [['', 'Alle vormen'], ...VORMEN.map((v) => [v, VORM_LABEL[v]] as [string, string])])}
            {keuze('Concept', concept, setConcept, [['', 'Alle concepten'], ...concepten.map((c) => [c.slug, `${kort(c.hoofdstuk)} ${c.naam}`] as [string, string])])}
          </div>
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={nietMeer} onChange={(e) => setNietMeer(e.target.checked)} />Ook leerstof die niet meer gedoceerd wordt (met label)</label>
        </>
      )}
      <OefenStart aantal={pool.length} tekst="kaarten in de selectie" onStart={() => { setRij(kiesReeks(pool, aantal)); window.scrollTo(0, 0) }} links={<AantalVeld waarde={aantal} zet={setAantal} />}>
        Oefenen telt mee in het rapport, maar verandert je herhaalplanning niet. Je krijgt eerst wat je nog niet zag; elke kaart toont telkens een andere variant. Open vragen vink je zelf af na "Toon antwoord".
      </OefenStart>
    </div>
  )
}
