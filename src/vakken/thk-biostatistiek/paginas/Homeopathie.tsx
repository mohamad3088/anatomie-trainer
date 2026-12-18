// De homeopathietest (H4, Verbeke): ontwerp het experiment, voer het uit (simulatie met seed, homeopathie heeft GEEN
// effect zoals in H4) en zie wat er misloopt per ontbrekend ingrediënt, met een citaat uit H4. Daarna een korte quiz
// wetenschap en pseudowetenschap (stellingen van H3 en H4). Logica in logica/homeopathie.ts (getest).
import { useMemo, useState } from 'react'
import { PaginaTitel } from '../../../components/Pagina'
import { DATA } from '../bank'
import { nl, pct } from '../logica/basis'
import { GOED, PER_GROEP, SLECHT, kansen, lees, problemen, seedVoor, vertekening, voerUit, type Blindering, type Ontwerp, type Resultaat } from '../logica/homeopathie'
import { stellingenVan } from '../logica/misvattingen'
import { Kader, Keuze, LeesLink, Uitleg } from '../ui/interactief/Bouw'
import JuistFout from '../ui/interactief/JuistFout'

const QUIZ_POOLS = ['h3-st-pseudowetenschap', 'h3-st-wetenschap', 'h4-st-homeopathie', 'h4-st-experimenten', 'h4-st-geenbewijs']

function Staven({ r }: { r: Resultaat }) {
  const rijen: [string, number | null, string][] = [['Homeopathie', r.behandeldBeter, '#1d6fb8'], ['Placebo (controle)', r.controleBeter, '#64748b']]
  return (
    <svg viewBox="0 0 300 74" className="w-full max-w-md" role="img" aria-label="Percentage verbeterde patiënten per groep">
      {rijen.map(([n, v, kleur], i) => (
        <g key={n} transform={`translate(0 ${i * 34})`}>
          <text x={0} y={13} fontSize={10} fill="currentColor">{n}</text>
          <rect x={0} y={17} width={300} height={12} rx={3} fill="currentColor" opacity={0.08} />
          {v === null ? <text x={4} y={27} fontSize={9} fill="currentColor" opacity={0.7}>geen controlegroep</text> : <rect x={0} y={17} width={(300 * v) / PER_GROEP} height={12} rx={3} fill={kleur} />}
          {v !== null && <text x={Math.min(296, (300 * v) / PER_GROEP + 4)} y={13} fontSize={10} fill="currentColor" textAnchor={v > PER_GROEP * 0.85 ? 'end' : 'start'}>{v}/{PER_GROEP} verbeterd</text>}
        </g>
      ))}
    </svg>
  )
}

function Uitkomst({ r, nr, o }: { r: Resultaat; nr: number; o: Ontwerp }) {
  if (r.p === null)
    return (
      <div className="space-y-2">
        <Staven r={r} />
        <p className="text-sm"><b>{pct(r.behandeldBeter / PER_GROEP, 0)}</b> van de behandelde patiënten verbeterde. Het lijkt te werken, maar je kan niets vergelijken: hoeveel was er zonder behandeling ook beter geworden?</p>
      </div>
    )
  const l = lees(r.p)
  const b = vertekening(o) ?? 0
  return (
    <div className="space-y-2">
      {o.herhaling && <p className="text-sm font-semibold">Uitvoering {nr}</p>}
      <Staven r={r} />
      <div className="overflow-x-auto">
        <table className="border-collapse text-xs sm:text-sm">
          <thead><tr><th /><th className="border border-slate-300 px-2 py-0.5 dark:border-slate-600">Verbeterd</th><th className="border border-slate-300 px-2 py-0.5 dark:border-slate-600">Niet verbeterd</th></tr></thead>
          <tbody>
            <tr><th className="border border-slate-300 px-2 py-0.5 text-left dark:border-slate-600">Homeopathie</th><td className="border border-slate-300 px-2 py-0.5 text-right dark:border-slate-600">{r.behandeldBeter}</td><td className="border border-slate-300 px-2 py-0.5 text-right dark:border-slate-600">{PER_GROEP - r.behandeldBeter}</td></tr>
            <tr><th className="border border-slate-300 px-2 py-0.5 text-left dark:border-slate-600">Placebo</th><td className="border border-slate-300 px-2 py-0.5 text-right dark:border-slate-600">{r.controleBeter}</td><td className="border border-slate-300 px-2 py-0.5 text-right dark:border-slate-600">{PER_GROEP - (r.controleBeter ?? 0)}</td></tr>
          </tbody>
        </table>
      </div>
      <Uitleg>
        <p>p-waarde = kans op dit verschil of een groter, <b>als homeopathie = placebo</b>: <b>{nl(r.p, 3)}</b>.</p>
        <p className="mt-1">{l.tekst}</p>
        <p className="mt-1">
          {l.klein
            ? b > 0.04
              ? 'Maar in deze simulatie heeft homeopathie geen effect: dit "effect" komt van een ontbrekend ingrediënt (zie hieronder).'
              : 'Maar in deze simulatie heeft homeopathie geen effect: dit is toeval, een vals alarm (type I-fout). Bij α = 0,05 gebeurt dat ongeveer één keer op twintig.'
            : b > 0.04
              ? 'Deze keer bleef het verschil klein, maar het ontwerp duwt het resultaat wel in één richting: voer het nog eens uit.'
              : 'Dat klopt met de werkelijkheid in deze simulatie: homeopathie heeft geen effect.'}
        </p>
      </Uitleg>
    </div>
  )
}

function Experiment() {
  const [o, setO] = useState<Ontwerp>(SLECHT)
  const [poging, setPoging] = useState<number | null>(null)
  const res = useMemo(() => (poging === null ? null : voerUit(o, poging)), [o, poging])
  const pr = problemen(o)
  const k = kansen(o)
  const zet = (x: Partial<Ontwerp>) => { setO({ ...o, ...x }); setPoging(null) }
  const jn = (w: boolean) => (w ? 'ja' : 'nee')
  return (
    <Kader titel="Ontwerp het experiment" kort={`Twee groepen van ${PER_GROEP} patiënten. Kies de ingrediënten en voer het experiment uit. In deze simulatie heeft homeopathie, zoals in H4, géén effect.`} secties={['tbs4-blindering', 'tbs4-controlegroep-placebo-effect', 'tbs4-randomisatie', 'tbs4-finale-test-blindering-praktijk', 'tbs4-hoe-lees-je-resultaat']}>
      <div className="grid gap-3 sm:grid-cols-2">
        <Keuze label="Controlegroep met placebo" waarde={jn(o.controle)} zet={(w) => zet({ controle: w === 'ja' })} opties={[['ja', 'Ja'], ['nee', 'Nee']]} />
        <Keuze label="Wie verdeelt de patiënten?" waarde={jn(o.randomisatie)} zet={(w) => zet({ randomisatie: w === 'ja' })} opties={[['ja', 'Randomisatie (computer)'], ['nee', 'De arts kiest']]} />
        <Keuze<Blindering> label="Blindering" waarde={o.blindering} zet={(w) => zet({ blindering: w })} opties={[['geen', 'Geen'], ['enkel', 'Enkel (patiënt)'], ['dubbel', 'Dubbel (patiënt en arts)']]} />
        <Keuze label="Uitkomst" waarde={o.uitkomst} zet={(w) => zet({ uitkomst: w })} opties={[['subjectief', 'Subjectief (klachten)'], ['objectief', 'Objectief (meting)']]} />
        <Keuze label="Herhaling" waarde={jn(o.herhaling)} zet={(w) => zet({ herhaling: w === 'ja' })} opties={[['ja', 'Twee onafhankelijke uitvoeringen'], ['nee', 'Eén keer']]} />
      </div>
      <p className="text-xs text-slate-500 dark:text-slate-400">"Een vooraf vastgelegde hypothese" staat niet in H4 en is hier weggelaten. De kansen in de simulatie (natuurlijke verbetering {pct(0.4, 0)}, placebo-effect, selectie en verwachting) zijn gekozen ter illustratie, geen leerstof.</p>
      <div className="flex flex-wrap gap-2">
        <button className="btn btn-primary" onClick={() => setPoging((p) => (p ?? 0) + 1)}>{poging === null ? 'Voer uit' : 'Voer opnieuw uit'}</button>
        <button className="btn" onClick={() => { setO(GOED); setPoging(null) }}>Goed ontwerp</button>
        <button className="btn" onClick={() => { setO(SLECHT); setPoging(null) }}>Slecht ontwerp</button>
      </div>
      {res && poging !== null && (
        <div className="space-y-3">
          <p className="text-xs text-slate-500 dark:text-slate-400">Seed {seedVoor(o, poging)} · verwachte kans op verbetering: homeopathie {pct(k.behandeld, 0)}{k.controle !== null && `, placebo ${pct(k.controle, 0)}`}</p>
          <div className={`grid gap-4 ${res.length > 1 ? 'md:grid-cols-2' : ''}`}>
            {res.map((r, i) => <Uitkomst key={i} r={r} nr={i + 1} o={o} />)}
          </div>
          {res.length > 1 && res.every((r) => r.p !== null) && (
            <p className="text-sm">Twee uitvoeringen van hetzelfde experiment geven niet hetzelfde resultaat: dat is random variabiliteit. Een effect dat maar in één van de twee opduikt, overtuigt niet.</p>
          )}
        </div>
      )}
      <div className="space-y-2">
        <h3 className="font-semibold">{pr.length ? 'Wat loopt er mis in dit ontwerp?' : 'Alle ingrediënten zijn aanwezig.'}</h3>
        {pr.length === 0 && <p className="text-sm">Correct opgezet, zoals de finale test van de Royal Society. Vind je nu een klein p, dan is dat toeval; vind je een groot p, dan is er geen evidentie voor een effect.</p>}
        <ul className="space-y-2">
          {pr.map((p) => (
            <li key={p.ingredient} className="rounded-lg border border-slate-200 p-3 text-sm dark:border-slate-700">
              <p className="font-semibold">{p.ingredient}</p>
              <p>{p.wat}</p>
              <p className="mt-1 text-slate-600 dark:text-slate-300">H4: “{p.citaat}” · <LeesLink sectie={p.sectie}>{p.kop}</LeesLink></p>
            </li>
          ))}
        </ul>
      </div>
    </Kader>
  )
}

export default function ThkBiostatHomeopathie() {
  const stellingen = useMemo(() => stellingenVan(DATA.stellingen.filter((p) => QUIZ_POOLS.includes(p.id))), [])
  return (
    <div className="space-y-4">
      <PaginaTitel>Homeopathietest</PaginaTitel>
      <p className="text-sm text-slate-600 dark:text-slate-400">"Als je je experiment niet goed hebt opgezet, dan krijg je dat niet meer goed." Bouw een experiment zoals in de film van Verbeke en kijk wat er gebeurt als een ingrediënt ontbreekt.</p>
      <Experiment />
      <Kader titel="Quiz: wetenschap of pseudowetenschap?" kort="Klopt de stelling? Stellingen uit H3 en H4." secties={['tbs3-kenmerken-pseudowetenschap', 'tbs3-kenmerken-wetenschap', 'tbs4-met-statistiek-bewijs-je']}>
        <JuistFout stellingen={stellingen} />
      </Kader>
    </div>
  )
}
