// Strikvragen: alle Let op's, ezelsbruggetjes en fouten in de cursustekst als juist/fout-stellingen (uit de databank).
import { useMemo, useState } from 'react'
import { AantalVeld, OefenStart, OnderwerpKiezer } from '../../../components/Oefen'
import { PaginaTitel, Stap, StapKop } from '../../../components/Pagina'
import { DB } from '../databank'
import { H_CODES, H_TITEL } from '../indeling'
import { SPECS, type OkSpec } from '../kaarten'
import { fouten, keren, oefenLijst, useThkLogs } from '../statistiek'
import Reeks from '../ui/Reeks'

const ST = SPECS.filter((s) => s.herkomst === 'st')
const SOORT = new Map(DB.stellingen.map((s) => [`ok:st:${s.id}`, s.callout]))

export default function ThkStrikvragen() {
  const [versie, setVersie] = useState(0)
  const logs = useThkLogs(versie)
  const [h, setH] = useState('')
  const [soort, setSoort] = useState('')
  const [alleenFouten, setAlleenFouten] = useState(false)
  const [aantal, setAantal] = useState(20)
  const [rij, setRij] = useState<OkSpec[] | null>(null)
  const foutSet = useMemo(() => fouten(logs), [logs])
  const pool = ST.filter((s) => (!h || s.hoofdstuk === h) && (!soort || SOORT.get(s.id) === soort) && (!alleenFouten || foutSet.has(s.id)))
  if (rij) return <Reeks specs={rij} titel="Strikvragen" onStop={() => { setRij(null); setVersie((v) => v + 1) }} />
  const n = (c: string) => ST.filter((s) => SOORT.get(s.id) === c).length
  return (
    <div className="space-y-4">
      <PaginaTitel>Strikvragen</PaginaTitel>
      <p className="text-sm text-slate-600 dark:text-slate-400">Juist of fout? Elke stelling komt uit een "Let op", een ezelsbruggetje of een fout in de cursustekst van de samenvatting. Op het examen geldt giscorrectie: twijfel je echt, laat dan open.</p>
      <Stap nr={1} titel="Kies een onderwerp">
        <OnderwerpKiezer onderwerpen={H_CODES.map((x) => ({ id: x, kort: x, titel: H_TITEL[x], ids: ST.filter((s) => s.hoofdstuk === x).map((s) => s.id) }))} gekozen={(id) => h === id} kies={(id) => setH(h === id ? '' : id)} alles={{ aan: !h, kies: () => setH('') }} />
      </Stap>
      <StapKop nr={2} titel="Verfijn" onder="mag je overslaan" />
      <div className="flex flex-wrap gap-2">
        {[['', `Alle (${ST.length})`], ['letop', `Let op (${n('letop')})`], ['ezelsbruggetje', `Ezelsbruggetjes (${n('ezelsbruggetje')})`], ['cursusfout', `Fouten in de cursus (${n('cursusfout')})`]].map(([w, l]) => (
          <button key={w} className={`chip ${soort === w ? '!bg-teal-600 !text-white' : ''}`} aria-pressed={soort === w} onClick={() => setSoort(w)}>{l}</button>
        ))}
      </div>
      <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={alleenFouten} onChange={(e) => setAlleenFouten(e.target.checked)} />Alleen mijn fouten</label>
      <OefenStart aantal={pool.length} tekst="stellingen in de selectie" onStart={() => { setRij(oefenLijst(pool, aantal, keren(logs))); window.scrollTo(0, 0) }} links={<AantalVeld waarde={aantal} zet={setAantal} />}>Je krijgt eerst wat je nog niet zag.</OefenStart>
    </div>
  )
}
