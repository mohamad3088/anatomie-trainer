// Oefenen: vragen uit de bank en de trainers, met filters (hoofdstuk, vaardigheid, vorm, oud examen, onzeker, deel C).
import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { AantalVeld, OefenStart, OnderwerpKiezer, StopKnop } from '../../../components/Oefen'
import { PaginaTitel, StapKop } from '../../../components/Pagina'
import { mulberry32 } from '../../../lib/questions'
import { schud } from '../../zorgtraject/gen/basis'
import { VRAGEN, isOudC, zeker } from '../bank'
import { GENERATOREN } from '../gen'
import { ongezienEerst } from '../gezien'
import { LEERSTOF, nummer, kort } from '../inhoud'
import { VAARDIGHEDEN, VAARDIGHEID_LABEL, VORM_LABEL, type Vaardigheid, type Vorm } from '../types'
import { Reeks } from '../ui/Reeks'

const VORMEN: Vorm[] = ['een', 'kies', 'rangschik', 'sorteer']
const wissel = <T,>(lijst: T[], x: T) => (lijst.includes(x) ? lijst.filter((y) => y !== x) : [...lijst, x])
type Item = { id: string; hoofdstuk: number; vaardigheid: Vaardigheid; vorm: Vorm; oud: boolean; zeker: boolean; c: boolean; gen: boolean }
const ITEMS: Item[] = [
  ...VRAGEN.map((v) => ({ id: v.kaart, hoofdstuk: v.hoofdstuk, vaardigheid: v.vaardigheid, vorm: v.vorm, oud: !!v.oud, zeker: zeker(v), c: isOudC(v), gen: false })),
  ...GENERATOREN.map((g) => ({ id: g.id, hoofdstuk: g.hoofdstuk, vaardigheid: g.vaardigheid, vorm: g.maak(mulberry32(1)).vorm, oud: false, zeker: true, c: false, gen: true })),
]

export default function Oefenen() {
  const [params] = useSearchParams()
  const [hoofdstukken, setH] = useState<number[]>(params.get('h') ? [Number(params.get('h'))] : [])
  const [vaard, setVaard] = useState<Vaardigheid[]>(params.get('v') ? [params.get('v') as Vaardigheid] : [])
  const [vormen, setVormen] = useState<Vorm[]>([])
  const [alleenOud, setAlleenOud] = useState(params.get('oud') === '1')
  const [onzeker, setOnzeker] = useState(true)
  const [metC, setMetC] = useState(false)
  const [metGen, setMetGen] = useState(true)
  const [aantal, setAantal] = useState(20)
  const [reeks, setReeks] = useState<{ ids: string[]; nr: number } | null>(null)

  const basis = useMemo(
    () => ITEMS.filter((x) => (!vaard.length || vaard.includes(x.vaardigheid)) && (!vormen.length || vormen.includes(x.vorm)) && (!alleenOud || x.oud) && (onzeker || x.zeker) && (metC || !x.c) && (metGen || !x.gen)),
    [vaard, vormen, alleenOud, onzeker, metC, metGen],
  )
  const selectie = basis.filter((x) => !hoofdstukken.length || hoofdstukken.includes(x.hoofdstuk))
  const onderwerpen = LEERSTOF.map((h) => ({ id: String(nummer(h.id)), kort: kort(h.id), titel: h.titel, ids: basis.filter((x) => x.hoofdstuk === nummer(h.id)).map((x) => x.id) }))
  const aanwezig = VAARDIGHEDEN.filter((v) => ITEMS.some((x) => x.vaardigheid === v))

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
        <div className="flex flex-wrap gap-2" aria-label="Vaardigheid">
          {aanwezig.map((v) => <button key={v} aria-pressed={vaard.includes(v)} className={`btn !py-1.5 text-sm ${vaard.includes(v) ? 'btn-primary' : ''}`} onClick={() => setVaard(wissel(vaard, v))}>{VAARDIGHEID_LABEL[v]}</button>)}
        </div>
        <div className="flex flex-wrap gap-2" aria-label="Vraagvorm">
          {VORMEN.map((v) => <button key={v} aria-pressed={vormen.includes(v)} className={`btn !py-1.5 text-sm ${vormen.includes(v) ? 'btn-primary' : ''}`} onClick={() => setVormen(wissel(vormen, v))}>{VORM_LABEL[v]}</button>)}
        </div>
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm">
          <label className="flex items-center gap-2"><input type="checkbox" checked={alleenOud} onChange={(e) => setAlleenOud(e.target.checked)} /> Alleen oude examenvragen</label>
          <label className="flex items-center gap-2"><input type="checkbox" checked={onzeker} onChange={(e) => setOnzeker(e.target.checked)} /> Ook onzekere en te controleren vragen (gelabeld)</label>
          <label className="flex items-center gap-2"><input type="checkbox" checked={metGen} onChange={(e) => setMetGen(e.target.checked)} /> Met trainers (nieuwe getallen)</label>
          <label className="flex items-center gap-2"><input type="checkbox" checked={metC} onChange={(e) => setMetC(e.target.checked)} /> Oud curriculum (deel C)</label>
        </div>
      </div>
      <OefenStart aantal={Math.min(aantal, selectie.length)} tekst={`van ${selectie.length} vragen en trainers in je selectie`} links={<AantalVeld waarde={aantal} zet={setAantal} />}
        onStart={() => setReeks((r) => ({ ids: ongezienEerst(schud(selectie.map((x) => x.id), Math.random)).slice(0, aantal), nr: (r?.nr ?? 0) + 1 }))}>
        Eerst de vragen die je nog niet zag; de opties staan telkens in een andere volgorde.
      </OefenStart>
    </div>
  )
}
