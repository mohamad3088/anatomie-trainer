// Doorbraak en leeftijd: drill doorbraaktijden (per tand), generatoren met een SVG-tandenboog voor een willekeurige
// leeftijd, de vaste gevallen uit leeftijd.json en de vragen van de soort doorbraak. Bovenaan de doorbraaktabel en
// een leeftijdsschuif om zelf te kijken.
import { useMemo, useState } from 'react'
import { AantalVeld, OefenStart } from '../../../components/Oefen'
import { PaginaTitel, Stap } from '../../../components/Pagina'
import Inklapbaar from '../../../components/Inklapbaar'
import { doorbraakTabel } from '../doorbraak'
import { GEBITTEN } from '../filters'
import { gebitOp, LEEFTIJD_GENERATOREN, leeftijdWoord } from '../gen/doorbraak'
import { TANDEN } from '../inhoud'
import { MORF_KAARTEN, type MorfSpec } from '../kaarten'
import type { Tand } from '../schema'
import { keren, oefenLijst, useMorfLogs } from '../statistiek'
import { Chips } from '../ui/Chips'
import Reeks from '../ui/Reeks'
import Tandenboog from '../ui/Tandenboog'

type Modus = 'drill' | 'gevallen' | 'bank' | (typeof LEEFTIJD_GENERATOREN)[number]['id']
const MODI: { id: Modus; tekst: string }[] = [
  { id: 'drill', tekst: 'Doorbraaktijden, volgorde, opvolger' },
  ...LEEFTIJD_GENERATOREN.map((g) => ({ id: g.id as Modus, tekst: g.naam })),
  { id: 'gevallen', tekst: 'Vaste gevallen (les, proefexamen)' },
  { id: 'bank', tekst: 'Vragenbank doorbraak' },
]

function Verkenner() {
  const [maanden, setMaanden] = useState(96)
  const a = maanden / 12
  const g = useMemo(() => gebitOp(TANDEN, a), [a])
  return (
    <div className="space-y-2">
      <label className="block text-sm">Leeftijd: <b>{leeftijdWoord(a)}</b>
        <input type="range" min={0} max={216} step={1} value={maanden} onChange={(e) => setMaanden(Number(e.target.value))} className="mt-1 w-full" />
      </label>
      <Tandenboog aanwezig={g.aanwezig} inBot={g.inBot} titel={`Gebit op ${leeftijdWoord(a)}`} />
      <p className="text-sm text-slate-600 dark:text-slate-400">{g.aanwezig.length} tanden in de mond. {g.redenering.tekst}</p>
    </div>
  )
}

export default function MorfDoorbraak() {
  const [versie, setVersie] = useState(0)
  const logs = useMorfLogs(versie)
  const [modi, setModi] = useState<Modus[]>([])
  const [gebit, setGebit] = useState<Tand['gebit'][]>([])
  const [aantal, setAantal] = useState(15)
  const [rij, setRij] = useState<MorfSpec[] | null>(null)
  const tabel = useMemo(() => doorbraakTabel(TANDEN), [])
  const pool = useMemo(() => MORF_KAARTEN.filter((s) => {
    const m: Modus | null = s.id.startsWith('mo:door:') ? 'drill' : s.id.startsWith('mo:gen:lf-') ? 'gevallen' : s.id.startsWith('mo:gen:leeftijd-') ? (s.id.slice(7) as Modus) : s.id.startsWith('mo:v:') && s.vraagSoort === 'doorbraak' ? 'bank' : null
    if (!m || (modi.length && !modi.includes(m))) return false
    return m !== 'drill' || !gebit.length || gebit.includes(s.gebit[0])
  }), [modi, gebit])
  if (rij) return <Reeks specs={rij} titel="Doorbraak" onStop={() => { setRij(null); setVersie((v) => v + 1) }} />
  const rijen = (l: typeof tabel.melk) => l.map((r) => <tr key={r.id} className="border-t border-slate-200 dark:border-slate-800"><td className="py-1 pr-3">{r.naam}</td><td className="py-1 pr-3 tabular-nums">{r.van === r.tot ? r.van : `${r.van}–${r.tot}`} {r.eenheid === 'maand' ? 'mnd' : 'jaar'}</td></tr>)
  return (
    <div className="space-y-4">
      <PaginaTitel>Doorbraak en leeftijd</PaginaTitel>
      <p className="text-sm text-slate-600 dark:text-slate-400">Leeftijd schatten: de laatst doorgebroken tand geeft de ondergrens, de eerste die nog ontbreekt de bovengrens. Een tand telt als doorgebroken vanaf het begin van zijn doorbraaktijd.</p>
      <Inklapbaar titel="Doorbraaktabel en leeftijdsschuif">
        <div className="grid gap-4 md:grid-cols-2">
          <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-1 xl:grid-cols-2">
            <table className="text-sm"><caption className="text-left font-semibold">Melkgebit</caption><tbody>{rijen(tabel.melk)}</tbody></table>
            <table className="text-sm"><caption className="text-left font-semibold">Definitief gebit</caption><tbody>{rijen(tabel.definitief)}</tbody></table>
          </div>
          <Verkenner />
        </div>
      </Inklapbaar>
      <Stap nr={1} titel="Kies wat je oefent">
        <div className="space-y-3">
          <Chips label="Soort" opties={MODI} gekozen={modi} zet={setModi} />
          <div><p className="mb-1 text-sm font-medium">Gebit (alleen de drill)</p><Chips label="Gebit" opties={GEBITTEN} gekozen={gebit} zet={setGebit} /></div>
        </div>
      </Stap>
      <OefenStart aantal={pool.length} tekst="kaarten in de selectie" onStart={() => { setRij(oefenLijst(pool, aantal, keren(logs))); window.scrollTo(0, 0) }} links={<AantalVeld waarde={aantal} zet={setAantal} />} />
    </div>
  )
}
