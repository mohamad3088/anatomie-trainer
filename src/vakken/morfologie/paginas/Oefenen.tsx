// Oefenen: alle kaarten met een meerkeuze- of stappenvorm, filters hoofdstuk (MO1–MO6), groep, gebit, vraagtype en
// moeilijkheid (herkennen). `?hoofdstuk=MO4` komt van "Oefen dit stuk" in Lezen. Logt alleen (geen herhaalplanning).
import { useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { AantalVeld, OefenStart, OnderwerpKiezer } from '../../../components/Oefen'
import { PaginaTitel, Stap, StapKop } from '../../../components/Pagina'
import { isReeksVorm, MORF_KAARTEN, type MorfSpec } from '../kaarten'
import { SOORT_LABEL, VRAAGSOORTEN, type VraagSoort } from '../opgave'
import type { Tand } from '../schema'
import { GEBITTEN, GROEPEN, MOEILIJKHEDEN } from '../filters'
import { kort, LEERSTOF } from '../samenvatting'
import { keren, oefenLijst, useMorfLogs } from '../statistiek'
import { Chips } from '../ui/Chips'
import Reeks from '../ui/Reeks'

const POOL = MORF_KAARTEN.filter(isReeksVorm)

export default function MorfOefenen() {
  const [params] = useSearchParams()
  const [versie, setVersie] = useState(0)
  const logs = useMorfLogs(versie)
  const [hoofdstuk, setHoofdstuk] = useState(params.get('hoofdstuk') ?? '')
  const [groepen, setGroepen] = useState<Tand['groep'][]>([])
  const [gebit, setGebit] = useState<Tand['gebit'][]>([])
  const [soorten, setSoorten] = useState<VraagSoort[]>(params.get('soort') ? [params.get('soort') as VraagSoort] : [])
  const [moeil, setMoeil] = useState<number[]>([])
  const [herkMc, setHerkMc] = useState(false)
  const [aantal, setAantal] = useState(20)
  const [rij, setRij] = useState<MorfSpec[] | null>(null)
  const pool = useMemo(() => POOL.filter((s) =>
    (!hoofdstuk || s.hoofdstuk === hoofdstuk) &&
    (!groepen.length || s.groepen.some((g) => groepen.includes(g))) &&
    (!gebit.length || s.gebit.some((g) => gebit.includes(g))) &&
    (!soorten.length || soorten.includes(s.vraagSoort)) &&
    (!moeil.length || s.vraagSoort !== 'herkennen' || s.moeilijkheid.some((m) => moeil.includes(m)))), [hoofdstuk, groepen, gebit, soorten, moeil])
  if (rij) return <Reeks specs={rij} filters={{ moeilijkheid: moeil }} herkMc={herkMc} onStop={() => { setRij(null); setVersie((v) => v + 1) }} />
  return (
    <div className="space-y-4">
      <PaginaTitel>Oefenen</PaginaTitel>
      <Stap nr={1} titel="Kies een hoofdstuk">
        <OnderwerpKiezer onderwerpen={LEERSTOF.map((h) => ({ id: h.id, kort: kort(h.id), titel: h.titel, ids: POOL.filter((s) => s.hoofdstuk === h.id).map((s) => s.id) }))}
          gekozen={(id) => hoofdstuk === id} kies={(id) => setHoofdstuk(hoofdstuk === id ? '' : id)} alles={{ aan: !hoofdstuk, kies: () => setHoofdstuk('') }} eenheid="kaarten" />
      </Stap>
      <StapKop nr={2} titel="Verfijn" onder="mag je overslaan" />
      <div className="space-y-3">
        <div><p className="mb-1 text-sm font-medium">Vraagtype</p><Chips label="Vraagtype" opties={VRAAGSOORTEN.filter((v) => v !== 'tekenen').map((v) => ({ id: v, tekst: SOORT_LABEL[v] }))} gekozen={soorten} zet={setSoorten} />
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">Tekenen en open vragen oefen je op de pagina <Link className="underline" to="/morf/tekenen">Tekenen</Link>.</p></div>
        <div><p className="mb-1 text-sm font-medium">Groep</p><Chips label="Groep" opties={GROEPEN} gekozen={groepen} zet={setGroepen} /></div>
        <div><p className="mb-1 text-sm font-medium">Gebit</p><Chips label="Gebit" opties={GEBITTEN} gekozen={gebit} zet={setGebit} /></div>
        <div><p className="mb-1 text-sm font-medium">Moeilijkheid van de herkenningsbeelden</p><Chips label="Moeilijkheid" opties={MOEILIJKHEDEN} gekozen={moeil} zet={setMoeil} /></div>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={herkMc} onChange={(e) => setHerkMc(e.target.checked)} />Herkennen als gewone meerkeuzevraag (zoals op het examen), niet in stappen</label>
      </div>
      <OefenStart aantal={pool.length} tekst="kaarten in de selectie" onStart={() => { setRij(oefenLijst(pool, aantal, keren(logs))); window.scrollTo(0, 0) }} links={<AantalVeld waarde={aantal} zet={setAantal} />}>
        Oefenen telt mee in het rapport, maar verandert je herhaalplanning niet. Generatoren maken elke keer een nieuwe variant.
      </OefenStart>
    </div>
  )
}
