// Herkenningstrainer "Welke tand?": beelden uit beelden.json met maskers, soms gespiegeld, antwoord in zes stappen.
// Filters: moeilijkheid (1 tekening/schema, 2 foto met meerdere aanzichten, 3 één foto-aanzicht), gebit en groep.
import { useMemo, useState } from 'react'
import { AantalVeld, OefenStart } from '../../../components/Oefen'
import { PaginaTitel, Stap } from '../../../components/Pagina'
import { GEBITTEN, GROEPEN, MOEILIJKHEDEN } from '../filters'
import { INHOUD } from '../inhoud'
import { MORF_KAARTEN, type MorfSpec } from '../kaarten'
import type { Tand } from '../schema'
import { keren, oefenLijst, useMorfLogs } from '../statistiek'
import { Chips } from '../ui/Chips'
import Reeks from '../ui/Reeks'

const HERK = MORF_KAARTEN.filter((s) => s.vorm === 'herk')

export default function MorfHerkennen() {
  const [versie, setVersie] = useState(0)
  const logs = useMorfLogs(versie)
  const [moeil, setMoeil] = useState<number[]>([])
  const [groepen, setGroepen] = useState<Tand['groep'][]>([])
  const [gebit, setGebit] = useState<Tand['gebit'][]>([])
  const [spiegelen, setSpiegelen] = useState(true)
  const [aantal, setAantal] = useState(15)
  const [rij, setRij] = useState<MorfSpec[] | null>(null)
  const pool = useMemo(() => HERK.filter((s) => (!groepen.length || groepen.includes(s.groepen[0])) && (!gebit.length || gebit.includes(s.gebit[0])) && (!moeil.length || s.moeilijkheid.some((m) => moeil.includes(m)))), [moeil, groepen, gebit])
  const beelden = INHOUD.beelden.filter((b) => pool.some((s) => s.tand === b.tand) && (!moeil.length || moeil.includes(b.moeilijkheid)))
  if (rij) return <Reeks specs={rij} titel="Herkennen" filters={{ moeilijkheid: moeil, spiegelen }} onStop={() => { setRij(null); setVersie((v) => v + 1) }} />
  return (
    <div className="space-y-4">
      <PaginaTitel>Welke tand?</PaginaTitel>
      <p className="text-sm text-slate-600 dark:text-slate-400">Redeneer in stappen zoals op het examen: groep, boven of onder, welke tand van de groep, waar is mesiaal, het nummer en drie argumenten. Letters en nummers op de beelden zijn afgedekt; soms is het beeld gespiegeld (dan verandert ook het kwadrant).</p>
      <Stap nr={1} titel="Kies de beelden">
        <div className="space-y-3">
          <div><p className="mb-1 text-sm font-medium">Moeilijkheid</p><Chips label="Moeilijkheid" opties={MOEILIJKHEDEN} gekozen={moeil} zet={setMoeil} /></div>
          <div><p className="mb-1 text-sm font-medium">Gebit</p><Chips label="Gebit" opties={GEBITTEN} gekozen={gebit} zet={setGebit} /></div>
          <div><p className="mb-1 text-sm font-medium">Groep</p><Chips label="Groep" opties={GROEPEN} gekozen={groepen} zet={setGroepen} /></div>
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={spiegelen} onChange={(e) => setSpiegelen(e.target.checked)} />Beelden soms spiegelen (andere kant van de mond)</label>
        </div>
      </Stap>
      <OefenStart aantal={pool.length} tekst={`tandtypes · ${beelden.length} beelden`} onStart={() => { setRij(oefenLijst(pool, aantal, keren(logs))); window.scrollTo(0, 0) }} links={<AantalVeld waarde={aantal} zet={setAantal} />}>
        Telt mee in het rapport (welke stap het vaakst misloopt, welke tanden je verwart).
      </OefenStart>
    </div>
  )
}
