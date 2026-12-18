// Oude examenvragen (Z2 deel B per thema, deel C = oud curriculum, standaard uit), met jaartal en uitleg uit Z2.
import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { AantalVeld, OefenStart, StopKnop } from '../../../components/Oefen'
import { PaginaTitel, StapKop } from '../../../components/Pagina'
import { schud } from '../../zorgtraject/gen/basis'
import { VRAGEN } from '../bank'
import { ongezienEerst } from '../gezien'
import { Reeks } from '../ui/Reeks'

const OUD = VRAGEN.filter((v) => v.oud)
const wissel = <T,>(lijst: T[], x: T) => (lijst.includes(x) ? lijst.filter((y) => y !== x) : [...lijst, x])

export default function Oud() {
  const [metC, setMetC] = useState(false)
  const [onzeker, setOnzeker] = useState(true)
  const [themas, setThemas] = useState<string[]>([])
  const [jaar, setJaar] = useState('')
  const [aantal, setAantal] = useState(20)
  const [reeks, setReeks] = useState<{ ids: string[]; nr: number } | null>(null)
  const basis = useMemo(() => OUD.filter((v) => (metC || v.oud!.deel === 'B') && (onzeker || !v.oud!.onzeker)), [metC, onzeker])
  const alleThemas = [...new Set(basis.map((v) => v.oud!.thema))]
  const jaren = [...new Set(basis.flatMap((v) => v.oud!.jaren))].sort()
  const selectie = basis.filter((v) => (!themas.length || themas.includes(v.oud!.thema)) && (!jaar || v.oud!.jaren.includes(jaar)))
  if (reeks)
    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between gap-2"><PaginaTitel>Oude examens</PaginaTitel><StopKnop onClick={() => setReeks(null)} /></div>
        <Reeks key={reeks.nr} ids={reeks.ids} bron="oefenen" />
      </div>
    )
  return (
    <div className="space-y-4">
      <PaginaTitel>Oude examens</PaginaTitel>
      <p className="text-sm text-slate-600 dark:text-slate-400">{OUD.filter((v) => v.oud!.deel === 'B').length} meerkeuzevragen uit de examens van 2014–2026 (Z2 deel B), met het antwoord en de uitleg. Vragen waarvan het antwoord onzeker is, dragen een label en tellen niet in het rapport. De open examenvragen (deel A) staan bij <Link className="underline" to="/mpv/open">Open vragen</Link>.</p>
      <StapKop nr={1} titel="Thema's" onder="niets gekozen = alles" />
      <div className="flex flex-wrap gap-2">
        {alleThemas.map((t) => <button key={t} aria-pressed={themas.includes(t)} className={`btn !py-1.5 text-sm ${themas.includes(t) ? 'btn-primary' : ''}`} onClick={() => setThemas(wissel(themas, t))}>{t} <span className="text-xs opacity-70">{basis.filter((v) => v.oud!.thema === t).length}</span></button>)}
      </div>
      <StapKop nr={2} titel="Verfijnen" />
      <div className="card flex flex-wrap items-center gap-x-5 gap-y-2 !p-4 text-sm">
        <label className="flex items-center gap-2">Jaartal
          <select className="input !w-auto !py-1" value={jaar} onChange={(e) => setJaar(e.target.value)}><option value="">alle</option>{jaren.map((j) => <option key={j}>{j}</option>)}</select>
        </label>
        <label className="flex items-center gap-2"><input type="checkbox" checked={onzeker} onChange={(e) => setOnzeker(e.target.checked)} /> Ook onzekere antwoorden (gelabeld)</label>
        <label className="flex items-center gap-2"><input type="checkbox" checked={metC} onChange={(e) => setMetC(e.target.checked)} /> Oud curriculum (deel C, {OUD.filter((v) => v.oud!.deel === 'C').length} vragen)</label>
      </div>
      <OefenStart aantal={Math.min(aantal, selectie.length)} tekst={`van ${selectie.length} oude vragen in je selectie`} links={<AantalVeld waarde={aantal} zet={setAantal} />}
        onStart={() => setReeks((r) => ({ ids: ongezienEerst(schud(selectie.map((v) => v.kaart), Math.random)).slice(0, aantal), nr: (r?.nr ?? 0) + 1 }))} />
    </div>
  )
}
