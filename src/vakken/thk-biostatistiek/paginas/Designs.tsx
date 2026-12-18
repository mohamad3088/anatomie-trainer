// Design-herkenner (H2, H3, H11, H12): de designscenario's (tbs:sc:*) met keuze van taal, moeilijkheid en vraagsoort.
// Bovenaan als spiekkaart de piramide van evidentie (trede-namen letterlijk uit H2) en de tabel domein – vraag –
// design (H2). Logt alleen.
import { useMemo, useState } from 'react'
import { AantalVeld, OefenStart } from '../../../components/Oefen'
import { PaginaTitel, Stap, StapKop } from '../../../components/Pagina'
import { DATA } from '../bank'
import { schudMet } from '../logica/basis'
import { SECTIE, designTabel, piramide } from '../logica/bron'
import { scenarioVragen, type ScenarioVraag } from '../kaarten'
import { Keuze, LeesLink, Spiek, TabelMd } from '../ui/interactief/Bouw'
import ScenarioReeks from '../ui/interactief/ScenarioReeks'

/** Eigen SVG: zes treden van smal (hoog niveau) tot breed, met het nummer; de namen staan ernaast. */
function Piramide() {
  const treden = piramide()
  const H = 30
  const B = 200
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
      <svg viewBox={`0 0 ${B} ${H * 6 + 4}`} className="mx-auto w-40 shrink-0 sm:mx-0 sm:w-48" role="img" aria-label="Piramide van evidentie met zes treden">
        {treden.map((_, i) => {
          const boven = (i * B) / 12
          const onder = ((i + 1) * B) / 12
          const y = i * H + 2
          const pad = `M${B / 2 - boven},${y} L${B / 2 + boven},${y} L${B / 2 + onder},${y + H - 2} L${B / 2 - onder},${y + H - 2} Z`
          return (
            <g key={i}>
              <path d={pad} fill="#1d6fb8" fillOpacity={1 - i * 0.13} />
              <text x={B / 2} y={y + H / 2 + 4} textAnchor="middle" fontSize={12} fontWeight={700} fill={i < 3 ? '#fff' : '#0f172a'}>{i + 1}</text>
            </g>
          )
        })}
      </svg>
      <ol className="min-w-0 space-y-1 text-sm">
        {treden.map((t, i) => (
          <li key={t} className="flex gap-2"><b className="w-4 shrink-0 tabular-nums">{i + 1}.</b><span>{t}{i === 0 ? ' (hoogst)' : i === 5 ? ' (laagst)' : ''}</span></li>
        ))}
      </ol>
    </div>
  )
}

const SOORTEN: [ScenarioVraag | 'alle', string][] = [['alle', 'Alles door elkaar'], ['design', 'Welk design?'], ['niveau', 'Evidentieniveau'], ['vraagtype', 'Welk vraagtype?'], ['bias', 'Typische bias']]

export default function ThkBiostatDesigns() {
  const [taal, setTaal] = useState<'nl' | 'en' | 'beide'>('beide')
  const [moeilijk, setMoeilijk] = useState(false)
  const [soort, setSoort] = useState<ScenarioVraag | 'alle'>('alle')
  const [aantal, setAantal] = useState(10)
  const [rij, setRij] = useState<string[] | null>(null)
  const pool = useMemo(
    () =>
      DATA.scenarios.filter((s) => {
        if (taal !== 'beide' && s.taal !== taal) return false
        const vragen = scenarioVragen(s, DATA.scenarios, moeilijk)
        return soort === 'alle' ? vragen.length > 0 : vragen.includes(soort)
      }),
    [taal, moeilijk, soort],
  )
  if (rij) return <ScenarioReeks ids={rij} soort={soort} moeilijk={moeilijk} onStop={() => setRij(null)} />
  return (
    <div className="space-y-4">
      <PaginaTitel>Design-herkenner</PaginaTitel>
      <p className="text-sm text-slate-600 dark:text-slate-400">Lees een korte studiebeschrijving of een Engelse abstract en herken het design, het niveau van evidentie, het soort klinische vraag of de typische bias.</p>
      <Spiek titel="Spiekkaart: piramide van evidentie en het juiste design bij de juiste vraag">
        <Piramide />
        <TabelMd rijen={designTabel()} klein />
        <p className="text-xs text-slate-500 dark:text-slate-400">Lees: <LeesLink sectie={SECTIE.piramide} /> · <LeesLink sectie={SECTIE.designVraag} /></p>
      </Spiek>
      <Stap nr={1} titel="Kies de vraagsoort">
        <Keuze waarde={soort} zet={setSoort} opties={SOORTEN} />
      </Stap>
      <StapKop nr={2} titel="Verfijn" onder="mag je overslaan" />
      <div className="grid gap-3 sm:grid-cols-2">
        <Keuze label="Taal van de tekst" waarde={taal} zet={setTaal} opties={[['beide', 'Beide'], ['nl', 'Nederlands'], ['en', 'Engelse abstract']]} />
        <Keuze label="Moeilijkheid" waarde={moeilijk ? 'm' : 'g'} zet={(w) => setMoeilijk(w === 'm')} opties={[['g', 'Gewoon'], ['m', 'Moeilijk']]} />
      </div>
      {moeilijk && <p className="text-xs text-slate-500 dark:text-slate-400">Moeilijk: een tekst met woorden die het design verklappen (zoals "randomly" of "placebo") krijgt geen vraag naar het design.</p>}
      <OefenStart
        aantal={pool.length}
        tekst="scenario's in de selectie"
        onStart={() => { setRij(schudMet(pool, Math.random).slice(0, aantal).map((s) => `tbs:sc:${s.id}`)); window.scrollTo(0, 0) }}
        links={<AantalVeld waarde={aantal} zet={setAantal} max={pool.length || 1} />}
      >
        Telt mee in het rapport, maar verandert je herhaalplanning niet.
      </OefenStart>
    </div>
  )
}
