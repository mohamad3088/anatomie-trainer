import Icoon from '../../../components/Icoon'
import { PaginaTitel } from '../../../components/Pagina'
import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import HerhaalVideos from '../../../components/HerhaalVideos'
import { Feedback, VraagInvoer, gegevenTekst, leegInvoer, naarInvoer, type InvoerState } from '../../../components/VraagRunner'
import { db, type ExamRec } from '../../../lib/db'
import { beoordeel, mulberry32, type Vraag } from '../../../lib/questions'
import { logVan } from '../../../lib/srs'
import { useApp } from '../../../state'
import { AANTAL, DEELPUNTEN_UITLEG, DEEL_LABEL, VERDELINGEN, bouwNefroExamen, score, type Antwoord, type Deel, type NefroExamenConfig, type Verdeling } from '../examen'
import { LEERSTOF, kort, nummer } from '../inhoud'
import { SPEC_BY_ID, kaartIdVan, maakNefroVraag } from '../kaarten'
import { useNefroInstellingen } from '../opslag'
import Beeld from '../ui/Beeld'

type Item = { deel: Deel; vraag: Vraag }
type Uitslag = Item & { st: InvoerState; juist: boolean; blanco: boolean }
type Verslag = { u: Uitslag[]; cfg: NefroExamenConfig; ts: number; examenId: number | null; duurSec: number }

// zo blijft het rapport staan als je via "Lees dit na" even naar de tekst gaat
let laatsteVerslag: Verslag | null = null

const rond = (x: number) => Math.round(x * 100) / 100
const aandeel = (u: Uitslag) => (u.vraag.checklist?.length ? u.st.check.filter(Boolean).length / u.vraag.checklist.length : 0)
const antwoorden = (u: Uitslag[]): Antwoord[] => u.map((x) => ({ deel: x.deel, juist: x.juist, blanco: x.blanco, aandeel: x.deel === 'open' ? aandeel(x) : undefined }))

function alsRecord(r: Verslag): ExamRec {
  const s = score(antwoorden(r.u), r.cfg.verdeling)
  const perHoofdstuk: ExamRec['perHoofdstuk'] = {}
  for (const x of r.u) {
    const e = (perHoofdstuk[x.vraag.hoofdstuk] ??= { punten: 0, max: 0 })
    e.punten += x.deel === 'open' ? aandeel(x) : x.juist ? 1 : 0
    e.max += 1
  }
  return { ts: r.ts, score: s.totaal, maxScore: 20, procent: s.totaal * 5, duurSec: r.duurSec, aantal: r.u.length, perHoofdstuk, config: r.cfg, vragen: r.u.map((x) => x.vraag.kaartId) }
}

export default function NefroExamen() {
  const { ctx } = useApp()
  const [inst, setInst, instKlaar] = useNefroInstellingen()
  const [cfg, setCfg] = useState<NefroExamenConfig>(() => ({ vak: 'nefro', verdeling: '2026', duurMin: 120, hoofdstukken: LEERSTOF.map((h) => nummer(h.id)) }))
  const [verslag, setVerslag] = useState<Verslag | null>(laatsteVerslag)
  const [items, setItems] = useState<Item[] | null>(null)
  const [antw, setAntw] = useState<InvoerState[]>([])
  const [vlag, setVlag] = useState<boolean[]>([])
  const [i, setI] = useState(0)
  const [rest, setRest] = useState(0)
  const [alleenFout, setAlleenFout] = useState(false)
  const start = useRef(0)
  const einde = useRef(0)

  useEffect(() => {
    if (instKlaar) setCfg((c) => ({ ...c, duurMin: inst.examenMinuten }))
  }, [instKlaar])

  const toon = (r: Verslag | null) => {
    laatsteVerslag = r
    setVerslag(r)
  }

  const indienen = async (lijst: Item[], a: InvoerState[]) => {
    const u: Uitslag[] = lijst.map((q, k) => {
      if (q.deel === 'open') return { ...q, st: a[k], juist: false, blanco: false }
      const b = beoordeel(q.vraag, naarInvoer(q.vraag, a[k]))
      return { ...q, st: a[k], juist: b.oordeel === 'juist', blanco: !!b.blanco }
    })
    const r: Verslag = { u, cfg, ts: Date.now(), examenId: null, duurSec: Math.round((Date.now() - start.current) / 1000) }
    toon(r)
    setItems(null)
    window.scrollTo(0, 0)
    const id = await db.examens.add(alsRecord(r))
    toon({ ...(laatsteVerslag ?? r), examenId: id })
    const nu = new Date()
    await db.logs.bulkAdd(
      u.filter((x) => x.deel !== 'open' && !x.blanco).map((x) => logVan(SPEC_BY_ID.get(x.vraag.kaartId)!, x.juist ? 3 : 1, x.juist ? 1 : 0, 0, 'oefenen', nu)),
    )
  }

  /** Tekenvraag zelf nakijken: de score in het rapport en in de geschiedenis volgt mee. */
  const vink = (k: number, n: number) => {
    if (!verslag) return
    const u = verslag.u.map((x, j) => (j === k ? { ...x, st: { ...x.st, check: x.st.check.map((c, m) => (m === n ? !c : c)) } } : x))
    const r = { ...verslag, u }
    toon(r)
    if (r.examenId != null) {
      const { score: s, procent, perHoofdstuk } = alsRecord(r)
      void db.examens.update(r.examenId, { score: s, procent, perHoofdstuk })
    }
  }

  const begin = () => {
    const rng = mulberry32(Date.now() & 0xffffff)
    const lijst: Item[] = bouwNefroExamen(cfg, rng).map(({ deel, vraag }) => ({ deel, vraag: maakNefroVraag(SPEC_BY_ID.get(kaartIdVan(vraag))!, { rng })! }))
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
    const gedaan = (a: InvoerState) => !!a.keuze || !!a.tekst.trim()
    const open = antw.filter((a, k) => items[k].deel !== 'open' && !gedaan(a)).length
    return (
      <div className="space-y-4">
        <div className="sticky top-14 z-10 -mx-4 flex items-center justify-between gap-2 border-b border-slate-200 bg-slate-50/95 px-4 py-2 backdrop-blur md:top-0 dark:border-slate-700 dark:bg-slate-900/95">
          <span className="text-sm">Vraag {i + 1} / {items.length}</span>
          <span className={`font-mono text-lg ${rest < 300 ? 'text-rose-600' : ''}`}>{Math.floor(sec / 60)}:{String(sec % 60).padStart(2, '0')}</span>
          <button className="btn !py-1" onClick={() => { if (confirm(`Examen nu indienen?${open ? ` Nog ${open} vragen blanco.` : ''}`)) void indienen(items, antw) }}>Indienen</button>
        </div>
        <div className="flex flex-wrap gap-1">
          {items.map((_q, k) => (
            <button key={k} onClick={() => setI(k)} aria-label={`Vraag ${k + 1}`} className={`h-8 w-8 rounded text-xs ${k === i ? 'bg-teal-700 text-white' : gedaan(antw[k]) ? 'bg-teal-200 dark:bg-teal-900' : 'bg-slate-200 dark:bg-slate-700'} ${vlag[k] ? 'ring-2 ring-amber-500' : ''}`}>{k + 1}</button>
          ))}
        </div>
        <p className="text-xs text-slate-500"><b>{DEEL_LABEL[deel]}</b> · {DEELPUNTEN_UITLEG[deel]}</p>
        <h2 className="whitespace-pre-line break-words text-lg font-semibold">{v.prompt}</h2>
        {v.nefroBeeld && <Beeld key={v.kaartId} beeld={v.nefroBeeld} />}
        {deel === 'open' ? (
          <div className="space-y-2">
            <p className="text-sm text-slate-600 dark:text-slate-400">Teken op papier, zoals op het examen. Noteer hieronder eventueel de onderdelen die je benoemde. Na het indienen vink je zelf af wat erop stond.</p>
            <textarea className="input min-h-32" value={antw[i].tekst} onChange={(e) => set({ tekst: e.target.value })} placeholder="Onderdelen op je tekening…" />
          </div>
        ) : (
          <VraagInvoer vraag={v} st={antw[i]} set={set} />
        )}
        <div className="flex flex-wrap gap-2 pb-14">
          <button className="btn" disabled={i === 0} onClick={() => setI(i - 1)}>← Vorige</button>
          <button className="btn btn-primary" disabled={i === items.length - 1} onClick={() => setI(i + 1)}>Volgende →</button>
          <button className="btn" onClick={() => setVlag((f) => f.map((x, k) => (k === i ? !x : x)))}><Icoon naam="Flag" size={15} />{vlag[i] ? 'Vlag weg' : 'Markeer'}</button>
          {deel !== 'open' && <button className="btn" onClick={() => set({ keuze: null })}>Blanco laten</button>}
        </div>
      </div>
    )
  }

  if (verslag) {
    const { u } = verslag
    const s = score(antwoorden(u), verslag.cfg.verdeling)
    const jf = u.filter((x) => x.deel === 'juistfout')
    const jfJuist = jf.filter((x) => x.juist).length
    const jfBlanco = jf.filter((x) => x.blanco).length
    const jfFout = jf.length - jfJuist - jfBlanco
    const fout = (x: Uitslag) => (x.deel === 'open' ? aandeel(x) < 1 : !x.juist)
    const perHoofdstuk = new Map<number, { juist: number; n: number }>()
    for (const x of u) {
      if (x.deel === 'open') continue
      const h = nummer(x.vraag.hoofdstuk)
      const e = perHoofdstuk.get(h) ?? { juist: 0, n: 0 }
      e.n++
      if (x.juist) e.juist++
      perHoofdstuk.set(h, e)
    }
    const rij = (naam: string, punten: number, max: number, extra?: string) => (
      <p className="flex justify-between gap-3"><span>{naam}{extra && <span className="text-slate-500"> · {extra}</span>}</span><b className="shrink-0 tabular-nums">{punten} / {max}</b></p>
    )
    const aantalJuist = (d: Deel[]) => { const l = u.filter((x) => d.includes(x.deel)); return `${l.filter((x) => x.juist).length} van ${l.length} juist` }
    return (
      <div className="space-y-4">
        <PaginaTitel>Examenrapport</PaginaTitel>
        <div className="card space-y-1 text-center">
          <p className="text-4xl font-bold">{s.totaal} / 20</p>
          {u.some((x) => x.deel === 'open') && <p className="text-sm text-slate-500">Vink bij de tekenvraag hieronder af wat op je tekening stond: de score past zich aan.</p>}
        </div>
        <div className="card space-y-1 text-sm">
          {s.max.open > 0 && rij('Open tekenvraag', s.open, s.max.open, 'zelf nagekeken')}
          {s.max.juistfout > 0 && rij('Juist of fout', s.juistfout, s.max.juistfout, `${jfJuist} juist, ${jfFout} fout, ${jfBlanco} blanco`)}
          {s.max.beeld > 0 && rij('Beeldvragen', s.beeld, s.max.beeld, aantalJuist(['beeld']))}
          {s.max.casus > 0 && rij('Grote en kleine casussen', s.casus, s.max.casus, aantalJuist(['groot', 'klein']))}
        </div>
        {jf.length > 0 && (
          <div className="card text-sm">
            <h2 className="mb-1 font-semibold">Gokken of blanco laten?</h2>
            <p>Bij juist/fout levert blind gokken gemiddeld niets op: antwoord zodra je meer dan 50 % zeker bent. Bij de beeldvragen en casussen laat je niets open.</p>
            <p className="mt-1">Je hebt {jfJuist} {jfJuist === 1 ? 'stelling' : 'stellingen'} juist en {jfFout} fout: netto {Math.max(0, jfJuist - jfFout)} van {jf.length}.</p>
          </div>
        )}
        <div className="card text-sm">
          <h2 className="mb-1 font-semibold">Per hoofdstuk</h2>
          {[...perHoofdstuk].sort((a, b) => a[0] - b[0]).map(([h, e]) => <p key={h} className="flex justify-between gap-2"><span>H{h} {LEERSTOF.find((x) => nummer(x.id) === h)?.titel}</span><span className="shrink-0 tabular-nums">{e.juist} / {e.n}</span></p>)}
        </div>
        <HerhaalVideos vragen={u.filter(fout).map((x) => x.vraag)} />
        <div className="flex flex-wrap items-center gap-2">
          <button className="btn btn-primary" onClick={() => toon(null)}>Nieuw examen</button>
          <Link className="btn" to="/nefro/rapport">Naar rapport</Link>
          <label className="flex items-center gap-1 text-sm"><input type="checkbox" checked={alleenFout} onChange={(e) => setAlleenFout(e.target.checked)} />Alleen fout of blanco</label>
        </div>
        <ol className="space-y-4">
          {u.map((x, k) =>
            alleenFout && !fout(x) ? null : (
              <li key={k} className={`card space-y-2 border-l-4 ${x.deel === 'open' ? 'border-l-teal-500' : x.blanco ? 'border-l-slate-400' : x.juist ? 'border-l-emerald-500' : 'border-l-rose-500'}`}>
                <p className="whitespace-pre-line font-medium">{k + 1}. {x.vraag.prompt} <span className="text-sm font-normal text-slate-500">({DEEL_LABEL[x.deel]})</span></p>
                {x.vraag.nefroBeeld && <Beeld beeld={x.vraag.nefroBeeld} zonderMaskers />}
                {x.deel === 'open' ? (
                  <div className="space-y-1 text-sm">
                    {x.st.tekst.trim() && <p className="whitespace-pre-line text-slate-500">Jouw notities: {x.st.tekst}</p>}
                    <p className="font-medium">Vink aan wat op je tekening stond ({x.st.check.filter(Boolean).length} van {x.vraag.checklist!.length}, {rond(aandeel(x) * s.max.open)} / {s.max.open}):</p>
                    {x.vraag.checklist!.map((c, n) => (
                      <label key={c.label} className="flex items-start gap-2"><input type="checkbox" className="mt-1" checked={x.st.check[n]} onChange={() => vink(k, n)} /><span>{c.tekst}</span></label>
                    ))}
                    <p><Link className="font-medium text-teal-700 underline dark:text-teal-400" to={`/nefro/lezen/${x.vraag.lees!.sectie}`}>Lees dit na →</Link></p>
                  </div>
                ) : (
                  <>
                    <ul className="text-sm">
                      {x.vraag.opties!.map((o, n) => {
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

  const v = VERDELINGEN[cfg.verdeling]
  return (
    <div className="space-y-4">
      <PaginaTitel>Proefexamen nier en urinewegen</PaginaTitel>
      <div className="card text-sm">
        <ul className="space-y-1">
          <li>{AANTAL.open} open tekenvraag (H1), zelf na te kijken: <b>{v.open} / 20</b></li>
          <li>{AANTAL.juistfout} juist/fout, met giscorrectie (+1 / −1, niet onder nul): <b>{v.juistfout} / 20</b></li>
          <li>{AANTAL.beeld} beeldvragen: <b>{v.beeld} / 20</b></li>
          <li>1 grote casus van {AANTAL.groot} vragen en {AANTAL.klein} kleine casussen of meerkeuzevragen: <b>{v.casus} / 20</b></li>
        </ul>
        <p className="mt-2 text-slate-500">Rekenmachine toegelaten. Normaalwaarden van pH, HCO₃⁻, pCO₂, Na⁺, K⁺, osmolaliteit en anion gap moet je kennen. Feedback pas na het indienen.</p>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="text-sm">Puntenverdeling<select className="input mt-1" value={cfg.verdeling} onChange={(e) => setCfg({ ...cfg, verdeling: e.target.value as Verdeling })}><option value="2026">Zoals januari 2026 (tekenvraag 1/20)</option><option value="2025">Zoals 2025 (tekenvraag 2/20)</option></select></label>
        <label className="text-sm">Minuten<input type="number" min={5} className="input mt-1" value={cfg.duurMin} onChange={(e) => { const m = Math.max(1, Number(e.target.value) || 120); setCfg({ ...cfg, duurMin: m }); setInst({ examenMinuten: m }) }} /></label>
      </div>
      <p className="text-xs text-slate-500">De echte duur van het examen is niet gekend; pas de minuten aan als je die weet.</p>
      <details className="card">
        <summary className="cursor-pointer font-semibold">Hoofdstukken</summary>
        <div className="mt-2 flex flex-wrap gap-2 text-sm">
          {LEERSTOF.map((h) => (
            <label key={h.id} className="flex items-center gap-1" title={h.titel}><input type="checkbox" checked={cfg.hoofdstukken.includes(nummer(h.id))} onChange={(e) => setCfg({ ...cfg, hoofdstukken: e.target.checked ? [...cfg.hoofdstukken, nummer(h.id)] : cfg.hoofdstukken.filter((x) => x !== nummer(h.id)) })} />{kort(h.id)}</label>
          ))}
        </div>
      </details>
      <button className="btn btn-primary !px-8 !py-3" disabled={!cfg.hoofdstukken.length} onClick={begin}>Start examen</button>
    </div>
  )
}
