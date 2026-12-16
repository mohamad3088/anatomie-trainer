import Icoon from '../../../components/Icoon'
import { PaginaTitel } from '../../../components/Pagina'
import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Feedback, VraagInvoer, gegevenTekst, leegInvoer, naarInvoer, type InvoerState } from '../../../components/VraagRunner'
import { db, type ExamRec } from '../../../lib/db'
import { beoordeel, mulberry32, type Vraag } from '../../../lib/questions'
import { logVan } from '../../../lib/srs'
import { useApp } from '../../../state'
import { DOCENTEN, plat, type Docent } from '../inhoud'
import { SPEC_BY_ID, maakOncoVraag } from '../kaarten'
import { GROEPEN, GROEP_LABEL, PRESET_LABEL, STANDAARD_VERDELING, bouwOncoExamen, groepDocent, presetConfig, score, standaardConfig, totaalMc, type Antwoord, type OncoExamenConfig, type Preset } from '../examen'
import { useOncoInstellingen } from '../opslag'
import { fouten, keren } from '../statistiek'
import OncoVisueel from '../ui/Visueel'

type Item = { deel: 'mc' | 'open'; vraag: Vraag }
type Uitslag = Item & { st: InvoerState; juist: boolean; blanco: boolean }
type Verslag = { u: Uitslag[]; cfg: OncoExamenConfig; ts: number; examenId: number | null; duurSec: number }

// een lopend examen blijft staan als je wegnavigeert (bv. via "Lees dit na"); de klok loopt door tot de eindtijd
type Lopend = { items: Item[]; antw: InvoerState[]; vlag: boolean[]; i: number; start: number; einde: number; cfg: OncoExamenConfig }
let lopend: Lopend | null = null
let laatsteVerslag: Verslag | null = null
const ingediend = new Set<number>()
const openLogs = new Map<string, Promise<number>>()

const rond = (x: number) => Math.round(x * 100) / 100
const aandeel = (u: Uitslag) => beoordeel(u.vraag, { soort: 'checklist', gehaald: u.st.check }).punten
const antwoorden = (u: Uitslag[]): Antwoord[] => u.map((x) => ({ deel: x.deel, juist: x.juist, blanco: x.blanco, aandeel: x.deel === 'open' ? aandeel(x) : undefined }))

function logOpen(ts: number, k: number, u: Uitslag) {
  const deel = aandeel(u)
  const rating = deel >= 0.999 ? 3 : deel >= 0.5 ? 2 : 1
  const sleutel = `${ts}:${k}`
  const b = openLogs.get(sleutel)
  const gegeven = `open:${u.st.check.map((c) => (c ? 1 : 0)).join('')}|${u.st.tekst.slice(0, 1500)}`
  if (b) void b.then((id) => db.logs.update(id, { rating, punten: deel, gegeven }))
  else openLogs.set(sleutel, db.logs.add(logVan(SPEC_BY_ID.get(u.vraag.kaartId)!, rating, deel, 0, 'oefenen', new Date(), gegeven)))
}

function alsRecord(r: Verslag): ExamRec {
  const s = score(antwoorden(r.u), r.cfg)
  const perHoofdstuk: ExamRec['perHoofdstuk'] = {}
  for (const x of r.u) {
    const e = (perHoofdstuk[x.vraag.hoofdstuk] ??= { punten: 0, max: 0 })
    e.punten += x.deel === 'mc' ? (x.juist ? 1 : 0) : aandeel(x)
    e.max += 1
  }
  return { ts: r.ts, score: s.totaal, maxScore: 20, procent: s.totaal * 5, duurSec: r.duurSec, aantal: r.u.length, perHoofdstuk, config: r.cfg, vragen: r.u.map((x) => x.vraag.kaartId) }
}

export default function OncoExamen() {
  const { ctx } = useApp()
  const [inst, setInst, instKlaar] = useOncoInstellingen()
  const [cfg, setCfg] = useState<OncoExamenConfig>(() => lopend?.cfg ?? standaardConfig())
  const [keuzeH, setKeuzeH] = useState(5)
  const [keuzeD, setKeuzeD] = useState<Docent>('Clement')
  const [verslag, setVerslag] = useState<Verslag | null>(laatsteVerslag)
  const [items, setItems] = useState<Item[] | null>(() => lopend?.items ?? null)
  const [antw, setAntw] = useState<InvoerState[]>(() => lopend?.antw ?? [])
  const [vlag, setVlag] = useState<boolean[]>(() => lopend?.vlag ?? [])
  const [i, setI] = useState(() => lopend?.i ?? 0)
  const [rest, setRest] = useState(() => (lopend ? Math.ceil((lopend.einde - Date.now()) / 1000) : 0))
  const [alleenFout, setAlleenFout] = useState(false)
  const start = useRef(lopend?.start ?? 0)
  const einde = useRef(lopend?.einde ?? 0)

  useEffect(() => { if (instKlaar && !lopend) setCfg((c) => ({ ...c, duurMin: inst.examenMinuten })) }, [instKlaar])
  useEffect(() => { if (items && !ingediend.has(start.current)) lopend = { items, antw, vlag, i, start: start.current, einde: einde.current, cfg } }, [items, antw, vlag, i, cfg])
  const toon = (r: Verslag | null) => { laatsteVerslag = r; setVerslag(r) }

  const indienen = async (lijst: Item[], a: InvoerState[]) => {
    if (ingediend.has(start.current)) return
    ingediend.add(start.current)
    lopend = null
    const u: Uitslag[] = lijst.map((q, k) => {
      if (q.deel === 'open') return { ...q, st: a[k], juist: false, blanco: false }
      const b = beoordeel(q.vraag, naarInvoer(q.vraag, a[k]))
      return { ...q, st: a[k], juist: b.oordeel === 'juist', blanco: !!b.blanco }
    })
    const r: Verslag = { u, cfg, ts: Date.now(), examenId: null, duurSec: Math.min(cfg.duurMin * 60, Math.round((Date.now() - start.current) / 1000)) }
    toon(r); setItems(null); window.scrollTo(0, 0)
    const id = await db.examens.add(alsRecord(r))
    toon({ ...(laatsteVerslag ?? r), examenId: id })
    const nu = new Date()
    await db.logs.bulkAdd(u.filter((x) => x.deel === 'mc' && !x.blanco).map((x) => logVan(SPEC_BY_ID.get(x.vraag.kaartId)!, x.juist ? 3 : 1, x.juist ? 1 : 0, 0, 'oefenen', nu)))
  }

  const vink = (k: number, n: number) => {
    if (!verslag) return
    const u = verslag.u.map((x, j) => (j === k ? { ...x, st: { ...x.st, check: x.st.check.map((c, m) => (m === n ? !c : c)) } } : x))
    const r = { ...verslag, u }
    toon(r); logOpen(r.ts, k, u[k])
    if (r.examenId != null) { const { score: s, procent, perHoofdstuk } = alsRecord(r); void db.examens.update(r.examenId, { score: s, procent, perHoofdstuk }) }
  }

  const begin = async () => {
    const logs = await db.logs.where('kaartId').startsWith('on:').toArray()
    const rng = mulberry32(Date.now() & 0xffffff)
    const lijst: Item[] = bouwOncoExamen(cfg, rng, { keren: keren(logs), fouten: fouten(logs) }).map(({ deel, kaartId }) => ({ deel, vraag: maakOncoVraag(SPEC_BY_ID.get(kaartId)!, { rng })! }))
    toon(null); setItems(lijst); setAntw(lijst.map((x) => leegInvoer(x.vraag))); setVlag(lijst.map(() => false)); setI(0)
    setRest(cfg.duurMin * 60); start.current = Date.now(); einde.current = Date.now() + cfg.duurMin * 60_000; window.scrollTo(0, 0)
  }

  useEffect(() => {
    if (!items) return
    const t = setInterval(() => setRest(Math.ceil((einde.current - Date.now()) / 1000)), 1000)
    const waarschuw = (e: BeforeUnloadEvent) => e.preventDefault()
    window.addEventListener('beforeunload', waarschuw)
    return () => { clearInterval(t); window.removeEventListener('beforeunload', waarschuw) }
  }, [items])
  useEffect(() => { if (items && rest <= 0) void indienen(items, antw) }, [rest])

  if (items) {
    const { deel, vraag: v } = items[i]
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
          {items.map((_q, k) => <button key={k} onClick={() => setI(k)} aria-label={`Vraag ${k + 1}`} className={`h-8 w-8 rounded text-xs ${k === i ? 'bg-teal-700 text-white' : gedaan(antw[k]) ? 'bg-teal-200 dark:bg-teal-900' : 'bg-slate-200 dark:bg-slate-700'} ${vlag[k] ? 'ring-2 ring-amber-500' : ''}`}>{k + 1}</button>)}
        </div>
        <p className="text-xs text-slate-500"><b>{deel === 'mc' ? 'Meerkeuze' : 'Open vraag'}</b> · {deel === 'mc' ? `juist +1 · fout −${String(cfg.fout).replace('.', ',')} · blanco ${cfg.blanco}` : 'schrijf je antwoord uit; na het indienen vink je zelf de kernpunten aan'}</p>
        <h2 className="whitespace-pre-line break-words text-lg font-semibold">{v.prompt}</h2>
        {v.oncoVisual && <OncoVisueel visual={v.oncoVisual} />}
        {deel === 'mc' && v.vorm === 'mc' ? <VraagInvoer vraag={v} st={antw[i]} set={set} /> : <textarea className="input min-h-40" value={antw[i].tekst} onChange={(e) => set({ tekst: e.target.value })} placeholder="Typ je antwoord…" />}
        <div className="flex flex-wrap gap-2 pb-28">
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
    const s = score(antwoorden(u), verslag.cfg)
    const mcl = u.filter((x) => x.deel === 'mc')
    const mcJuist = mcl.filter((x) => x.juist).length
    const mcBlanco = mcl.filter((x) => x.blanco).length
    const fout = (x: Uitslag) => (x.deel === 'mc' ? !x.juist : aandeel(x) < 1)
    const perDocent = DOCENTEN.map((d) => { const l = mcl.filter((x) => SPEC_BY_ID.get(x.vraag.kaartId)?.docent === d); return { d, n: l.length, juist: l.filter((x) => x.juist).length } }).filter((x) => x.n)
    const perH = Object.entries(alsRecord(verslag).perHoofdstuk).sort((a, b) => a[0].localeCompare(b[0], 'nl', { numeric: true }))
    return (
      <div className="space-y-4">
        <PaginaTitel>Examenrapport</PaginaTitel>
        <div className="card space-y-1 text-center"><p className="text-4xl font-bold">{s.totaal} / 20</p><p className="text-sm text-slate-500">Schatting: meerkeuze telt voor 14/20, de open vraag voor 6/20. Vink bij de open vraag af wat je had: de score past zich aan.</p></div>
        <div className="card space-y-1 text-sm">
          <p className="flex justify-between"><span>Meerkeuze <span className="text-slate-500">· {mcJuist} juist, {mcl.length - mcJuist - mcBlanco} fout, {mcBlanco} blanco</span></span><b>{s.mc} / {s.mcMax}</b></p>
          {s.openMax > 0 && <p className="flex justify-between"><span>Open vragen <span className="text-slate-500">· zelf nagekeken</span></span><b>{s.open} / {s.openMax}</b></p>}
          <p className="pt-1 text-xs text-slate-500">Schatting: fout −{String(verslag.cfg.fout).replace('.', ',')}, blanco {verslag.cfg.blanco} en de duur zijn niet officieel bevestigd.</p>
        </div>
        <div className="card text-sm"><h2 className="mb-1 font-semibold">Per docent (meerkeuze)</h2>{perDocent.map((x) => <p key={x.d} className="flex justify-between"><span>{x.d}</span><span className="tabular-nums">{x.juist} / {x.n}</span></p>)}
          <h2 className="mb-1 mt-3 font-semibold">Per hoofdstuk</h2>{perH.map(([c, e]) => <p key={c} className="flex justify-between"><span>{c.replace('ON', 'H')}</span><span className="tabular-nums">{rond(e.punten)} / {e.max}</span></p>)}</div>
        <div className="flex flex-wrap items-center gap-2"><button className="btn btn-primary" onClick={() => toon(null)}>Nieuw examen</button><Link className="btn" to="/onco/rapport">Naar rapport</Link><label className="flex items-center gap-1 text-sm"><input type="checkbox" checked={alleenFout} onChange={(e) => setAlleenFout(e.target.checked)} />Alleen fout, onvolledig of blanco</label></div>
        <ol className="space-y-4">
          {u.map((x, k) => alleenFout && !fout(x) ? null : (
            <li key={k} className={`card space-y-2 border-l-4 ${x.deel === 'open' ? 'border-l-teal-500' : x.blanco ? 'border-l-slate-400' : x.juist ? 'border-l-emerald-500' : 'border-l-rose-500'}`}>
              <p className="whitespace-pre-line font-medium">{k + 1}. {x.vraag.prompt}</p>
              <p className="text-xs text-slate-500">{x.vraag.hoofdstukLabel} · {x.vraag.typeLabel}</p>
              {x.vraag.oncoVisual && <OncoVisueel visual={x.vraag.oncoVisual} />}
              {x.deel === 'open' ? (
                <div className="space-y-2 text-sm">
                  {x.st.tekst.trim() && <p className="whitespace-pre-line text-slate-500">Jouw antwoord: {x.st.tekst}</p>}
                  <p className="whitespace-pre-line">{x.vraag.uitleg}</p>
                  <p className="font-medium">Vink aan wat je had ({rond(aandeel(x))} / 1):</p>
                  {x.vraag.checklist!.map((c, n) => <label key={c.label} className="flex items-start gap-2"><input type="checkbox" className="mt-1" checked={x.st.check[n]} onChange={() => vink(k, n)} /><span>{plat(c.tekst)}</span></label>)}
                  {x.vraag.lees && <p><Link className="font-medium text-teal-700 underline dark:text-teal-400" to={`/onco/lezen/${x.vraag.lees.sectie}`}>Lees dit na →</Link></p>}
                </div>
              ) : (
                <>
                  <ul className="text-sm">{x.vraag.opties?.map((o, n) => { const goed = x.vraag.juisteIds!.includes(o.id); return <li key={o.id} className={goed ? 'font-semibold text-emerald-700 dark:text-emerald-400' : o.id === x.st.keuze ? 'text-rose-700 dark:text-rose-400' : ''}>{goed ? '✓' : o.id === x.st.keuze ? '✗' : '·'} {n + 1}. {o.tekst}</li> })}</ul>
                  <Feedback vraag={x.vraag} b={x.blanco ? { punten: 0, oordeel: 'fout', blanco: true } : { punten: x.juist ? 1 : 0, oordeel: x.juist ? 'juist' : 'fout' }} ctx={ctx} gegeven={gegevenTekst(x.vraag, x.st) || undefined} gekozen={x.st.keuze} />
                </>
              )}
            </li>
          ))}
        </ol>
      </div>
    )
  }

  const som = totaalMc(cfg)
  const preset = (p: Preset) => setCfg(presetConfig(p, { ...cfg, duurMin: cfg.duurMin }, { hoofdstuk: keuzeH, docent: keuzeD }))
  return (
    <div className="space-y-4">
      <PaginaTitel>Proefexamen oncologie</PaginaTitel>
      <div className="card text-sm">
        <p><b>Echte vorm:</b> 40 meerkeuzevragen (5 opties, +1 juist, −¼ fout, blanco 0) en 1 open vraag; meerkeuze telt voor 14 van de 20 punten, de open vraag voor 6. Je leest geen uitleg tijdens het examen; erna volgt een rapport met uitleg, bronlink en docent per vraag.</p>
        <p className="mt-1 text-slate-500">Schattingen (niet bevestigd): de duur, de straf van −¼, blanco = 0 en de exacte punten per vraag. De verdeling per hoofdstuk komt uit de twee examens van januari 2026 (Leuven en Kulak) en staat hieronder met schuifjes.</p>
      </div>
      <div className="flex flex-wrap gap-2" role="group" aria-label="Voorinstelling">
        {(Object.keys(PRESET_LABEL) as Preset[]).map((p) => <button key={p} aria-pressed={cfg.preset === p} className={`btn !py-1 text-sm ${cfg.preset === p ? 'btn-primary' : ''}`} onClick={() => preset(p)}>{PRESET_LABEL[p]}</button>)}
      </div>
      {cfg.preset === 'hoofdstuk' && <label className="block w-48 text-sm">Hoofdstuk<select className="input mt-1" value={keuzeH} onChange={(e) => { const h = Number(e.target.value); setKeuzeH(h); setCfg(presetConfig('hoofdstuk', cfg, { hoofdstuk: h })) }}>{[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((h) => <option key={h} value={h}>{h === 10 ? 'H10 Beeldvorming' : `H${h}`}</option>)}</select></label>}
      {cfg.preset === 'docent' && <label className="block w-48 text-sm">Docent<select className="input mt-1" value={keuzeD} onChange={(e) => { const d = e.target.value as Docent; setKeuzeD(d); setCfg(presetConfig('docent', cfg, { docent: d })) }}>{DOCENTEN.map((d) => <option key={d}>{d}</option>)}</select></label>}
      <div className="card space-y-2">
        <h2 className="font-semibold">Verdeling van de {som} meerkeuzevragen</h2>
        {GROEPEN.map((g) => (
          <label key={g} className="grid grid-cols-[minmax(0,9rem)_1fr_2rem] items-center gap-2 text-sm">
            <span title={groepDocent(g)}>{GROEP_LABEL[g]} <span className="text-xs text-slate-500">({groepDocent(g)})</span></span>
            <input type="range" min={0} max={15} value={cfg.verdeling[g]} aria-label={GROEP_LABEL[g]} onChange={(e) => setCfg({ ...cfg, preset: 'echt', verdeling: { ...cfg.verdeling, [g]: Number(e.target.value) } })} />
            <span className="text-right tabular-nums">{cfg.verdeling[g]}</span>
          </label>
        ))}
        <button className="btn !py-1 text-sm" onClick={() => setCfg({ ...cfg, verdeling: { ...STANDAARD_VERDELING } })}>Terug naar de verdeling van januari 2026</button>
      </div>
      <div className="grid gap-3 sm:grid-cols-3">
        <label className="text-sm">Open vragen<input type="number" min={0} max={5} className="input mt-1" value={cfg.aantalOpen} onChange={(e) => setCfg({ ...cfg, aantalOpen: Math.max(0, Number(e.target.value) || 0) })} /></label>
        <label className="text-sm">Minuten (schatting)<input type="number" min={5} className="input mt-1" value={cfg.duurMin} onChange={(e) => { const m = Math.max(1, Number(e.target.value) || 150); setCfg({ ...cfg, duurMin: m }); setInst({ examenMinuten: m }) }} /></label>
        <label className="text-sm">Straf per foute (schatting)<select className="input mt-1" value={cfg.fout} onChange={(e) => setCfg({ ...cfg, fout: Number(e.target.value) })}><option value={0.25}>−¼</option><option value={0.33}>−⅓</option><option value={0}>0 (geen gokcorrectie)</option></select></label>
      </div>
      <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={cfg.oudeVragen} onChange={(e) => setCfg({ ...cfg, oudeVragen: e.target.checked })} />Oude examenvragen uit de huidige leerstof mogen meedoen (set “huidig”)</label>
      <button className="btn btn-primary !px-8 !py-3" disabled={som + cfg.aantalOpen === 0} onClick={() => void begin()}>Start examen ({som} MC + {cfg.aantalOpen} open)</button>
    </div>
  )
}
