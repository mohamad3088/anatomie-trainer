// Proefexamen (/thk-ontleed/examen): blauwdruk van het echte examen 2024–2025 (examen.ts), timer, geen feedback tijdens
// het examen, blanco mag. Meerkeuze en J/F met giscorrectie, open en benoemen zonder straf (bijna = ½).
// Na het indienen: per vraag jouw antwoord, het juiste antwoord, uitleg en "Lees dit na". Opgeslagen in db.examens
// met config.vak = 'ontleedkunde-thk'; elke beantwoorde vraag wordt ook gelogd (rapport).
import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import FiguurView from '../../../components/FiguurView'
import { PaginaTitel } from '../../../components/Pagina'
import { db, type ExamRec } from '../../../lib/db'
import { mulberry32 } from '../../../lib/questions'
import { logVan } from '../../../lib/srs'
import { aantalVragen, DEEL_LABEL, PRESETS, perDeel, scoreItem, SOORT_LABEL, stelSamen, totaal, type Antwoord, type Deel, type ExamenConfig, type Item, type Samenstelling, type Uitkomst } from '../examen'

type Lopend = { items: Item[]; antw: Antwoord[]; vlag: boolean[]; i: number; start: number; einde: number; cfg: ExamenConfig; tekort: Samenstelling['tekort'] }
type Verslag = { items: Item[]; antw: Antwoord[]; uit: Uitkomst[]; cfg: ExamenConfig; duurSec: number }
/** blijft staan als je even wegnavigeert */
let laatste: Verslag | null = null
let lopend: Lopend | null = null

const fmt = (x: number) => x.toLocaleString('nl-BE', { maximumFractionDigits: 2 })

function Klok({ einde, op }: { einde: number; op: () => void }) {
  const [nu, setNu] = useState(Date.now())
  useEffect(() => { const t = setInterval(() => setNu(Date.now()), 1000); return () => clearInterval(t) }, [])
  const rest = Math.max(0, einde - nu)
  const af = rest === 0
  useEffect(() => { if (af) op() }, [af])
  const m = Math.floor(rest / 60_000), s = Math.floor((rest % 60_000) / 1000)
  return <span className={`font-mono font-semibold ${rest < 5 * 60_000 ? 'text-rose-600' : ''}`}>{m}:{String(s).padStart(2, '0')}</span>
}

function VraagBlok({ it, a, zet, verslag }: { it: Item; a: Antwoord; zet?: (a: Antwoord) => void; verslag?: Uitkomst }) {
  const v = it.vraag
  return (
    <div className="space-y-3">
      <p className="text-xs text-slate-500">{DEEL_LABEL[it.deel]} · {SOORT_LABEL[it.soort]}{v.opties && v.vorm === 'mc' && it.soort !== 'jf' ? ' · giscorrectie −1/3' : it.soort === 'jf' ? ' · giscorrectie −1' : ' · geen straf'}</p>
      {v.figuur && <div className="flex justify-center"><FiguurView figuur={v.figuur} zonderMaskers={!!verslag} /></div>}
      <h2 className="text-lg font-bold leading-snug">{v.prompt}</h2>
      {v.sub && <p className="text-sm text-slate-500">{v.sub}</p>}
      {v.vorm === 'mc' ? (
        <div className="grid gap-2">
          {v.opties!.map((o, k) => {
            const aan = a.keuze === o.id
            const juist = v.juisteIds?.includes(o.id)
            const kleur = verslag ? (juist ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-900/20' : aan ? 'border-rose-500 bg-rose-50 dark:bg-rose-900/20' : 'border-slate-200 dark:border-slate-700') : aan ? 'border-teal-600 bg-teal-50 ring-1 ring-teal-600 dark:bg-teal-500/10' : 'border-slate-200 bg-white hover:border-slate-300 dark:border-slate-700 dark:bg-slate-900'
            return (
              <button key={o.id} disabled={!!verslag} onClick={() => zet?.({ keuze: aan ? null : o.id })} className={`flex items-start gap-3 rounded-xl border px-3.5 py-3 text-left ${kleur}`}>
                <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-xs font-bold text-slate-600 dark:bg-slate-800 dark:text-slate-300">{String.fromCharCode(65 + k)}</span>
                <span className="min-w-0 flex-1 pt-0.5">{o.tekst}</span>
              </button>
            )
          })}
        </div>
      ) : verslag ? (
        <p className="rounded-lg border border-slate-200 px-3 py-2 dark:border-slate-700">Jouw antwoord: <b>{a.tekst?.trim() || '(blanco)'}</b></p>
      ) : (
        <input className="input" value={a.tekst ?? ''} placeholder="Typ je antwoord (leeg = blanco)" aria-label="Antwoord" onChange={(e) => zet?.({ tekst: e.target.value })} />
      )}
    </div>
  )
}

function VerslagView({ v, opnieuw }: { v: Verslag; opnieuw: () => void }) {
  const s = totaal(v.uit)
  const d = perDeel(v.items, v.uit)
  const [alleen, setAlleen] = useState(true)
  return (
    <div className="space-y-4">
      <PaginaTitel>Verslag proefexamen</PaginaTitel>
      <section className="kerncijfers">
        <div className="card"><p className="text-2xl font-bold">{fmt(s.op20)}/20</p><p className="text-xs text-slate-500">{fmt(s.punten)} van {s.max} punten</p></div>
        <div className="card"><p className="text-2xl font-bold">{s.juist} · {s.bijna} · {s.fout} · {s.blanco}</p><p className="text-xs text-slate-500">juist · bijna · fout · blanco</p></div>
        <div className="card"><p className="text-2xl font-bold">{Math.round(v.duurSec / 60)} min</p><p className="text-xs text-slate-500">van {v.cfg.minuten} (schatting)</p></div>
      </section>
      <div className="card space-y-1">
        <p className="font-semibold">Per deel</p>
        {(Object.entries(d) as [Deel, ReturnType<typeof totaal>][]).map(([deel, x]) => (
          <p key={deel} className="text-sm">{DEEL_LABEL[deel]}: <b>{fmt(x.op20)}/20</b> ({fmt(x.punten)} van {x.max}; {x.fout} fout, {x.blanco} blanco)</p>
        ))}
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <button className="btn btn-primary" onClick={opnieuw}>Nieuw proefexamen</button>
        <Link className="btn" to="/thk-ontleed/rapport">Naar het rapport</Link>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={alleen} onChange={(e) => setAlleen(e.target.checked)} />Alleen fout, bijna en blanco</label>
      </div>
      {v.items.map((it, k) => (alleen && v.uit[k].oordeel === 'juist' ? null : (
        <div key={k} className="card space-y-2">
          <p className="text-xs font-semibold">Vraag {k + 1} · {v.uit[k].oordeel} · {fmt(v.uit[k].punten)} punt</p>
          <VraagBlok it={it} a={v.antw[k]} verslag={v.uit[k]} />
          <p className="text-sm"><b>Juist:</b> {it.vraag.antwoordTekst}</p>
          {it.vraag.uitleg && <p className="text-sm text-slate-600 dark:text-slate-400"><b>Uitleg:</b> {it.vraag.uitleg}</p>}
          {it.vraag.letOp?.map((l, j) => <p key={j} className="text-sm text-amber-800 dark:text-amber-300"><b>Let op:</b> {l}</p>)}
          <p className="text-xs text-slate-500">Bron: {it.vraag.bron}</p>
          {it.vraag.lees && <Link className="text-sm underline" to={`/thk-ontleed/lezen/${it.vraag.lees.sectie}`}>Lees dit na</Link>}
        </div>
      )))}
    </div>
  )
}

export default function ThkProefexamen() {
  const [preset, setPreset] = useState('echt')
  const p = PRESETS.find((x) => x.id === preset)!
  const [minuten, setMinuten] = useState(p.minuten)
  const [run, setRun] = useState<Lopend | null>(lopend)
  const [verslag, setVerslag] = useState<Verslag | null>(laatste)
  const [bezigSamen, setBezigSamen] = useState(false)
  const bezig = useRef(false)
  useEffect(() => { lopend = run }, [run])

  const kiesPreset = (id: string) => { const q = PRESETS.find((x) => x.id === id)!; setPreset(id); setMinuten(q.minuten) }
  const start = () => {
    setBezigSamen(true)
    setTimeout(() => {
      const samen = stelSamen(p.blauwdruk, mulberry32(Date.now() % 2 ** 31))
      const nu = Date.now()
      setRun({ items: samen.items, antw: samen.items.map(() => ({ keuze: null, tekst: '' })), vlag: samen.items.map(() => false), i: 0, start: nu, einde: nu + minuten * 60_000, cfg: { vak: 'ontleedkunde-thk', preset, minuten, blauwdruk: p.blauwdruk }, tekort: samen.tekort })
      setVerslag(null)
      setBezigSamen(false)
      window.scrollTo(0, 0)
    }, 20)
  }
  const indienen = async (r: Lopend) => {
    if (bezig.current) return
    bezig.current = true
    const nu = new Date()
    const duurSec = Math.round((Date.now() - r.start) / 1000)
    const uit = r.items.map((it, k) => scoreItem(it.vraag, r.antw[k]))
    const s = totaal(uit)
    const perHoofdstuk: ExamRec['perHoofdstuk'] = {}
    for (const [k, it] of r.items.entries()) {
      const e = (perHoofdstuk[it.spec.hoofdstuk] ??= { punten: 0, max: 0 })
      e.punten += uit[k].punten
      e.max += 1
      if (uit[k].oordeel === 'blanco') continue
      const keuze = r.antw[k].keuze
      const gegeven = it.vraag.vorm === 'mc' && keuze ? `lab:${keuze}@${it.vraag.juisteIds?.[0] ?? ''}` : undefined
      const rating = uit[k].oordeel === 'juist' ? 3 : uit[k].oordeel === 'bijna' ? 2 : 1
      await db.logs.add(logVan(it.spec, rating, Math.max(0, uit[k].punten), 0, 'oefenen', nu, gegeven))
    }
    const per = perDeel(r.items, uit)
    await db.examens.add({
      ts: nu.getTime(), score: s.op20, maxScore: 20, procent: s.procent, duurSec, aantal: r.items.length, perHoofdstuk,
      config: { ...r.cfg, perDeel: Object.fromEntries(Object.entries(per).map(([d, x]) => [d, x!.op20])) },
      vragen: r.items.map((x, k) => ({ id: x.spec.id, deel: x.deel, soort: x.soort, punten: uit[k].punten, oordeel: uit[k].oordeel })),
    })
    laatste = { items: r.items, antw: r.antw, uit, cfg: r.cfg, duurSec }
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
    const beantwoord = run.antw.filter((a) => a.keuze || a.tekst?.trim()).length
    return (
      <div className="space-y-3">
        <div className="sticky top-0 z-10 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white/95 px-3 py-2 text-sm backdrop-blur dark:border-slate-700 dark:bg-slate-900/95">
          <span>Vraag {run.i + 1} van {run.items.length} · {beantwoord} beantwoord</span>
          <Klok einde={run.einde} op={() => void indienen(run)} />
          <button className="btn btn-primary" onClick={() => { if (confirm(`Indienen? ${run.items.length - beantwoord} vragen blanco.`)) void indienen(run) }}>Indienen</button>
        </div>
        <div className="card" onKeyDown={(e) => { if (e.key === 'Enter' && run.i < run.items.length - 1) zet({ i: run.i + 1 }) }}>
          <VraagBlok key={run.i} it={it} a={run.antw[run.i]} zet={(a) => zet({ antw: run.antw.map((x, k) => (k === run.i ? { ...x, ...a } : x)) })} />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button className="btn" disabled={run.i === 0} onClick={() => zet({ i: run.i - 1 })}>← Vorige</button>
          <button className="btn" disabled={run.i === run.items.length - 1} onClick={() => zet({ i: run.i + 1 })}>Volgende →</button>
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={run.vlag[run.i]} onChange={() => zet({ vlag: run.vlag.map((x, k) => (k === run.i ? !x : x)) })} />Markeer om na te kijken</label>
        </div>
        <div className="flex flex-wrap gap-1">
          {run.items.map((x, k) => (
            <button key={k} title={`${DEEL_LABEL[x.deel]} · ${SOORT_LABEL[x.soort]}`} onClick={() => zet({ i: k })} className={`h-8 w-8 rounded-md border text-xs ${k === run.i ? 'ring-2 ring-teal-600' : ''} ${run.vlag[k] ? 'border-amber-500 bg-amber-100 dark:bg-amber-500/20' : run.antw[k].keuze || run.antw[k].tekst?.trim() ? 'border-slate-400 bg-slate-200 dark:bg-slate-700' : 'border-slate-200 dark:border-slate-700'}`}>{k + 1}</button>
          ))}
        </div>
        {run.tekort.length > 0 && <p className="text-xs text-amber-700 dark:text-amber-300">Te weinig vragen voor: {run.tekort.map((t) => `${DEEL_LABEL[t.deel]} ${SOORT_LABEL[t.soort]} (${t.gevonden}/${t.gevraagd})`).join(', ')}.</p>}
      </div>
    )
  }

  const b = p.blauwdruk
  return (
    <div className="space-y-4">
      <PaginaTitel>Proefexamen</PaginaTitel>
      <p className="text-sm text-slate-600 dark:text-slate-400">
        Zoals het examen van 2024–2025: open vragen, meerkeuze en juist/fout per deel, en structuren benoemen op genummerde beelden. Geen feedback tot je indient; blanco laten mag.
        Meerkeuze: juist +1, fout −1/3, blanco 0. Juist/fout: juist +1, fout −1. Open en benoemen: juist 1, bijna juist ½, fout 0.
        Feiten die nog te controleren zijn, doen niet mee.
      </p>
      <div className="grid gap-2 sm:grid-cols-2">
        {PRESETS.map((x) => (
          <button key={x.id} onClick={() => kiesPreset(x.id)} className={`card text-left ${preset === x.id ? 'outline outline-2 outline-teal-600' : ''}`}>
            <p className="font-semibold">{x.naam}</p>
            <p className="text-xs text-slate-500">{x.uitleg}</p>
          </button>
        ))}
      </div>
      <div className="card space-y-1 text-sm">
        <p><b>Hoofd-hals:</b> {b.hoofdhals.open} open · {b.hoofdhals.mc} meerkeuze · {b.hoofdhals.jf} juist/fout</p>
        <p><b>Lichaam:</b> {b.lichaam.open} open · {b.lichaam.mc} meerkeuze · {b.lichaam.jf} juist/fout</p>
        <p><b>Osteologie benoemen:</b> {b.osteo.hoofdhals} hoofd-hals · {b.osteo.lichaam} lichaam</p>
        <p className="text-slate-500">Samen {aantalVragen(b)} vragen.</p>
      </div>
      <label className="block max-w-xs text-sm">Minuten (schatting: de echte duur is niet gekend)
        <input type="number" min={5} max={300} className="input mt-1" value={minuten} onChange={(e) => setMinuten(Math.max(5, Number(e.target.value) || p.minuten))} />
      </label>
      <button className="btn btn-primary" onClick={start} disabled={bezigSamen}>{bezigSamen ? 'Samenstellen…' : 'Start proefexamen'}</button>
    </div>
  )
}
