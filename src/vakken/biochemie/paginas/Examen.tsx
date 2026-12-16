import Icoon from '../../../components/Icoon'
import { PaginaTitel } from '../../../components/Pagina'
import HerhaalVideos from '../../../components/HerhaalVideos'
import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { useApp } from '../../../state'
import { db, type ExamRec } from '../../../lib/db'
import { logVan } from '../../../lib/srs'
import { scoreVoorVraag, totaal } from '../../../lib/exam'
import { beoordeel, mulberry32, type Vraag } from '../../../lib/questions'
import { Feedback, VraagInvoer, gegevenId, gegevenTekst, leegInvoer, naarInvoer, type InvoerState } from '../../../components/VraagRunner'
import Visueel, { CodonTabel } from '../ui/Visueel'
import { SESSIES, STANDAARD_VERDELING, bouwBioExamen, type BioExamenConfig } from '../examen'
import { VAARDIGHEDEN, VAARDIGHEID_LABEL, type Vaardigheid } from '../types'

type Uitslag = { vraag: Vraag; st: InvoerState; b: ReturnType<typeof beoordeel>; punten: number; max: number }

const STANDAARD: BioExamenConfig = { vak: 'biochemie', preset: 'echt', aantal: 50, duurMin: 120, verdeling: STANDAARD_VERDELING, biochemie: 50 }

// zo blijft het rapport staan als je via "Lees dit na" even naar de tekst gaat
let laatsteRapport: Uitslag[] | null = null

export default function BioExamen() {
  const { ctx } = useApp()
  const [cfg, setCfg] = useState<BioExamenConfig>(STANDAARD)
  const [uitslag, setUitslag] = useState<Uitslag[] | null>(laatsteRapport)
  const [vragen, setVragen] = useState<Vraag[] | null>(null)
  const [antw, setAntw] = useState<InvoerState[]>([])
  const [vlag, setVlag] = useState<boolean[]>([])
  const [i, setI] = useState(0)
  const [rest, setRest] = useState(0)
  const [tabel, setTabel] = useState(false)
  const [alleenFout, setAlleenFout] = useState(false)
  const start = useRef(0)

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
      u.map((x) =>
        logVan({ id: x.vraag.kaartId, hoofdstuk: x.vraag.hoofdstuk, soort: x.vraag.soort, type: x.vraag.type, prof: x.vraag.prof }, x.b.oordeel === 'juist' ? 3 : 1, Math.max(0, x.punten), 0, 'oefenen', nu, x.b.oordeel === 'juist' ? undefined : gegevenId(x.vraag, x.st, ctx)),
      ),
    )
  }

  const begin = () => {
    const v = bouwBioExamen(cfg, mulberry32(Date.now() & 0xffffff))
    laatsteRapport = null
    setUitslag(null)
    setVragen(v)
    setAntw(v.map(leegInvoer))
    setVlag(v.map(() => false))
    setI(0)
    setRest(cfg.duurMin * 60)
    start.current = Date.now()
  }

  useEffect(() => {
    if (!vragen) return
    const t = setInterval(() => setRest((r) => r - 1), 1000)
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

  if (vragen) {
    const v = vragen[i]
    const set = (p: Partial<InvoerState>) => setAntw((a) => a.map((x, k) => (k === i ? { ...x, ...p } : x)))
    const sec = Math.max(0, rest)
    return (
      <div className="space-y-4">
        <div className="sticky top-0 z-10 -mx-4 flex items-center justify-between gap-2 border-b border-slate-200 bg-slate-50/95 px-4 py-2 backdrop-blur dark:border-slate-700 dark:bg-slate-900/95">
          <span className="text-sm">Vraag {i + 1} / {vragen.length}</span>
          <span className={`font-mono text-lg ${rest < 300 ? 'text-rose-600' : ''}`}>{Math.floor(sec / 60)}:{String(sec % 60).padStart(2, '0')}</span>
          <span className="flex gap-1">
            <button className="btn !py-1" onClick={() => setTabel(!tabel)} aria-pressed={tabel}>Codontabel</button>
            <button className="btn !py-1" onClick={() => { if (confirm('Examen nu indienen?')) void indienen(vragen, antw) }}>Indienen</button>
          </span>
        </div>
        {tabel && <div className="card"><CodonTabel /></div>}
        <div className="flex flex-wrap gap-1">
          {vragen.map((_q, k) => (
            <button key={k} onClick={() => setI(k)} aria-label={`Vraag ${k + 1}`} className={`h-8 w-8 rounded text-xs ${k === i ? 'bg-teal-700 text-white' : antw[k].keuze ? 'bg-teal-200 dark:bg-teal-900' : 'bg-slate-200 dark:bg-slate-700'} ${vlag[k] ? 'ring-2 ring-amber-500' : ''}`}>{k + 1}</button>
          ))}
        </div>
        <h2 className="whitespace-pre-line break-words text-lg font-semibold">{v.prompt}</h2>
        {v.sub && <p className="whitespace-pre-line text-sm text-slate-600 dark:text-slate-400">{v.sub}</p>}
        <p className="text-xs text-slate-500">{v.opties?.length} opties · fout = −1/{(v.opties?.length ?? 4) - 1} · blanco = 0</p>
        {v.visual && v.visual.soort !== 'codontabel' && <Visueel visual={v.visual} />}
        <VraagInvoer vraag={v} st={antw[i]} set={set} />
        <div className="flex flex-wrap gap-2">
          <button className="btn" disabled={i === 0} onClick={() => setI(i - 1)}>← Vorige</button>
          <button className="btn" disabled={i === vragen.length - 1} onClick={() => setI(i + 1)}>Volgende →</button>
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
    const tabelVan = (titel: string, rijen: [string, { p: number; n: number }][]) => (
      <div className="card text-sm">
        <h2 className="mb-1 font-semibold">{titel}</h2>
        {rijen.map(([k, e]) => <p key={k} className="flex justify-between"><span>{k}</span><span>{Math.round(e.p * 100) / 100} / {e.n}</span></p>)}
      </div>
    )
    return (
      <div className="space-y-4">
        <PaginaTitel>Examenrapport</PaginaTitel>
        <div className="card text-center">
          <p className="text-4xl font-bold">{t.opTwintig} / 20</p>
          <p>{t.punten} / {t.max} punten ({t.procent} %) met giscorrectie</p>
          <p className="text-sm text-slate-500">{juist} juist · {uitslag.length - juist - blanco} fout · {blanco} blanco</p>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          {tabelVan('Per hoofdstuk', groep((u) => u.vraag.hoofdstukLabel!))}
          {tabelVan('Per vaardigheid', groep((u) => VAARDIGHEID_LABEL[u.vraag.soort as Vaardigheid]))}
        </div>
        <HerhaalVideos vragen={uitslag.filter((u) => u.b.oordeel !== 'juist').map((u) => u.vraag)} />
        <div className="flex flex-wrap items-center gap-2">
          <button className="btn btn-primary" onClick={() => { laatsteRapport = null; setUitslag(null) }}>Nieuw examen</button>
          <Link className="btn" to="/bio/rapport">Naar rapport</Link>
          <label className="flex items-center gap-1 text-sm"><input type="checkbox" checked={alleenFout} onChange={(e) => setAlleenFout(e.target.checked)} />Alleen fout of blanco</label>
        </div>
        <ol className="space-y-4">
          {uitslag.map((u, k) =>
            alleenFout && u.b.oordeel === 'juist' ? null : (
              <li key={k} className={`card space-y-2 border-l-4 ${u.b.blanco ? 'border-l-slate-400' : u.b.oordeel === 'juist' ? 'border-l-emerald-500' : 'border-l-rose-500'}`}>
                <p className="whitespace-pre-line font-medium">{k + 1}. {u.vraag.prompt} <span className="text-sm font-normal text-slate-500">({Math.round(u.punten * 100) / 100} / {u.max}) · {u.vraag.typeLabel}</span></p>
                {u.vraag.sub && <p className="whitespace-pre-line text-sm">{u.vraag.sub}</p>}
                {u.vraag.visual && <Visueel visual={u.vraag.visual} />}
                <ul className="text-sm">
                  {u.vraag.opties!.map((o) => {
                    const goed = u.vraag.juisteIds!.includes(o.id)
                    return <li key={o.id} className={goed ? 'font-semibold text-emerald-700 dark:text-emerald-400' : o.id === u.st.keuze ? 'text-rose-700 dark:text-rose-400' : ''}>{goed ? '✓' : o.id === u.st.keuze ? '✗' : '·'} {o.tekst}</li>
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

  const presets: [BioExamenConfig['preset'], string, Partial<BioExamenConfig>][] = [
    ['echt', 'Zoals het echte examen', { aantal: 50, duurMin: 120 }],
    ['examenvragen', 'Alleen echte examenvragen', { aantal: 50, duurMin: 120 }],
    ['rekenen', 'Alleen rekenen en logica', { aantal: 25, duurMin: 60 }],
    ['sessie', 'Een oud examen naspelen', { sessie: cfg.sessie ?? SESSIES[0], duurMin: 120 }],
  ]
  return (
    <div className="space-y-4">
      <PaginaTitel>Examensimulatie biochemie</PaginaTitel>
      <p className="text-sm text-slate-600 dark:text-slate-400">Meerkeuze met giscorrectie: juist +1, fout −1/(n−1), blanco 0. Geen feedback tijdens het examen; daarna per vraag uitleg en een link naar de tekst.</p>
      <div className="flex flex-wrap gap-2">
        {presets.map(([p, naam, deel]) => <button key={p} className={`btn ${cfg.preset === p ? 'btn-primary' : ''}`} onClick={() => setCfg({ ...cfg, ...deel, preset: p })}>{naam}</button>)}
      </div>
      <div className="grid grid-cols-2 gap-3">
        {cfg.preset === 'sessie' ? (
          <label className="text-sm">Welk examen
            <select className="input mt-1" value={cfg.sessie} onChange={(e) => setCfg({ ...cfg, sessie: e.target.value })}>{SESSIES.map((s) => <option key={s}>{s}</option>)}</select>
          </label>
        ) : (
          <label className="text-sm">Aantal vragen<input type="number" min={5} max={100} className="input mt-1" value={cfg.aantal} onChange={(e) => setCfg({ ...cfg, aantal: Math.max(1, Number(e.target.value) || 50) })} /></label>
        )}
        <label className="text-sm">Duur (minuten)<input type="number" min={5} className="input mt-1" value={cfg.duurMin} onChange={(e) => setCfg({ ...cfg, duurMin: Math.max(1, Number(e.target.value) || 120) })} /></label>
      </div>
      {cfg.preset !== 'sessie' && (
        <details className="card">
          <summary className="cursor-pointer font-semibold">Verdeling aanpassen</summary>
          <div className="mt-2 space-y-2 text-sm">
            <label className="flex items-center gap-2"><span className="w-52">Biochemie (H1–H10), %</span><input type="number" min={0} max={100} className="input !w-24 !py-1" value={cfg.biochemie} onChange={(e) => setCfg({ ...cfg, biochemie: Math.min(100, Math.max(0, Number(e.target.value) || 0)) })} /></label>
            {VAARDIGHEDEN.map((v) => (
              <label key={v} className="flex items-center gap-2"><span className="w-52">{VAARDIGHEID_LABEL[v]}</span><input type="number" min={0} className="input !w-24 !py-1" value={cfg.verdeling[v]} onChange={(e) => setCfg({ ...cfg, verdeling: { ...cfg.verdeling, [v]: Math.max(0, Number(e.target.value) || 0) } })} /></label>
            ))}
          </div>
        </details>
      )}
      <button className="btn btn-primary !px-8 !py-3" onClick={begin}>Start examen</button>
    </div>
  )
}
