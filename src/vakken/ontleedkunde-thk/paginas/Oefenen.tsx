// Relatievragen (de kern van het vak), automatisch uit de databank in beide richtingen: open, meerkeuze, juist/fout en
// meervoudig juist/fout. Filters: hoofdstuk, relatie, vorm, regio, richting, alleen fouten. Oefenen logt alleen.
import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { AantalVeld, OefenStart, OnderwerpKiezer } from '../../../components/Oefen'
import { PaginaTitel, Stap, StapKop } from '../../../components/Pagina'
import { RELATIES, RELATIE_LABEL, REGIO_LABEL } from '../databank'
import { VORM_LABEL, vormenVoor, type RelVorm } from '../gen/relatie'
import { H_CODES, H_TITEL } from '../indeling'
import { IX, relKaart, SPECS, type OkSpec } from '../kaarten'
import { fouten, keren, oefenLijst, useThkLogs } from '../statistiek'
import Reeks from '../ui/Reeks'

type Filter = { hoofdstuk: string; relatie: string; vorm: '' | RelVorm; regio: string; richting: string; alleenFouten: boolean; zonderTwijfel: boolean; aantal: number }
const REL_SPECS = SPECS.filter((s) => s.herkomst === 'rel')

export default function ThkOefenen() {
  const [params] = useSearchParams()
  const [versie, setVersie] = useState(0)
  const logs = useThkLogs(versie)
  const [f, setF] = useState<Filter>({
    hoofdstuk: params.get('hoofdstuk') ?? '', relatie: params.get('relatie') ?? '', vorm: (params.get('vorm') as RelVorm) ?? '', regio: params.get('regio') ?? '', richting: '',
    alleenFouten: false, zonderTwijfel: false, aantal: 20,
  })
  const [rij, setRij] = useState<OkSpec[] | null>(null)
  const foutSet = useMemo(() => fouten(logs), [logs])
  const pool = useMemo(
    () => REL_SPECS.filter((s) => {
      const k = relKaart(s.id)!
      return (!f.hoofdstuk || s.hoofdstuk === f.hoofdstuk) && (!f.relatie || k.relatie === f.relatie) && (!f.regio || s.regio === f.regio) && (!f.richting || k.richting === f.richting) &&
        (!f.alleenFouten || foutSet.has(s.id)) && (!f.zonderTwijfel || !s.teControleren) && (!f.vorm || vormenVoor(IX, k).includes(f.vorm))
    }),
    [f, foutSet],
  )
  if (rij) return <Reeks specs={rij} vorm={f.vorm || undefined} titel="Relatievragen" onStop={() => { setRij(null); setVersie((v) => v + 1) }} />

  const keuze = (label: string, sleutel: 'relatie' | 'vorm' | 'regio' | 'richting', lijst: [string, string][]) => (
    <label className="min-w-0 text-sm">{label}
      <select className="input mt-1" value={f[sleutel]} onChange={(e) => setF({ ...f, [sleutel]: e.target.value })}>{lijst.map(([w, n]) => <option key={w} value={w}>{n}</option>)}</select>
    </label>
  )
  const vink = (label: string, sleutel: 'alleenFouten' | 'zonderTwijfel') => (
    <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={f[sleutel]} onChange={(e) => setF({ ...f, [sleutel]: e.target.checked })} />{label}</label>
  )
  return (
    <div className="space-y-4">
      <PaginaTitel>Relatievragen</PaginaTitel>
      <p className="text-sm text-slate-600 dark:text-slate-400">Vragen over wat waardoor loopt, wat wat innerveert, waarvan iets een tak is, origo, insertie en functie, in beide richtingen. Elke vraag komt rechtstreeks uit de samenvatting (bron onder het antwoord).</p>
      <Stap nr={1} titel="Kies een onderwerp">
        <OnderwerpKiezer onderwerpen={H_CODES.map((h) => ({ id: h, kort: h, titel: H_TITEL[h], ids: REL_SPECS.filter((s) => s.hoofdstuk === h).map((s) => s.id) }))} gekozen={(id) => f.hoofdstuk === id} kies={(id) => setF({ ...f, hoofdstuk: f.hoofdstuk === id ? '' : id })} alles={{ aan: !f.hoofdstuk, kies: () => setF({ ...f, hoofdstuk: '' }) }} />
      </Stap>
      <StapKop nr={2} titel="Verfijn" onder="mag je overslaan" />
      <div className="grid gap-3 sm:grid-cols-4">
        {keuze('Relatie', 'relatie', [['', 'Alle'], ...RELATIES.map((r) => [r, RELATIE_LABEL[r]] as [string, string])])}
        {keuze('Vraagvorm', 'vorm', [['', 'Gemengd'], ...Object.entries(VORM_LABEL)])}
        {keuze('Regio', 'regio', [['', 'Alle'], ...Object.entries(REGIO_LABEL)])}
        {keuze('Richting', 'richting', [['', 'Beide'], ['v', 'Structuur gegeven'], ['a', 'Antwoord gegeven (omgekeerd)']])}
      </div>
      <div className="flex flex-wrap items-center gap-4">
        {vink('Alleen mijn fouten', 'alleenFouten')}
        {vink('Zonder feiten die nog te controleren zijn', 'zonderTwijfel')}
      </div>
      <OefenStart aantal={pool.length} tekst="vragen in de selectie" onStart={() => { setRij(oefenLijst(pool, f.aantal, keren(logs))); window.scrollTo(0, 0) }} links={<AantalVeld waarde={f.aantal} zet={(n) => setF({ ...f, aantal: n })} />}>Oefenen telt mee in het rapport, maar verandert je herhaalplanning niet. Je krijgt eerst wat je nog niet zag.</OefenStart>
    </div>
  )
}
