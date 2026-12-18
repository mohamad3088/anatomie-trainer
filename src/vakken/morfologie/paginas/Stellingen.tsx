// Uitzonderingen en stellingen: generatoren uit de kenmerkentabel en de regels (gen/stellingen.ts) en de vaste
// vragen van de soort regels en theorie (vragen.json).
import { useMemo, useState } from 'react'
import { AantalVeld, OefenStart } from '../../../components/Oefen'
import { PaginaTitel, Stap } from '../../../components/Pagina'
import { GEBITTEN, GROEPEN } from '../filters'
import { STEL_LABEL, STEL_VARIANTEN, variantenVoor, type StelVariant } from '../gen/stellingen'
import { TAND } from '../inhoud'
import { MORF_KAARTEN, TABEL, type MorfSpec } from '../kaarten'
import type { Tand } from '../schema'
import { keren, oefenLijst, useMorfLogs } from '../statistiek'
import { Chips } from '../ui/Chips'
import Reeks from '../ui/Reeks'

const STEL = MORF_KAARTEN.filter((s) => s.id.startsWith('mo:stel:'))
const VAST = MORF_KAARTEN.filter((s) => s.id.startsWith('mo:v:') && (s.vraagSoort === 'regels' || s.vraagSoort === 'theorie'))

export default function MorfStellingen() {
  const [versie, setVersie] = useState(0)
  const logs = useMorfLogs(versie)
  const [varianten, setVarianten] = useState<StelVariant[]>([])
  const [groepen, setGroepen] = useState<Tand['groep'][]>([])
  const [gebit, setGebit] = useState<Tand['gebit'][]>([])
  const [vast, setVast] = useState(true)
  const [aantal, setAantal] = useState(20)
  const [rij, setRij] = useState<MorfSpec[] | null>(null)
  const pool = useMemo(() => {
    const past = (s: MorfSpec) => (!groepen.length || s.groepen.some((g) => groepen.includes(g))) && (!gebit.length || s.gebit.some((g) => gebit.includes(g)))
    const gen = STEL.filter((s) => past(s) && (!varianten.length || variantenVoor(TABEL, TAND.get(s.tand!)!).some((v) => varianten.includes(v))))
    return [...gen, ...(vast && !varianten.length ? VAST.filter((s) => (!groepen.length && !gebit.length) || (s.groepen.length > 0 && past(s))) : [])]
  }, [varianten, groepen, gebit, vast])
  if (rij) return <Reeks specs={rij} titel="Stellingen" filters={{ stelVarianten: varianten.length ? varianten : undefined }} onStop={() => { setRij(null); setVersie((v) => v + 1) }} />
  return (
    <div className="space-y-4">
      <PaginaTitel>Uitzonderingen en stellingen</PaginaTitel>
      <p className="text-sm text-slate-600 dark:text-slate-400">Het vak draait om een handvol algemene regels met uitzonderingen. Deze vragen komen uit de kenmerkentabel: een foute optie is altijd de waarde van een tand die erop lijkt.</p>
      <Stap nr={1} titel="Kies het soort vraag">
        <div className="space-y-3">
          <Chips label="Soort vraag" opties={STEL_VARIANTEN.map((v) => ({ id: v, tekst: STEL_LABEL[v] }))} gekozen={varianten} zet={setVarianten} />
          <div><p className="mb-1 text-sm font-medium">Groep</p><Chips label="Groep" opties={GROEPEN} gekozen={groepen} zet={setGroepen} /></div>
          <div><p className="mb-1 text-sm font-medium">Gebit</p><Chips label="Gebit" opties={GEBITTEN} gekozen={gebit} zet={setGebit} /></div>
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={vast} onChange={(e) => setVast(e.target.checked)} />Ook de vaste vragen (proefexamen, Z2 en vragenbank) over regels en theorie</label>
        </div>
      </Stap>
      <OefenStart aantal={pool.length} tekst="kaarten in de selectie" onStart={() => { setRij(oefenLijst(pool, aantal, keren(logs))); window.scrollTo(0, 0) }} links={<AantalVeld waarde={aantal} zet={setAantal} />} />
    </div>
  )
}
