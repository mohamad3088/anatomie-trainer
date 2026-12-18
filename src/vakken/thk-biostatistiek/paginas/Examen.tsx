// Proefexamen (/thk/biostat/examen): zoals het echte examen. 40 vragen (18 theorie, 9 werkzittingen, 7 Verbakel,
// 6 tandheelkundig deel), 4 opties, +1 / −1/3 / blanco 0, geen feedback tot je indient, timer (duur niet gekend:
// standaard 90 min, schatting). Samenstelling in examen.ts (puur, getest). Opgeslagen in db.examens met
// config.vak = 'thk-biostatistiek'; elke beantwoorde vraag wordt gelogd met lab:<gekozen>@<juist>.
import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { PaginaTitel } from '../../../components/Pagina'
import { db, type ExamRec, type LogRec } from '../../../lib/db'
import { mulberry32 } from '../../../lib/questions'
import { logVan } from '../../../lib/srs'
import { DATA, K } from '../bank'
import {
  EXAMEN_BLOKKEN, PRESETS, STANDAARD_MINUTEN, examenBlokVan, examenWaardig, gewicht, jarenPerGroep, quotaPerBlok, score, stelSamen,
  type ExamenBlokId, type ExamenConfig, type PresetId, type Samenstelling,
} from '../examen'
import { GEZIEN, gegevenVan, type TbsSpec } from '../kaarten'
import { thkBiostatLogs } from '../laad'
import type { Opgave } from '../types'
import Md from '../ui/Md'
import Visueel from '../ui/Visueel'

type Item = { spec: TbsSpec; o: Opgave }
type Lopend = { items: Item[]; antw: (number | null)[]; vlag: boolean[]; i: number; start: number; einde: number; cfg: ExamenConfig; samen: Samenstelling }
type Verslag = { items: Item[]; antw: (number | null)[]; cfg: ExamenConfig; duurSec: number }
// blijft staan als je even wegnavigeert
let lopend: Lopend | null = null
let laatste: Verslag | null = null

const JAREN = jarenPerGroep(DATA.oud)
const BLOK_NAAM = Object.fromEntries(EXAMEN_BLOKKEN.map((b) => [b.id, b.naam])) as Record<ExamenBlokId, string>
const L = 'ABCD'

/** kaarten waarvan het laatste antwoord fout was */
function laatsteFout(logs: LogRec[]): Set<string> {
  const m = new Map<string, LogRec>()
  for (const l of logs) if (!m.has(l.kaartId) || m.get(l.kaartId)!.ts < l.ts) m.set(l.kaartId, l)
  return new Set([...m].filter(([, l]) => l.rating === 1).map(([id]) => id))
}

function Klok({ einde, op }: { einde: number; op: () => void }) {
  const [nu, setNu] = useState(Date.now())
  useEffect(() => {
    const t = setInterval(() => setNu(Date.now()), 1000)
    return () => clearInterval(t)
  }, [])
  const rest = Math.max(0, einde - nu)
  useEffect(() => {
    if (rest === 0) op()
  }, [rest === 0])
  const m = Math.floor(rest / 60_000)
  const s = Math.floor((rest % 60_000) / 1000)
  return <span className={`font-mono font-semibold ${rest < 5 * 60_000 ? 'text-rose-600 dark:text-rose-400' : ''}`} aria-label="resterende tijd">{m}:{String(s).padStart(2, '0')}</span>
}

function Vraag({ it, gekozen, kies }: { it: Item; gekozen: number | null; kies: (k: number | null) => void }) {
  return (
    <div className="space-y-3">
      <div lang={it.o.taal === 'en' ? 'en' : 'nl'}><Md tekst={it.o.stam} className="leading-relaxed" /></div>
      {it.o.visual && <Visueel v={it.o.visual} />}
      <div className="grid gap-2">
        {it.o.opties.map((x, k) => {
          const aan = gekozen === k
          return (
            <button key={k} type="button" data-optie={k} onClick={() => kies(aan ? null : k)} className={`flex items-start gap-3 rounded-xl border px-3.5 py-3 text-left ${aan ? 'border-teal-600 bg-teal-50 ring-1 ring-teal-600 dark:bg-teal-500/10' : 'border-slate-200 bg-white hover:border-slate-300 dark:border-slate-700 dark:bg-slate-900'}`}>
              <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-xs font-bold text-slate-600 dark:bg-slate-800 dark:text-slate-300">{L[k]}</span>
              <Md tekst={x.tekst} className="min-w-0 flex-1 pt-0.5" />
            </button>
          )
        })}
      </div>
      <p className="text-xs text-slate-500 dark:text-slate-400">Klik nog eens op je keuze om de vraag blanco te laten.</p>
    </div>
  )
}

function VerslagView({ v, opnieuw }: { v: Verslag; opnieuw: () => void }) {
  const uit = v.items.map((x, k) => ({ juist: v.antw[k] !== null && x.o.opties[v.antw[k]!].juist, blanco: v.antw[k] === null }))
  const s = score(uit)
  const [alleen, setAlleen] = useState(false)
  const perBlok = EXAMEN_BLOKKEN.map((b) => {
    const ks = v.items.map((it, k) => ({ it, k })).filter((x) => examenBlokVan(x.it.spec.blok) === b.id)
    return { b, sc: score(ks.map((x) => uit[x.k])) }
  }).filter((x) => x.sc.max)
  return (
    <div className="space-y-4">
      <PaginaTitel>Verslag proefexamen</PaginaTitel>
      <section className="kerncijfers">
        <div className="card"><p className="text-2xl font-bold">{s.op20.toLocaleString('nl-BE')}/20</p><p className="text-xs text-slate-500">{s.punten.toLocaleString('nl-BE')} van {s.max} punten (ruw)</p></div>
        <div className="card"><p className="text-2xl font-bold">{s.juist} · {s.fout} · {s.blanco}</p><p className="text-xs text-slate-500">juist · fout · blanco (+1 / −1/3 / 0)</p></div>
        <div className="card"><p className="text-2xl font-bold">{Math.max(1, Math.round(v.duurSec / 60))} min</p><p className="text-xs text-slate-500">van {v.cfg.minuten} (duur is een schatting)</p></div>
        <div className="card"><p className="text-2xl font-bold">{(Math.round(s.op20 * 0.9 * 10) / 10).toLocaleString('nl-BE')}/18</p><p className="text-xs text-slate-500">het examen telt 90 %; de bibliotheektaak de overige 10 % (2/20)</p></div>
      </section>
      <div className="card space-y-1 text-sm">
        <p className="font-semibold">Per blok</p>
        {perBlok.map(({ b, sc }) => <p key={b.id}>{b.naam}: {sc.juist} juist, {sc.fout} fout, {sc.blanco} blanco · {sc.punten.toLocaleString('nl-BE')}/{sc.max}</p>)}
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <button className="btn btn-primary" onClick={opnieuw}>Nieuw proefexamen</button>
        <Link className="btn" to="/thk/biostat/rapport">Naar het rapport</Link>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={alleen} onChange={(e) => setAlleen(e.target.checked)} />Alleen fout en blanco</label>
      </div>
      {v.items.map((it, k) => {
        if (alleen && uit[k].juist) return null
        const gekozen = v.antw[k]
        const juist = it.o.opties.findIndex((x) => x.juist)
        return (
          <div key={k} className="card space-y-3" data-verslag={k}>
            <p className="text-xs text-slate-500 dark:text-slate-400">Vraag {k + 1} · {BLOK_NAAM[examenBlokVan(it.spec.blok)]} · H{it.o.hoofdstuk} · <b className={uit[k].blanco ? '' : uit[k].juist ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}>{uit[k].blanco ? 'blanco (0)' : uit[k].juist ? 'juist (+1)' : 'fout (−1/3)'}</b></p>
            <div lang={it.o.taal === 'en' ? 'en' : 'nl'}><Md tekst={it.o.stam} className="leading-relaxed" /></div>
            {it.o.visual && <Visueel v={it.o.visual} />}
            <ul className="space-y-2">
              {it.o.opties.map((x, j) => (
                <li key={j} className={`rounded-lg border px-3 py-2 text-sm ${x.juist ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40' : j === gekozen ? 'border-rose-500 bg-rose-50 dark:bg-rose-950/40' : 'border-slate-200 dark:border-slate-700'}`}>
                  <div className="flex gap-2"><b>{L[j]}.</b><Md tekst={x.tekst} className="min-w-0 flex-1" /></div>
                  <div className="mt-1 text-xs text-slate-600 dark:text-slate-300">
                    {x.juist ? (j === gekozen ? 'Juist, dit koos je.' : 'Het juiste antwoord.') : <>{j === gekozen && <b>Jouw keuze. </b>}{x.waarom ? <Md tekst={`Waarom fout: ${x.waarom}`} /> : 'Fout.'}</>}
                  </div>
                </li>
              ))}
            </ul>
            <p className="text-sm"><b>Jouw antwoord:</b> {gekozen === null ? 'blanco' : L[gekozen]} · <b>Juist:</b> {L[juist]}</p>
            <Md tekst={it.o.uitleg} className="text-sm" />
            <p className="text-xs text-slate-500 dark:text-slate-400">Bron: H{it.o.hoofdstuk}, “{it.o.kop}” · <Link className="underline" to={`/thk/biostat/lezen/${it.o.sectie}`}>Lees dit na</Link></p>
          </div>
        )
      })}
    </div>
  )
}

export default function ThkBiostatExamen() {
  const [preset, setPreset] = useState<PresetId>('echt')
  const [blok, setBlok] = useState<ExamenBlokId>('theorie')
  const [aantal, setAantal] = useState(40)
  const [minuten, setMinuten] = useState(STANDAARD_MINUTEN)
  const [run, setRunState] = useState<Lopend | null>(lopend)
  const [verslag, setVerslag] = useState<Verslag | null>(laatste)
  const [logs, setLogs] = useState<LogRec[] | null>(null)
  const bezig = useRef(false)
  const setRun = (r: Lopend | null) => {
    lopend = r
    setRunState(r)
  }
  useEffect(() => {
    void thkBiostatLogs().then(setLogs)
  }, [])

  const fout = useMemo(() => (logs ? laatsteFout(logs) : new Set<string>()), [logs])
  const pool = useMemo(() => {
    const alle = K.vragen.filter(examenWaardig)
    if (preset === 'klassiekers') return alle.filter((s) => s.klassieker)
    if (preset === 'fouten') return alle.filter((s) => fout.has(s.id))
    return alle
  }, [preset, fout])
  const quota = useMemo(() => {
    if (preset === 'echt') return quotaPerBlok(40)
    if (preset === 'blok') return new Map([[blok, aantal]]) as Map<ExamenBlokId, number>
    return quotaPerBlok(Math.min(aantal, pool.length))
  }, [preset, blok, aantal, pool.length])
  const voorbeeld = useMemo(() => stelSamen({ pool, quota, rng: mulberry32(1), aanvullen: preset === 'klassiekers' || preset === 'fouten' }), [pool, quota, preset])

  const kiesPreset = (id: PresetId) => {
    setPreset(id)
    const n = id === 'echt' ? 40 : id === 'blok' ? EXAMEN_BLOKKEN.find((b) => b.id === blok)!.vragen : 20
    setAantal(n)
    setMinuten(Math.max(5, Math.round((STANDAARD_MINUTEN * n) / 40)))
  }
  const kiesBlok = (b: ExamenBlokId) => {
    setBlok(b)
    const n = EXAMEN_BLOKKEN.find((x) => x.id === b)!.vragen
    setAantal(n)
    setMinuten(Math.max(5, Math.round((STANDAARD_MINUTEN * n) / 40)))
  }

  const start = () => {
    const seed = Date.now() % 2 ** 31
    const rng = mulberry32(seed)
    const samen = stelSamen({ pool, quota, rng, gewicht: (s) => gewicht(s, JAREN, GEZIEN.keren), aanvullen: preset === 'klassiekers' || preset === 'fouten' })
    const items = samen.vragen.map((spec) => ({ spec, o: K.opgave(spec.id, { rng }) })).filter((x): x is Item => !!x.o && x.o.opties.length === 4)
    const nu = Date.now()
    setRun({ items, antw: items.map(() => null), vlag: items.map(() => false), i: 0, start: nu, einde: nu + minuten * 60_000, cfg: { vak: 'thk-biostatistiek', preset, blok: preset === 'blok' ? blok : null, aantal: items.length, minuten }, samen })
    laatste = null
    setVerslag(null)
    window.scrollTo(0, 0)
  }

  const indienen = async (r: Lopend) => {
    if (bezig.current) return
    bezig.current = true
    const nu = new Date()
    const duurSec = Math.round((Date.now() - r.start) / 1000)
    const uit = r.items.map((x, k) => ({ juist: r.antw[k] !== null && x.o.opties[r.antw[k]!].juist, blanco: r.antw[k] === null }))
    const s = score(uit)
    const perHoofdstuk: ExamRec['perHoofdstuk'] = {}
    const logs: LogRec[] = []
    for (const [k, it] of r.items.entries()) {
      const b = examenBlokVan(it.spec.blok)
      const e = (perHoofdstuk[b] ??= { punten: 0, max: 0 })
      e.punten += uit[k].blanco ? 0 : uit[k].juist ? 1 : -1 / 3
      e.max += 1
      if (!uit[k].blanco) {
        const gekozen = it.o.opties[r.antw[k]!]
        logs.push(logVan(it.spec, uit[k].juist ? 3 : 1, uit[k].juist ? 1 : 0, 0, 'oefenen', nu, gegevenVan(gekozen, it.o.opties.find((x) => x.juist))))
      }
    }
    await db.logs.bulkAdd(logs)
    await db.examens.add({
      ts: nu.getTime(), score: s.op20, maxScore: 20, procent: s.procent, duurSec, aantal: r.items.length, perHoofdstuk, config: r.cfg,
      vragen: r.items.map((x, k) => ({ id: x.spec.id, juist: uit[k].juist, blanco: uit[k].blanco, gegeven: r.antw[k] === null ? null : L[r.antw[k]!] })),
    })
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
          <button className="btn btn-primary" data-indienen onClick={() => { if (confirm(`Indienen? ${run.items.length - beantwoord} vragen blijven blanco.`)) void indienen(run) }}>Indienen</button>
        </div>
        <p className="text-xs text-slate-500 dark:text-slate-400">{BLOK_NAAM[examenBlokVan(it.spec.blok)]}</p>
        <div className="card"><Vraag key={run.i} it={it} gekozen={run.antw[run.i]} kies={(k) => zet({ antw: run.antw.map((x, j) => (j === run.i ? k : x)) })} /></div>
        <div className="flex flex-wrap items-center gap-2">
          <button className="btn" disabled={run.i === 0} onClick={() => { zet({ i: run.i - 1 }); window.scrollTo(0, 0) }}>← Vorige</button>
          <button className="btn" data-volgende disabled={run.i === run.items.length - 1} onClick={() => { zet({ i: run.i + 1 }); window.scrollTo(0, 0) }}>Volgende →</button>
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={run.vlag[run.i]} onChange={() => zet({ vlag: run.vlag.map((x, k) => (k === run.i ? !x : x)) })} />Markeer om na te kijken</label>
        </div>
        <div className="flex flex-wrap gap-1">
          {run.items.map((_, k) => (
            <button key={k} aria-label={`Vraag ${k + 1}`} onClick={() => zet({ i: k })} className={`h-8 w-8 rounded-md border text-xs ${k === run.i ? 'ring-2 ring-teal-600' : ''} ${run.vlag[k] ? 'border-amber-500 bg-amber-100 dark:bg-amber-500/20' : run.antw[k] !== null ? 'border-slate-400 bg-slate-200 dark:bg-slate-700' : 'border-slate-200 dark:border-slate-700'}`}>{k + 1}</button>
          ))}
        </div>
        <button className="text-sm text-slate-500 underline" onClick={() => { if (confirm('Het proefexamen stoppen zonder in te dienen?')) setRun(null) }}>Stoppen zonder indienen</button>
      </div>
    )
  }

  const tekortTekst = voorbeeld.tekort.map((t) => `${BLOK_NAAM[t.blok]} (${t.gevonden}/${t.gevraagd})`).join(', ')
  return (
    <div className="space-y-4">
      <PaginaTitel>Proefexamen</PaginaTitel>
      <p className="text-sm text-slate-600 dark:text-slate-400">
        Zoals het examen: 40 meerkeuzevragen met 4 opties, +1 juist, −1/3 fout, 0 blanco, zonder rekenmachine en zonder feedback tot je indient. Vragen die vaker terugkwamen op de oude examens worden vaker getrokken. Oude vragen met een onzeker antwoord, vragen die nog nagekeken worden en wat geen leerstof meer is, doen niet mee.
      </p>
      <div className="grid gap-2 sm:grid-cols-2">
        {PRESETS.map((x) => (
          <button key={x.id} data-preset={x.id} onClick={() => kiesPreset(x.id)} className={`card text-left ${preset === x.id ? 'outline outline-2 outline-teal-600' : ''}`}>
            <p className="font-semibold">{x.naam}</p>
            <p className="text-xs text-slate-500 dark:text-slate-400">{x.uitleg}</p>
          </button>
        ))}
      </div>
      <div className="grid gap-3 sm:grid-cols-3">
        {preset === 'blok' && (
          <label className="text-sm">Blok
            <select className="input mt-1" value={blok} onChange={(e) => kiesBlok(e.target.value as ExamenBlokId)}>
              {EXAMEN_BLOKKEN.map((b) => <option key={b.id} value={b.id}>{b.naam} ({b.vragen})</option>)}
            </select>
          </label>
        )}
        {preset !== 'echt' && (
          <label className="text-sm">Aantal vragen
            <input type="number" min={1} max={60} className="input mt-1" value={aantal} onChange={(e) => setAantal(Math.max(1, Math.min(60, Number(e.target.value) || 1)))} />
          </label>
        )}
        <label className="text-sm">Minuten
          <input type="number" min={5} max={240} className="input mt-1" value={minuten} onChange={(e) => setMinuten(Math.max(5, Math.min(240, Number(e.target.value) || STANDAARD_MINUTEN)))} />
          <span className="mt-1 block text-xs text-slate-500 dark:text-slate-400">De duur van het examen is niet gekend: {STANDAARD_MINUTEN} minuten voor 40 vragen is een schatting.</span>
        </label>
      </div>
      <div className="card space-y-1 text-sm">
        <p><b>Samenstelling</b>: {EXAMEN_BLOKKEN.filter((b) => voorbeeld.perBlok[b.id]).map((b) => `${b.naam} ${voorbeeld.perBlok[b.id]}`).join(' · ') || 'geen vragen'}</p>
        {preset === 'fouten' && logs && <p className="text-slate-500 dark:text-slate-400">{pool.length} kaarten waarvan je laatste antwoord fout was.</p>}
        {preset === 'klassiekers' && <p className="text-slate-500 dark:text-slate-400">{pool.length} klassiekers (oude vragen uit minstens twee jaren en hun nagemaakte varianten) met een zeker antwoord.</p>}
        {tekortTekst && <p className="text-amber-700 dark:text-amber-300">Te weinig vragen voor {tekortTekst}{preset === 'klassiekers' || preset === 'fouten' ? ': aangevuld uit de andere blokken.' : '.'}</p>}
      </div>
      <button className="btn btn-primary" data-start onClick={start} disabled={!voorbeeld.vragen.length}>Start proefexamen</button>
    </div>
  )
}
