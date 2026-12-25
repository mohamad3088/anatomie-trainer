import Icoon from '../../../components/Icoon'
import { PaginaTitel } from '../../../components/Pagina'
import HerhaalVideos from '../../../components/HerhaalVideos'
import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Feedback, VraagInvoer, gegevenId, gegevenTekst, leegInvoer, naarInvoer, type InvoerState } from '../../../components/VraagRunner'
import FiguurView from '../../../components/FiguurView'
import { db, type ExamRec } from '../../../lib/db'
import { scoreVoorVraag, totaal } from '../../../lib/exam'
import { beoordeel, mulberry32, type Vraag } from '../../../lib/questions'
import { logVan } from '../../../lib/srs'
import { useApp } from '../../../state'
import { bouwCelExamen, examenVerdeling, type CelExamenConfig } from '../examen'
import { HOOFDSTUKKEN } from '../inhoud'
import { useCelInstellingen } from '../opslag'
import '../stijl'
import Index from '../ui/Index'
import { VAARDIGHEDEN, VAARDIGHEID_LABEL, type Vaardigheid } from '../types'
import CelVisueel from '../ui/Visueel'

type Uitslag = { vraag: Vraag; st: InvoerState; b: ReturnType<typeof beoordeel>; punten: number; max: number }

// zo blijft het rapport staan als je via "Lees dit na" even naar de tekst gaat
let laatsteRapport: Uitslag[] | null = null

const rond = (x: number) => Math.round(x * 100) / 100

export default function CelExamen() {
  const { ctx } = useApp()
  const [inst, setInst] = useCelInstellingen()
  const [cfg, setCfg] = useState<CelExamenConfig>(() => ({ vak: 'celbiologie', preset: 'echt', aantal: 50, duurMin: 180, oud: 25, verdeling: examenVerdeling(), hoofdstukken: HOOFDSTUKKEN.map((h) => h.id) }))
  const [uitslag, setUitslag] = useState<Uitslag[] | null>(laatsteRapport)
  const [vragen, setVragen] = useState<Vraag[] | null>(null)
  const [antw, setAntw] = useState<InvoerState[]>([])
  const [vlag, setVlag] = useState<boolean[]>([])
  const [i, setI] = useState(0)
  const [rest, setRest] = useState(0)
  const [alleenFout, setAlleenFout] = useState(false)
  const start = useRef(0)
  const einde = useRef(0)

  useEffect(() => setCfg((c) => ({ ...c, duurMin: inst.examenMinuten })), [inst.examenMinuten])

  const indienen = async (v: Vraag[], a: InvoerState[]) => {
    const u: Uitslag[] = v.map((q, k) => {
      const b = beoordeel(q, naarInvoer(q, a[k]))
      return { vraag: q, st: a[k], b, ...scoreVoorVraag(q, b) }
    })
    laatsteRapport = u
    setUitslag(u)
    setVragen(null)
    window.scrollTo(0, 0)
    const t = totaal(u)
    const perHoofdstuk: ExamRec['perHoofdstuk'] = {}
    for (const x of u) {
      const e = (perHoofdstuk[x.vraag.hoofdstuk] ??= { punten: 0, max: 0 })
      e.punten += x.punten
      e.max += x.max
    }
    await db.examens.add({ ts: Date.now(), score: t.punten, maxScore: t.max, procent: t.procent, duurSec: Math.round((Date.now() - start.current) / 1000), aantal: v.length, perHoofdstuk, config: cfg, vragen: v.map((q) => q.kaartId) })
    const nu = new Date()
    await db.logs.bulkAdd(
      u.filter((x) => !x.b.blanco).map((x) =>
        logVan({ id: x.vraag.kaartId, hoofdstuk: x.vraag.hoofdstuk, soort: x.vraag.soort, type: x.vraag.type, prof: x.vraag.prof }, x.b.oordeel === 'juist' ? 3 : 1, Math.max(0, x.punten), 0, 'oefenen', nu, x.b.oordeel === 'juist' ? undefined : gegevenId(x.vraag, x.st, ctx)),
      ),
    )
  }

  const begin = () => {
    const v = bouwCelExamen(cfg, mulberry32(Date.now() & 0xffffff))
    laatsteRapport = null
    setUitslag(null)
    setVragen(v)
    setAntw(v.map(leegInvoer))
    setVlag(v.map(() => false))
    setI(0)
    setRest(cfg.duurMin * 60)
    start.current = Date.now()
    einde.current = Date.now() + cfg.duurMin * 60_000
    window.scrollTo(0, 0)
  }

  useEffect(() => {
    if (!vragen) return
    // met een eindtijd loopt de klok ook juist als het tabblad op de achtergrond stond
    const t = setInterval(() => setRest(Math.ceil((einde.current - Date.now()) / 1000)), 1000)
    const waarschuw = (e: BeforeUnloadEvent) => e.preventDefault()
    window.addEventListener('beforeunload', waarschuw)
    return () => {
      clearInterval(t)
      window.removeEventListener('beforeunload', waarschuw)
    }
  }, [vragen])
  useEffect(() => {
    if (vragen && rest <= 0) void indienen(vragen, antw)
  }, [rest])

  const figuren = (v: Vraag) => (
    <>
      {v.figuur && <div className="flex justify-center"><FiguurView figuur={v.figuur} /></div>}
      {v.celVisual && <CelVisueel visual={v.celVisual} />}
    </>
  )

  if (vragen) {
    const v = vragen[i]
    const set = (p: Partial<InvoerState>) => setAntw((a) => a.map((x, k) => (k === i ? { ...x, ...p } : x)))
    const sec = Math.max(0, rest)
    const open = antw.filter((a) => !a.keuze).length
    return (
      <div className="space-y-4">
        <div className="sticky top-0 z-10 -mx-4 flex items-center justify-between gap-2 border-b border-slate-200 bg-slate-50/95 px-4 py-2 backdrop-blur dark:border-slate-700 dark:bg-slate-900/95">
          <span className="text-sm">Vraag {i + 1} / {vragen.length}</span>
          <span className={`font-mono text-lg ${rest < 600 ? 'text-rose-600' : ''}`}>{Math.floor(sec / 3600)}:{String(Math.floor(sec / 60) % 60).padStart(2, '0')}:{String(sec % 60).padStart(2, '0')}</span>
          <button className="btn !py-1" onClick={() => { if (confirm(`Examen nu indienen?${open ? ` Nog ${open} vragen blanco.` : ''}`)) void indienen(vragen, antw) }}>Indienen</button>
        </div>
        <div className="flex flex-wrap gap-1">
          {vragen.map((_q, k) => (
            <button key={k} onClick={() => setI(k)} aria-label={`Vraag ${k + 1}`} className={`h-8 w-8 rounded text-xs ${k === i ? 'bg-teal-700 text-white' : antw[k].keuze ? 'bg-teal-200 dark:bg-teal-900' : 'bg-slate-200 dark:bg-slate-700'} ${vlag[k] ? 'ring-2 ring-amber-500' : ''}`}>{k + 1}</button>
          ))}
        </div>
        <h2 className="whitespace-pre-line break-words text-lg font-semibold"><Index t={v.prompt} /></h2>
        {v.sub && <p className="whitespace-pre-line text-sm text-slate-600 dark:text-slate-400"><Index t={v.sub} /></p>}
        <p className="text-xs text-slate-500">juist +1 · fout −1/3 · blanco 0</p>
        {figuren(v)}
        <VraagInvoer vraag={v} st={antw[i]} set={set} />
        <div className="flex flex-wrap gap-2 pb-14">
          <button className="btn" disabled={i === 0} onClick={() => setI(i - 1)}>← Vorige</button>
          <button className="btn btn-primary" disabled={i === vragen.length - 1} onClick={() => setI(i + 1)}>Volgende →</button>
          <button className="btn" onClick={() => setVlag((f) => f.map((x, k) => (k === i ? !x : x)))}><Icoon naam="Flag" size={15} />{vlag[i] ? 'Vlag weg' : 'Markeer'}</button>
          <button className="btn" onClick={() => set({ keuze: null })}>Blanco laten</button>
        </div>
      </div>
    )
  }

  if (uitslag) {
    const t = totaal(uitslag)
    const juist = uitslag.filter((u) => u.b.oordeel === 'juist').length
    const blanco = uitslag.filter((u) => u.b.blanco).length
    const fout = uitslag.length - juist - blanco
    const zonder = rond((20 * juist) / Math.max(1, uitslag.length))
    const groep = (sleutel: (u: Uitslag) => string) => {
      const m = new Map<string, { p: number; n: number }>()
      for (const u of uitslag) {
        const e = m.get(sleutel(u)) ?? { p: 0, n: 0 }
        e.p += u.punten
        e.n += u.max
        m.set(sleutel(u), e)
      }
      return [...m].sort((a, b) => a[0].localeCompare(b[0], 'nl', { numeric: true }))
    }
    const tabel = (titel: string, rijen: [string, { p: number; n: number }][]) => (
      <div className="card text-sm">
        <h2 className="mb-1 font-semibold">{titel}</h2>
        {rijen.map(([k, e]) => <p key={k} className="flex justify-between gap-2"><span>{k}</span><span className="tabular-nums">{rond(e.p)} / {e.n}</span></p>)}
      </div>
    )
    return (
      <div className="space-y-4">
        <PaginaTitel>Examenrapport</PaginaTitel>
        <div className="card space-y-1 text-center">
          <p className="text-4xl font-bold">{t.opTwintig} / 20</p>
          <p>{t.punten} / {t.max} punten met giscorrectie · zonder correctie: {zonder} / 20</p>
          <p className="text-sm text-slate-500">{juist} juist · {fout} fout · {blanco} blanco</p>
        </div>
        <div className="card text-sm">
          <h2 className="mb-1 font-semibold">Gokken of blanco laten?</h2>
          <p>Blind gokken levert gemiddeld 0 op (¼ × 1 − ¾ × ⅓). Kan je ook maar één optie zeker uitsluiten, dan is gokken gemiddeld winst (+0,11 bij drie overblijvende, +0,33 bij twee). Alleen als je geen enkele optie kan uitsluiten, maakt het niets uit.</p>
          <p className="mt-1">In dit examen kostten je foute antwoorden samen {rond(fout / 3)} punten{blanco > 0 ? `; je liet ${blanco} vragen open.` : '.'}</p>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          {tabel('Per hoofdstuk', groep((u) => u.vraag.hoofdstukLabel!))}
          {tabel('Per vaardigheid', groep((u) => VAARDIGHEID_LABEL[u.vraag.soort as Vaardigheid]))}
        </div>
        <HerhaalVideos vragen={uitslag.filter((u) => u.b.oordeel !== 'juist').map((u) => u.vraag)} />
        <div className="flex flex-wrap items-center gap-2">
          <button className="btn btn-primary" onClick={() => { laatsteRapport = null; setUitslag(null) }}>Nieuw examen</button>
          <Link className="btn" to="/cel/rapport">Naar rapport</Link>
          <label className="flex items-center gap-1 text-sm"><input type="checkbox" checked={alleenFout} onChange={(e) => setAlleenFout(e.target.checked)} />Alleen fout of blanco</label>
        </div>
        <ol className="space-y-4">
          {uitslag.map((u, k) =>
            alleenFout && u.b.oordeel === 'juist' ? null : (
              <li key={k} className={`card space-y-2 border-l-4 ${u.b.blanco ? 'border-l-slate-400' : u.b.oordeel === 'juist' ? 'border-l-emerald-500' : 'border-l-rose-500'}`}>
                <p className="whitespace-pre-line font-medium">{k + 1}. <Index t={u.vraag.prompt} /> <span className="text-sm font-normal text-slate-500">({rond(u.punten)} / {u.max}) · {u.vraag.typeLabel}</span></p>
                {u.vraag.sub && <p className="whitespace-pre-line text-sm"><Index t={u.vraag.sub} /></p>}
                {figuren(u.vraag)}
                <ul className="text-sm">
                  {u.vraag.opties!.map((o, n) => {
                    const goed = u.vraag.juisteIds!.includes(o.id)
                    return <li key={o.id} className={goed ? 'font-semibold text-emerald-700 dark:text-emerald-400' : o.id === u.st.keuze ? 'text-rose-700 dark:text-rose-400' : ''}>{goed ? '✓' : o.id === u.st.keuze ? '✗' : '·'} {n + 1}. <Index t={o.tekst} /></li>
                  })}
                </ul>
                <Feedback vraag={u.vraag} b={u.b} ctx={ctx} gegeven={gegevenTekst(u.vraag, u.st) || undefined} gekozen={u.st.keuze} />
              </li>
            ),
          )}
        </ol>
      </div>
    )
  }

  const presets: [CelExamenConfig['preset'], string, Partial<CelExamenConfig>][] = [
    ['echt', 'Zoals het echte examen', { aantal: 50, duurMin: inst.examenMinuten, oud: 25 }],
    ['rekenen', 'Alleen rekenen en grafieken', { aantal: 25, duurMin: 90, oud: 25 }],
    ['oud', 'Alleen oude examenvragen', { aantal: 50, duurMin: inst.examenMinuten, oud: 100 }],
  ]
  return (
    <div className="space-y-4">
      <PaginaTitel>Examensimulatie celbiologie</PaginaTitel>
      <p className="text-sm text-slate-600 dark:text-slate-400">Vier opties per vraag, juist +1, fout −1/3, blanco 0. Het formularium kan je openen; geen rekenmachine nodig. Feedback pas na het indienen.</p>
      <div className="flex flex-wrap gap-2">
        {presets.map(([p, naam, deel]) => <button key={p} className={`btn ${cfg.preset === p ? 'btn-primary' : ''}`} onClick={() => setCfg({ ...cfg, ...deel, preset: p })}>{naam}</button>)}
      </div>
      <div className="grid grid-cols-3 gap-3">
        <label className="text-sm">Vragen<input type="number" min={5} max={100} className="input mt-1" value={cfg.aantal} onChange={(e) => setCfg({ ...cfg, aantal: Math.max(1, Number(e.target.value) || 50) })} /></label>
        <label className="text-sm">Minuten<input type="number" min={5} className="input mt-1" value={cfg.duurMin} onChange={(e) => { const m = Math.max(1, Number(e.target.value) || 180); setCfg({ ...cfg, duurMin: m }); if (cfg.preset === 'echt') setInst({ examenMinuten: m }) }} /></label>
        <label className="text-sm">% oude vragen<input type="number" min={0} max={100} disabled={cfg.preset === 'oud'} className="input mt-1" value={cfg.oud} onChange={(e) => setCfg({ ...cfg, oud: Math.min(100, Math.max(0, Number(e.target.value) || 0)) })} /></label>
      </div>
      <details className="card">
        <summary className="cursor-pointer font-semibold">Verdeling en hoofdstukken aanpassen</summary>
        <div className="mt-2 space-y-2 text-sm">
          <p className="text-slate-500">Standaardgewichten: geteld uit de oude examens.</p>
          {VAARDIGHEDEN.map((v) => (
            <label key={v} className="flex items-center gap-2"><span className="w-56">{VAARDIGHEID_LABEL[v]}</span><input type="number" min={0} className="input !w-24 !py-1" value={cfg.verdeling[v]} onChange={(e) => setCfg({ ...cfg, verdeling: { ...cfg.verdeling, [v]: Math.max(0, Number(e.target.value) || 0) } })} /></label>
          ))}
          <div className="flex flex-wrap gap-2 pt-2">
            {HOOFDSTUKKEN.map((h) => (
              <label key={h.id} className="flex items-center gap-1"><input type="checkbox" checked={cfg.hoofdstukken.includes(h.id)} onChange={(e) => setCfg({ ...cfg, hoofdstukken: e.target.checked ? [...cfg.hoofdstukken, h.id] : cfg.hoofdstukken.filter((x) => x !== h.id) })} />{h.id.replace('CB', 'H')}</label>
            ))}
          </div>
        </div>
      </details>
      <button className="btn btn-primary !px-8 !py-3" disabled={!cfg.hoofdstukken.length} onClick={begin}>Start examen</button>
    </div>
  )
}
