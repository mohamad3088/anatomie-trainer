// Proefexamen Morfologie der tanden (/morf/examen): 18 meerkeuzevragen met giscorrectie + 2 open tekenvragen (elk /4),
// totaal /20. Verdeling (8 herkennen, 5 regels, 4 doorbraak, 1 theorie) en duur (90 min) zijn SCHATTINGEN. Geen feedback
// tijdens het examen; na het indienen vink je de checklist van de open vragen af, daarna het verslag per vraagtype.
// Opgeslagen in db.examens met config.vak = 'morfologie'; elk antwoord gaat ook in het logboek (rapport).
// Presets: "Standaard", "Proefexamen 10-12-2026" (de echte vragen, met chip "Te controleren" bij twijfel) en "Oude
// examens" (alleen als inhoud/examenvragen.json bestaat).
import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import Icoon from '../../../components/Icoon'
import { StopKnop } from '../../../components/Oefen'
import { PaginaTitel, StapKop } from '../../../components/Pagina'
import { db, type ExamRec } from '../../../lib/db'
import { mulberry32, type Rng } from '../../../lib/questions'
import { MC_SOORTEN, STANDAARD_MINUTEN, STANDAARD_VERDELING, labVan, nakijken, oudeExamens, proefexamen, somVerdeling, stelSamen, type ExamOpgave, type ExamSpec, type McItem, type OpenItem, type Samenstelling, type Verdeling } from '../examen'
import { herkenMc } from '../gen/herkennen'
import { EXAMENVRAGEN, INHOUD, TAND } from '../inhoud'
import { KAART, MORF_KAARTEN, maakHerk, maakOpgave, type MorfSpec } from '../kaarten'
import { bewaar, ratingVanFractie } from '../laad'
import { SOORT_LABEL } from '../opgave'
import type { ExamenConfig } from '../rapport'
import Beeld from '../ui/Beeld'
import { Checklist, ModelTekst } from '../ui/Kader'
import { Boog, TeControleren } from '../ui/OpgaveKaart'
import Tekenvlak, { pasIn, useSchermMaat, type Lijn } from '../ui/Tekenvlak'

type Preset = 'standaard' | 'proef' | 'oud'
const PRESETS: { id: Preset; naam: string; uitleg: string }[] = [
  { id: 'standaard', naam: 'Standaard', uitleg: '18 meerkeuze (verdeling instelbaar) + 2 open tekenvragen, uit de vragenbank en de generatoren.' },
  { id: 'proef', naam: 'Proefexamen 10-12-2026', uitleg: 'De echte vragen van het proefexamen in volgorde (dia 2–19) + de open vragen van dia 27 en 29.' },
  ...(EXAMENVRAGEN.length ? [{ id: 'oud' as const, naam: 'Oude examens', uitleg: `18 meerkeuze uit de oude examens (${EXAMENVRAGEN.length} vragen) + 2 open tekenvragen.` }] : []),
]

/** Opgave voor het examen; herkennen krijgt de afdekvlakken en spiegeling van het beeld mee. */
function maak(s: ExamSpec, rng: Rng): ExamOpgave | null {
  const spec = s as MorfSpec
  if (spec.vorm === 'herk') {
    const h = maakHerk(spec, rng)
    return h ? { ...herkenMc(h), maskers: h.beeld.maskers, gespiegeld: h.gespiegeld } : null
  }
  return maakOpgave(spec, rng)
}

type Lopend = { preset: Preset; s: Samenstelling; mc: (string | null)[]; tekst: string[]; lijnen: Lijn[][]; i: number; start: number; einde: number; minuten: number }
type Nakijk = Lopend & { duurSec: number; aan: Set<number>[] }
type Verslag = { preset: Preset; s: Samenstelling; mc: (string | null)[]; aan: Set<number>[]; duurSec: number; minuten: number; uitslag: ReturnType<typeof nakijken> }
// blijft staan als je wegnavigeert
let lopend: Lopend | null = null
let nakijkStand: Nakijk | null = null
let laatste: Verslag | null = null

function Klok({ einde, op }: { einde: number; op: () => void }) {
  const [nu, setNu] = useState(Date.now())
  useEffect(() => { const t = setInterval(() => setNu(Date.now()), 1000); return () => clearInterval(t) }, [])
  const rest = Math.max(0, einde - nu)
  useEffect(() => { if (rest === 0) op() }, [rest === 0])
  const m = Math.floor(rest / 60_000), s = Math.floor((rest % 60_000) / 1000)
  return <span className={`inline-flex items-center gap-1 font-mono font-semibold tabular-nums ${rest < 5 * 60_000 ? 'text-rose-600 dark:text-rose-400' : ''}`}><Icoon naam="Timer" size={15} />{m}:{String(s).padStart(2, '0')}</span>
}

function McBlok({ it, gekozen, kies, verslag }: { it: McItem; gekozen: string | null; kies?: (id: string | null) => void; verslag?: boolean }) {
  const o = it.opgave
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <span className="chip">{SOORT_LABEL[o.soort]}</span>
        {o.teControleren && <TeControleren twijfel={o.twijfel} />}
      </div>
      {o.beeld && <Beeld bestand={o.beeld} maskers={verslag ? [] : o.maskers} gespiegeld={o.gespiegeld} alt="Beeld bij de vraag" />}
      {o.boog && <Boog boog={o.boog} />}
      <h2 className="whitespace-pre-line text-lg font-bold leading-snug">{o.vraag}</h2>
      {o.stellingen && (
        <ol className="space-y-1.5 text-sm">
          {o.stellingen.map((s, i) => <li key={i} className="rounded-lg border border-slate-200 px-3 py-2 dark:border-slate-700"><b>{i === 0 ? 'I' : 'II'}.</b> {s}</li>)}
        </ol>
      )}
      <div className="grid gap-2" role="radiogroup">
        {o.opties.map((x, k) => {
          const aan = gekozen === x.id
          const kleur = verslag
            ? x.juist ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-900/20' : aan ? 'border-rose-500 bg-rose-50 dark:bg-rose-900/20' : 'border-slate-200 dark:border-slate-700'
            : aan ? 'border-teal-600 bg-teal-50 ring-1 ring-teal-600 dark:border-teal-400 dark:bg-teal-500/10' : 'border-slate-200 bg-white hover:border-slate-300 dark:border-slate-700 dark:bg-slate-900'
          return (
            <button key={x.id} role="radio" aria-checked={aan} disabled={verslag} onClick={() => kies?.(aan ? null : x.id)} className={`flex items-start gap-3 rounded-xl border px-3.5 py-3 text-left ${kleur}`}>
              <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-xs font-bold text-slate-600 dark:bg-slate-800 dark:text-slate-300">{String.fromCharCode(65 + k)}</span>
              <span className="min-w-0 flex-1 pt-0.5">{x.tekst}{verslag && !x.juist && (aan || false) && x.waarom && <span className="mt-1 block text-xs text-slate-600 dark:text-slate-400">{x.waarom}</span>}</span>
            </button>
          )
        })}
      </div>
    </div>
  )
}

function OpenKop({ it }: { it: OpenItem }) {
  const o = it.open
  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center gap-2">
        <span className="chip">Open tekenvraag · 4 punten</span>
        {o.teControleren && <TeControleren />}
      </div>
      {o.beeld && <Beeld bestand={o.beeld} alt="Beeld bij de vraag" />}
      <h2 className="text-lg font-bold leading-snug">{o.vraag}</h2>
      {o.teken?.length ? <p className="text-sm text-slate-600 dark:text-slate-400">Te tekenen: {o.teken.map((t) => `${TAND.get(t.tand)?.fdi ?? t.tand} (${t.aanzichten.join(', ')})`).join('; ')}.</p> : null}
    </div>
  )
}

export default function MorfExamen() {
  const [preset, setPreset] = useState<Preset>('standaard')
  const [verdeling, setVerdeling] = useState<Verdeling>(STANDAARD_VERDELING)
  const [minuten, setMinuten] = useState(STANDAARD_MINUTEN)
  const [run, setRunState] = useState<Lopend | null>(lopend)
  const [nakijk, setNakijkState] = useState<Nakijk | null>(nakijkStand)
  const [verslag, setVerslagState] = useState<Verslag | null>(laatste)
  const scherm = useSchermMaat()
  const bezig = useRef(false)
  const setRun = (r: Lopend | null) => { lopend = r; setRunState(r) }
  const setNakijk = (r: Nakijk | null) => { nakijkStand = r; setNakijkState(r) }
  const setVerslag = (r: Verslag | null) => { laatste = r; setVerslagState(r) }

  const start = () => {
    const rng = mulberry32(Date.now() % 2 ** 31)
    const specs = MORF_KAARTEN as ExamSpec[]
    const s = preset === 'proef'
      ? proefexamen({ vragen: INHOUD.vragen, spec: (id) => KAART.get(id), maak, open: INHOUD.open, rng })
      : preset === 'oud'
        ? oudeExamens({ specs, maak, open: INHOUD.open, rng })
        : stelSamen({ specs, maak, open: INHOUD.open, verdeling, rng })
    const n = s.mc.length + s.open.length
    if (!n) return
    const nu = Date.now()
    setRun({ preset, s, mc: s.mc.map(() => null), tekst: s.open.map(() => ''), lijnen: s.open.map(() => []), i: 0, start: nu, einde: nu + minuten * 60_000, minuten })
    setVerslag(null)
    window.scrollTo(0, 0)
  }

  const indienen = (r: Lopend) => {
    setNakijk({ ...r, duurSec: Math.round((Date.now() - r.start) / 1000), aan: r.s.open.map(() => new Set<number>()) })
    setRun(null)
    window.scrollTo(0, 0)
  }

  const afronden = async (k: Nakijk) => {
    if (bezig.current) return
    bezig.current = true
    const afgevinkt = k.s.open.map((o, j) => [...k.aan[j]].map((i) => o.open.checklist[i]?.gewicht ?? 0))
    const u = nakijken(k.s.mc.map((m, j) => ({ opgave: m.opgave, soort: m.opgave.soort, gekozen: k.mc[j] })), afgevinkt.map((a) => ({ afgevinkt: a })))
    const nu = Date.now()
    const perHoofdstuk: ExamRec['perHoofdstuk'] = {}
    for (const [j, m] of k.s.mc.entries()) {
      const a = u.antw[j]
      const e = (perHoofdstuk[m.opgave.hoofdstuk] ??= { punten: 0, max: 0 })
      e.punten += a.antwoord === 'juist' ? 1 : 0
      e.max += 1
      const spec = KAART.get(m.id)
      if (spec && a.antwoord !== 'blanco') await bewaar(spec, { rating: a.antwoord === 'juist' ? 3 : 1, punten: a.antwoord === 'juist' ? 1 : 0, ms: 0, gegeven: labVan(m.opgave, k.mc[j]!), bron: 'oefenen', fsrs: false })
    }
    for (const [j, o] of k.s.open.entries()) {
      const f = Math.min(1, u.open[j] / 4)
      const spec = KAART.get(`mo:open:${o.id}`)
      if (spec) await bewaar(spec, { rating: ratingVanFractie(f), punten: f, ms: 0, bron: 'oefenen', fsrs: false })
    }
    const config: ExamenConfig & { verdeling?: Verdeling } = { vak: 'morfologie', preset: k.preset, minuten: k.minuten, perSoort: u.perSoort.map((r) => ({ soort: r.soort, punten: r.punten, max: r.max })), ...(k.preset === 'standaard' ? { verdeling } : {}) }
    await db.examens.add({
      ts: nu, score: u.totaal, maxScore: u.max, procent: u.procent, duurSec: k.duurSec, aantal: k.s.mc.length + k.s.open.length, perHoofdstuk, config,
      vragen: [...k.s.mc.map((m, j) => ({ id: m.id, soort: m.opgave.soort, antwoord: u.antw[j].antwoord })), ...k.s.open.map((o, j) => ({ id: `mo:open:${o.id}`, soort: 'tekenen', punten: u.open[j] }))],
    })
    setVerslag({ preset: k.preset, s: k.s, mc: k.mc, aan: k.aan, duurSec: k.duurSec, minuten: k.minuten, uitslag: u })
    setNakijk(null)
    bezig.current = false
    window.scrollTo(0, 0)
  }

  if (verslag) return <VerslagView v={verslag} opnieuw={() => setVerslag(null)} />

  if (nakijk)
    return (
      <div className="space-y-4">
        <PaginaTitel>Open vragen nakijken</PaginaTitel>
        <p className="text-sm text-slate-600 dark:text-slate-400">Vergelijk je antwoord met het modelantwoord en vink eerlijk af wat je hebt (de gewichten tellen op tot 4). Daarna zie je je score.</p>
        {nakijk.s.open.map((it, j) => {
          const som = [...nakijk.aan[j]].reduce((s, i) => s + (it.open.checklist[i]?.gewicht ?? 0), 0)
          const maat = pasIn(4, 3, Math.min(scherm.b - 64, 560), 360)
          return (
            <section key={it.id} className="card space-y-3">
              <OpenKop it={it} />
              {nakijk.tekst[j] && <p className="whitespace-pre-line rounded-lg bg-slate-50 px-3 py-2 text-sm dark:bg-slate-800/60"><b>Jouw antwoord:</b> {nakijk.tekst[j]}</p>}
              {nakijk.lijnen[j].length > 0 && <Tekenvlak breedte={maat.breedte} hoogte={maat.hoogte} lijnen={nakijk.lijnen[j]} zetLijnen={() => {}} uit />}
              <div className="rounded-xl border border-slate-200 p-3 dark:border-slate-700">
                <p className="kicker mb-1">Modelantwoord</p>
                <ModelTekst tekst={it.open.model} />
                <p className="mt-2 text-xs text-slate-500">{it.open.bron}</p>
              </div>
              <div className="flex items-center justify-between"><h3 className="font-bold">Checklist</h3><span className="text-sm font-semibold tabular-nums">{komma(som)}/4</span></div>
              <Checklist punten={it.open.checklist} aan={nakijk.aan[j]} zet={(s) => setNakijk({ ...nakijk, aan: nakijk.aan.map((x, q) => (q === j ? s : x)) })} />
            </section>
          )
        })}
        <button className="btn btn-primary" onClick={() => void afronden(nakijk)}><Icoon naam="Check" size={16} />Bereken mijn score</button>
      </div>
    )

  if (run) {
    const n = run.s.mc.length + run.s.open.length
    const zet = (p: Partial<Lopend>) => setRun({ ...run, ...p })
    const isMc = run.i < run.s.mc.length
    const oi = run.i - run.s.mc.length
    const beantwoord = run.mc.filter((x) => x !== null).length + run.tekst.filter((t, j) => t.trim() || run.lijnen[j].length).length
    const maat = pasIn(4, 3, Math.min(scherm.b - 64, 640), Math.min(scherm.h * 0.5, 420))
    return (
      <div className="space-y-3">
        <div className="sticky top-0 z-10 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white/95 px-3 py-2 text-sm backdrop-blur dark:border-slate-700 dark:bg-slate-900/95">
          <span>Vraag {run.i + 1}/{n} · {beantwoord} beantwoord</span>
          <Klok einde={run.einde} op={() => indienen(run)} />
          <button className="btn btn-primary !min-h-8 !py-1" onClick={() => { if (confirm(`Indienen? ${n - beantwoord} vragen zonder antwoord.`)) indienen(run) }}>Indienen</button>
        </div>
        <div className="card">
          {isMc ? (
            <McBlok it={run.s.mc[run.i]} gekozen={run.mc[run.i]} kies={(id) => zet({ mc: run.mc.map((x, k) => (k === run.i ? id : x)) })} />
          ) : (
            <div className="space-y-3">
              <OpenKop it={run.s.open[oi]} />
              <textarea className="input min-h-28" placeholder="Je antwoord (trefwoorden volstaan); teken hieronder of op papier" value={run.tekst[oi]} onChange={(e) => zet({ tekst: run.tekst.map((t, k) => (k === oi ? e.target.value : t)) })} />
              <Tekenvlak key={oi} breedte={maat.breedte} hoogte={maat.hoogte} lijnen={run.lijnen[oi]} zetLijnen={(l) => setRun({ ...run, lijnen: run.lijnen.map((x, k) => (k === oi ? l : x)) })} />
            </div>
          )}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button className="btn" disabled={run.i === 0} onClick={() => zet({ i: run.i - 1 })}>Vorige</button>
          <button className="btn" disabled={run.i === n - 1} onClick={() => { zet({ i: run.i + 1 }); window.scrollTo(0, 0) }}>Volgende<Icoon naam="ArrowRight" size={16} /></button>
          <StopKnop onClick={() => { if (confirm('Examen stoppen zonder op te slaan?')) setRun(null) }}>Stoppen</StopKnop>
        </div>
        <div className="flex flex-wrap gap-1">
          {Array.from({ length: n }, (_, k) => {
            const gedaan = k < run.s.mc.length ? run.mc[k] !== null : !!(run.tekst[k - run.s.mc.length].trim() || run.lijnen[k - run.s.mc.length].length)
            return <button key={k} onClick={() => zet({ i: k })} aria-label={`Vraag ${k + 1}`} className={`h-9 w-9 rounded-md border text-xs ${k === run.i ? 'ring-2 ring-teal-600' : ''} ${gedaan ? 'border-slate-400 bg-slate-200 dark:bg-slate-700' : 'border-slate-200 dark:border-slate-700'}`}>{k < run.s.mc.length ? k + 1 : `O${k - run.s.mc.length + 1}`}</button>
          })}
        </div>
      </div>
    )
  }

  const som = somVerdeling(verdeling)
  return (
    <div className="space-y-4">
      <PaginaTitel>Proefexamen</PaginaTitel>
      <p className="text-sm text-slate-600 dark:text-slate-400">Zoals het examen: 18 meerkeuzevragen met giscorrectie (fout = −1/(aantal opties − 1), samen op 12) en 2 open tekenvragen (elk op 4). Geen feedback tot je indient; de open vragen kijk je daarna zelf na met de checklist. Vragen die nog nagekeken moeten worden doen niet mee (behalve in het echte proefexamen, met een label).</p>
      <StapKop nr={1} titel="Kies een examen" />
      <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
        {PRESETS.map((p) => (
          <button key={p.id} onClick={() => setPreset(p.id)} aria-pressed={preset === p.id} className={`card text-left ${preset === p.id ? 'outline outline-2 outline-teal-600' : ''}`}>
            <p className="font-semibold">{p.naam}</p>
            <p className="text-xs text-slate-500 dark:text-slate-400">{p.uitleg}</p>
          </button>
        ))}
      </div>
      <StapKop nr={2} titel="Instellingen" onder="schattingen uit de examenanalyse" />
      <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {preset === 'standaard' && MC_SOORTEN.map((k) => (
          <label key={k} className="text-sm">{SOORT_LABEL[k]}
            <input type="number" min={0} max={18} className="input mt-1" value={verdeling[k]} onChange={(e) => setVerdeling({ ...verdeling, [k]: Math.max(0, Math.min(18, Number(e.target.value) || 0)) })} />
          </label>
        ))}
        <label className="text-sm">Minuten (schatting)<input type="number" min={5} max={240} className="input mt-1" value={minuten} onChange={(e) => setMinuten(Math.max(5, Math.min(240, Number(e.target.value) || STANDAARD_MINUTEN)))} /></label>
      </div>
      {preset === 'standaard' && som !== 18 && <p className="text-sm text-amber-700 dark:text-amber-300">De verdeling telt {som} meerkeuzevragen (het examen heeft er 18); het MC-deel blijft op 12 punten.</p>}
      {preset === 'standaard' && <button className="text-sm underline" onClick={() => setVerdeling(STANDAARD_VERDELING)}>Standaardverdeling (8 · 5 · 4 · 1)</button>}
      <div><button className="btn btn-primary" onClick={start} disabled={preset === 'standaard' && som === 0}><Icoon naam="GraduationCap" size={16} />Start proefexamen</button></div>
    </div>
  )
}

const komma = (x: number) => (Math.round(x * 10) / 10).toLocaleString('nl-BE')

function VerslagView({ v, opnieuw }: { v: Verslag; opnieuw: () => void }) {
  const [alleen, setAlleen] = useState(true)
  const u = v.uitslag
  const open = u.open.reduce((a, b) => a + b, 0)
  return (
    <div className="space-y-4">
      <PaginaTitel>Verslag proefexamen</PaginaTitel>
      <section className="kerncijfers">
        <div className="card"><p className="text-2xl font-bold">{komma(u.totaal)}/{u.max}</p><p className="text-xs text-slate-500">totaal</p></div>
        <div className="card"><p className="text-2xl font-bold">{komma(u.mc)}/12</p><p className="text-xs text-slate-500">meerkeuze (giscorrectie)</p></div>
        <div className="card"><p className="text-2xl font-bold">{komma(open)}/{4 * u.open.length}</p><p className="text-xs text-slate-500">open vragen</p></div>
        <div className="card"><p className="text-2xl font-bold">{Math.max(1, Math.round(v.duurSec / 60))} min</p><p className="text-xs text-slate-500">van {v.minuten}</p></div>
      </section>
      {v.s.tekort.length > 0 && <p className="text-sm text-amber-700 dark:text-amber-300">Te weinig vragen voor: {v.s.tekort.map((t) => `${SOORT_LABEL[t.soort]} (${t.gevonden}/${t.gevraagd})`).join(', ')}.</p>}
      <section className="card space-y-2 overflow-x-auto">
        <h2 className="text-base font-bold">Per vraagtype</h2>
        <table className="w-full min-w-[20rem] text-sm">
          <thead><tr className="text-left text-xs text-slate-500"><th className="py-1">Type</th><th>Vragen</th><th>Juist · fout · blanco</th><th className="text-right">Punten</th></tr></thead>
          <tbody>
            {u.perSoort.map((r) => (
              <tr key={r.soort} className="border-t border-slate-100 dark:border-slate-800">
                <td className="py-1.5 font-medium">{SOORT_LABEL[r.soort]}</td>
                <td>{r.aantal}</td>
                <td>{r.soort === 'tekenen' ? 'zelf afgevinkt' : `${r.juist} · ${r.fout} · ${r.blanco}`}</td>
                <td className="text-right tabular-nums">{komma(r.punten)}/{komma(r.max)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
      <div className="flex flex-wrap items-center gap-3">
        <button className="btn btn-primary" onClick={opnieuw}>Nieuw proefexamen</button>
        <Link className="btn" to="/morf/rapport">Naar het rapport</Link>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={alleen} onChange={(e) => setAlleen(e.target.checked)} />Alleen fout en blanco</label>
      </div>
      {v.s.mc.map((it, k) => {
        const a = u.antw[k].antwoord
        if (alleen && a === 'juist') return null
        return (
          <div key={k} className="card space-y-2">
            <p className="text-xs text-slate-500">Vraag {k + 1} · {a}</p>
            <McBlok it={it} gekozen={v.mc[k]} verslag />
            <p className="whitespace-pre-line text-sm"><b>Uitleg:</b> {it.opgave.uitleg}</p>
            <p className="text-xs text-slate-500">{it.opgave.bron}</p>
          </div>
        )
      })}
      {v.s.open.map((it, j) => (
        <div key={it.id} className="card space-y-2">
          <p className="text-xs text-slate-500">Open vraag {j + 1} · {komma(u.open[j])}/4</p>
          <OpenKop it={it} />
          <ModelTekst tekst={it.open.model} />
          <Checklist punten={it.open.checklist} aan={v.aan[j]} zet={() => {}} uit />
        </div>
      ))}
    </div>
  )
}
