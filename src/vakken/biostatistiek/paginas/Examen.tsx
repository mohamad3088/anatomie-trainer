import Icoon from '../../../components/Icoon'
import { PaginaTitel } from '../../../components/Pagina'
// Proefexamen: 40 vragen, −1/3, blanco 0, timer, geen feedback tijdens het examen; daarna per concept.
import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Feedback, VraagInvoer, gegevenId, gegevenTekst, leegInvoer, naarInvoer, type InvoerState } from '../../../components/VraagRunner'
import { db, type ExamRec } from '../../../lib/db'
import { beoordeel, mulberry32, type Vraag } from '../../../lib/questions'
import { logVan } from '../../../lib/srs'
import { useApp } from '../../../state'
import { conceptLabel, type Concept } from '../concepten'
import { AANTAL, DEEL_LABEL, bouwExamen, score, type BiostatExamenConfig } from '../examen'
import { conceptSectie, kort } from '../inhoud'
import { SPEC_BY_ID, maakBiostatVraag } from '../kaarten'
import { useBiostatInstellingen } from '../opslag'
import type { Deel } from '../types'
import BsVisueel from '../ui/Visueel'

type Item = { deel: Deel; vraag: Vraag }
type Uitslag = Item & { st: InvoerState; juist: boolean; blanco: boolean }
type Verslag = { u: Uitslag[]; duurSec: number }

// zo blijft het rapport staan als je via "Lees dit na" even naar de tekst gaat
let laatsteVerslag: Verslag | null = null
// een lopend examen overleeft een tik op de navigatie: de klok loopt door tot de eindtijd
type Lopend = { items: Item[]; antw: InvoerState[]; vlag: boolean[]; i: number; start: number; einde: number; cfg: BiostatExamenConfig }
let lopend: Lopend | null = null
const ingediend = new Set<number>()

const conceptenVan = (v: Vraag): Concept[] => SPEC_BY_ID.get(v.kaartId)?.concepten ?? []

/** juist / totaal per concept, zwakste eerst */
function perConcept(u: Uitslag[]) {
  const m = new Map<Concept, { juist: number; n: number }>()
  for (const x of u)
    for (const c of conceptenVan(x.vraag)) {
      const e = m.get(c) ?? { juist: 0, n: 0 }
      e.n++
      if (x.juist) e.juist++
      m.set(c, e)
    }
  return [...m].sort((a, b) => a[1].juist / a[1].n - b[1].juist / b[1].n || b[1].n - a[1].n)
}

function alsRecord(u: Uitslag[], cfg: BiostatExamenConfig, duurSec: number): ExamRec {
  const s = score(u)
  const perHoofdstuk: ExamRec['perHoofdstuk'] = {}
  for (const x of u) {
    const e = (perHoofdstuk[SPEC_BY_ID.get(x.vraag.kaartId)!.hoofdstuk] ??= { punten: 0, max: 0 })
    e.punten += x.juist ? 1 : 0
    e.max += 1
  }
  return { ts: Date.now(), score: s.op20, maxScore: 20, procent: s.op20 * 5, duurSec, aantal: u.length, perHoofdstuk, config: cfg, vragen: u.map((x) => x.vraag.kaartId) }
}

export default function BiostatExamen() {
  const { ctx } = useApp()
  const [inst, setInst, instKlaar] = useBiostatInstellingen()
  const [cfg, setCfg] = useState<BiostatExamenConfig>(() => lopend?.cfg ?? { vak: 'biostatistiek', duurMin: 90, deel: 'alles' })
  const [verslag, setVerslag] = useState<Verslag | null>(laatsteVerslag)
  const [items, setItems] = useState<Item[] | null>(() => lopend?.items ?? null)
  const [antw, setAntw] = useState<InvoerState[]>(() => lopend?.antw ?? [])
  const [vlag, setVlag] = useState<boolean[]>(() => lopend?.vlag ?? [])
  const [i, setI] = useState(() => lopend?.i ?? 0)
  const [rest, setRest] = useState(() => (lopend ? Math.ceil((lopend.einde - Date.now()) / 1000) : 1))
  const [alleenFout, setAlleenFout] = useState(true)
  const start = useRef(lopend?.start ?? 0)
  const einde = useRef(lopend?.einde ?? 0)

  useEffect(() => {
    if (instKlaar && !lopend) setCfg((c) => ({ ...c, duurMin: inst.examenMinuten }))
  }, [instKlaar])
  useEffect(() => {
    if (items && !ingediend.has(start.current)) lopend = { items, antw, vlag, i, start: start.current, einde: einde.current, cfg }
  }, [items, antw, vlag, i, cfg])

  const toon = (r: Verslag | null) => {
    laatsteVerslag = r
    setVerslag(r)
  }

  const indienen = async (lijst: Item[], a: InvoerState[]) => {
    if (ingediend.has(start.current)) return
    ingediend.add(start.current)
    lopend = null
    const u: Uitslag[] = lijst.map((q, k) => {
      const b = beoordeel(q.vraag, naarInvoer(q.vraag, a[k]))
      return { ...q, st: a[k], juist: b.oordeel === 'juist', blanco: !!b.blanco }
    })
    const duurSec = Math.min(cfg.duurMin * 60, Math.round((Date.now() - start.current) / 1000))
    toon({ u, duurSec })
    setItems(null)
    window.scrollTo(0, 0)
    await db.examens.add(alsRecord(u, cfg, duurSec))
    const nu = new Date()
    await db.logs.bulkAdd(
      u.filter((x) => !x.blanco).map((x) => logVan(SPEC_BY_ID.get(x.vraag.kaartId)!, x.juist ? 3 : 1, x.juist ? 1 : 0, 0, 'oefenen', nu, gegevenId(x.vraag, x.st, ctx))),
    )
  }

  const begin = () => {
    const rng = mulberry32(Date.now() & 0xffffff)
    const lijst: Item[] = bouwExamen(cfg, rng).map(({ deel, kaartId }) => ({ deel, vraag: maakBiostatVraag(SPEC_BY_ID.get(kaartId)!, { rng })! }))
    toon(null)
    setItems(lijst)
    setAntw(lijst.map((x) => leegInvoer(x.vraag)))
    setVlag(lijst.map(() => false))
    setI(0)
    setRest(cfg.duurMin * 60)
    start.current = Date.now()
    einde.current = Date.now() + cfg.duurMin * 60_000
    window.scrollTo(0, 0)
  }

  useEffect(() => {
    if (!items) return
    // met een eindtijd loopt de klok ook juist als het tabblad op de achtergrond stond
    const t = setInterval(() => setRest(Math.ceil((einde.current - Date.now()) / 1000)), 1000)
    const waarschuw = (e: BeforeUnloadEvent) => e.preventDefault()
    window.addEventListener('beforeunload', waarschuw)
    return () => {
      clearInterval(t)
      window.removeEventListener('beforeunload', waarschuw)
    }
  }, [items])
  useEffect(() => {
    if (items && rest <= 0) void indienen(items, antw)
  }, [rest])

  if (items) {
    const { deel, vraag: v } = items[i]
    const set = (p: Partial<InvoerState>) => setAntw((a) => a.map((x, k) => (k === i ? { ...x, ...p } : x)))
    const sec = Math.max(0, rest)
    const open = antw.filter((a) => !a.keuze).length
    return (
      <div className="space-y-4">
        <div className="sticky top-14 z-10 -mx-4 flex items-center justify-between gap-2 border-b border-slate-200 bg-slate-50/95 px-4 py-2 backdrop-blur md:top-0 md:pr-28 dark:border-slate-700 dark:bg-slate-900/95">
          <span className="text-sm">Vraag {i + 1} / {items.length}</span>
          <span className={`font-mono text-lg ${rest < 300 ? 'text-rose-600' : ''}`}>{Math.floor(sec / 60)}:{String(sec % 60).padStart(2, '0')}</span>
          <button className="btn !py-1" onClick={() => { if (confirm(`Examen nu indienen?${open ? ` Nog ${open} vragen blanco.` : ''}`)) void indienen(items, antw) }}>Indienen</button>
        </div>
        <div className="flex flex-wrap gap-1">
          {items.map((_q, k) => (
            <button key={k} onClick={() => setI(k)} aria-label={`Vraag ${k + 1}`} className={`h-8 w-8 rounded text-xs ${k === i ? 'bg-teal-700 text-white' : antw[k].keuze ? 'bg-teal-200 dark:bg-teal-900' : 'bg-slate-200 dark:bg-slate-700'} ${vlag[k] ? 'ring-2 ring-amber-500' : ''}`}>{k + 1}</button>
          ))}
        </div>
        <p className="text-xs text-slate-500"><b>{DEEL_LABEL[deel]}</b> · juist +1 · fout −1/3 · blanco 0</p>
        <h2 className="whitespace-pre-line break-words text-lg font-semibold leading-snug">{v.prompt}</h2>
        {v.sub && <p className="whitespace-pre-line text-sm text-slate-600 dark:text-slate-400">{v.sub}</p>}
        {v.bsVisual && <BsVisueel visual={v.bsVisual} />}
        <VraagInvoer vraag={v} st={antw[i]} set={set} />
        <div className="flex flex-wrap gap-2 pb-14">
          <button className="btn" disabled={i === 0} onClick={() => setI(i - 1)}>← Vorige</button>
          <button className="btn btn-primary" disabled={i === items.length - 1} onClick={() => setI(i + 1)}>Volgende →</button>
          <button className="btn" onClick={() => setVlag((f) => f.map((x, k) => (k === i ? !x : x)))}><Icoon naam="Flag" size={15} />{vlag[i] ? 'Vlag weg' : 'Markeer'}</button>
          <button className="btn" onClick={() => set({ keuze: null })}>Blanco laten</button>
        </div>
      </div>
    )
  }

  if (verslag) {
    const { u } = verslag
    const s = score(u)
    const komma = (x: number) => String(x).replace('.', ',')
    return (
      <div className="space-y-4">
        <PaginaTitel>Examenrapport</PaginaTitel>
        <div className="card space-y-1 text-center">
          <p className="text-4xl font-bold">{komma(s.op20)} / 20</p>
          <p className="text-sm text-slate-500">{s.juist} juist · {s.fout} fout · {s.blanco} blanco · {komma(s.punten)} van {s.max} punten · {Math.round(verslag.duurSec / 60)} min</p>
          <p className="text-xs text-slate-500">De omrekening naar 20 is evenredig: de echte cesuur kan anders liggen.</p>
        </div>
        <div className="card grid gap-1 text-sm sm:grid-cols-2">
          {(['theorie', 'werkzitting'] as Deel[]).map((d) => {
            const l = u.filter((x) => x.deel === d)
            return l.length ? <p key={d}><b>{DEEL_LABEL[d]}:</b> {l.filter((x) => x.juist).length} / {l.length} juist</p> : null
          })}
        </div>
        <div className="card space-y-1 text-sm">
          <h2 className="font-semibold">Per concept (zwakste eerst)</h2>
          {perConcept(u).map(([c, e]) => (
            <p key={c} className="flex justify-between gap-3">
              <Link className="min-w-0 underline" to={`/biostat/lezen/${conceptSectie(c)}`}>{conceptLabel(c)}</Link>
              <span className={`shrink-0 tabular-nums ${e.juist === e.n ? 'text-emerald-600' : e.juist ? 'text-amber-600' : 'text-rose-600'}`}>{e.juist} / {e.n}</span>
            </p>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button className="btn btn-primary" onClick={() => toon(null)}>Nieuw examen</button>
          <Link className="btn" to="/biostat/rapport">Naar rapport</Link>
          <label className="flex items-center gap-1 text-sm"><input type="checkbox" checked={alleenFout} onChange={(e) => setAlleenFout(e.target.checked)} />Alleen fout of blanco</label>
        </div>
        <ol className="space-y-4">
          {u.map((x, k) =>
            alleenFout && x.juist ? null : (
              <li key={k} className={`card space-y-2 border-l-4 ${x.blanco ? 'border-l-slate-400' : x.juist ? 'border-l-emerald-500' : 'border-l-rose-500'}`}>
                <p className="whitespace-pre-line break-words font-medium">{k + 1}. {x.vraag.prompt} <span className="text-sm font-normal text-slate-500">({DEEL_LABEL[x.deel]} · {kort(x.vraag.hoofdstuk) || SPEC_BY_ID.get(x.vraag.kaartId)!.hoofdstuk.replace('BS', 'H')})</span></p>
                {x.vraag.sub && <p className="whitespace-pre-line text-sm text-slate-600 dark:text-slate-400">{x.vraag.sub}</p>}
                {x.vraag.bsVisual && <BsVisueel visual={x.vraag.bsVisual} />}
                <ul className="text-sm">
                  {x.vraag.opties?.map((o, n) => {
                    const goed = x.vraag.juisteIds!.includes(o.id)
                    return <li key={o.id} className={goed ? 'font-semibold text-emerald-700 dark:text-emerald-400' : o.id === x.st.keuze ? 'text-rose-700 dark:text-rose-400' : ''}>{goed ? '✓' : o.id === x.st.keuze ? '✗' : '·'} {n + 1}. {o.tekst}</li>
                  })}
                </ul>
                <Feedback vraag={x.vraag} b={x.blanco ? { punten: 0, oordeel: 'fout', blanco: true } : { punten: x.juist ? 1 : 0, oordeel: x.juist ? 'juist' : 'fout' }} ctx={ctx} gegeven={gegevenTekst(x.vraag, x.st) || undefined} gekozen={x.st.keuze} />
              </li>
            ),
          )}
        </ol>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <PaginaTitel>Proefexamen biostatistiek</PaginaTitel>
      <div className="card space-y-2 text-sm">
        <ul className="list-disc space-y-1 pl-5">
          <li><b>{AANTAL.theorie} theorievragen</b> en <b>{AANTAL.werkzitting} vragen uit de werkzittingen</b> met SPSS-uitvoer.</li>
          <li>4 opties, 1 juiste: juist +1, fout −1/3, blanco 0.</li>
          <li>Geen rekenmachine; geen feedback tijdens het examen.</li>
        </ul>
        <p className="text-slate-500">De vragen komen uit de examenbank (vaker gevraagd = meer kans) en uit de generatoren. Onzekere reconstructies doen niet mee.</p>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="text-sm">Welk deel<select className="input mt-1" value={cfg.deel} onChange={(e) => setCfg({ ...cfg, deel: e.target.value as BiostatExamenConfig['deel'] })}><option value="alles">Volledig examen (40)</option><option value="theorie">Alleen theorie ({AANTAL.theorie})</option><option value="werkzitting">Alleen werkzittingen ({AANTAL.werkzitting})</option></select></label>
        <label className="text-sm">Minuten<input type="number" min={5} className="input mt-1" value={cfg.duurMin} onChange={(e) => { const m = Math.max(1, Number(e.target.value) || 90); setCfg({ ...cfg, duurMin: m }); setInst({ examenMinuten: m }) }} /></label>
      </div>
      <p className="text-xs text-slate-500">De echte duur van het examen is niet gekend; 90 minuten is een schatting die je kan aanpassen.</p>
      <button className="btn btn-primary !px-8 !py-3" onClick={begin}>Start examen</button>
    </div>
  )
}
