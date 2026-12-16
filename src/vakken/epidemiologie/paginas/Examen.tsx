import { PaginaTitel } from '../../../components/Pagina'
import Icoon from '../../../components/Icoon'
// Proefexamen: 14 theorie + 6 artikelvragen, 3 uur (instelbaar), blanco mag, giscorrectie instelbaar (standaard −1/3),
// geen feedback tijdens het examen. Daarna: score, per vaardigheid en per vraag de uitleg.
import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { db, type ExamRec } from '../../../lib/db'
import { mulberry32 } from '../../../lib/questions'
import { logVan } from '../../../lib/srs'
import { VAARDIGHEID_LABEL } from '../concepten'
import { bouwExamen, score, type EpiExamenConfig, type ExamenArtikel } from '../examen'
import { SPEC_BY_ID, maakEpiVraag, type EpiVraag } from '../kaarten'
import { useEpiInstellingen } from '../opslag'
import { gegevenVan } from '../ui/Runner'
import Md from '../ui/Md'
import Visueel from '../ui/Visueel'
import { REKENFOUT_LABEL } from '../types'

const komma = (x: number) => x.toLocaleString('nl-BE', { maximumFractionDigits: 2 })

type Item = { deel: 'theorie' | 'artikel'; vraag: EpiVraag }
type Lopend = { items: Item[]; antw: (string | null)[]; i: number; start: number; einde: number; cfg: EpiExamenConfig; artikel: ExamenArtikel | null; tekort: string[] }
// een lopend examen overleeft een tik op de navigatie; het verslag blijft staan als je even gaat nalezen
let lopend: Lopend | null = null
let laatste: { items: Item[]; antw: (string | null)[]; cfg: EpiExamenConfig; duurSec: number } | null = null

export default function EpiExamen() {
  const [inst, setInst, klaar] = useEpiInstellingen()
  const [cfg, setCfg] = useState<EpiExamenConfig>(() => lopend?.cfg ?? { vak: 'epidemiologie', duurMin: 180, straf: 1 / 3, metArtikel: true })
  const [run, setRun] = useState<Lopend | null>(lopend)
  const [verslag, setVerslag] = useState(laatste)
  const [tekort, setTekort] = useState<string[]>([])
  const [rest, setRest] = useState(0)
  const [artikelOpen, setArtikelOpen] = useState(false)
  const bezig = useRef(false)
  useEffect(() => {
    if (klaar && !lopend) setCfg((c) => ({ ...c, duurMin: inst.examenMinuten, straf: inst.straf }))
  }, [klaar])
  useEffect(() => {
    lopend = run
    if (!run) return
    const tik = () => {
      const r = Math.ceil((run.einde - Date.now()) / 1000)
      setRest(r)
      if (r <= 0) void indienen(run)
    }
    tik()
    const t = setInterval(tik, 1000)
    return () => clearInterval(t)
  }, [run])

  const begin = () => {
    const plan = bouwExamen(cfg, mulberry32(Date.now() % 2 ** 31))
    setTekort(plan.tekort)
    const items = plan.items.map((x) => ({ deel: x.deel, vraag: maakEpiVraag(x.kaartId)! })).filter((x) => x.vraag)
    const nu = Date.now()
    setInst({ examenMinuten: cfg.duurMin, straf: cfg.straf })
    setVerslag(null)
    laatste = null
    setRun({ items, antw: items.map(() => null), i: 0, start: nu, einde: nu + cfg.duurMin * 60_000, cfg, artikel: plan.artikel, tekort: plan.tekort })
  }

  const indienen = async (r: Lopend) => {
    if (bezig.current) return
    bezig.current = true
    const nu = new Date()
    const duurSec = Math.round((Date.now() - r.start) / 1000)
    const uit = r.items.map((x, k) => {
      const o = x.vraag.opties.find((y) => y.id === r.antw[k])
      return { juist: !!o?.juist, blanco: !o, o }
    })
    const s = score(uit, r.cfg.straf)
    const perHoofdstuk: ExamRec['perHoofdstuk'] = {}
    for (const [k, x] of r.items.entries()) {
      const spec = SPEC_BY_ID.get(x.vraag.kaartId)!
      const e = (perHoofdstuk[spec.hoofdstuk] ??= { punten: 0, max: 0 })
      e.punten += uit[k].juist ? 1 : 0
      e.max += 1
      if (!uit[k].blanco) await db.logs.add(logVan(spec, uit[k].juist ? 3 : 1, uit[k].juist ? 1 : 0, 0, 'oefenen', nu, gegevenVan(uit[k].o!, r.items[k].vraag.opties.find((y) => y.juist))))
    }
    await db.examens.add({ ts: nu.getTime(), score: s.op20, maxScore: 20, procent: s.op20 * 5, duurSec, aantal: r.items.length, perHoofdstuk, config: r.cfg, vragen: r.items.map((x) => x.vraag.kaartId) })
    laatste = { items: r.items, antw: r.antw, cfg: r.cfg, duurSec }
    setVerslag(laatste)
    setRun(null)
    bezig.current = false
  }

  if (verslag) {
    const uit = verslag.items.map((x, k) => {
      const o = x.vraag.opties.find((y) => y.id === verslag.antw[k])
      return { juist: !!o?.juist, blanco: !o }
    })
    const s = score(uit, verslag.cfg.straf)
    const perV = new Map<string, { j: number; n: number }>()
    verslag.items.forEach((x, k) => {
      const v = x.deel === 'artikel' ? 'artikel' : x.vraag.opgave.vaardigheid
      const e = perV.get(v) ?? { j: 0, n: 0 }
      e.n++
      if (uit[k].juist) e.j++
      perV.set(v, e)
    })
    return (
      <div className="space-y-4">
        <div className="card space-y-2 text-center">
          <PaginaTitel>{komma(s.op20)} / 20</PaginaTitel>
          <p>{s.juist} juist · {s.fout} fout · {s.blanco} blanco · strafpunt {verslag.cfg.straf === 0 ? 'geen' : `−${verslag.cfg.straf === 1 / 3 ? '1/3' : verslag.cfg.straf === 0.25 ? '1/4' : verslag.cfg.straf}`} · {Math.round(verslag.duurSec / 60)} min</p>
          <div className="flex justify-center gap-2">
            <button className="btn btn-primary" onClick={() => { laatste = null; setVerslag(null) }}>Nieuw proefexamen</button>
            <Link className="btn" to="/epi/rapport">Rapport</Link>
          </div>
        </div>
        <section className="card">
          <h2 className="font-semibold">Per vaardigheid</h2>
          <ul className="mt-2 grid gap-1 text-sm sm:grid-cols-2">
            {[...perV].map(([v, e]) => <li key={v}>{VAARDIGHEID_LABEL[v as keyof typeof VAARDIGHEID_LABEL] ?? v}: {e.j}/{e.n}</li>)}
          </ul>
        </section>
        {verslag.items.map((x, k) => {
          const gek = x.vraag.opties.find((y) => y.id === verslag.antw[k])
          return (
            <details key={k} className={`card border-l-4 ${uit[k].juist ? 'border-l-emerald-500' : uit[k].blanco ? 'border-l-slate-400' : 'border-l-red-500'}`}>
              <summary className="cursor-pointer text-sm"><b>{k + 1}.</b> {uit[k].juist ? 'juist' : uit[k].blanco ? 'blanco' : 'fout'} · {x.vraag.label}</summary>
              <div className="mt-2 space-y-2 text-sm">
                <Md tekst={x.vraag.opgave.vraag} />
                {x.vraag.opgave.visual && <Visueel v={x.vraag.opgave.visual} />}
                <ul className="space-y-1">
                  {x.vraag.opties.map((o, j) => (
                    <li key={o.id} className={o.juist ? 'font-semibold text-emerald-700 dark:text-emerald-400' : o === gek ? 'text-red-700 dark:text-red-400' : ''}>
                      <span className="flex gap-2"><span>{'ABCD'[j]}.</span><Md tekst={o.tekst} className="min-w-0 flex-1" /></span>{o.waarom && <span className="block font-normal text-slate-600 dark:text-slate-300"><Md tekst={o.waarom} /></span>}{!o.juist && o.fout && <span className="block text-xs font-medium">Typische fout: {REKENFOUT_LABEL[o.fout]}</span>}
                    </li>
                  ))}
                </ul>
                <Link className="underline" to={`/epi/lezen/${x.vraag.sectie}`}>Lees dit na</Link>
              </div>
            </details>
          )
        })}
      </div>
    )
  }

  if (run) {
    const x = run.items[run.i]
    const zet = (id: string | null) => setRun({ ...run, antw: run.antw.map((a, k) => (k === run.i ? id : a)) })
    const a = run.artikel?.artikel
    return (
      <div className="space-y-4">
        <div className="flex flex-wrap items-center gap-2 text-sm">
          <span className="font-mono font-semibold"><Icoon naam="Timer" size={16} className="inline-block align-[-0.15em]" /> {Math.floor(rest / 3600)}:{String(Math.floor((rest % 3600) / 60)).padStart(2, '0')}:{String(Math.max(0, rest) % 60).padStart(2, '0')}</span>
          <span>Vraag {run.i + 1} van {run.items.length} · {run.antw.filter((y) => y !== null).length} ingevuld</span>
          <button className="btn ml-auto" onClick={() => { if (confirm('Examen indienen?')) void indienen(run) }}>Indienen</button>
        </div>
        {run.tekort.map((t) => <p key={t} className="rounded-lg bg-amber-50 px-3 py-1 text-sm text-amber-800 dark:bg-amber-950/40 dark:text-amber-200">{t}</p>)}
        <div className="flex flex-wrap gap-1">
          {run.items.map((y, k) => (
            <button key={k} onClick={() => setRun({ ...run, i: k })} aria-label={`Vraag ${k + 1}`} className={`h-8 w-8 rounded text-xs ${k === run.i ? 'ring-2 ring-teal-500' : ''} ${run.antw[k] ? 'bg-teal-600 text-white' : 'bg-slate-200 dark:bg-slate-700'} ${y.deel === 'artikel' ? 'italic' : ''}`}>{k + 1}</button>
          ))}
        </div>
        {x.deel === 'artikel' && run.artikel && (
          <details className="card" open={artikelOpen} onToggle={(e) => setArtikelOpen((e.target as HTMLDetailsElement).open)}>
            <summary className="cursor-pointer font-semibold">Artikel: {run.artikel.titel}</summary>
            {a ? (
              <div className="mt-2 space-y-2 text-sm">
                <Md tekst={a.abstract} />
                {a.methode && <Md tekst={a.methode} />}
                {a.tabel && <Md tekst={a.tabel} />}
              </div>
            ) : (
              <p className="mt-2 text-sm">Examenartikel 2026: de tekst zelf staat niet in de site. Beantwoord vanuit wat je over het artikel weet (zie Artikels).</p>
            )}
          </details>
        )}
        <div className="card space-y-3">
          <Md tekst={x.vraag.opgave.vraag} />
          {x.vraag.opgave.visual && <Visueel v={x.vraag.opgave.visual} />}
          <ul className="space-y-2">
            {x.vraag.opties.map((o, j) => (
              <li key={o.id}>
                <button className={`w-full rounded-xl border px-3 py-2 text-left ${run.antw[run.i] === o.id ? 'border-teal-600 bg-teal-50 dark:bg-teal-950/40' : 'border-slate-300 dark:border-slate-600'}`} onClick={() => zet(o.id)}>
                  <span className="flex gap-2"><b>{'ABCD'[j]}.</b><Md tekst={o.tekst} className="min-w-0 flex-1" /></span>
                </button>
              </li>
            ))}
          </ul>
          <div className="flex justify-between gap-2">
            <button className="btn" disabled={run.i === 0} onClick={() => setRun({ ...run, i: run.i - 1 })}>← Vorige</button>
            <button className="btn" onClick={() => zet(null)}>Blanco laten</button>
            <button className="btn btn-primary" disabled={run.i === run.items.length - 1} onClick={() => setRun({ ...run, i: run.i + 1 })}>Volgende →</button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <PaginaTitel>Proefexamen</PaginaTitel>
      <p className="text-slate-600 dark:text-slate-400">20 meerkeuzevragen: 14 theorie (minstens 2 rekenen, 1 grafiek, 2 Hill, 3 design, 3 bias) en 6 over één artikel. Geen feedback tijdens het examen. Vragen die nog nagekeken worden en onzekere oude vragen doen niet mee.</p>
      <div className="card space-y-3">
        <label className="block text-sm">Duur (minuten)<input type="number" min={10} max={300} className="input mt-1 w-28" value={cfg.duurMin} onChange={(e) => setCfg({ ...cfg, duurMin: Number(e.target.value) || 180 })} /></label>
        <label className="block text-sm">Strafpunt per fout antwoord (niet officieel gekend)
          <select className="input mt-1" value={String(cfg.straf)} onChange={(e) => setCfg({ ...cfg, straf: Number(e.target.value) })}>
            <option value={String(1 / 3)}>−1/3 (standaard)</option>
            <option value="0.25">−1/4</option>
            <option value="0">geen giscorrectie</option>
          </select>
        </label>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={cfg.metArtikel} onChange={(e) => setCfg({ ...cfg, metArtikel: e.target.checked })} />Met artikel (6 vragen)</label>
        <p className="text-xs text-slate-500">Blanco = 0. Gokken loont {0.25 - 0.75 * cfg.straf > 0 ? 'altijd een beetje' : 'niet als je tussen alle vier twijfelt'}; kan je één optie wegstrepen, dan wel.</p>
        {tekort.map((t) => <p key={t} className="text-sm text-amber-700">{t}</p>)}
        <button className="btn btn-primary" onClick={begin}>Start</button>
      </div>
    </div>
  )
}
