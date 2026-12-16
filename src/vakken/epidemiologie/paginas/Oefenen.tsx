import { AantalVeld, OefenStart, OnderwerpKiezer, StopKnop } from '../../../components/Oefen'
import { PaginaTitel, Stap, StapKop } from '../../../components/Pagina'
// Vrij oefenen: kies hoofdstukken, vaardigheden en herkomst; telt niet voor de planning (wel voor het rapport).
import { useMemo, useState } from 'react'
import { shuffle } from '../../../lib/questions'
import { VAARDIGHEDEN, VAARDIGHEID_LABEL, type Vaardigheid } from '../concepten'
import { LEERSTOF, kort } from '../inhoud'
import { HERKOMST_LABEL, VRAAG_SPECS, type Herkomst } from '../kaarten'
import { useEpiInstellingen } from '../opslag'
import { EpiReeks } from '../ui/Runner'

type H = Exclude<Herkomst, 'concept'>
const HERKOMSTEN = Object.keys(HERKOMST_LABEL) as H[]

export function Keuzes<T extends string>({ titel, alle, label, gekozen, zet }: { titel: string; alle: readonly T[]; label: (x: T) => string; gekozen: Set<T>; zet: (s: Set<T>) => void }) {
  return (
    <fieldset>
      <legend className="text-sm font-medium">{titel}</legend>
      <div className="mt-1 flex flex-wrap gap-2">
        {alle.map((x) => (
          <label key={x} className="flex items-center gap-1 text-sm">
            <input type="checkbox" checked={gekozen.has(x)} onChange={() => { const n = new Set(gekozen); if (n.has(x)) n.delete(x); else n.add(x); zet(n) }} />
            {label(x)}
          </label>
        ))}
      </div>
    </fieldset>
  )
}

export default function EpiOefenen() {
  const [inst, setInst] = useEpiInstellingen()
  const codes = LEERSTOF.map((h) => h.id)
  const [hs, setHs] = useState(new Set(codes))
  const [vs, setVs] = useState(new Set<Vaardigheid>(VAARDIGHEDEN))
  const [hk, setHk] = useState(new Set<H>(HERKOMSTEN.filter((h) => h !== 'art')))
  const [onzeker, setOnzeker] = useState(false)
  const [aantal, setAantal] = useState(15)
  const [reeks, setReeks] = useState<{ ids: string[]; nr: number } | null>(null)
  const pool = useMemo(
    () => VRAAG_SPECS.filter((s) => hs.has(s.hoofdstuk) && vs.has(s.vaardigheid) && hk.has(s.herkomst as Exclude<Herkomst, 'concept'>) && (onzeker || !s.onzeker)),
    [hs, vs, hk, onzeker],
  )
  // generatoren en sjablonen mogen vaker voorkomen (telkens een andere variant)
  const start = () => {
    const vast = shuffle(pool.filter((s) => s.herkomst !== 'gen' && s.herkomst !== 'sj'))
    const vrij = pool.filter((s) => s.herkomst === 'gen' || s.herkomst === 'sj')
    const ids: string[] = []
    let a = 0
    while (ids.length < aantal && (vast.length || vrij.length)) {
      if (vrij.length && (!vast.length || Math.random() < vrij.length / pool.length + 0.15)) ids.push(vrij[Math.floor(Math.random() * vrij.length)].id)
      else ids.push(vast[a++ % vast.length].id)
      if (a >= vast.length && !vrij.length) break
    }
    setReeks((r) => ({ ids, nr: (r?.nr ?? 0) + 1 }))
  }

  if (reeks)
    return (
      <div className="space-y-3">
        <StopKnop onClick={() => setReeks(null)}>Andere keuze</StopKnop>
        <EpiReeks key={reeks.nr} ids={reeks.ids} moeilijk={inst.moeilijk} />
      </div>
    )
  return (
    <div className="space-y-4">
      <PaginaTitel>Oefenen</PaginaTitel>
      <Stap nr={1} titel="Kies je hoofdstukken" onder="meerdere mogelijk">
        <OnderwerpKiezer onderwerpen={LEERSTOF.map((h) => ({ id: h.id, kort: kort(h.id), titel: h.titel, ids: VRAAG_SPECS.filter((s) => s.hoofdstuk === h.id).map((s) => s.id) }))} gekozen={(id) => hs.size < codes.length && hs.has(id)} kies={(id) => { const n = new Set(hs.size === codes.length ? [] : hs); if (n.has(id)) n.delete(id); else n.add(id); setHs(n.size ? n : new Set(codes)) }} alles={{ aan: hs.size === codes.length, kies: () => setHs(new Set(codes)) }} />
      </Stap>
      <StapKop nr={2} titel="Verfijn" onder="mag je overslaan" />
      <div className="card space-y-3">
        <Keuzes titel="Vaardigheden" alle={VAARDIGHEDEN} label={(v) => VAARDIGHEID_LABEL[v]} gekozen={vs} zet={setVs} />
        <Keuzes titel="Soort vraag" alle={HERKOMSTEN} label={(h) => HERKOMST_LABEL[h]} gekozen={hk} zet={setHk} />
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={onzeker} onChange={(e) => setOnzeker(e.target.checked)} />Ook oude vragen met een onzeker antwoord (tellen niet mee)</label>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={inst.moeilijk} onChange={(e) => setInst({ moeilijk: e.target.checked })} />Moeilijke modus bij scenario's: eerst zelf de doorslaggevende woorden aanklikken</label>
      </div>
      <OefenStart aantal={pool.length} tekst="vragen en generatoren in deze keuze" onStart={start} links={<AantalVeld waarde={aantal} zet={setAantal} max={100} />}>Oefenen telt mee in het rapport, maar verandert je herhaalschema niet.</OefenStart>
    </div>
  )
}
