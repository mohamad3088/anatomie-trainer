// Proefexamen MFP bloedsomloop: samenstelling en score in examen.ts (puur). Timer, geen feedback tijdens het examen,
// daarna een rapport per vraag met uitleg, bron, link naar de sectie en de video's. Open vragen vink je zelf af.
// Een lopend examen staat in kv `bloed:examen` (overleeft wegnavigeren en herladen); de klok loopt tot de eindtijd.
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import HerhaalVideos from '../../../components/HerhaalVideos'
import Icoon from '../../../components/Icoon'
import { PaginaTitel } from '../../../components/Pagina'
import { db, type ExamRec } from '../../../lib/db'
import { mulberry32, type Vraag } from '../../../lib/questions'
import { logVan } from '../../../lib/srs'
import { GIS_STANDAARD, PARTIMS, PARTIM_LABEL, PRESET_LABEL, STANDAARD_MC, bouwExamen, isMc, score, type BloedExamenConfig, type ExamAntwoord, type ExamItem, type Partim, type Preset } from '../examen'
import { bronnen } from '../examenbronnen'
import { HOOFDSTUK_VAN_SECTIE, deelVan, sectieTitel } from '../inhoud'
import { SPEC_BY_ID, maakBloedKaart } from '../kaarten'
import { gegevenVan, logTrainer } from '../logboek'
import { SLEUTEL, useBloedInstellingen } from '../opslag'
import { leesGetal, nl } from '../trainers/basis'
import type { BeeldCtx } from '../trainers/OefenOpgave'
import { ingevuld, juistTekst, tekstVan } from '../trainers/antwoordtekst'
import { binnenMarge, type Antwoord, type Json, type Opgave, type Stap } from '../trainers/types'
import Blokken from '../ui/Blokken'
import { TEKEN } from '../ui/TrainerBeeld'

/** Antwoord op één item: k = gekozen optie-id (kaart), d = antwoord per deel (trainer), t = notities, c = afgevinkt (open). */
type Ant = { k?: string | null; d?: (Json | null)[]; t?: string; c?: boolean[] }
type Lopend = { cfg: BloedExamenConfig; items: ExamItem[]; antw: Ant[]; vlag: boolean[]; i: number; start: number; einde: number }
type Verslag = { cfg: BloedExamenConfig; items: ExamItem[]; antw: Ant[]; ts: number; duurSec: number; examenId: number | null }

// het rapport blijft staan als je even naar Lezen gaat
let laatsteVerslag: Verslag | null = null
const ingediend = new Set<number>()
const openLogs = new Map<string, Promise<number>>()

const vraagCache = new Map<string, Vraag | null>()
/** De vraag van een kaart-item, altijd dezelfde (zelfde seed = zelfde volgorde van de opties). */
function vraagVan(it: ExamItem): Vraag | null {
  if (it.soort !== 'mc' && it.soort !== 'open') return null
  const sleutel = `${it.kaartId}|${it.soort === 'mc' ? it.seed : 0}`
  if (!vraagCache.has(sleutel)) {
    const spec = SPEC_BY_ID.get(it.kaartId)
    vraagCache.set(sleutel, spec ? maakBloedKaart(spec, { rng: mulberry32(it.soort === 'mc' ? it.seed : 1) }) : null)
  }
  return vraagCache.get(sleutel)!
}

const delenVan = (o: Opgave): (Stap | Opgave)[] => [...(o.stappen ?? []), o]
const puntenVan = (d: Stap | Opgave) => ('punten' in d && d.punten ? d.punten : 1)

/** Juist? (zelfde regels als de trainers) */
function klopt(a: Antwoord, g: Json | null | undefined): boolean {
  if (g === null || g === undefined) return false
  switch (a.vorm) {
    case 'mc': return g === a.juist
    case 'getal': { const x = typeof g === 'string' ? leesGetal(g) : null; return x !== null && binnenMarge(x, a) }
    case 'aanklik': return g === a.juist
    case 'volgorde': return Array.isArray(g) && g.length === a.juist.length && g.every((x, i) => x === a.juist[i])
  }
}

/** Benoemde fout bij een fout antwoord (voor de trainerstatistiek). */
function foutVan(a: Antwoord, g: Json | null | undefined): string | undefined {
  if (a.vorm === 'mc' && typeof g === 'number') return a.opties[g]?.fout
  if (a.vorm === 'aanklik') return a.doelen.find((d) => d.id === g)?.fout
  if (a.vorm === 'getal' && typeof g === 'string') { const x = leesGetal(g); if (x !== null) return a.fouten?.find((f) => binnenMarge(x, { juist: f.waarde, marge: a.marge, margeAbs: a.margeAbs }))?.fout }
  return undefined
}

/** Behaald deel 0–1 van een open vraag (gewichten van de puntenlijst). */
function aandeelOpen(v: Vraag | null, c: boolean[] | undefined): number {
  const l = v?.checklist ?? []
  const tot = l.reduce((s, x) => s + (x.gewicht ?? 1), 0)
  return tot ? l.reduce((s, x, i) => s + (c?.[i] ? x.gewicht ?? 1 : 0), 0) / tot : 0
}

function antwoordVan(it: ExamItem, a: Ant): ExamAntwoord {
  const basis = { soort: it.soort, partim: it.partim, punten: it.punten }
  if (it.soort === 'mc') {
    const v = vraagVan(it)
    return { ...basis, blanco: !a.k, juist: !!a.k && !!v?.juisteIds?.includes(a.k) }
  }
  if (it.soort === 'beeld') return { ...basis, blanco: !ingevuld(a.d?.[0]), juist: klopt(it.opgave, a.d?.[0]) }
  if (it.soort === 'reken') {
    const delen = delenVan(it.opgave)
    const max = delen.reduce((s, d) => s + puntenVan(d), 0)
    return { ...basis, aandeel: delen.reduce((s, d, j) => s + (klopt(d, a.d?.[j]) ? puntenVan(d) : 0), 0) / max }
  }
  return { ...basis, aandeel: aandeelOpen(vraagVan(it), a.c) }
}

const sectieVan = (it: ExamItem) => (it.soort === 'beeld' || it.soort === 'reken' ? it.opgave.sectie : SPEC_BY_ID.get(it.kaartId)?.sectie ?? '')
const hoofdstukVan = (it: ExamItem) => (it.soort === 'beeld' || it.soort === 'reken' ? HOOFDSTUK_VAN_SECTIE.get(it.opgave.sectie) ?? 'BL0' : SPEC_BY_ID.get(it.kaartId)?.hoofdstuk ?? 'BL0')

function alsRecord(r: Verslag): ExamRec {
  const antw = r.items.map((it, k) => antwoordVan(it, r.antw[k]))
  const s = score(antw, r.cfg.gis)
  const perHoofdstuk: ExamRec['perHoofdstuk'] = {}
  r.items.forEach((it, k) => {
    const a = antw[k]
    const e = (perHoofdstuk[hoofdstukVan(it)] ??= { punten: 0, max: 0 })
    e.punten += isMc(a.soort) ? (a.juist ? a.punten : 0) : (a.aandeel ?? 0) * a.punten
    e.max += a.punten
  })
  return { ts: r.ts, score: s.op20, maxScore: 20, procent: s.op20 * 5, duurSec: r.duurSec, aantal: r.items.length, perHoofdstuk, config: r.cfg, vragen: r.items.map((it) => (it.soort === 'beeld' || it.soort === 'reken' ? it.opgave.id : it.kaartId)) }
}

function logOpen(ts: number, k: number, it: ExamItem, a: Ant) {
  if (it.soort !== 'open') return
  const spec = SPEC_BY_ID.get(it.kaartId)
  if (!spec) return
  const deel = aandeelOpen(vraagVan(it), a.c)
  const rating = deel >= 0.999 ? 3 : deel >= 0.5 ? 2 : 1
  const sleutel = `${ts}:${k}`
  const bestaat = openLogs.get(sleutel)
  if (bestaat) void bestaat.then((id) => db.logs.update(id, { rating, punten: deel }))
  else openLogs.set(sleutel, db.logs.add(logVan(spec, rating, deel, 0, 'oefenen', new Date())))
}

/** Kaart-id's die je de laatste keer fout had (preset "Mijn fouten"). */
async function laatstFout(): Promise<Set<string>> {
  const logs = await db.logs.where('kaartId').startsWith('bl:').toArray()
  const laatste = new Map<string, number>()
  for (const l of logs.sort((a, b) => a.ts - b.ts)) laatste.set(l.kaartId, l.rating)
  return new Set([...laatste].filter(([, r]) => r === 1).map(([id]) => id))
}

// ---------- invoer tijdens het examen (zonder feedback) ----------

function Opties({ opties, gekozen, kies }: { opties: { sleutel: string | number; tekst: string }[]; gekozen: unknown; kies: (s: string | number | null) => void }) {
  return (
    <ul className="grid gap-2">
      {opties.map((o, i) => (
        <li key={String(o.sleutel)}>
          <button type="button" aria-pressed={gekozen === o.sleutel} className={`btn w-full !justify-start text-left !font-medium ${gekozen === o.sleutel ? '!border-teal-600 bg-teal-50 dark:bg-teal-900/30' : ''}`} onClick={() => kies(gekozen === o.sleutel ? null : o.sleutel)}>
            <span className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold ${gekozen === o.sleutel ? 'bg-teal-600 text-white' : 'bg-slate-100 dark:bg-slate-700'}`}>{String.fromCharCode(65 + i)}</span>
            <span className="min-w-0 flex-1 whitespace-pre-line break-words">{o.tekst}</span>
          </button>
        </li>
      ))}
    </ul>
  )
}

function Alineas({ tekst, className = '' }: { tekst: string; className?: string }) {
  return <div className={`space-y-2 ${className}`}>{tekst.split(/\n\s*\n/).map((p, i) => <p key={i} className="whitespace-pre-line">{p}</p>)}</div>
}

/** Eén deel van een trainer-opgave invullen. `inBeeld`: de aanklikdoelen staan in de tekening. */
function DeelInvoer({ a, g, zet, inBeeld }: { a: Antwoord; g: Json | null | undefined; zet: (g: Json | null) => void; inBeeld: boolean }) {
  if (a.vorm === 'mc') return <Opties opties={a.opties.map((o, i) => ({ sleutel: i, tekst: o.tekst }))} gekozen={g} kies={(s) => zet(s as number | null)} />
  if (a.vorm === 'getal')
    return (
      <label className="flex flex-wrap items-center gap-2 text-sm">
        <span className="sr-only">Antwoord</span>
        <input className="input !w-40" inputMode="decimal" autoComplete="off" value={typeof g === 'string' ? g : ''} onChange={(e) => zet(e.target.value)} placeholder="Antwoord" />
        {a.eenheid && <span className="font-medium text-slate-600 dark:text-slate-300">{a.eenheid}</span>}
        {typeof g === 'string' && g.trim() !== '' && leesGetal(g) === null && <span className="w-full text-xs text-rose-600">Typ een getal (komma of punt).</span>}
      </label>
    )
  if (a.vorm === 'aanklik') {
    if (inBeeld) return <p className="text-sm text-slate-600 dark:text-slate-400">{ingevuld(g) ? 'Je duidde iets aan in de figuur. Klik opnieuw om het te wijzigen.' : 'Klik of tik in de figuur.'}</p>
    return <Opties opties={a.doelen.map((d) => ({ sleutel: d.id, tekst: d.label }))} gekozen={g} kies={(s) => zet(s as string | null)} />
  }
  const v = Array.isArray(g) ? (g as string[]) : a.items.map((x) => x.id)
  const schuif = (i: number, r: -1 | 1) => { const n = [...v]; [n[i], n[i + r]] = [n[i + r], n[i]]; zet(n) }
  return (
    <ol className="space-y-1.5">
      {v.map((id, i) => (
        <li key={id} className="flex items-center gap-2 rounded-xl border border-slate-200 px-2 py-1.5 text-sm dark:border-slate-700">
          <span className="w-5 shrink-0 text-center font-bold text-slate-500">{i + 1}</span>
          <span className="min-w-0 flex-1 break-words">{a.items.find((x) => x.id === id)?.tekst ?? id}</span>
          <button type="button" className="btn !min-h-9 !px-2" aria-label="Omhoog" disabled={i === 0} onClick={() => schuif(i, -1)}><Icoon naam="ChevronUp" size={16} /></button>
          <button type="button" className="btn !min-h-9 !px-2" aria-label="Omlaag" disabled={i === v.length - 1} onClick={() => schuif(i, 1)}><Icoon naam="ChevronDown" size={16} /></button>
        </li>
      ))}
    </ol>
  )
}

/** Tekening van een trainer-opgave; `kies` alleen tijdens het examen bij een aanklikdeel. */
function Tekening({ o, deel, klaar, gekozen, kies }: { o: Opgave; deel: Stap | Opgave; klaar: boolean; gekozen?: string; kies?: (id: string) => void }) {
  if (!deel.beeld) return null
  const ctx: BeeldCtx = { opgave: o, deel, klaar, gekozen, kies }
  return <div className="overflow-x-auto">{TEKEN[o.trainer](deel.beeld, ctx)}</div>
}

function TrainerInvoer({ o, a, zet }: { o: Opgave; a: Ant; zet: (d: (Json | null)[]) => void }) {
  const delen = delenVan(o)
  const meer = delen.length > 1
  const zetDeel = (j: number, g: Json | null) => { const d = [...(a.d ?? delen.map(() => null))]; d[j] = g; zet(d) }
  const hoofd = delen.length - 1
  // zoals OpgaveKaart: bij meerdere stappen staat de tekening van de opgave bovenaan
  return (
    <div className="space-y-5">
      {meer && <Tekening o={o} deel={o} klaar={false} gekozen={typeof a.d?.[hoofd] === 'string' ? (a.d?.[hoofd] as string) : undefined} kies={o.vorm === 'aanklik' && o.beeld ? (id) => zetDeel(hoofd, id) : undefined} />}
      {delen.map((d, j) => {
        const g = a.d?.[j]
        const aanklikInBeeld = d.vorm === 'aanklik' && !!d.beeld
        return (
          <section key={j} className={`space-y-3 ${j > 0 ? 'border-t border-slate-200 pt-4 dark:border-slate-800' : ''}`}>
            {meer && <p className="kicker">{j === delen.length - 1 ? 'Slotvraag' : `Stap ${j + 1} van ${delen.length}`} · {puntenVan(d)} {puntenVan(d) === 1 ? 'punt' : 'punten'}</p>}
            <Alineas tekst={d.vraag} className="font-medium" />
            {!(meer && j === hoofd) && <Tekening o={o} deel={d} klaar={false} gekozen={typeof g === 'string' ? g : undefined} kies={aanklikInBeeld ? (id) => zetDeel(j, id) : undefined} />}
            <DeelInvoer a={d} g={g} zet={(x) => zetDeel(j, x)} inBeeld={aanklikInBeeld} />
          </section>
        )
      })}
    </div>
  )
}

// ---------- rapport per vraag ----------

function Lees({ sectie }: { sectie: string }) {
  if (!sectie) return null
  return <Link className="inline-flex items-center gap-1.5 text-sm font-medium text-teal-700 underline dark:text-teal-400" to={`/bloed/lezen/${sectie}`}><Icoon naam="BookOpen" size={15} />Lees na: {sectieTitel(sectie)}</Link>
}

function TrainerVerslag({ o, a }: { o: Opgave; a: Ant }) {
  const delen = delenVan(o)
  const meer = delen.length > 1
  const gHoofd = a.d?.[delen.length - 1]
  return (
    <div className="space-y-4">
      {meer && <Tekening o={o} deel={o} klaar gekozen={typeof gHoofd === 'string' ? gHoofd : undefined} />}
      {delen.map((d, j) => {
        const g = a.d?.[j]
        const ok = klopt(d, g)
        const fout = ok ? undefined : foutVan(d, g)
        return (
          <section key={j} className="space-y-2">
            <Alineas tekst={d.vraag} className="font-medium" />
            {!(meer && j === delen.length - 1) && <Tekening o={o} deel={d} klaar gekozen={typeof g === 'string' ? g : undefined} />}
            <p className={`text-sm ${ok ? 'text-emerald-700 dark:text-emerald-400' : 'text-rose-700 dark:text-rose-400'}`}><b>{ok ? 'Juist' : 'Fout'}.</b> Jouw antwoord: {tekstVan(d, g)}{!ok && <> · juist antwoord: <b>{juistTekst(d)}</b></>}</p>
            {fout && <p className="flex items-start gap-1.5 text-sm"><Icoon naam="TriangleAlert" size={16} className="mt-0.5 shrink-0" /><span><b>Typische fout:</b> {fout}</span></p>}
            <Alineas tekst={d.uitleg} className="text-sm text-slate-700 dark:text-slate-300" />
          </section>
        )
      })}
      <Lees sectie={o.sectie} />
    </div>
  )
}

function KaartVerslag({ v, a, sectie }: { v: Vraag; a: Ant; sectie: string }) {
  return (
    <div className="space-y-2 text-sm">
      <ul className="space-y-1">
        {v.opties?.map((o, n) => {
          const goed = v.juisteIds!.includes(o.id)
          return <li key={o.id} className={goed ? 'font-semibold text-emerald-700 dark:text-emerald-400' : o.id === a.k ? 'text-rose-700 dark:text-rose-400' : ''}>{goed ? <Icoon naam="Check" size={14} className="inline-block" /> : o.id === a.k ? <Icoon naam="X" size={14} className="inline-block" /> : <span className="inline-block w-3.5" />} {String.fromCharCode(65 + n)}. {o.tekst}</li>
        })}
      </ul>
      {!a.k && <p className="text-slate-500">Blanco gelaten.</p>}
      {a.k && v.hints?.[a.k] && <p className="flex items-start gap-1.5"><Icoon naam="TriangleAlert" size={16} className="mt-0.5 shrink-0" /><span>{v.hints[a.k]}</span></p>}
      {v.uitleg && <Alineas tekst={v.uitleg} className="text-slate-700 dark:text-slate-300" />}
      {v.bloedBlokken && (
        <details className="rounded-xl border border-slate-200 p-2 dark:border-slate-700">
          <summary className="cursor-pointer font-medium">{v.bloedBlokken.titel}</summary>
          <div className="mt-2"><Blokken sectie={v.kaartId} blokken={v.bloedBlokken.blokken} /></div>
        </details>
      )}
      <p className="text-xs text-slate-500">{v.bron}</p>
      <Lees sectie={sectie} />
    </div>
  )
}

// ---------- pagina ----------

const klok = (sec: number) => `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`
const rond = (x: number) => Math.round(x * 100) / 100
const breuk = (x: number) => (Math.abs(x + 1 / 3) < 1e-9 ? '−1/3' : Math.abs(x + 1 / 4) < 1e-9 ? '−1/4' : nl(x, 3))

export default function BloedExamen() {
  const [inst, setInst, instKlaar] = useBloedInstellingen()
  const [cfg, setCfg] = useState<BloedExamenConfig | null>(null)
  const [lopend, setLopend] = useState<Lopend | null>(null)
  const [geladen, setGeladen] = useState(false)
  const [verslag, setVerslag] = useState<Verslag | null>(laatsteVerslag)
  const [rest, setRest] = useState(0)
  const [alleenFout, setAlleenFout] = useState(false)
  const [melding, setMelding] = useState('')
  const lopendRef = useRef<Lopend | null>(null)

  // een lopend examen ophalen
  useEffect(() => {
    void db.kv.get(SLEUTEL.examen).then((r) => {
      const l = r?.value as Lopend | undefined
      if (l?.items?.length && !ingediend.has(l.start)) {
        setLopend(l)
        setRest(Math.ceil((l.einde - Date.now()) / 1000))
      }
      setGeladen(true)
    })
  }, [])
  useEffect(() => {
    if (instKlaar && !cfg) setCfg({ vak: 'bloedsomloop', preset: 'echt', deel: 'fysiologie', aantalMc: STANDAARD_MC, duurMin: geldigeMinuten(inst.examenMinuten), gis: inst.gis ?? GIS_STANDAARD })
  }, [instKlaar])
  // elke wijziging bewaren
  useEffect(() => {
    lopendRef.current = lopend
    if (lopend && !ingediend.has(lopend.start)) void db.kv.put({ key: SLEUTEL.examen, value: lopend })
  }, [lopend])

  const toon = (r: Verslag | null) => {
    laatsteVerslag = r
    setVerslag(r)
  }

  const indienen = async (l: Lopend) => {
    if (ingediend.has(l.start)) return
    ingediend.add(l.start)
    await db.kv.delete(SLEUTEL.examen)
    setLopend(null)
    const r: Verslag = { cfg: l.cfg, items: l.items, antw: l.antw, ts: Date.now(), duurSec: Math.min(l.cfg.duurMin * 60, Math.round((Date.now() - l.start) / 1000)), examenId: null }
    toon(r)
    window.scrollTo(0, 0)
    const id = await db.examens.add(alsRecord(r))
    toon({ ...(laatsteVerslag ?? r), examenId: id })
    // ingevulde meerkeuze- en trainervragen loggen (geen FSRS); open vragen bij het afvinken
    const nu = new Date()
    for (const [k, it] of l.items.entries()) {
      const a = l.antw[k]
      if (it.soort === 'mc' && a.k) {
        const spec = SPEC_BY_ID.get(it.kaartId)
        const ok = !!vraagVan(it)?.juisteIds?.includes(a.k)
        if (spec) await db.logs.add(logVan(spec, ok ? 3 : 1, ok ? 1 : 0, 0, 'oefenen', nu, a.k))
      } else if (it.soort === 'beeld' || it.soort === 'reken') {
        const delen = delenVan(it.opgave)
        if (!delen.some((d, j) => ingevuld(a.d?.[j]))) continue
        const x = antwoordVan(it, a)
        const deel = x.aandeel ?? (x.juist ? 1 : 0)
        const fouten = delen.flatMap((d, j) => { const f = klopt(d, a.d?.[j]) ? undefined : foutVan(d, a.d?.[j]); return f ? [f] : [] })
        const hoofd = it.opgave
        await logTrainer(hoofd, deel, deel >= 0.999 ? 3 : deel >= 0.5 ? 2 : 1, 'oefenen', gegevenVan(hoofd, fouten, a.d?.[delen.length - 1]), 0, nu)
      }
    }
  }

  useEffect(() => {
    if (!lopend) return
    const t = setInterval(() => setRest(Math.ceil((lopend.einde - Date.now()) / 1000)), 1000)
    return () => clearInterval(t)
  }, [lopend?.start])
  useEffect(() => {
    if (lopendRef.current && rest <= 0) void indienen(lopendRef.current)
  }, [rest])

  const begin = async () => {
    if (!cfg) return
    setMelding('')
    const fouten = cfg.preset === 'fouten' ? await laatstFout() : undefined
    const items = bouwExamen(cfg, bronnen(fouten), mulberry32(Date.now() & 0x7fffffff))
    if (!items.length) {
      setMelding(cfg.preset === 'fouten' ? 'Je hebt nog geen fouten die in een proefexamen passen. Oefen eerst of kies een andere vorm.' : 'Er zijn nog geen vragen voor deze keuze.')
      return
    }
    const nu = Date.now()
    toon(null)
    setRest(cfg.duurMin * 60)
    setLopend({ cfg, items, antw: items.map(() => ({})), vlag: items.map(() => false), i: 0, start: nu, einde: nu + cfg.duurMin * 60_000 })
    window.scrollTo(0, 0)
  }

  if (!geladen || !cfg) return <p>Laden…</p>

  // ---------- tijdens het examen ----------
  if (lopend) {
    const { items, antw, i } = lopend
    const it = items[i]
    const a = antw[i]
    const zet = (p: Partial<Ant>) => setLopend((l) => (l ? { ...l, antw: l.antw.map((x, k) => (k === l.i ? { ...x, ...p } : x)) } : l))
    const naar = (k: number) => { setLopend((l) => (l ? { ...l, i: k } : l)); window.scrollTo(0, 0) }
    const gedaan = (k: number) => { const x = antw[k]; return !!x.k || !!x.t?.trim() || (x.d ?? []).some(ingevuld) }
    const blanco = items.filter((x, k) => isMc(x.soort) && !gedaan(k)).length
    const v = vraagVan(it)
    let inhoud: ReactNode = null
    if (it.soort === 'mc' && v) inhoud = <><Alineas tekst={v.prompt} className="text-lg font-semibold" /><Opties opties={(v.opties ?? []).map((o) => ({ sleutel: o.id, tekst: o.tekst }))} gekozen={a.k} kies={(s) => zet({ k: s as string | null })} /></>
    else if (it.soort === 'beeld' || it.soort === 'reken') inhoud = <TrainerInvoer o={it.opgave} a={a} zet={(d) => zet({ d })} />
    else if (it.soort === 'open' && v)
      inhoud = (
        <>
          <Alineas tekst={v.prompt} className="text-lg font-semibold" />
          <p className="text-sm text-slate-600 dark:text-slate-400">Werk uit op papier, zoals op het examen (tekeningen ook). Noteer hieronder eventueel trefwoorden. Na het indienen vink je zelf af wat erop stond.</p>
          <textarea className="input min-h-32" value={a.t ?? ''} onChange={(e) => zet({ t: e.target.value })} placeholder="Trefwoorden (mag leeg blijven)…" />
        </>
      )
    const soortLabel = it.soort === 'mc' ? 'Meerkeuze' : it.soort === 'beeld' ? 'Beeldvraag' : it.soort === 'reken' ? `Open rekenvraag · ${it.punten} punten` : `Open vraag · ${it.punten} punten`
    return (
      <div className="space-y-4">
        <div className="sticky top-14 z-10 -mx-4 flex items-center justify-between gap-2 border-b border-slate-200 bg-slate-50/95 px-4 py-2 backdrop-blur md:top-0 dark:border-slate-700 dark:bg-slate-900/95">
          <span className="text-sm">Vraag {i + 1} / {items.length}</span>
          <span className={`font-mono text-lg tabular-nums ${rest < 300 ? 'text-rose-600' : ''}`} aria-label="Resterende tijd">{klok(Math.max(0, rest))}</span>
          <button className="btn !py-1" onClick={() => { if (confirm(`Examen nu indienen?${blanco ? ` Nog ${blanco} meerkeuzevragen blanco.` : ''}`)) void indienen(lopend) }}>Indienen</button>
        </div>
        <div className="flex flex-wrap gap-1">
          {items.map((x, k) => (
            <button key={k} onClick={() => naar(k)} aria-label={`Vraag ${k + 1}`} className={`h-8 w-8 rounded text-xs ${k === i ? 'bg-teal-700 text-white' : gedaan(k) ? 'bg-teal-200 dark:bg-teal-900' : 'bg-slate-200 dark:bg-slate-700'} ${lopend.vlag[k] ? 'ring-2 ring-amber-500' : ''} ${isMc(x.soort) ? '' : 'font-bold'}`}>{k + 1}</button>
          ))}
        </div>
        <p className="text-xs text-slate-500"><b>{PARTIM_LABEL[it.partim]}</b> · {soortLabel}{isMc(it.soort) && <> · juist +{nl(lopend.cfg.gis.juist)}, fout {breuk(lopend.cfg.gis.fout)}, blanco {nl(lopend.cfg.gis.blanco)}</>}</p>
        <div className="card space-y-4">{inhoud ?? <p className="text-sm text-slate-500">Deze vraag kon niet geladen worden.</p>}</div>
        <div className="flex flex-wrap gap-2 pb-14">
          <button className="btn" disabled={i === 0} onClick={() => naar(i - 1)}>Vorige</button>
          <button className="btn btn-primary" disabled={i === items.length - 1} onClick={() => naar(i + 1)}>Volgende<Icoon naam="ArrowRight" size={16} /></button>
          <button className="btn" onClick={() => setLopend((l) => (l ? { ...l, vlag: l.vlag.map((x, k) => (k === i ? !x : x)) } : l))}><Icoon naam="Flag" size={15} />{lopend.vlag[i] ? 'Vlag weg' : 'Markeer'}</button>
          {isMc(it.soort) && <button className="btn" onClick={() => zet({ k: null, d: undefined })}>Blanco laten</button>}
        </div>
      </div>
    )
  }

  // ---------- rapport ----------
  if (verslag) {
    const { items, antw } = verslag
    const lijst = items.map((it, k) => antwoordVan(it, antw[k]))
    const s = score(lijst, verslag.cfg.gis)
    const fout = (k: number) => (isMc(lijst[k].soort) ? !lijst[k].juist : (lijst[k].aandeel ?? 0) < 1)
    const vink = (k: number, n: number) => {
      const nieuw = antw.map((x, j) => (j === k ? { ...x, c: (x.c ?? (vraagVan(items[k])?.checklist ?? []).map(() => false)).map((c, m) => (m === n ? !c : c)) } : x))
      const r = { ...verslag, antw: nieuw }
      toon(r)
      logOpen(r.ts, k, items[k], nieuw[k])
      if (r.examenId != null) { const { score: sc, procent, perHoofdstuk } = alsRecord(r); void db.examens.update(r.examenId, { score: sc, procent, perHoofdstuk }) }
    }
    const herhaal = items.flatMap((it, k): Vraag[] => {
      if (!fout(k)) return []
      const v = vraagVan(it)
      if (v) return [v]
      const h = hoofdstukVan(it)
      return [{ lees: { sectie: sectieVan(it), basis: '/bloed' }, hoofdstuk: h, hoofdstukLabel: `${h.replace('BL', 'H')}${deelVan(h) ? ` · ${deelVan(h)!.deel}` : ''}` } as Vraag]
    })
    return (
      <div className="space-y-4">
        <PaginaTitel>Examenrapport</PaginaTitel>
        <div className="card space-y-1 text-center">
          <p className="text-4xl font-bold tabular-nums">{nl(s.op20, 1)} / 20</p>
          <p className="text-sm text-slate-500">Schatting. De echte puntentelling en giscorrectie zijn niet bekend. {s.open.max > 0 && 'Vink bij elke open vraag hieronder af wat je had: de score past zich aan.'}</p>
        </div>
        <div className="card space-y-1 text-sm">
          {s.mc.max > 0 && <p className="flex justify-between gap-3"><span>Meerkeuze en beeldvragen <span className="text-slate-500">· {s.mc.juist} juist, {s.mc.fout} fout, {s.mc.blanco} blanco</span></span><b className="tabular-nums">{nl(s.mc.punten)} / {nl(s.mc.max)}</b></p>}
          {s.open.max > 0 && <p className="flex justify-between gap-3"><span>Open vragen <span className="text-slate-500">· zelf nagekeken</span></span><b className="tabular-nums">{nl(s.open.punten)} / {s.open.max}</b></p>}
          <div className="border-t border-slate-200 pt-1 dark:border-slate-700">
            {PARTIMS.filter((p) => s.perPartim[p]).map((p) => <p key={p} className="flex justify-between gap-3 text-slate-600 dark:text-slate-400"><span>{PARTIM_LABEL[p]}</span><span className="tabular-nums">{nl(s.perPartim[p]!.punten)} / {s.perPartim[p]!.max}</span></p>)}
          </div>
          <p className="pt-1 text-xs text-slate-500">Giscorrectie: juist +{nl(verslag.cfg.gis.juist)}, fout {breuk(verslag.cfg.gis.fout)}, blanco {nl(verslag.cfg.gis.blanco)}; open vragen elk {items.find((x) => !isMc(x.soort))?.punten ?? 5} punten. Allemaal schattingen.</p>
        </div>
        <HerhaalVideos vragen={herhaal} />
        <div className="flex flex-wrap items-center gap-2">
          <button className="btn btn-primary" onClick={() => toon(null)}>Nieuw examen</button>
          <Link className="btn" to="/bloed/rapport">Naar rapport</Link>
          <label className="flex items-center gap-1 text-sm"><input type="checkbox" checked={alleenFout} onChange={(e) => setAlleenFout(e.target.checked)} />Alleen onvolledig, fout of blanco</label>
        </div>
        <ol className="space-y-4">
          {items.map((it, k) => {
            if (alleenFout && !fout(k)) return null
            const x = lijst[k]
            const v = vraagVan(it)
            const rand = !isMc(x.soort) ? 'border-l-teal-500' : x.blanco ? 'border-l-slate-400' : x.juist ? 'border-l-emerald-500' : 'border-l-rose-500'
            return (
              <li key={k} className={`card space-y-3 border-l-4 ${rand}`}>
                <p className="text-xs text-slate-500">{k + 1}. {PARTIM_LABEL[it.partim]} · {it.soort === 'mc' ? v?.typeLabel ?? 'Meerkeuze' : it.soort === 'beeld' ? 'Beeldvraag (trainer)' : it.soort === 'reken' ? `Rekenvraag: ${nl((x.aandeel ?? 0) * x.punten)} / ${x.punten}` : `Open vraag: ${nl((x.aandeel ?? 0) * x.punten)} / ${x.punten}`}</p>
                {it.soort === 'mc' && v && <><Alineas tekst={v.prompt} className="font-medium" /><KaartVerslag v={v} a={antw[k]} sectie={sectieVan(it)} /></>}
                {(it.soort === 'beeld' || it.soort === 'reken') && <TrainerVerslag o={it.opgave} a={antw[k]} />}
                {it.soort === 'open' && v && (
                  <div className="space-y-2 text-sm">
                    <Alineas tekst={v.prompt} className="text-base font-medium" />
                    {antw[k].t?.trim() && <p className="whitespace-pre-line text-slate-500">Jouw notities: {antw[k].t}</p>}
                    {v.bloedBlokken && <div className="rounded-xl border border-slate-200 p-3 dark:border-slate-700"><p className="mb-1 font-semibold">{v.bloedBlokken.titel}</p><Blokken sectie={v.kaartId} blokken={v.bloedBlokken.blokken} /></div>}
                    <p className="font-medium">Vink aan wat je had:</p>
                    {(v.checklist ?? []).map((c, n) => (
                      <label key={c.label} className="flex items-start gap-2"><input type="checkbox" className="mt-1" checked={!!antw[k].c?.[n]} onChange={() => vink(k, n)} /><span>{c.tekst}</span></label>
                    ))}
                    <p className="text-xs text-slate-500">{v.bron}</p>
                    <Lees sectie={sectieVan(it)} />
                  </div>
                )}
              </li>
            )
          })}
        </ol>
      </div>
    )
  }

  // ---------- keuze ----------
  const zetCfg = (p: Partial<BloedExamenConfig>) => setCfg({ ...cfg, ...p })
  const presets: Preset[] = ['echt', 'mc', 'open', 'deel', 'fouten']
  return (
    <div className="space-y-4">
      <PaginaTitel>Proefexamen MFP bloedsomloop</PaginaTitel>
      <div className="card space-y-2 text-sm">
        <p><b>Zoals het echte examen (2022–2026):</b> ± 30 meerkeuzevragen met 4 opties (fysiologie 67 %, morfologie 17 %, bloed en hemostase 16 %), waarvan ± 8 beeldvragen uit de trainers (ECG, Wiggers en PV-lus, functiecurve, hart en vaten), en 3 open vragen: fysiologie (functiecurves, PV-lus, Starling), biofysica (een rekenprobleem in stappen; formularium toegelaten) en morfologie (een gebied beschrijven).</p>
        <p className="text-slate-500">Geen feedback tijdens het examen; daarna een rapport per vraag. Onvolledige of betwiste oude vragen komen er nooit in. Puntentelling, giscorrectie en duur zijn niet bekend: de instellingen hieronder zijn <b>schattingen</b>.</p>
      </div>
      <div role="radiogroup" aria-label="Soort examen" className="flex flex-wrap gap-2">
        {presets.map((p) => <button key={p} type="button" role="radio" aria-checked={cfg.preset === p} className={`btn ${cfg.preset === p ? 'btn-primary' : ''}`} onClick={() => zetCfg({ preset: p })}>{PRESET_LABEL[p]}</button>)}
      </div>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {cfg.preset === 'deel' && (
          <label className="text-sm">Deel<select className="input mt-1" value={cfg.deel} onChange={(e) => zetCfg({ deel: e.target.value as Partim })}>{PARTIMS.map((p) => <option key={p} value={p}>{PARTIM_LABEL[p]}</option>)}</select></label>
        )}
        {cfg.preset !== 'open' && <label className="text-sm">Meerkeuzevragen<input type="number" min={1} max={80} className="input mt-1" value={cfg.aantalMc} onChange={(e) => zetCfg({ aantalMc: Math.min(80, Math.max(1, Number(e.target.value) || STANDAARD_MC)) })} /></label>}
        <MinutenVeld waarde={cfg.duurMin} zet={(m) => { zetCfg({ duurMin: m }); setInst({ examenMinuten: m }) }} />
      </div>
      <fieldset className="card space-y-2 text-sm">
        <legend className="px-1 font-semibold">Giscorrectie (schatting)</legend>
        <div className="grid grid-cols-3 gap-2">
          {(['juist', 'fout', 'blanco'] as const).map((k) => (
            <label key={k} className="text-sm capitalize">{k}
              <input type="number" step="any" className="input mt-1" value={rond(cfg.gis[k])} onChange={(e) => { const x = Number(e.target.value.replace(',', '.')); if (Number.isFinite(x)) { const gis = { ...cfg.gis, [k]: x }; zetCfg({ gis }); setInst({ gis }) } }} />
            </label>
          ))}
        </div>
        <button type="button" className="btn !min-h-8 !text-xs" onClick={() => { zetCfg({ gis: GIS_STANDAARD }); setInst({ gis: GIS_STANDAARD }) }}>Standaard (+1 / −1/3 / 0)</button>
      </fieldset>
      {melding && <p className="card text-sm text-amber-800 dark:text-amber-200">{melding}</p>}
      <button className="btn btn-primary !px-8 !py-3" onClick={() => void begin()}><Icoon naam="CirclePlay" size={16} />Start examen</button>
    </div>
  )
}

const MIN_MINUTEN = 15
const MAX_MINUTEN = 600
/** Een bewaarde duur onder het minimum (een half getypt getal van vroeger) wordt weer de standaard van 180 minuten. */
const geldigeMinuten = (m: number | undefined) => (m && m >= MIN_MINUTEN ? Math.min(MAX_MINUTEN, Math.round(m)) : 180)

/** Duur van het proefexamen: vrij typen, pas bij het verlaten van het veld (of Enter) begrensd en bewaard. */
function MinutenVeld({ waarde, zet }: { waarde: number; zet: (m: number) => void }) {
  const [tekst, setTekst] = useState(String(waarde))
  useEffect(() => setTekst(String(waarde)), [waarde])
  const bevestig = () => {
    const n = Number(tekst)
    const m = Number.isFinite(n) && n > 0 ? Math.min(MAX_MINUTEN, Math.max(MIN_MINUTEN, Math.round(n))) : waarde
    setTekst(String(m))
    if (m !== waarde) zet(m)
  }
  return (
    <label className="text-sm">Minuten (schatting)
      <input type="number" inputMode="numeric" min={MIN_MINUTEN} max={MAX_MINUTEN} className="input mt-1" value={tekst} onChange={(e) => setTekst(e.target.value)} onBlur={bevestig} onKeyDown={(e) => { if (e.key === 'Enter') bevestig() }} />
      <span className="mt-1 block text-xs text-slate-500">{MIN_MINUTEN}–{MAX_MINUTEN} minuten</span>
    </label>
  )
}
