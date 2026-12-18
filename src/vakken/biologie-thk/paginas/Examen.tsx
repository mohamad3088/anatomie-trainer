// Proefexamen (/thk-bio/examen): 20 meerkeuzevragen in 45 minuten, +1 / −1/3 / blanco 0 (instelbaar), samengesteld
// door examen.ts volgens EXAMENANALYSE_BIOLOGIE_THK.md §7. Geen feedback tot je indient. Opgeslagen in db.examens met
// config.vak = 'biologie-thk'; elk ingevuld antwoord wordt ook gelogd (rapport).
import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { PaginaTitel } from '../../../components/Pagina'
import { db, type ExamRec } from '../../../lib/db'
import { mulberry32 } from '../../../lib/questions'
import { A_CONCEPTEN, PRESETS, SLOT_LABEL, STANDAARD_PUNTEN, STRAF_KEUZES, score, stelSamen, type ExamenConfig, type Puntentelling, type Slot } from '../examen'
import { kort, nummer } from '../inhoud'
import { maak, type Opgave } from '../opgaven'
import { Figuur } from '../ui/OpgaveKaart'
import { logAntwoord } from '../ui/Reeks'
import Visueel from '../ui/Visueel'

type Item = { o: Opgave; slot: Slot }
type Lopend = { items: Item[]; antw: (string | null)[]; vlag: boolean[]; i: number; start: number; einde: number; cfg: ExamenConfig }
type Verslag = { items: Item[]; antw: (string | null)[]; cfg: ExamenConfig; duurSec: number }
/** blijft staan als je wegnavigeert */
let lopend: Lopend | null = null
let laatste: Verslag | null = null
const fmt = (x: number) => x.toLocaleString('nl-BE', { maximumFractionDigits: 2 })

function Klok({ einde, op }: { einde: number; op: () => void }) {
  const [nu, setNu] = useState(Date.now())
  useEffect(() => { const t = setInterval(() => setNu(Date.now()), 1000); return () => clearInterval(t) }, [])
  const rest = Math.max(0, einde - nu)
  useEffect(() => { if (rest === 0) op() }, [rest === 0])
  const m = Math.floor(rest / 60_000), s = Math.floor((rest % 60_000) / 1000)
  return <span className={`font-mono font-semibold ${rest < 5 * 60_000 ? 'text-rose-600' : ''}`}>{m}:{String(s).padStart(2, '0')}</span>
}

function VraagBlok({ o, gekozen, kies, verslag }: { o: Opgave; gekozen: string | null; kies?: (id: string | null) => void; verslag?: boolean }) {
  return (
    <div className="space-y-3">
      {o.visueel ? <Visueel v={o.visueel} /> : o.figuur && <Figuur figuur={o.figuur} />}
      {o.waarden && <div className="flex flex-wrap gap-2">{o.waarden.map((w) => <span key={w.naam} className="rounded-lg border border-slate-200 px-3 py-1.5 text-sm font-medium dark:border-slate-700">{w.naam} <span className="font-bold">{w.pijl}</span></span>)}</div>}
      <h2 className="whitespace-pre-line text-lg font-bold leading-snug">{o.stam}</h2>
      <div className="grid gap-2" role="radiogroup">
        {o.opties.map((x, k) => {
          const aan = gekozen === x.id
          const kleur = verslag
            ? x.juist ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-900/20' : aan ? 'border-rose-500 bg-rose-50 dark:bg-rose-900/20' : 'border-slate-200 dark:border-slate-700'
            : aan ? 'border-teal-600 bg-teal-50 ring-1 ring-teal-600 dark:border-teal-400 dark:bg-teal-500/10' : 'border-slate-200 bg-white hover:border-slate-300 dark:border-slate-700 dark:bg-slate-900'
          return (
            <button key={x.id} type="button" role="radio" aria-checked={aan} disabled={verslag} onClick={() => kies?.(aan ? null : x.id)} className={`flex items-start gap-3 rounded-xl border px-3.5 py-3 text-left ${kleur}`}>
              <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-xs font-bold text-slate-600 dark:bg-slate-800 dark:text-slate-300">{String.fromCharCode(65 + k)}</span>
              <span className="min-w-0 flex-1 pt-0.5">{x.tekst}{verslag && (aan || x.juist) && <span className="mt-1 block text-xs text-slate-600 dark:text-slate-400">{x.waarom}</span>}</span>
            </button>
          )
        })}
      </div>
    </div>
  )
}

function VerslagView({ v, opnieuw }: { v: Verslag; opnieuw: () => void }) {
  const uit = v.items.map((x, k) => ({ juist: v.antw[k] === x.o.opties.find((o) => o.juist)?.id, blanco: v.antw[k] === null }))
  const s = score(uit, v.cfg.punten)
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
        <div className="card"><p className="text-2xl font-bold">{fmt(s.op20)}/20</p><p className="text-xs text-slate-500">{fmt(s.punten)} van {s.max} punten</p></div>
        <div className="card"><p className="text-2xl font-bold">{s.juist} · {s.fout} · {s.blanco}</p><p className="text-xs text-slate-500">juist · fout · blanco (fout {fmt(v.cfg.punten.fout)})</p></div>
        <div className="card"><p className="text-2xl font-bold">{Math.round(v.duurSec / 60)} min</p><p className="text-xs text-slate-500">van {v.cfg.minuten}</p></div>
      </section>
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="card"><p className="mb-1 font-semibold">Per hoofdstuk</p>{groep((it) => kort(it.o.hoofdstuk)).map(([d, e]) => <p key={d} className="text-sm">{d}: {e.j}/{e.n}</p>)}</div>
        <div className="card"><p className="mb-1 font-semibold">Per soort</p>{groep((it) => SLOT_LABEL[it.slot]).map(([d, e]) => <p key={d} className="text-sm">{d}: {e.j}/{e.n}</p>)}</div>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <button className="btn btn-primary" onClick={opnieuw}>Nieuw proefexamen</button>
        <Link className="btn" to="/thk-bio/rapport">Naar het rapport</Link>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={alleen} onChange={(e) => setAlleen(e.target.checked)} />Alleen fout en blanco</label>
      </div>
      {v.items.map((it, k) => (alleen && uit[k].juist ? null : (
        <div key={k} className="card space-y-2">
          <p className="text-xs text-slate-500">Vraag {k + 1} · {kort(it.o.hoofdstuk)} · {it.o.label} · {uit[k].blanco ? 'blanco' : uit[k].juist ? 'juist' : 'fout'}</p>
          <VraagBlok o={it.o} gekozen={v.antw[k]} verslag />
          {it.o.uitleg && <p className="whitespace-pre-line text-sm"><b>Uitleg:</b> {it.o.uitleg}</p>}
          {it.o.sectie && <Link className="text-sm underline" to={`/thk-bio/lezen/${it.o.sectie}`}>Lees dit na</Link>}
        </div>
      )))}
    </div>
  )
}

export default function ThkBioExamen() {
  const [preset, setPreset] = useState('examen')
  const [aantal, setAantal] = useState(20)
  const [minuten, setMinuten] = useState(45)
  const [punten, setPunten] = useState<Puntentelling>(STANDAARD_PUNTEN)
  const [run, setRun] = useState<Lopend | null>(lopend)
  const [verslag, setVerslag] = useState<Verslag | null>(laatste)
  const bezig = useRef(false)
  const voorbeeld = useMemo(() => stelSamen(aantal, mulberry32(1)), [aantal])
  useEffect(() => { lopend = run }, [run])

  const kiesPreset = (id: string) => { const q = PRESETS.find((x) => x.id === id)!; setPreset(id); setAantal(q.aantal); setMinuten(q.minuten) }
  const start = () => {
    const seed = Date.now() % 2 ** 31
    const s = stelSamen(aantal, mulberry32(seed))
    const items = s.bronnen.map((b, k) => ({ o: maak(b, seed + k), slot: s.slots[k] })).filter((x): x is Item => !!x.o)
    const nu = Date.now()
    setRun({ items, antw: items.map(() => null), vlag: items.map(() => false), i: 0, start: nu, einde: nu + minuten * 60_000, cfg: { vak: 'biologie-thk', preset, aantal, minuten, punten } })
    setVerslag(null)
    window.scrollTo(0, 0)
  }
  const indienen = async (r: Lopend) => {
    if (bezig.current) return
    bezig.current = true
    const duurSec = Math.round((Date.now() - r.start) / 1000)
    const uit = r.items.map((x, k) => ({ juist: r.antw[k] === x.o.opties.find((o) => o.juist)?.id, blanco: r.antw[k] === null }))
    const s = score(uit, r.cfg.punten)
    const perHoofdstuk: ExamRec['perHoofdstuk'] = {}
    for (const [k, it] of r.items.entries()) {
      const e = (perHoofdstuk[it.o.hoofdstuk] ??= { punten: 0, max: 0 })
      e.punten += uit[k].juist ? 1 : 0
      e.max += 1
      if (!uit[k].blanco) await logAntwoord(it.o, { juist: uit[k].juist, gekozen: r.antw[k], ms: 0 })
    }
    await db.examens.add({ ts: Date.now(), score: s.op20, maxScore: 20, procent: s.procent, duurSec, aantal: r.items.length, perHoofdstuk, config: r.cfg, vragen: r.items.map((x, k) => ({ id: x.o.id, slot: x.slot, juist: uit[k].juist, blanco: uit[k].blanco })) })
    laatste = { items: r.items, antw: r.antw, cfg: r.cfg, duurSec }
    lopend = null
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
        <div className="card"><VraagBlok o={it.o} gekozen={run.antw[run.i]} kies={(id) => zet({ antw: run.antw.map((x, k) => (k === run.i ? id : x)) })} /></div>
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
        <button className="text-sm underline" onClick={() => { if (confirm('Proefexamen stoppen zonder indienen?')) { lopend = null; setRun(null) } }}>Stoppen zonder indienen</button>
      </div>
    )
  }

  const perSoort: Record<string, number> = {}
  for (const x of voorbeeld.slots) perSoort[SLOT_LABEL[x]] = (perSoort[SLOT_LABEL[x]] ?? 0) + 1
  const perH: Record<string, number> = {}
  for (const b of [...voorbeeld.bronnen].sort((a, b) => nummer(a.hoofdstuk) - nummer(b.hoofdstuk))) perH[kort(b.hoofdstuk)] = (perH[kort(b.hoofdstuk)] ?? 0) + 1
  return (
    <div className="space-y-4">
      <PaginaTitel>Proefexamen</PaginaTitel>
      <p className="rounded-xl border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900 dark:border-amber-500/40 dark:bg-amber-500/10 dark:text-amber-100"><b>Verdeling en vorm zijn een schatting.</b> Zeker is alleen: meerkeuze. Duur, puntenverdeling en giscorrectie staan nergens in de bronnen; daarom kan je ze hieronder aanpassen.</p>
      <p className="text-sm text-slate-600 dark:text-slate-400">Meerkeuze met 4 opties, geen feedback tot je indient. Oude vragen en nieuwe vragen door elkaar, elk A-concept (in beide examenjaren gevraagd) minstens één keer. Onvolledig overgeleverde en te controleren vragen doen niet mee.</p>
      <div className="grid gap-2 sm:grid-cols-3">
        {PRESETS.map((x) => (
          <button key={x.id} onClick={() => kiesPreset(x.id)} className={`card text-left ${preset === x.id ? 'outline outline-2 outline-teal-600' : ''}`}>
            <p className="font-semibold">{x.naam}</p>
            <p className="text-xs text-slate-500">{x.uitleg}</p>
          </button>
        ))}
      </div>
      <div className="grid gap-3 sm:grid-cols-4">
        <label className="text-sm">Aantal vragen<input type="number" min={5} max={60} className="input mt-1" value={aantal} onChange={(e) => setAantal(Math.max(5, Math.min(60, Number(e.target.value) || 20)))} /></label>
        <label className="text-sm">Minuten<input type="number" min={5} max={240} className="input mt-1" value={minuten} onChange={(e) => setMinuten(Math.max(5, Number(e.target.value) || 45))} /></label>
        <label className="text-sm">Fout antwoord
          <select className="input mt-1" value={String(punten.fout)} onChange={(e) => setPunten({ ...punten, fout: Number(e.target.value) })}>
            {STRAF_KEUZES.map((k) => <option key={k.naam} value={String(k.waarde)}>{k.naam}</option>)}
          </select>
        </label>
        <label className="text-sm">Blanco
          <select className="input mt-1" value={`${punten.juist}|${punten.blanco}`} onChange={(e) => { const [j, b] = e.target.value.split('|').map(Number); setPunten({ ...punten, juist: j, blanco: b }) }}>
            <option value="1|0">0 (standaard)</option>
            <option value="1|-0.25">−1/4</option>
          </select>
        </label>
      </div>
      <div className="card space-y-1 text-sm">
        <p><b>Per soort</b> (schatting): {Object.entries(perSoort).map(([d, n]) => `${d} ${n}`).join(' · ')}</p>
        <p><b>Per hoofdstuk</b> (schatting): {Object.entries(perH).map(([d, n]) => `${d} ${n}`).join(' · ')}</p>
        <p><b>A-concepten</b>: {A_CONCEPTEN.map((a) => a.naam).join(' · ')}{voorbeeld.aGemist.length > 0 && <span className="text-amber-700 dark:text-amber-300"> (bij {aantal} vragen passen ze niet allemaal)</span>}</p>
      </div>
      <button className="btn btn-primary" onClick={start}>Start proefexamen</button>
    </div>
  )
}
