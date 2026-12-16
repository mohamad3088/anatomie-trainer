import { SessieKader, SessieKlaar } from '../../../components/Pagina'
import Icoon from '../../../components/Icoon'
// De vraagweergave van Epidemiologie: één meerkeuzevraag met feedback (verklappende woorden oplichten, gemiste as,
// uitgewerkte 2×2-tabel, waarom elke optie fout is, Let op-kader na twee keer fout) en een reeks met logging en FSRS.
import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { db } from '../../../lib/db'
import { logVan, nieuweKaart, pasToe } from '../../../lib/srs'
import { useApp } from '../../../state'
import { SCENARIO } from '../bouw'
import { CONCEPTEN, type Tag } from '../concepten'
import { bereiken, beoordeelKliks, gemisteAssen, woorden, type Woord } from '../gen/herken'
import { LETOPS, ezelsbrugVan, sectieTitel } from '../inhoud'
import { SPEC_BY_ID, conceptKaartId, maakEpiVraag, type EpiVraag } from '../kaarten'
import { REKENFOUT_LABEL } from '../types'
import Md from './Md'
import Visueel, { Tabel } from './Visueel'

export type Uitslag = { juist: boolean; ms: number; gegeven: string; kaartId: string; tags: Tag[] }

/** Wat er in de log komt als "gegeven": label (herkenning), rekenfout of de optietekst. */
/** Bij labels komt ook het juiste label erbij (`lab:<gekozen>@<juist>`) voor de verwarringsmatrix. */
export const gegevenVan = (o: { sleutel?: string; fout?: string; tekst: string }, juist?: { sleutel?: string }) =>
  o.sleutel ? `lab:${o.sleutel}${juist?.sleutel && juist.sleutel !== o.sleutel ? `@${juist.sleutel}` : ''}` : o.fout ? `fout:${o.fout}` : `t:${o.tekst.slice(0, 80)}`

const AS_LABEL: Record<string, string> = {
  vertrekpunt: 'Vertrekpunt',
  tijdsrichting: 'Tijdsrichting',
  'wie-bepaalt-blootstelling': 'Wie bepaalt de blootstelling?',
  niveau: 'Niveau (individu of groep)',
  'geassocieerd-met-blootstelling': 'Geassocieerd met de blootstelling?',
  'risicofactor-uitkomst': 'Risicofactor voor de uitkomst?',
  'niet-op-causale-weg': 'Niet op de causale weg?',
  'effect-per-subgroep': 'Effect verschilt per subgroep?',
}

type Props = {
  vraag: EpiVraag
  /** meteen bij het kiezen (het antwoord wordt dan al bewaard) */
  onAntwoord: (u: Uitslag) => void | Promise<void>
  /** knop "Volgende" */
  onVolgende: () => void
  /** herkentrainer: eerst zelf de doorslaggevende woorden aanklikken */
  moeilijk?: boolean
  /** hoe vaak dit concept al fout ging (na 2 keer verschijnt het Let op-kader of het ezelsbruggetje) */
  eerderFout?: number
  /** tijdslimiet in seconden (artikelmodus zonder hints) */
  tijd?: number
}

export function EpiKaart({ vraag, onAntwoord, onVolgende, moeilijk = false, eerderFout = 0, tijd }: Props) {
  const o = vraag.opgave
  const start = useRef(Date.now())
  const [gekozen, setGekozen] = useState<string | null>(null)
  const [kliks, setKliks] = useState<Woord[]>([])
  const [klikKlaar, setKlikKlaar] = useState(!moeilijk || !o.herken)
  const [rest, setRest] = useState(tijd ?? 0)
  useEffect(() => {
    if (!tijd || gekozen) return
    const t = setInterval(() => setRest((r) => Math.max(0, r - 1)), 1000)
    return () => clearInterval(t)
  }, [tijd, gekozen])
  const gemeld = useRef(false)
  const kies = (id: string) => {
    if (gekozen || gemeld.current) return
    gemeld.current = true
    setGekozen(id)
    const k = vraag.opties.find((x) => x.id === id)
    void onAntwoord({ juist: !!k?.juist, ms: Date.now() - start.current, gegeven: k ? gegevenVan(k, vraag.opties.find((x) => x.juist)) : id === '__tijd' ? 'tijd' : 'blanco', kaartId: vraag.kaartId, tags: o.tags })
  }
  useEffect(() => {
    if (tijd && rest === 0 && !gekozen) kies('__tijd')
  }, [rest, tijd, gekozen])

  const keuze = vraag.opties.find((x) => x.id === gekozen)
  const juist = vraag.opties.find((x) => x.juist)
  const goed = !!keuze?.juist
  const scenario = o.herken?.tekst
  const vraagRest = scenario && o.vraag.startsWith(scenario) ? o.vraag.slice(scenario.length).trim() : null
  const klikWoorden = useMemo(() => (scenario ? woorden(scenario) : []), [scenario])
  const klikScore = scenario && moeilijk && klikKlaar ? beoordeelKliks(scenario, o.herken!.verklappend, kliks) : null
  const gemist = gekozen && !goed && o.herken && keuze?.sleutel ? gemisteAssen(SCENARIO, SCENARIO.sjablonen.find((s) => s.id === o.herken!.sjabloon) ?? SCENARIO.sjablonen[0], keuze.sleutel) : []
  const letop = o.letop ? LETOPS.get(o.letop) : undefined
  const brug = ezelsbrugVan(vraag.sectie)
  const toonKader = gekozen && !goed && eerderFout + 1 >= 2

  const verklapBereik = useMemo(() => (scenario && o.herken ? bereiken(scenario, o.herken.verklappend) : []), [scenario, o.herken])
  const zonderJuist = (t: string) => t.replace(/^(Juist|Correct)[.!:]\s*/i, '').trim()
  // de uitleg niet herhalen als ze gelijk is aan de uitleg bij de juiste optie (een eventuele valkuilregel blijft)
  const uitleg = (o.uitleg ?? '')
    .split('\n')
    .filter((r) => !juist?.waarom || zonderJuist(r) !== zonderJuist(juist.waarom))
    .join('\n')
    .trim()

  return (
    <div className="card space-y-4">
      <div className="flex flex-wrap items-center gap-2 text-xs">
        <span className="chip">{vraag.label}</span>
        {o.teControleren && <span className="chip !bg-amber-200 dark:!bg-amber-800">wordt nog nagekeken</span>}
        {o.onzeker && <span className="chip !bg-amber-200 dark:!bg-amber-800" title={o.onzeker}>antwoord onzeker: telt niet mee</span>}
        {tijd ? <span className={`ml-auto font-mono ${rest < 30 ? 'text-red-600' : ''}`}><Icoon naam="Timer" size={16} className="inline-block align-[-0.15em]" /> {Math.floor(rest / 60)}:{String(rest % 60).padStart(2, '0')}</span> : null}
      </div>

      {scenario && !klikKlaar ? (
        <div className="space-y-2">
          <p className="text-sm font-medium">Moeilijke modus: klik eerst de woorden aan die het antwoord bepalen.</p>
          <p className="leading-relaxed">
            {klikWoorden.map((w, i) => {
              const aan = kliks.includes(w)
              const tussen = scenario.slice(i === 0 ? 0 : klikWoorden[i - 1].tot, w.van)
              return (
                <span key={i}>
                  {tussen}
                  <button type="button" className={`rounded px-0.5 ${aan ? 'bg-yellow-200 text-slate-900' : 'hover:bg-slate-100 dark:hover:bg-slate-800'}`} aria-pressed={aan} onClick={() => setKliks((k) => (aan ? k.filter((x) => x !== w) : [...k, w]))}>
                    {w.tekst}
                  </button>
                </span>
              )
            })}
            {scenario.slice(klikWoorden.at(-1)?.tot ?? 0)}
          </p>
          {vraagRest && <Md tekst={vraagRest} className="font-medium" />}
          <button className="btn btn-primary" onClick={() => setKlikKlaar(true)} disabled={!kliks.length}>Klaar met aanduiden</button>
        </div>
      ) : scenario && moeilijk ? (
        <>
          <Gemarkeerd tekst={scenario} eigen={kliks.map((k) => [k.van, k.tot] as [number, number])} juist={gekozen ? verklapBereik : []} />
          {vraagRest && <Md tekst={vraagRest} className="font-medium" />}
        </>
      ) : scenario ? (
        <>
          <Md tekst={scenario} licht={gekozen ? o.herken!.verklappend : []} />
          {vraagRest && <Md tekst={vraagRest} className="font-medium" />}
        </>
      ) : (
        <Md tekst={o.vraag} licht={gekozen ? (o.herken?.verklappend ?? []) : []} />
      )}
      {klikScore && <p className="text-sm text-slate-600 dark:text-slate-400">Je raakte {klikScore.geraakt} van de {klikScore.totaal} doorslaggevende stukken{klikScore.ernaast ? ` (${klikScore.ernaast} woord(en) ernaast)` : ''}.{gekozen ? ' Geel = jouw keuze, groen onderlijnd = de doorslaggevende woorden.' : ''}</p>}
      {o.visual && <Visueel v={o.visual} />}

      {klikKlaar && (
        <ul className="space-y-2">
          {vraag.opties.map((x, i) => {
            const kleur = !gekozen ? 'hover:border-teal-500' : x.juist ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40' : x.id === gekozen ? 'border-red-500 bg-red-50 dark:bg-red-950/40' : 'opacity-70'
            return (
              <li key={x.id}>
                <button type="button" disabled={!!gekozen} onClick={() => kies(x.id)} className={`w-full rounded-lg border border-slate-300 px-3 py-2 text-left dark:border-slate-600 ${kleur}`}>
                  <span className="flex gap-2">
                    <span className="font-semibold">{'ABCD'[i]}.</span>
                    <Md tekst={x.tekst} className="min-w-0 flex-1" />
                  </span>
                  {gekozen && x.waarom && <span className="mt-1 block text-sm text-slate-600 dark:text-slate-300"><Md tekst={x.waarom} /></span>}
                  {gekozen && !x.juist && x.fout && <span className="mt-1 block text-sm font-medium text-red-700 dark:text-red-300">Typische fout: {REKENFOUT_LABEL[x.fout]}</span>}
                </button>
              </li>
            )
          })}
        </ul>
      )}

      {gekozen && (
        <div className="space-y-3">
          <p className={`font-semibold ${goed ? 'text-emerald-600' : 'text-red-600'}`}>{goed ? 'Juist!' : gekozen === '__tijd' ? `Tijd om. Het juiste antwoord: ${juist?.tekst}` : 'Fout.'}</p>
          {gemist.length > 0 && (
            <p className="text-sm">
              <strong>Gemiste as:</strong> {gemist.map((a) => AS_LABEL[a] ?? a).join(', ').replace(/[.?!]$/, '')}. Daar verschilt het juiste antwoord van wat jij koos.
            </p>
          )}
          {o.herken && Object.keys(o.herken.assen).some((k) => o.herken!.assen[k]) && (
            <table className="text-sm">
              <tbody>
                {Object.entries(o.herken.assen).filter(([, v]) => v).map(([k, v]) => (
                  <tr key={k} className={gemist.includes(k) ? 'font-semibold text-red-700 dark:text-red-300' : ''}>
                    <td className="pr-3 text-slate-500">{AS_LABEL[k] ?? k}</td>
                    <td>{v}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
          {o.uitwerking && (
            <div className="space-y-2 rounded-lg bg-slate-50 p-3 dark:bg-slate-800/60">
              <p className="text-sm font-semibold">Uitgewerkt</p>
              {o.uitwerking.tabellen?.map((t, i) => <Tabel key={i} t={t} />)}
              {o.uitwerking.formule && <Md tekst={`$$${o.uitwerking.formule}$$`} />}
              {o.uitwerking.tekst && <Md tekst={o.uitwerking.tekst} className="text-sm" />}
            </div>
          )}
          {uitleg && <Md tekst={uitleg} className="text-sm" />}
          {o.herken?.valkuil && !o.uitleg?.includes(o.herken.valkuil) && <p className="text-sm"><strong>Valkuil:</strong> {o.herken.valkuil}</p>}
          {toonKader && (letop || brug) && (
            <aside className={`rounded-r-lg border-l-4 px-3 py-2 text-sm ${letop ? 'border-amber-500 bg-amber-50 dark:bg-amber-950/40' : 'border-teal-400 bg-teal-50 dark:bg-teal-950/40'}`}>
              <p className="text-xs font-bold uppercase tracking-wide opacity-70">{letop ? 'Let op (uit de samenvatting)' : 'Ezelsbruggetje'} · je ging hier al vaker de mist in</p>
              <Md tekst={letop?.tekst ?? brug!} />
            </aside>
          )}
          <p className="text-xs text-slate-500">
            Bron: {o.bron}
            {!goed && (
              <>
                {' · '}
                <Link className="underline" to={`/epi/lezen/${vraag.sectie}`}>Lees: {sectieTitel(vraag.sectie)}</Link>
              </>
            )}
          </p>
          <button className="btn btn-primary" onClick={onVolgende} autoFocus>Volgende →</button>
        </div>
      )}
    </div>
  )
}

/** Tekst met gemarkeerde tekenbereiken: eigen keuze geel, doorslaggevende woorden groen onderlijnd. */
function Gemarkeerd({ tekst, eigen, juist }: { tekst: string; eigen: [number, number][]; juist: [number, number][] }) {
  const grenzen = [...new Set([0, tekst.length, ...eigen.flat(), ...juist.flat()])].sort((a, b) => a - b)
  const in_ = (b: [number, number][], v: number) => b.some(([x, y]) => v >= x && v < y)
  return (
    <p className="whitespace-pre-line leading-relaxed">
      {grenzen.slice(0, -1).map((v, i) => {
        const stuk = tekst.slice(v, grenzen[i + 1])
        const e = in_(eigen, v)
        const j = in_(juist, v)
        if (!e && !j) return <span key={i}>{stuk}</span>
        return <mark key={i} className={`${e ? 'bg-yellow-200 text-slate-900' : 'bg-transparent text-inherit'} ${j ? 'underline decoration-emerald-500 decoration-2 underline-offset-2' : ''}`}>{stuk}</mark>
      })}
    </p>
  )
}

/** Hoe vaak ging elk concept al fout (uit de logs)? */
export async function foutenPerConcept(): Promise<Map<Tag, number>> {
  const logs = await db.logs.where('kaartId').startsWith('ep:').toArray()
  const m = new Map<Tag, number>()
  for (const l of logs) if (l.rating === 1) for (const t of SPEC_BY_ID.get(l.kaartId)?.tags ?? []) m.set(t, (m.get(t) ?? 0) + 1)
  return m
}

/** Een antwoord bewaren; in de sessie ook het concept herplannen (FSRS per concept). */
export async function bewaar(u: Uitslag, bron: 'sessie' | 'oefenen' | 'leren', retentie: number, plan?: { concept: Tag; al?: boolean }) {
  const nu = new Date()
  const spec = SPEC_BY_ID.get(u.kaartId)
  if (!spec) return
  await db.logs.add(logVan(spec, u.juist ? 3 : 1, u.juist ? 1 : 0, u.ms, bron, nu, u.gegeven))
  if (!plan || plan.al) return
  const c = SPEC_BY_ID.get(conceptKaartId(plan.concept))
  if (!c) return
  const rec = (await db.kaarten.get(c.id)) ?? nieuweKaart(c, nu)
  await db.kaarten.put(pasToe(rec, u.juist ? 3 : 1, nu, retentie).rec)
}

/** Een reeks kaarten na elkaar (oefenen, controlevragen bij het lezen). */
export function EpiReeks({ ids, bron = 'oefenen', onKlaar, moeilijk, tijd }: { ids: string[]; bron?: 'oefenen' | 'leren'; onKlaar?: (r: { juist: number; totaal: number }) => void; moeilijk?: boolean; tijd?: number }) {
  const { inst } = useApp()
  const [i, setI] = useState(0)
  const [juist, setJuist] = useState(0)
  const [beantwoord, setBeantwoord] = useState(false)
  const [fouten, setFouten] = useState<Map<Tag, number>>(new Map())
  useEffect(() => void foutenPerConcept().then(setFouten), [])
  const vraag = useMemo(() => (ids[i] ? maakEpiVraag(ids[i]) : null), [ids, i])
  if (i >= ids.length || !vraag) {
    return (
      <div className="card text-center">
        <SessieKlaar res={{ totaal: ids.length, juist, fout: ids.length - juist }} titel="Reeks klaar" />
      </div>
    )
  }
  const eerder = Math.max(0, ...vraag.opgave.tags.map((t) => fouten.get(t) ?? 0))
  return (
    <SessieKader positie={i + 1} totaal={ids.length} stand={{ juist, fout: i + (beantwoord ? 1 : 0) - juist }} zonderKaart>
      {beantwoord && <p className="text-xs text-slate-500">{vraag.opgave.tags.map((t) => CONCEPTEN[t].label).join(', ')}</p>}
      <EpiKaart
        key={`${ids[i]}-${i}`}
        vraag={vraag}
        moeilijk={moeilijk}
        tijd={tijd}
        eerderFout={eerder}
        onAntwoord={async (u) => {
          setBeantwoord(true)
          if (!u.juist) setFouten((m) => new Map([...m, ...u.tags.map((t) => [t, (m.get(t) ?? 0) + 1] as [Tag, number])]))
          const nj = juist + (u.juist ? 1 : 0)
          setJuist(nj)
          if (i + 1 >= ids.length) onKlaar?.({ juist: nj, totaal: ids.length })
          await bewaar(u, bron, inst.retentie)
        }}
        onVolgende={() => {
          setBeantwoord(false)
          setI(i + 1)
        }}
      />
    </SessieKader>
  )
}
