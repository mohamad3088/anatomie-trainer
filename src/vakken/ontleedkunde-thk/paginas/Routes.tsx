// Routepuzzels: zet de stations van een verloop in de juiste volgorde (zenuwen, bloedstroom, takken, lagen).
import { useMemo, useState } from 'react'
import { AantalVeld, OefenStart, OnderwerpKiezer } from '../../../components/Oefen'
import { PaginaTitel, Stap } from '../../../components/Pagina'
import { DB } from '../databank'
import { H_CODES, H_TITEL } from '../indeling'
import { SPECS, type OkSpec } from '../kaarten'
import { keren, oefenLijst, useThkLogs } from '../statistiek'
import Reeks from '../ui/Reeks'

const RT = SPECS.filter((s) => s.herkomst === 'route')
const TITEL = new Map(DB.routes.map((r) => [`ok:route:${r.id}`, r.titel]))

export default function ThkRoutes() {
  const [versie, setVersie] = useState(0)
  const logs = useThkLogs(versie)
  const [h, setH] = useState('')
  const [aantal, setAantal] = useState(10)
  const [rij, setRij] = useState<OkSpec[] | null>(null)
  const pool = useMemo(() => RT.filter((s) => !h || s.hoofdstuk === h), [h])
  if (rij) return <Reeks specs={rij} titel="Routepuzzels" onStop={() => { setRij(null); setVersie((v) => v + 1) }} />
  return (
    <div className="space-y-4">
      <PaginaTitel>Routepuzzels</PaginaTitel>
      <p className="text-sm text-slate-600 dark:text-slate-400">Sleep de stappen in de juiste volgorde: het verloop van een zenuw, de bloedstroom door het hart, de takken van een arterie, de lagen van spieren.</p>
      <Stap nr={1} titel="Kies een onderwerp">
        <OnderwerpKiezer eenheid="puzzels" onderwerpen={H_CODES.map((x) => ({ id: x, kort: x, titel: H_TITEL[x], ids: RT.filter((s) => s.hoofdstuk === x).map((s) => s.id) })).filter((o) => o.ids.length)} gekozen={(id) => h === id} kies={(id) => setH(h === id ? '' : id)} alles={{ aan: !h, kies: () => setH('') }} />
      </Stap>
      <ul className="grid gap-1 text-sm sm:grid-cols-2">
        {pool.map((s) => <li key={s.id}><button className="w-full rounded-lg px-2 py-1 text-left hover:bg-slate-100 dark:hover:bg-slate-800" onClick={() => setRij([s])}>{TITEL.get(s.id)}</button></li>)}
      </ul>
      <OefenStart aantal={pool.length} tekst="puzzels" onStart={() => { setRij(oefenLijst(pool, aantal, keren(logs))); window.scrollTo(0, 0) }} links={<AantalVeld waarde={aantal} zet={setAantal} max={pool.length || 1} />}>Of klik hierboven één puzzel aan.</OefenStart>
    </div>
  )
}
