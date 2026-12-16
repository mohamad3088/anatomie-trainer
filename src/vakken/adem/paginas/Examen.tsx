import { PaginaTitel } from '../../../components/Pagina'
import Icoon from '../../../components/Icoon'
import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import HerhaalVideos from '../../../components/HerhaalVideos'
import { Feedback, VraagInvoer, gegevenTekst, leegInvoer, naarInvoer, type InvoerState } from '../../../components/VraagRunner'
import { db, type ExamRec } from '../../../lib/db'
import { beoordeel, mulberry32, type Vraag } from '../../../lib/questions'
import { logVan } from '../../../lib/srs'
import { useApp } from '../../../state'
import { AANTAL, DEEL_LABEL, FYSIO_PUNTEN, bouwAdemExamen, score, type AdemExamenConfig, type Antwoord, type Deel } from '../examen'
import { HOOFDSTUKKEN, kort, nummer, plat } from '../inhoud'
import { SPEC_BY_ID, maakAdemVraag } from '../kaarten'
import { useAdemInstellingen } from '../opslag'
import Beeld from '../ui/Beeld'
import Grafiek from '../ui/Grafiek'
import Model from '../ui/Model'

type Item = { deel: Deel; punten: number; vraag: Vraag }
type Uitslag = Item & { st: InvoerState; juist: boolean; blanco: boolean }
type Verslag = { u: Uitslag[]; cfg: AdemExamenConfig; ts: number; examenId: number | null; duurSec: number }

// zo blijft het rapport staan als je via "Lees dit na" even naar de tekst gaat
let laatsteVerslag: Verslag | null = null
// een lopend examen overleeft een tik op de navigatie: de klok loopt door tot de eindtijd
type Lopend = { items: Item[]; antw: InvoerState[]; vlag: boolean[]; i: number; start: number; einde: number; cfg: AdemExamenConfig }
let lopend: Lopend | null = null
const ingediend = new Set<number>()
/** logregel per nagekeken open vraag (voor het rapport per hoofdstuk) */
const openLogs = new Map<string, Promise<number>>()

function logOpen(ts: number, k: number, u: Uitslag) {
  const deel = aandeel(u)
  const rating = deel >= 0.5 ? (deel >= 0.999 ? 3 : 2) : 1
  const sleutel = `${ts}:${k}`
  const bestaat = openLogs.get(sleutel)
  if (bestaat) void bestaat.then((id) => db.logs.update(id, { rating, punten: deel }))
  else openLogs.set(sleutel, db.logs.add(logVan(SPEC_BY_ID.get(u.vraag.kaartId)!, rating, deel, 0, 'oefenen', new Date())))
}

const rond = (x: number) => Math.round(x * 100) / 100
/** afgevinkt deel van de puntenlijst, met de gewichten */
const aandeel = (u: Uitslag) => beoordeel(u.vraag, { soort: 'checklist', gehaald: u.st.check }).punten
const antwoorden = (u: Uitslag[]): Antwoord[] => u.map((x) => ({ deel: x.deel, punten: x.punten, juist: x.juist, blanco: x.blanco, aandeel: x.deel === 'mc' ? undefined : aandeel(x) }))

function alsRecord(r: Verslag): ExamRec {
  const s = score(antwoorden(r.u))
  const perHoofdstuk: ExamRec['perHoofdstuk'] = {}
  for (const x of r.u) {
    const e = (perHoofdstuk[x.vraag.hoofdstuk] ??= { punten: 0, max: 0 })
    e.punten += x.deel === 'mc' ? (x.juist ? 1 : 0) : aandeel(x) * x.punten
    e.max += x.punten
  }
  return { ts: r.ts, score: s.totaal, maxScore: 20, procent: s.totaal * 5, duurSec: r.duurSec, aantal: r.u.length, perHoofdstuk, config: r.cfg, vragen: r.u.map((x) => x.vraag.kaartId) }
}

export default function AdemExamen() {
  const { ctx } = useApp()
  const [inst, setInst, instKlaar] = useAdemInstellingen()
  const [cfg, setCfg] = useState<AdemExamenConfig>(() => lopend?.cfg ?? { vak: 'adem', duurMin: 120, delen: 'alles' })
  const [verslag, setVerslag] = useState<Verslag | null>(laatsteVerslag)
  const [items, setItems] = useState<Item[] | null>(() => lopend?.items ?? null)
  const [antw, setAntw] = useState<InvoerState[]>(() => lopend?.antw ?? [])
  const [vlag, setVlag] = useState<boolean[]>(() => lopend?.vlag ?? [])
  const [i, setI] = useState(() => lopend?.i ?? 0)
  const [rest, setRest] = useState(() => (lopend ? Math.ceil((lopend.einde - Date.now()) / 1000) : 0))
  const [alleenFout, setAlleenFout] = useState(false)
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
      if (q.deel !== 'mc') return { ...q, st: a[k], juist: false, blanco: false }
      const b = beoordeel(q.vraag, naarInvoer(q.vraag, a[k]))
      return { ...q, st: a[k], juist: b.oordeel === 'juist', blanco: !!b.blanco }
    })
    const r: Verslag = { u, cfg, ts: Date.now(), examenId: null, duurSec: Math.min(cfg.duurMin * 60, Math.round((Date.now() - start.current) / 1000)) }
    toon(r)
    setItems(null)
    window.scrollTo(0, 0)
    const id = await db.examens.add(alsRecord(r))
    toon({ ...(laatsteVerslag ?? r), examenId: id })
    const nu = new Date()
    await db.logs.bulkAdd(
      u.filter((x) => x.deel === 'mc' && !x.blanco).map((x) => logVan(SPEC_BY_ID.get(x.vraag.kaartId)!, x.juist ? 3 : 1, x.juist ? 1 : 0, 0, 'oefenen', nu)),
    )
  }

  /** Open vraag zelf nakijken: de score in het rapport en in de geschiedenis volgt mee. */
  const vink = (k: number, n: number) => {
    if (!verslag) return
    const u = verslag.u.map((x, j) => (j === k ? { ...x, st: { ...x.st, check: x.st.check.map((c, m) => (m === n ? !c : c)) } } : x))
    const r = { ...verslag, u }
    toon(r)
    logOpen(r.ts, k, u[k])
    if (r.examenId != null) {
      const { score: s, procent, perHoofdstuk } = alsRecord(r)
      void db.examens.update(r.examenId, { score: s, procent, perHoofdstuk })
    }
  }

  const begin = () => {
    const rng = mulberry32(Date.now() & 0xffffff)
    const lijst: Item[] = bouwAdemExamen(cfg, rng).map(({ deel, kaartId, punten }) => ({ deel, punten, vraag: maakAdemVraag(SPEC_BY_ID.get(kaartId)!, { rng })! }))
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
    const { deel, punten, vraag: v } = items[i]
    const set = (p: Partial<InvoerState>) => setAntw((a) => a.map((x, k) => (k === i ? { ...x, ...p } : x)))
    const sec = Math.max(0, rest)
    const gedaan = (a: InvoerState) => !!a.keuze || !!a.tekst.trim()
    const open = antw.filter((a, k) => items[k].deel === 'mc' && !gedaan(a)).length
    return (
      <div className="space-y-4">
        <div className="sticky top-14 z-10 -mx-4 flex items-center justify-between gap-2 border-b border-slate-200 bg-slate-50/95 px-4 py-2 backdrop-blur md:top-0 dark:border-slate-700 dark:bg-slate-900/95">
          <span className="text-sm">Vraag {i + 1} / {items.length}</span>
          <span className={`font-mono text-lg ${rest < 300 ? 'text-rose-600' : ''}`}>{Math.floor(sec / 60)}:{String(sec % 60).padStart(2, '0')}</span>
          <button className="btn !py-1" onClick={() => { if (confirm(`Examen nu indienen?${open ? ` Nog ${open} meerkeuzevragen blanco.` : ''}`)) void indienen(items, antw) }}>Indienen</button>
        </div>
        <div className="flex flex-wrap gap-1">
          {items.map((_q, k) => (
            <button key={k} onClick={() => setI(k)} aria-label={`Vraag ${k + 1}`} className={`h-8 w-8 rounded text-xs ${k === i ? 'bg-teal-700 text-white' : gedaan(antw[k]) ? 'bg-teal-200 dark:bg-teal-900' : 'bg-slate-200 dark:bg-slate-700'} ${vlag[k] ? 'ring-2 ring-amber-500' : ''}`}>{k + 1}</button>
          ))}
        </div>
        <p className="text-xs text-slate-500"><b>{DEEL_LABEL[deel]}</b> · {deel === 'mc' ? 'juist +1 · fout −1/3 · blanco 0' : deel === 'fysio' ? `${punten} punten, zelf nakijken na het indienen` : 'zelf nakijken na het indienen'}</p>
        <h2 className="whitespace-pre-line break-words text-lg font-semibold">{v.prompt}</h2>
        {v.ademBeeld && <Beeld key={v.kaartId} beeld={v.ademBeeld} />}
        {v.ademVisual && <Grafiek g={v.ademVisual} />}
        {deel === 'mc' && v.vorm === 'mc' ? (
          <VraagInvoer vraag={v} st={antw[i]} set={set} />
        ) : (
          <div className="space-y-2">
            <p className="text-sm text-slate-600 dark:text-slate-400">Werk uit op papier, zoals op het examen. Noteer hieronder eventueel trefwoorden. Na het indienen vink je zelf af wat erop stond.</p>
            <textarea className="input min-h-32" value={antw[i].tekst} onChange={(e) => set({ tekst: e.target.value })} placeholder="Trefwoorden (mag leeg blijven)…" />
          </div>
        )}
        <div className="flex flex-wrap gap-2 pb-14">
          <button className="btn" disabled={i === 0} onClick={() => setI(i - 1)}>← Vorige</button>
          <button className="btn btn-primary" disabled={i === items.length - 1} onClick={() => setI(i + 1)}>Volgende →</button>
          <button className="btn" onClick={() => setVlag((f) => f.map((x, k) => (k === i ? !x : x)))}><Icoon naam="Flag" size={15} />{vlag[i] ? 'Vlag weg' : 'Markeer'}</button>
          {deel === 'mc' && <button className="btn" onClick={() => set({ keuze: null })}>Blanco laten</button>}
        </div>
      </div>
    )
  }

  if (verslag) {
    const { u } = verslag
    const s = score(antwoorden(u))
    const mcl = u.filter((x) => x.deel === 'mc')
    const mcJuist = mcl.filter((x) => x.juist).length
    const mcBlanco = mcl.filter((x) => x.blanco).length
    const fout = (x: Uitslag) => (x.deel === 'mc' ? !x.juist : aandeel(x) < 1)
    const perHoofdstuk = Object.entries(alsRecord(verslag).perHoofdstuk).sort((a, b) => nummer(a[0]) - nummer(b[0]))
    const rij = (naam: string, punten: number, max: number, extra?: string) => (
      <p className="flex justify-between gap-3"><span>{naam}{extra && <span className="text-slate-500"> · {extra}</span>}</span><b className="shrink-0 tabular-nums">{punten} / {max}</b></p>
    )
    return (
      <div className="space-y-4">
        <PaginaTitel>Examenrapport</PaginaTitel>
        <div className="card space-y-1 text-center">
          <p className="text-4xl font-bold">{s.totaal} / 20</p>
          <p className="text-sm text-slate-500">Schatting. Vink bij elke open vraag hieronder af wat je had: de score past zich aan.</p>
        </div>
        <div className="card space-y-1 text-sm">
          {s.mcMax > 0 && rij('Fysiologie · meerkeuze', s.mc, s.mcMax, `${mcJuist} juist, ${mcl.length - mcJuist - mcBlanco} fout, ${mcBlanco} blanco`)}
          {s.fysioMax > 0 && rij('Fysiologie · open vragen', s.fysio, s.fysioMax, 'zelf nagekeken')}
          {s.morfoMax > 0 && rij('Morfologie · open vragen', s.morfo, s.morfoMax, 'zelf nagekeken')}
          <p className="pt-1 text-xs text-slate-500">Gewicht in de schatting: fysiologie 70 %, morfologie 30 %. De exacte correctie van het echte examen is niet zeker.</p>
        </div>
        <div className="card text-sm">
          <h2 className="mb-1 font-semibold">Per hoofdstuk</h2>
          {perHoofdstuk.map(([code, e]) => <p key={code} className="flex justify-between gap-2"><span>{kort(code)} {HOOFDSTUKKEN.find((x) => x.id === code)?.titel}</span><span className="shrink-0 tabular-nums">{rond(e.punten)} / {e.max}</span></p>)}
        </div>
        <HerhaalVideos vragen={u.filter(fout).map((x) => x.vraag)} />
        <div className="flex flex-wrap items-center gap-2">
          <button className="btn btn-primary" onClick={() => toon(null)}>Nieuw examen</button>
          <Link className="btn" to="/adem/rapport">Naar rapport</Link>
          <label className="flex items-center gap-1 text-sm"><input type="checkbox" checked={alleenFout} onChange={(e) => setAlleenFout(e.target.checked)} />Alleen onvolledig, fout of blanco</label>
        </div>
        <ol className="space-y-4">
          {u.map((x, k) =>
            alleenFout && !fout(x) ? null : (
              <li key={k} className={`card space-y-2 border-l-4 ${x.deel !== 'mc' ? 'border-l-teal-500' : x.blanco ? 'border-l-slate-400' : x.juist ? 'border-l-emerald-500' : 'border-l-rose-500'}`}>
                <p className="whitespace-pre-line font-medium">{k + 1}. {x.vraag.prompt} <span className="text-sm font-normal text-slate-500">({DEEL_LABEL[x.deel]} · {x.vraag.typeLabel})</span></p>
                {x.vraag.ademBeeld && <Beeld beeld={x.vraag.ademBeeld} zonderMaskers />}
                {x.deel !== 'mc' ? (
                  <div className="space-y-2 text-sm">
                    {x.st.tekst.trim() && <p className="whitespace-pre-line text-slate-500">Jouw notities: {x.st.tekst}</p>}
                    {x.vraag.ademModel && <Model model={x.vraag.ademModel} />}
                    <p className="font-medium">Vink aan wat je had ({rond(aandeel(x) * x.punten)} / {x.punten}):</p>
                    {x.vraag.checklist!.map((c, n) => (
                      <label key={c.label} className="flex items-start gap-2"><input type="checkbox" className="mt-1" checked={x.st.check[n]} onChange={() => vink(k, n)} /><span>{plat(c.tekst)}</span></label>
                    ))}
                    {x.vraag.teControleren && <p className="rounded bg-amber-50 p-2 text-amber-900 dark:bg-amber-900/30 dark:text-amber-100"><Icoon naam="TriangleAlert" size={16} className="inline-block align-[-0.15em]" /> {x.vraag.teControleren}</p>}
                    {x.vraag.lees && <p><Link className="font-medium text-teal-700 underline dark:text-teal-400" to={`/adem/lezen/${x.vraag.lees.sectie}`}>Lees dit na →</Link></p>}
                  </div>
                ) : (
                  <>
                    <ul className="text-sm">
                      {x.vraag.opties?.map((o, n) => {
                        const goed = x.vraag.juisteIds!.includes(o.id)
                        return <li key={o.id} className={goed ? 'font-semibold text-emerald-700 dark:text-emerald-400' : o.id === x.st.keuze ? 'text-rose-700 dark:text-rose-400' : ''}>{goed ? '✓' : o.id === x.st.keuze ? '✗' : '·'} {n + 1}. {o.tekst}</li>
                      })}
                    </ul>
                    <Feedback vraag={x.vraag} b={x.blanco ? { punten: 0, oordeel: 'fout', blanco: true } : { punten: x.juist ? 1 : 0, oordeel: x.juist ? 'juist' : 'fout' }} ctx={ctx} gegeven={gegevenTekst(x.vraag, x.st) || undefined} gekozen={x.st.keuze} />
                  </>
                )}
              </li>
            ),
          )}
        </ol>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <PaginaTitel>Proefexamen ademhalingsstelsel</PaginaTitel>
      <div className="card text-sm">
        <ul className="space-y-1">
          <li><b>Fysiologie (Neyrinck):</b> {AANTAL.mc} meerkeuzevragen (juist +1, fout −1/3, blanco 0) en {AANTAL.fysio} open vragen op {FYSIO_PUNTEN.join(', ')}.</li>
          <li><b>Morfologie (Weynand):</b> {AANTAL.morfo} open vragen, één per les, zelf te scoren.</li>
        </ul>
        <p className="mt-2 text-slate-500">De giscorrectie bestaat (2026), maar de exacte straf van −1/3 is door geen enkele bron bevestigd. De open vragen komen uit de oude examenvragen en de eigen open vragen. Uitwerken doe je op papier.</p>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="text-sm">Welk deel<select className="input mt-1" value={cfg.delen} onChange={(e) => setCfg({ ...cfg, delen: e.target.value as AdemExamenConfig['delen'] })}><option value="alles">Volledig examen</option><option value="fysio">Alleen fysiologie</option><option value="morfo">Alleen morfologie</option></select></label>
        <label className="text-sm">Minuten<input type="number" min={5} className="input mt-1" value={cfg.duurMin} onChange={(e) => { const m = Math.max(1, Number(e.target.value) || 120); setCfg({ ...cfg, duurMin: m }); setInst({ examenMinuten: m }) }} /></label>
      </div>
      <p className="text-xs text-slate-500">De echte duur van het examen is niet gekend; pas de minuten aan als je die weet.</p>
      <button className="btn btn-primary !px-8 !py-3" onClick={begin}>Start examen</button>
    </div>
  )
}
