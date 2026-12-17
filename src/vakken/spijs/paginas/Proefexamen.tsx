// Proefexamen (/spijs/proefexamen): 50 meerkeuzevragen in 180 minuten, score +1 / −1/3 / 0 (instelbaar),
// verdeling per hoofdstuk en minima per vaardigheid = schatting uit de examenanalyse. Geen feedback tijdens het
// examen; na het indienen het verslag. Opgeslagen in db.examens met config.vak = 'spijs'.
import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import FiguurView from '../../../components/FiguurView'
import { PaginaTitel } from '../../../components/Pagina'
import { db, type ExamRec } from '../../../lib/db'
import { mulberry32, type FiguurWeergave } from '../../../lib/questions'
import { logVan } from '../../../lib/srs'
import { PRESETS, STRAF_LABEL, examenWaardig, perDocent, score, stelSamen, type ExamenConfig, type Samenstelling, type Straf } from '../examen'
import type { Element } from '../gen/types'
import { K, type SpijsSpec } from '../kaarten'
import { useSpijsInstellingen } from '../opslag'
import { VAARDIGHEID_LABEL } from '../types'
import { labelVan } from '../ui/OpgaveKaart'
import TekenSvg from '../ui/TekenSvg'

type Item = { spec: SpijsSpec; prompt: string; elementen: Element[]; figuur?: FiguurWeergave; teken?: string; opties: { id: string; tekst: string }[]; juistId: string; uitleg: string; waarom: Record<string, string>; sectie: string; gen: boolean }

/** niet in het examen: kaarten zonder opties (beeldVerklapt en teControleren sluit examenWaardig uit) */
const isKaart = (s: SpijsSpec) => (s.herkomst === 'gen' ? s.id.startsWith('sp:gen:casus:niet:') : K.maak(s)?.vorm !== 'mc')
let POOL: SpijsSpec[] | null = null
const pool = () => (POOL ??= K.vragen.filter((s) => examenWaardig(s, isKaart)))

function itemVan(spec: SpijsSpec, seed: number): Item | null {
  const rng = mulberry32(seed)
  if (spec.herkomst === 'gen') {
    const o = K.opgave(spec.id, rng)
    if (!o || !o.opties.length) return null
    const juist = o.opties.find((x) => x.juist)!
    return { spec, prompt: o.vraag, elementen: o.elementen, teken: o.teken, figuur: o.figuur ? { id: o.figuur.bestand, bestand: o.figuur.bestand, titel: o.titel, map: 'figs-spijs', maskers: o.figuur.maskers.map((m) => ({ x: m.x, y: m.y, w: m.b, h: m.h })) } : undefined, opties: o.opties.map(({ id, tekst }) => ({ id, tekst })), juistId: juist.id, uitleg: [juist.waarom, o.uitleg].filter(Boolean).join(' '), waarom: Object.fromEntries(o.opties.map((x) => [x.id, x.waarom])), sectie: o.sectie, gen: true }
  }
  const v = K.maak(spec, { rng })
  if (!v || v.vorm !== 'mc' || !v.opties) return null
  return { spec, prompt: v.prompt, elementen: [], figuur: v.figuur, opties: v.opties, juistId: v.juisteIds![0], uitleg: v.uitleg ?? v.antwoordTekst, waarom: v.hints ?? {}, sectie: spec.sectie, gen: false }
}

type Lopend = { items: Item[]; antw: (string | null)[]; vlag: boolean[]; i: number; start: number; einde: number; cfg: ExamenConfig; samen: Samenstelling }
type Verslag = { items: Item[]; antw: (string | null)[]; cfg: ExamenConfig; duurSec: number }
let laatste: Verslag | null = null

function Klok({ einde, op }: { einde: number; op: () => void }) {
  const [nu, setNu] = useState(Date.now())
  useEffect(() => { const t = setInterval(() => setNu(Date.now()), 1000); return () => clearInterval(t) }, [])
  const rest = Math.max(0, einde - nu)
  useEffect(() => { if (rest === 0) op() }, [rest === 0])
  const m = Math.floor(rest / 60_000), s = Math.floor((rest % 60_000) / 1000)
  return <span className={`font-mono font-semibold ${rest < 5 * 60_000 ? 'text-rose-600' : ''}`}>{m}:{String(s).padStart(2, '0')}</span>
}

function VraagBlok({ it, gekozen, kies, verslag }: { it: Item; gekozen: string | null; kies?: (id: string | null) => void; verslag?: boolean }) {
  return (
    <div className="space-y-3">
      {it.figuur && <div className="flex justify-center"><FiguurView figuur={it.figuur} zonderMaskers={verslag} /></div>}
      {it.teken && <TekenSvg id={it.teken} />}
      {it.elementen.length > 0 && <ul className="space-y-1">{it.elementen.map((e, k) => <li key={k} className={`rounded-lg border px-3 py-1.5 text-sm ${verslag && e.beslissend ? 'border-amber-400 bg-amber-50 font-semibold dark:bg-amber-500/10' : 'border-slate-200 dark:border-slate-700'}`}>{e.tekst}</li>)}</ul>}
      <h2 className="whitespace-pre-line text-lg font-bold leading-snug">{it.prompt}</h2>
      <div className="grid gap-2">
        {it.opties.map((o, k) => {
          const aan = gekozen === o.id
          const kleur = verslag ? (o.id === it.juistId ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-900/20' : aan ? 'border-rose-500 bg-rose-50 dark:bg-rose-900/20' : 'border-slate-200 dark:border-slate-700') : aan ? 'border-teal-600 bg-teal-50 ring-1 ring-teal-600 dark:bg-teal-500/10' : 'border-slate-200 bg-white hover:border-slate-300 dark:border-slate-700 dark:bg-slate-900'
          return (
            <button key={o.id} disabled={verslag} onClick={() => kies?.(aan ? null : o.id)} className={`flex items-start gap-3 rounded-xl border px-3.5 py-3 text-left ${kleur}`}>
              <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-xs font-bold text-slate-600 dark:bg-slate-800 dark:text-slate-300">{String.fromCharCode(65 + k)}</span>
              <span className="min-w-0 flex-1 pt-0.5">{o.tekst}{verslag && aan && o.id !== it.juistId && it.waarom[o.id] && <span className="mt-1 block text-xs text-slate-600 dark:text-slate-400">{it.waarom[o.id]}</span>}</span>
            </button>
          )
        })}
      </div>
    </div>
  )
}

function VerslagView({ v, opnieuw }: { v: Verslag; opnieuw: () => void }) {
  const uit = v.items.map((x, k) => ({ juist: v.antw[k] === x.juistId, blanco: v.antw[k] === null }))
  const s = score(uit, v.cfg.straf)
  const groep = (sleutel: (it: Item) => string) => {
    const m = new Map<string, { j: number; n: number }>()
    v.items.forEach((it, k) => { const g = sleutel(it); const e = m.get(g) ?? { j: 0, n: 0 }; e.n++; if (uit[k].juist) e.j++; m.set(g, e) })
    return [...m].sort((a, b) => a[1].j / a[1].n - b[1].j / b[1].n)
  }
  const [alleen, setAlleen] = useState(true)
  return (
    <div className="space-y-4">
      <PaginaTitel>Verslag proefexamen</PaginaTitel>
      <section className="kerncijfers">
        <div className="card"><p className="text-2xl font-bold">{s.op20.toLocaleString('nl-BE')}/20</p><p className="text-xs text-slate-500">{s.punten.toLocaleString('nl-BE')} van {s.max} punten</p></div>
        <div className="card"><p className="text-2xl font-bold">{s.juist} · {s.fout} · {s.blanco}</p><p className="text-xs text-slate-500">juist · fout · blanco ({STRAF_LABEL[String(v.cfg.straf)]})</p></div>
        <div className="card"><p className="text-2xl font-bold">{Math.round(v.duurSec / 60)} min</p><p className="text-xs text-slate-500">van {v.cfg.minuten}</p></div>
      </section>
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="card"><p className="mb-1 font-semibold">Per docent</p>{groep((it) => it.spec.docent || '?').map(([d, e]) => <p key={d} className="text-sm">{d}: {e.j}/{e.n}</p>)}</div>
        <div className="card"><p className="mb-1 font-semibold">Per vaardigheid</p>{groep((it) => (it.spec.vaardigheid ? VAARDIGHEID_LABEL[it.spec.vaardigheid] : '?')).map(([d, e]) => <p key={d} className="text-sm">{d}: {e.j}/{e.n}</p>)}</div>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <button className="btn btn-primary" onClick={opnieuw}>Nieuw proefexamen</button>
        <Link className="btn" to="/spijs/rapport">Naar het rapport</Link>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={alleen} onChange={(e) => setAlleen(e.target.checked)} />Alleen fout en blanco</label>
      </div>
      {v.items.map((it, k) => (alleen && uit[k].juist ? null : (
        <div key={k} className="card space-y-2">
          <p className="text-xs text-slate-500">Vraag {k + 1} · H{it.spec.nr} · {it.spec.docent} · {uit[k].blanco ? 'blanco' : uit[k].juist ? 'juist' : 'fout'}</p>
          <VraagBlok it={it} gekozen={v.antw[k]} verslag />
          {it.uitleg && <p className="whitespace-pre-line text-sm"><b>Uitleg:</b> {it.uitleg}</p>}
          {it.sectie && <Link className="text-sm underline" to={`/spijs/lezen/${it.sectie}`}>Lees dit na</Link>}
        </div>
      )))}
    </div>
  )
}

export default function SpijsProefexamen() {
  const [inst] = useSpijsInstellingen()
  const [preset, setPreset] = useState('examen')
  const p = PRESETS.find((x) => x.id === preset)!
  const [aantal, setAantal] = useState(p.aantal)
  const [minuten, setMinuten] = useState(inst.examenMinuten ?? p.minuten)
  const [straf, setStraf] = useState<Straf>(0.3333)
  const [run, setRun] = useState<Lopend | null>(null)
  const [verslag, setVerslag] = useState<Verslag | null>(laatste)
  const bezig = useRef(false)
  const voorbeeld = useMemo(() => stelSamen(pool(), aantal, p.hoofdstukken, mulberry32(1)), [aantal, p.hoofdstukken])

  const kiesPreset = (id: string) => { const q = PRESETS.find((x) => x.id === id)!; setPreset(id); setAantal(q.aantal); setMinuten(q.minuten) }
  const start = () => {
    const seed = Date.now() % 2 ** 31
    const samen = stelSamen(pool(), aantal, p.hoofdstukken, mulberry32(seed))
    const items = samen.vragen.map((s, k) => itemVan(s, seed + k)).filter((x): x is Item => !!x)
    const nu = Date.now()
    setRun({ items, antw: items.map(() => null), vlag: items.map(() => false), i: 0, start: nu, einde: nu + minuten * 60_000, cfg: { vak: 'spijs', preset, aantal, minuten, straf, hoofdstukken: p.hoofdstukken }, samen })
    setVerslag(null)
    window.scrollTo(0, 0)
  }
  const indienen = async (r: Lopend) => {
    if (bezig.current) return
    bezig.current = true
    const nu = new Date()
    const duurSec = Math.round((Date.now() - r.start) / 1000)
    const uit = r.items.map((x, k) => ({ juist: r.antw[k] === x.juistId, blanco: r.antw[k] === null }))
    const s = score(uit, r.cfg.straf)
    const perHoofdstuk: ExamRec['perHoofdstuk'] = {}
    for (const [k, it] of r.items.entries()) {
      const e = (perHoofdstuk[it.spec.hoofdstuk] ??= { punten: 0, max: 0 })
      e.punten += uit[k].juist ? 1 : 0
      e.max += 1
      if (!uit[k].blanco) await db.logs.add(logVan(it.spec, uit[k].juist ? 3 : 1, uit[k].juist ? 1 : 0, 0, 'oefenen', nu, it.gen ? labelVan(r.antw[k]!, it.juistId) : undefined))
    }
    await db.examens.add({ ts: nu.getTime(), score: s.op20, maxScore: 20, procent: s.procent, duurSec, aantal: r.items.length, perHoofdstuk, config: r.cfg, vragen: r.items.map((x, k) => ({ id: x.spec.id, juist: uit[k].juist, blanco: uit[k].blanco })) })
    laatste = { items: r.items, antw: r.antw, cfg: r.cfg, duurSec }
    setVerslag(laatste)
    setRun(null)
    bezig.current = false
    window.scrollTo(0, 0)
  }

  if (verslag) return <VerslagView v={verslag} opnieuw={() => { laatste = null; setVerslag(null) }} />

  if (run) {
    const it = run.items[run.i]
    const zet = (patch: Partial<Lopend>) => setRun({ ...run, ...patch })
    const beantwoord = run.antw.filter((x) => x !== null).length
    return (
      <div className="space-y-3">
        <div className="sticky top-0 z-10 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white/95 px-3 py-2 text-sm backdrop-blur dark:border-slate-700 dark:bg-slate-900/95">
          <span>Vraag {run.i + 1} van {run.items.length} · {beantwoord} beantwoord</span>
          <Klok einde={run.einde} op={() => void indienen(run)} />
          <button className="btn btn-primary" onClick={() => { if (confirm(`Indienen? ${run.items.length - beantwoord} vragen blanco.`)) void indienen(run) }}>Indienen</button>
        </div>
        <div className="card"><VraagBlok it={it} gekozen={run.antw[run.i]} kies={(id) => zet({ antw: run.antw.map((x, k) => (k === run.i ? id : x)) })} /></div>
        <div className="flex flex-wrap items-center gap-2">
          <button className="btn" disabled={run.i === 0} onClick={() => zet({ i: run.i - 1 })}>← Vorige</button>
          <button className="btn" disabled={run.i === run.items.length - 1} onClick={() => zet({ i: run.i + 1 })}>Volgende →</button>
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={run.vlag[run.i]} onChange={() => zet({ vlag: run.vlag.map((x, k) => (k === run.i ? !x : x)) })} />Markeer om na te kijken</label>
        </div>
        <div className="flex flex-wrap gap-1">
          {run.items.map((_, k) => (
            <button key={k} onClick={() => zet({ i: k })} className={`h-8 w-8 rounded-md border text-xs ${k === run.i ? 'ring-2 ring-teal-600' : ''} ${run.vlag[k] ? 'border-amber-500 bg-amber-100 dark:bg-amber-500/20' : run.antw[k] !== null ? 'border-slate-400 bg-slate-200 dark:bg-slate-700' : 'border-slate-200 dark:border-slate-700'}`}>{k + 1}</button>
          ))}
        </div>
      </div>
    )
  }

  const verdeling = perDocent(voorbeeld.vragen)
  return (
    <div className="space-y-4">
      <PaginaTitel>Proefexamen</PaginaTitel>
      <p className="text-sm text-slate-600 dark:text-slate-400">Zoals het examen (schatting uit de oude examens): meerkeuze, giscorrectie, geen feedback tot je indient. Betwiste oude vragen en vragen die nog nagekeken moeten worden doen niet mee.</p>
      <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
        {PRESETS.map((x) => (
          <button key={x.id} onClick={() => kiesPreset(x.id)} className={`card text-left ${preset === x.id ? 'outline outline-2 outline-teal-600' : ''}`}>
            <p className="font-semibold">{x.naam}</p>
            <p className="text-xs text-slate-500">{x.uitleg}</p>
          </button>
        ))}
      </div>
      <div className="grid gap-3 sm:grid-cols-3">
        <label className="text-sm">Aantal vragen<input type="number" min={5} max={100} className="input mt-1" value={aantal} onChange={(e) => setAantal(Math.max(5, Math.min(100, Number(e.target.value) || 50)))} /></label>
        <label className="text-sm">Minuten<input type="number" min={5} max={300} className="input mt-1" value={minuten} onChange={(e) => setMinuten(Math.max(5, Number(e.target.value) || 180))} /></label>
        <label className="text-sm">Score
          <select className="input mt-1" value={String(straf)} onChange={(e) => setStraf(Number(e.target.value) as Straf)}>
            {Object.entries(STRAF_LABEL).map(([w, n]) => <option key={w} value={w}>{n}</option>)}
          </select>
        </label>
      </div>
      <div className="card space-y-1 text-sm">
        <p><b>Verdeling per docent</b> (schatting): {Object.entries(verdeling).map(([d, n]) => `${d} ${n}`).join(' · ')}</p>
        <p><b>Minima per vaardigheid</b> (schatting): {Object.entries(voorbeeld.minima).map(([v, m]) => `${VAARDIGHEID_LABEL[v as keyof typeof VAARDIGHEID_LABEL]} ${m!.gehaald}/${m!.doel}`).join(' · ')}</p>
        {voorbeeld.tekort.length > 0 && <p className="text-amber-700 dark:text-amber-300">Nog te weinig vragen voor {voorbeeld.tekort.map((t) => `H${t.h} (${t.gevonden}/${t.gevraagd})`).join(', ')}: aangevuld met andere hoofdstukken van dezelfde docent of uit de rest.</p>}
      </div>
      <button className="btn btn-primary" onClick={start} disabled={!pool().length}>Start proefexamen</button>
    </div>
  )
}
