// Oefenen: alle vragen uit de bank met filters (onderdeel, hoofdstuk, vraagvorm, oude examenvragen, jaartal, herhaalvragen).
import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { AantalVeld, OefenStart, OnderwerpKiezer, StopKnop } from '../../../components/Oefen'
import { PaginaTitel, StapKop } from '../../../components/Pagina'
import { ITEMS, JAREN, VORM_LABEL, jaarVan, vraagKaart, type Vorm } from '../bank'
import { schud } from '../gen/basis'
import { HOOFDSTUKKEN, kort } from '../inhoud'
import { useZorgInstellingen } from '../opslag'
import { ONDERDEEL_LABEL, type Onderdeel } from '../types'
import { Reeks } from '../ui/Reeks'

const ONDERDELEN: Onderdeel[] = ['ANE', 'HK', 'IZ', 'SEM', 'MULTI']
const VORMEN: Vorm[] = ['mkv', 'stelling', 'kernfeit', 'kortopen']
const wissel = <T,>(lijst: T[], x: T) => (lijst.includes(x) ? lijst.filter((y) => y !== x) : [...lijst, x])

export default function Oefenen() {
  const [params] = useSearchParams()
  const [inst] = useZorgInstellingen()
  const [hoofdstukken, setH] = useState<number[]>(params.get('h') ? [Number(params.get('h'))] : [])
  const [ond, setOnd] = useState<Onderdeel[]>([])
  const [vormen, setVormen] = useState<Vorm[]>([])
  const [alleenOud, setAlleenOud] = useState(params.get('oud') === '1')
  const [jaar, setJaar] = useState('')
  const [herhaal, setHerhaal] = useState(false)
  const [twijfel, setTwijfel] = useState(true)
  const [aantal, setAantal] = useState(20)
  const [reeks, setReeks] = useState<{ ids: string[]; nr: number } | null>(null)

  const basis = useMemo(
    () => ITEMS.filter((x) => (!ond.length || ond.includes(x.onderdeel)) && (!vormen.length || vormen.includes(x.vorm)) && (!alleenOud || x.oud || x.jaren.length > 0) && (!jaar || x.jaren.some((j) => jaarVan(j) === jaar)) && (!herhaal || (x.herhaal ?? 0) >= 2) && (twijfel && inst.metTwijfel ? true : !x.teControleren)),
    [ond, vormen, alleenOud, jaar, herhaal, twijfel, inst.metTwijfel],
  )
  const selectie = basis.filter((x) => !hoofdstukken.length || hoofdstukken.includes(x.hoofdstuk))
  const onderwerpen = HOOFDSTUKKEN.filter((h) => /^ZT([1-9]|1[0-4])$/.test(h.id)).map((h) => {
    const n = Number(h.id.slice(2))
    return { id: String(n), kort: kort(h.id), titel: h.titel, ids: basis.filter((x) => x.hoofdstuk === n).map((x) => vraagKaart(x.id)) }
  })

  if (reeks)
    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between gap-2"><PaginaTitel>Oefenen</PaginaTitel><StopKnop onClick={() => setReeks(null)} /></div>
        <Reeks key={reeks.nr} ids={reeks.ids} bron="oefenen" />
      </div>
    )
  return (
    <div className="space-y-4">
      <PaginaTitel>Oefenen</PaginaTitel>
      <StapKop nr={1} titel="Hoofdstukken" onder="niets gekozen = alles" />
      <OnderwerpKiezer onderwerpen={onderwerpen} gekozen={(id) => hoofdstukken.includes(Number(id))} kies={(id) => setH(wissel(hoofdstukken, Number(id)))} alles={{ aan: !hoofdstukken.length, kies: () => setH([]) }} />
      <StapKop nr={2} titel="Verfijnen" />
      <div className="card space-y-3 !p-4">
        <div className="flex flex-wrap gap-2" aria-label="Onderdeel">
          {ONDERDELEN.map((o) => <button key={o} aria-pressed={ond.includes(o)} className={`btn !py-1.5 text-sm ${ond.includes(o) ? 'btn-primary' : ''}`} onClick={() => setOnd(wissel(ond, o))}>{ONDERDEEL_LABEL[o]}</button>)}
        </div>
        <div className="flex flex-wrap gap-2" aria-label="Vraagvorm">
          {VORMEN.map((v) => <button key={v} aria-pressed={vormen.includes(v)} className={`btn !py-1.5 text-sm ${vormen.includes(v) ? 'btn-primary' : ''}`} onClick={() => setVormen(wissel(vormen, v))}>{VORM_LABEL[v]}</button>)}
        </div>
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm">
          <label className="flex items-center gap-2"><input type="checkbox" checked={alleenOud} onChange={(e) => setAlleenOud(e.target.checked)} /> Alleen oude examenvragen</label>
          <label className="flex items-center gap-2"><input type="checkbox" checked={herhaal} onChange={(e) => setHerhaal(e.target.checked)} /> Alleen herhaalvragen (2× of meer gevraagd)</label>
          <label className="flex items-center gap-2"><input type="checkbox" checked={twijfel} onChange={(e) => setTwijfel(e.target.checked)} /> Ook vragen "te controleren"</label>
          <label className="flex items-center gap-2">Jaartal
            <select className="input !w-auto !py-1" value={jaar} onChange={(e) => setJaar(e.target.value)}>
              <option value="">alle</option>
              {JAREN.map((j) => <option key={j} value={j}>{j}</option>)}
            </select>
          </label>
        </div>
      </div>
      <OefenStart aantal={Math.min(aantal, selectie.length)} tekst={`van ${selectie.length} vragen in je selectie`} links={<AantalVeld waarde={aantal} zet={setAantal} />}
        onStart={() => setReeks((r) => ({ ids: schud(selectie, Math.random).slice(0, aantal).map((x) => vraagKaart(x.id)), nr: (r?.nr ?? 0) + 1 }))} />
    </div>
  )
}
