// FDI-drill: tand aanklikken ↔ nummer, melktand ↔ opvolger, kwadrant ↔ zijde ("je kijkt naar de patiënt").
import { useState } from 'react'
import { AantalVeld, OefenStart } from '../../../components/Oefen'
import { PaginaTitel, Stap } from '../../../components/Pagina'
import { volledigeNaam, type Gebit } from '../fdi'
import { FDI_LABEL, FDI_SOORTEN, type FdiSoort } from '../gen/fdi'
import { KAART, type MorfSpec } from '../kaarten'
import { oefenLijst } from '../statistiek'
import { Chips } from '../ui/Chips'
import Reeks from '../ui/Reeks'
import { FdiGebit } from '../ui/Tandenboog'

export default function MorfFdi() {
  const [soorten, setSoorten] = useState<FdiSoort[]>([])
  const [aantal, setAantal] = useState(20)
  const [rij, setRij] = useState<MorfSpec[] | null>(null)
  const [gebit, setGebit] = useState<Gebit>('definitief')
  const [gekozen, setGekozen] = useState<number | null>(null)
  const pool = (soorten.length ? soorten : [...FDI_SOORTEN]).map((s) => KAART.get(`mo:fdi:${s}`)!).filter(Boolean)
  if (rij) return <Reeks specs={rij} titel="FDI-drill" onStop={() => setRij(null)} />
  return (
    <div className="space-y-4">
      <PaginaTitel>FDI-nummering</PaginaTitel>
      <p className="text-sm text-slate-600 dark:text-slate-400">Eerste cijfer = kwadrant (1 rechtsboven, 2 linksboven, 3 linksonder, 4 rechtsonder van de patiënt; melk 5–8), tweede cijfer = plaats vanaf de middellijn. Je kijkt naar de patiënt: zijn rechterkant staat links.</p>
      <div className="card space-y-2">
        <Chips label="Gebit" enkel opties={[{ id: 'definitief', tekst: 'Definitief' }, { id: 'melk', tekst: 'Melkgebit' }]} gekozen={[gebit]} zet={(x) => { setGebit(x[0] as Gebit); setGekozen(null) }} />
        <FdiGebit gebit={gebit} onKies={setGekozen} markeer={gekozen ? { [gekozen]: 'gekozen' } : undefined} />
        <p className="min-h-6 text-center text-sm">{gekozen ? <><b>{gekozen}</b>: {volledigeNaam(gekozen)}</> : 'Klik op een tand om zijn naam te zien.'}</p>
      </div>
      <Stap nr={1} titel="Drill">
        <Chips label="Soort" opties={FDI_SOORTEN.map((s) => ({ id: s, tekst: FDI_LABEL[s] }))} gekozen={soorten} zet={setSoorten} />
      </Stap>
      <OefenStart aantal={pool.length} tekst="soorten vragen" onStart={() => { setRij(oefenLijst(pool, aantal, new Map())); window.scrollTo(0, 0) }} links={<AantalVeld waarde={aantal} zet={setAantal} />} />
    </div>
  )
}
