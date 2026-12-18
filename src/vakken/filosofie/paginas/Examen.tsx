// Proefexamen (/filo/examen): zoals het echte examen, op 20 (samenstelling en puntentelling in examen.ts, puur en getest).
// Varianten: Proefexamen (willekeurig), Voorbeeldexamen van de prof (?zitting=vb2026) en Per hoofdstuk.
// Tijdens het examen geen feedback en geen hoofdstuklabel; timer alleen als de examenduur ingesteld is.
// Na het indienen eerst de essays zelf scoren (rooster, voorgevinkt), dan het rapport per vraag. Opslag in db.examens met
// config.vak = 'filosofie' (uitgesloten in het anatomierapport); ingevulde antwoorden worden ook gelogd (rapport).
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import Icoon from '../../../components/Icoon'
import { PaginaTitel } from '../../../components/Pagina'
import { db } from '../../../lib/db'
import { mulberry32, shuffle, type Rng } from '../../../lib/questions'
import { logVan } from '../../../lib/srs'
import { ESSAY_BY_ID, EXAMEN, zittingNaam, type EssayH } from '../bank'
import { controleer } from '../controleer'
import { essayFractie, voorvink } from '../essay'
import { DEEL_LABEL, HOOFDSTUKKEN_EXAMEN, leegStelling, puntEssay, puntInvul, puntStelling, score, stelSamen, zittingExamen, type Deel, type ExamVraag, type Samenstelling, type StellingAntwoord } from '../examen'
import { kort } from '../inhoud'
import { ITEM_BY_SLEUTEL, SPEC_BY_ID } from '../kaarten'
import { maakOpgave, type InvulOpgave, type MkOptie } from '../opgaven'
import { useFiloInstellingen } from '../opslag'
import type { StellingOpgave } from '../types'
import { BronLink, foutBereik, lab, raak, woordenVan, zonderOordeel } from '../ui/Kaarten'
import Tekst from '../ui/Tekst'
import { VolzinMeldingen } from './Essays'

type Opg = { vraag: ExamVraag; invul?: InvulOpgave; stelling?: { s: StellingOpgave; opties: MkOptie[]; model: string }; essay?: EssayH }
type Antw = { tekst: string; st: StellingAntwoord; woordVan: number | null; aan: number[] }
type Fase = 'bezig' | 'scoren' | 'rapport'
type Toestand = { fase: Fase; sam: Samenstelling; titel: string; opg: Opg[]; antw: Antw[]; start: number; einde: number | null; duurSec: number; punten: number[] }
/** een lopend examen blijft staan als je wegnavigeert */
let bewaard: Toestand | null = null

const nl = (x: number) => x.toLocaleString('nl-BE', { maximumFractionDigits: 2 })
const ROL_LABEL = { kader: 'Kader', kern: 'Gevraagd punt', besluit: 'Besluit' } as const

function stellingOpties(s: StellingOpgave, rng: Rng): MkOptie[] {
  const lijst = s.juist
    ? [{ tekst: zonderOordeel(s.reden), juist: true, waarom: '' }, ...(s.redenAfleiders ?? []).map((a) => ({ tekst: zonderOordeel(a.tekst), juist: false, waarom: a.waarom }))]
    : [{ tekst: s.correct ?? '', juist: true, waarom: '' }, ...(s.correctAfleiders ?? []).map((a) => ({ tekst: a.tekst, juist: false, waarom: a.waarom }))]
  return shuffle(lijst, rng).map((o, i) => ({ ...o, id: `o${i}` }))
}

function opgaven(sam: Samenstelling, seed: number): Opg[] {
  return sam.vragen.map((vraag, k) => {
    const rng = mulberry32(seed + k * 7919)
    if (vraag.deel === 'essay') return { vraag, essay: ESSAY_BY_ID.get(vraag.essayId!) }
    const item = ITEM_BY_SLEUTEL.get(vraag.sleutel)
    const o = item ? maakOpgave(item, rng) : null
    if (o?.soort === 'invul') return { vraag, invul: o }
    if (o?.soort === 'stelling') {
      const ex = vraag.ex ? EXAMEN.vragen.find((v) => v.zitting === vraag.ex!.zitting && v.nr === vraag.ex!.nr) : undefined
      return { vraag, stelling: { s: o.stelling, opties: stellingOpties(o.stelling, rng), model: ex?.reden ?? o.stelling.reden } }
    }
    return { vraag }
  })
}

const leeg = (): Antw => ({ tekst: '', st: leegStelling(), woordVan: null, aan: [] })
const beantwoord = (o: Opg, a: Antw) => (o.vraag.deel === 'stelling' ? a.st.oordeel !== null : a.tekst.trim() !== '')

function Klok({ einde, op }: { einde: number; op: () => void }) {
  const [nu, setNu] = useState(Date.now())
  useEffect(() => {
    const t = setInterval(() => setNu(Date.now()), 1000)
    return () => clearInterval(t)
  }, [])
  const rest = Math.max(0, einde - nu)
  const opRef = useRef(op)
  opRef.current = op
  useEffect(() => {
    if (rest === 0) opRef.current()
  }, [rest])
  const m = Math.floor(rest / 60_000)
  const s = Math.floor((rest % 60_000) / 1000)
  return <span className={`font-mono font-semibold tabular-nums ${rest < 5 * 60_000 ? 'text-rose-600' : ''}`} aria-label="resterende tijd">{m}:{String(s).padStart(2, '0')}</span>
}

/** Het gat met één stippellijn per woord, zoals op het examen. */
const Gat = ({ woorden }: { woorden: number }) => (
  <span className="inline-flex gap-1.5 align-baseline" aria-label={`gat van ${woorden} ${woorden === 1 ? 'woord' : 'woorden'}`}>
    {Array.from({ length: woorden }, (_, i) => <span key={i} className="inline-block w-14 border-b-2 border-dotted border-slate-500 dark:border-slate-400 sm:w-20">&nbsp;</span>)}
  </span>
)

function InvulZin({ o }: { o: InvulOpgave }) {
  const [voor, na] = o.tekst.split('___')
  return <p className="leading-relaxed">{voor}<Gat woorden={o.woorden} />{na}</p>
}

// ---------------------------------------------------------------- stelling (zonder feedback)
function ExamStelling({ s, opties, a, zet }: { s: StellingOpgave; opties: MkOptie[]; a: Antw; zet: (a: Antw) => void }) {
  const woorden = useMemo(() => woordenVan(s.tekst), [s.tekst])
  const bereik = foutBereik(s)
  const oordeel = (j: boolean) => zet({ ...a, st: { ...leegStelling(), oordeel: j }, woordVan: null })
  const klik = (i: number) => {
    const w = woorden[i]
    zet({ ...a, woordVan: w.van, st: { ...a.st, woord: w.tekst, woordRaak: raak(w, bereik) } })
  }
  const kies = (o: MkOptie) => zet({ ...a, st: { ...a.st, optie: o.tekst, optieJuist: o.juist } })
  return (
    <div className="space-y-3">
      {a.st.oordeel === false ? (
        <p className="leading-relaxed">
          {woorden.map((w, i) => (
            <span key={i}>
              {s.tekst.slice(i === 0 ? 0 : woorden[i - 1].tot, w.van)}
              <button type="button" onClick={() => klik(i)} className={`rounded px-0.5 underline decoration-dotted underline-offset-4 ${a.woordVan === w.van ? 'bg-yellow-200 text-slate-900' : 'decoration-slate-300 hover:bg-teal-100 dark:decoration-slate-600 dark:hover:bg-teal-500/20'}`}>{w.tekst}</button>
            </span>
          ))}
          {s.tekst.slice(woorden.at(-1)?.tot ?? 0)}
        </p>
      ) : (
        <p className="leading-relaxed">{s.tekst}</p>
      )}
      <div className="flex gap-2" role="radiogroup" aria-label="Juist of fout">
        {[true, false].map((j) => (
          <button key={String(j)} type="button" role="radio" aria-checked={a.st.oordeel === j} onClick={() => oordeel(j)} className={`btn flex-1 !py-2.5 ${a.st.oordeel === j ? '!border-teal-600 !bg-teal-50 ring-1 ring-teal-600 dark:!bg-teal-500/10' : ''}`}>{j ? 'Juist' : 'Fout'}</button>
        ))}
      </div>
      {a.st.oordeel === false && !a.st.woord && <p className="text-sm font-medium">Klik op het woord (of de woordgroep) dat fout is.</p>}
      {(a.st.oordeel === true || (a.st.oordeel === false && a.st.woord)) && (
        <fieldset className="space-y-1.5">
          <legend className="mb-1 text-sm font-medium">{a.st.oordeel ? (s.redenVraag ?? 'Waarom is de stelling juist?') : `Wat moet er staan in de plaats van «${a.st.woord}»?`}</legend>
          {opties.map((o) => (
            <label key={o.id} className={`flex cursor-pointer items-start gap-2 rounded-lg border px-3 py-2 text-sm ${a.st.optie === o.tekst ? 'border-teal-600 bg-teal-50 dark:bg-teal-500/10' : 'border-slate-300 dark:border-slate-600'}`}>
              <input type="radio" className="mt-1" checked={a.st.optie === o.tekst} onChange={() => kies(o)} />
              <span>{o.tekst}</span>
            </label>
          ))}
        </fieldset>
      )}
    </div>
  )
}

// ---------------------------------------------------------------- rooster (essays zelf scoren)
function Rooster({ e, aan, zet, punten, alleenLezen }: { e: EssayH; aan: number[]; zet?: (aan: number[]) => void; punten: number; alleenLezen?: boolean }) {
  return (
    <div className="space-y-1.5">
      <ul className="space-y-1.5">
        {e.bouwstenen.map((b, i) => (
          <li key={b.id}>
            <label className={`flex items-start gap-2 rounded-lg border px-2 py-1.5 text-sm ${aan.includes(i) ? 'border-emerald-400 bg-emerald-50/60 dark:border-emerald-700 dark:bg-emerald-950/30' : 'border-slate-200 dark:border-slate-700'}`}>
              <input type="checkbox" className="mt-1" disabled={alleenLezen} checked={aan.includes(i)} onChange={() => zet?.(aan.includes(i) ? aan.filter((x) => x !== i) : [...aan, i])} />
              <span className="min-w-0 flex-1"><span className="text-xs font-semibold uppercase tracking-wide text-slate-500">{ROL_LABEL[b.rol]}</span> <Tekst tekst={b.tekst} /></span>
            </label>
          </li>
        ))}
      </ul>
      <p className="font-semibold tabular-nums">Score: {nl(puntEssay(essayFractie(e, aan), punten))} / {punten}</p>
    </div>
  )
}

function Modelantwoord({ titel = 'Modelantwoord', children }: { titel?: string; children: ReactNode }) {
  return (
    <div className="rounded-lg bg-slate-50 p-3 text-sm dark:bg-slate-800/60">
      <p className="font-semibold">{titel}</p>
      <div className="whitespace-pre-line">{children}</div>
    </div>
  )
}

const deelKop: Record<Deel, string> = { invul: 'Deel 1 · Invulvragen (6 × 1 punt)', essay: 'Deel 2 · Essayvragen (samen 8 punten, in volzinnen)', stelling: 'Deel 3 · Stellingen (6 × 1 punt)' }
const deelUitleg: Record<Deel, string> = {
  invul: 'Vul het begrip in. Elke stippellijn is één woord. Een spelfout is een ander begrip: 0 punten.',
  essay: 'Antwoord in vijf à tien volzinnen; een opsomming krijgt nooit de volle punten.',
  stelling: 'Juist of fout, en altijd de reden. Bij fout: klik het foute woord aan en kies wat er moet staan. Zonder juiste reden 0 punten.',
}

// ---------------------------------------------------------------- rapport
function RapportVraag({ o, a, k, punt }: { o: Opg; a: Antw; k: number; punt: number }) {
  const v = o.vraag
  const kleur = punt >= v.punten ? 'text-emerald-700 dark:text-emerald-400' : punt > 0 ? 'text-amber-700 dark:text-amber-400' : 'text-rose-700 dark:text-rose-400'
  const zitting = v.ex ? EXAMEN.vragen.find((x) => x.zitting === v.ex!.zitting && x.nr === v.ex!.nr) : undefined
  return (
    <div className="card space-y-3">
      <p className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
        <span className="chip">Vraag {k + 1}</span>
        <span>{kort(v.hoofdstuk)} · {DEEL_LABEL[v.deel].replace(/en$/, '')}{zitting?.z2 ? ` · ${zitting.z2}` : ''}</span>
        <b className={`ml-auto text-sm ${kleur}`}>{nl(punt)} / {v.punten}</b>
      </p>
      {o.invul && (() => {
        const c = controleer(a.tekst, o.invul.antwoord)
        const ook = o.invul.antwoord.varianten.filter((x) => x !== o.invul!.antwoord.begrip)
        return (
          <>
            <InvulZin o={o.invul} />
            <p className="text-sm">Jouw antwoord: {a.tekst.trim() ? <b>{a.tekst.trim()}</b> : <i>niet ingevuld</i>}{c.uitslag === 'bijna' && <span className="text-amber-700 dark:text-amber-300"> (spelfout: op het examen 0)</span>}</p>
            <Modelantwoord>
              <b>{o.invul.antwoord.begrip}</b>{ook.length > 0 && <> (ook goed: {ook.join(', ')})</>}. {o.invul.begrip.omschrijving}
              {o.invul.uitleg && <span className="block text-slate-600 dark:text-slate-300">{o.invul.uitleg}</span>}
            </Modelantwoord>
            <BronLink bron={o.invul.bron} />
          </>
        )
      })()}
      {o.essay && (
        <>
          <p className="font-medium">{o.essay.vraag} <span className="text-xs text-slate-500">({v.punten} punten)</span></p>
          <div className="rounded-lg border border-slate-200 p-3 text-sm dark:border-slate-700">
            <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-slate-500">Jouw antwoord</p>
            {a.tekst.trim() ? <p className="whitespace-pre-line">{a.tekst}</p> : <p className="italic">Niet ingevuld (of op papier).</p>}
          </div>
          <Rooster e={o.essay} aan={a.aan} punten={v.punten} alleenLezen />
          <Modelantwoord titel={v.ex ? 'Modelantwoord van de prof' : 'Modelantwoord'}><Tekst tekst={zitting?.model ?? o.essay.model} /></Modelantwoord>
          <BronLink bron={o.essay.bron} />
        </>
      )}
      {o.stelling && (() => {
        const { s } = o.stelling
        const bereik = foutBereik(s)
        return (
          <>
            {bereik ? (
              <p className="leading-relaxed">
                {s.tekst.slice(0, bereik[0])}
                <span className="rounded bg-rose-100 px-0.5 line-through decoration-rose-600 dark:bg-rose-500/20">{s.tekst.slice(bereik[0], bereik[1])}</span>
                <span className="ml-1 rounded bg-emerald-100 px-0.5 font-semibold dark:bg-emerald-500/20">{s.correct}</span>
                {s.tekst.slice(bereik[1])}
              </p>
            ) : (
              <p className="leading-relaxed">{s.tekst}</p>
            )}
            <div className="space-y-0.5 text-sm">
              <p>Jouw oordeel: {a.st.oordeel === null ? <i>niet beantwoord</i> : <b>{a.st.oordeel ? 'juist' : 'fout'}</b>}{a.st.oordeel !== null && a.st.oordeel !== s.juist && <span className="text-rose-700 dark:text-rose-400"> · de stelling is {s.juist ? 'juist' : 'fout'}</span>}</p>
              {a.st.oordeel === false && <p>Jij klikte: {a.st.woord ? <b>«{a.st.woord}»</b> : <i>geen woord</i>}{a.st.woord && !a.st.woordRaak && !s.juist && <span className="text-rose-700 dark:text-rose-400"> · dat woord klopt wel</span>}</p>}
              {a.st.optie && <p>{a.st.oordeel ? 'Jouw reden' : 'Jouw verbetering'}: <b>{a.st.optie}</b>{!a.st.optieJuist && <span className="text-rose-700 dark:text-rose-400"> · niet juist</span>}</p>}
              {!s.juist && <p>Het foute woord: <b>«{s.foutWoord}»</b>; er moet staan: <b>«{s.correct}»</b>.</p>}
            </div>
            <Modelantwoord titel={v.ex ? 'Modelantwoord van de prof' : 'Modelantwoord'}>{s.juist ? 'Juist. ' : 'Fout. '}{zonderOordeel(o.stelling.model)}</Modelantwoord>
            <BronLink bron={s.bron} />
          </>
        )
      })()}
    </div>
  )
}

// ---------------------------------------------------------------- pagina
export default function FiloExamen() {
  const [params] = useSearchParams()
  const [inst, , instKlaar] = useFiloInstellingen()
  const zittingen = EXAMEN.zittingen.map((z) => z.code)
  const gevraagd = params.get('zitting')
  const [variant, setVariant] = useState<'proef' | 'zitting' | 'hoofdstuk'>(gevraagd && zittingen.includes(gevraagd) ? 'zitting' : 'proef')
  const [zitting, setZitting] = useState(gevraagd && zittingen.includes(gevraagd) ? gevraagd : zittingen[0])
  const [hs, setHs] = useState<string[]>([])
  const [metTimer, setMetTimer] = useState(true)
  // Een lopend examen blijft staan; een afgewerkt rapport niet als je via ?zitting= een nieuw examen kiest.
  const [t, setT] = useState<Toestand | null>(() => (bewaard?.fase === 'rapport' && gevraagd ? (bewaard = null) : bewaard))
  const bezig = useRef(false)
  const zet = (n: Toestand | null) => {
    bewaard = n
    setT(n)
  }

  const start = () => {
    const seed = Date.now() % 2 ** 31
    const sam = variant === 'zitting' ? zittingExamen(zitting) : stelSamen(mulberry32(seed), variant === 'hoofdstuk' && hs.length ? hs : HOOFDSTUKKEN_EXAMEN)
    const opg = opgaven(sam, seed)
    const minuten = metTimer ? inst.examenMinuten : null
    const titel = variant === 'zitting' ? zittingNaam(zitting) : variant === 'hoofdstuk' ? `Proefexamen ${hs.map(kort).join(', ')}` : 'Proefexamen'
    zet({ fase: 'bezig', sam, titel, opg, antw: opg.map(leeg), start: Date.now(), einde: minuten ? Date.now() + minuten * 60_000 : null, duurSec: 0, punten: [] })
    window.scrollTo(0, 0)
  }

  if (!instKlaar) return <p className="text-slate-500">Laden…</p>

  if (!t) {
    return (
      <div className="space-y-4">
        <PaginaTitel>Proefexamen</PaginaTitel>
        <p className="text-sm text-slate-600 dark:text-slate-400">Zoals het echte examen, op 20: 6 invulvragen (streng: een spelfout is 0), 3 essays (3 + 3 + 2 punten, die je na het examen zelf scoort met het rooster) en 6 stellingen (punt alleen met het juiste oordeel én de juiste reden). Geen feedback tot je indient. De verdeling over de hoofdstukken is een schatting uit één voorbeeldexamen.</p>
        <div className="grid gap-2 sm:grid-cols-3">
          {([
            ['proef', 'Proefexamen', 'Willekeurig, alle hoofdstukken: essays uit wetenschap én zorg, elk hoofdstuk één of twee korte vragen.'],
            ['zitting', 'Voorbeeldexamen van de prof', 'De 15 vragen van het voorbeeldexamen (A1–A15), met de modelantwoorden van de prof.'],
            ['hoofdstuk', 'Per hoofdstuk', 'Zelfde vorm, alleen vragen uit de hoofdstukken die je kiest.'],
          ] as const).map(([id, naam, uitleg]) => (
            <button key={id} type="button" onClick={() => setVariant(id)} className={`card text-left ${variant === id ? 'outline outline-2 outline-teal-600' : ''}`} aria-pressed={variant === id}>
              <p className="font-semibold">{naam}</p>
              <p className="text-xs text-slate-500">{uitleg}</p>
            </button>
          ))}
        </div>
        {variant === 'zitting' && zittingen.length > 1 && (
          <label className="block text-sm">Zitting
            <select className="input mt-1" value={zitting} onChange={(e) => setZitting(e.target.value)}>{zittingen.map((z) => <option key={z} value={z}>{zittingNaam(z)}</option>)}</select>
          </label>
        )}
        {variant === 'hoofdstuk' && (
          <fieldset className="card">
            <legend className="text-sm font-medium">Hoofdstukken</legend>
            <div className="mt-1 flex flex-wrap gap-2">
              {HOOFDSTUKKEN_EXAMEN.map((h) => (
                <label key={h} className="flex items-center gap-1 text-sm"><input type="checkbox" checked={hs.includes(h)} onChange={() => setHs(hs.includes(h) ? hs.filter((x) => x !== h) : [...hs, h])} />{kort(h)}</label>
              ))}
            </div>
            {!hs.length && <p className="mt-2 text-xs text-slate-500">Kies minstens één hoofdstuk.</p>}
          </fieldset>
        )}
        <div className="card text-sm">
          {inst.examenMinuten ? (
            <label className="flex items-center gap-2"><input type="checkbox" checked={metTimer} onChange={(e) => setMetTimer(e.target.checked)} />Met timer: {inst.examenMinuten} minuten (examenduur uit de instellingen)</label>
          ) : (
            <p>Geen timer: de examenduur is nog niet gekend. Vul ze in op <Link className="underline" to="/filo">Start</Link> (Planning en instellingen) als je met de klok wil oefenen.</p>
          )}
        </div>
        <button className="btn btn-primary" onClick={start} disabled={variant === 'hoofdstuk' && !hs.length}>Start<Icoon naam="ArrowRight" size={16} /></button>
      </div>
    )
  }

  const zetAntw = (k: number, a: Antw) => zet({ ...t, antw: t.antw.map((x, i) => (i === k ? a : x)) })
  const essays = t.opg.map((o, k) => ({ o, k })).filter((x) => x.o.essay)

  // ---- bezig
  if (t.fase === 'bezig') {
    const aantal = t.opg.filter((o, k) => beantwoord(o, t.antw[k])).length
    const indienen = () => {
      if (bezig.current) return
      bezig.current = true
      // essays voorvinken op trefwoorden; de student bevestigt in de volgende stap
      zet({ ...t, fase: 'scoren', duurSec: Math.round((Date.now() - t.start) / 1000), antw: t.antw.map((a, k) => (t.opg[k].essay ? { ...a, aan: voorvink(a.tekst, t.opg[k].essay!.bouwstenen) } : a)) })
      bezig.current = false
      window.scrollTo(0, 0)
    }
    let vorig: Deel | null = null
    return (
      <div className="space-y-4">
        <div className="sticky top-[3.75rem] md:top-[4.5rem] z-10 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white/95 px-3 py-2 text-sm backdrop-blur dark:border-slate-700 dark:bg-slate-900/95">
          <span>{aantal} van {t.opg.length} beantwoord</span>
          {t.einde && <Klok einde={t.einde} op={indienen} />}
          <button className="btn btn-primary" onClick={() => { if (aantal === t.opg.length || confirm(`Indienen? ${t.opg.length - aantal} vragen zijn nog niet beantwoord.`)) indienen() }}>Indienen</button>
        </div>
        <PaginaTitel>{t.titel}</PaginaTitel>
        {t.sam.tekort.length > 0 && <p className="text-sm text-amber-700 dark:text-amber-300">Niet genoeg vragen voor: {t.sam.tekort.join(', ')}.</p>}
        {t.opg.map((o, k) => {
          const kop = o.vraag.deel !== vorig ? o.vraag.deel : null
          vorig = o.vraag.deel
          const a = t.antw[k]
          return (
            <div key={k} className="space-y-3">
              {kop && (
                <div className="pt-2">
                  <h2 className="font-display text-lg font-bold">{deelKop[kop]}</h2>
                  <p className="text-sm text-slate-600 dark:text-slate-400">{deelUitleg[kop]}</p>
                </div>
              )}
              <div className="card space-y-3">
                <p className="text-xs font-semibold text-slate-500">Vraag {k + 1}{o.essay ? ` · ${o.vraag.punten} punten` : ''}</p>
                {o.invul && (
                  <>
                    <InvulZin o={o.invul} />
                    <input className="input" autoComplete="off" autoCapitalize="off" spellCheck={false} aria-label={`Antwoord op vraag ${k + 1}`} placeholder={`Jouw antwoord (${o.invul.woorden} ${o.invul.woorden === 1 ? 'woord' : 'woorden'})`} value={a.tekst} onChange={(e) => zetAntw(k, { ...a, tekst: e.target.value })} />
                  </>
                )}
                {o.essay && (
                  <>
                    <p className="font-medium">{o.essay.vraag}</p>
                    <textarea className="input min-h-48" aria-label={`Antwoord op vraag ${k + 1}`} placeholder="Je antwoord in volzinnen… (of schrijf op papier en laat dit leeg)" value={a.tekst} onChange={(e) => zetAntw(k, { ...a, tekst: e.target.value })} />
                  </>
                )}
                {o.stelling && <ExamStelling s={o.stelling.s} opties={o.stelling.opties} a={a} zet={(x) => zetAntw(k, x)} />}
                {!o.invul && !o.essay && !o.stelling && <p className="text-sm text-rose-600">Deze vraag kon niet geladen worden.</p>}
              </div>
            </div>
          )
        })}
        <button className="btn btn-primary" onClick={() => { if (aantal === t.opg.length || confirm(`Indienen? ${t.opg.length - aantal} vragen zijn nog niet beantwoord.`)) indienen() }}>Indienen</button>
      </div>
    )
  }

  // ---- essays zelf scoren
  if (t.fase === 'scoren') {
    const bevestig = async () => {
      if (bezig.current) return
      bezig.current = true
      const nu = new Date()
      const punten = t.opg.map((o, k) => {
        const a = t.antw[k]
        if (o.invul) return puntInvul(a.tekst, o.invul.antwoord)
        if (o.stelling) return puntStelling(o.stelling.s.juist, a.st)
        if (o.essay) return puntEssay(essayFractie(o.essay, a.aan), o.vraag.punten)
        return 0
      })
      const s = score(t.sam.vragen, punten)
      for (const [k, o] of t.opg.entries()) {
        const a = t.antw[k]
        const spec = SPEC_BY_ID.get(o.vraag.kaartId)
        if (!spec) continue
        const juist = punten[k] >= o.vraag.punten
        if (o.invul && a.tekst.trim()) await db.logs.add(logVan({ ...spec, soort: 'invul' }, juist ? 3 : 1, punten[k], 0, 'oefenen', nu, `inv:${a.tekst.trim().slice(0, 60)}`))
        if (o.stelling && a.st.oordeel !== null) {
          const st = o.stelling.s
          const gegeven =
            a.st.oordeel !== st.juist
              ? lab(a.st.oordeel ? 'juist' : 'fout', st.juist ? 'juist' : 'fout')
              : !st.juist && a.st.woord && !a.st.woordRaak
                ? lab(`woord:${a.st.woord}`, `woord:${st.foutWoord ?? ''}`)
                : st.juist
                  ? lab(a.st.optieJuist ? 'reden' : `reden:${a.st.optie ?? ''}`, 'reden')
                  : lab(a.st.optie ?? '', st.correct ?? '')
          await db.logs.add(logVan({ ...spec, soort: 'stelling' }, juist ? 3 : 1, punten[k], 0, 'oefenen', nu, gegeven))
        }
        if (o.essay && (a.tekst.trim() || a.aan.length)) {
          const f = essayFractie(o.essay, a.aan)
          await db.logs.add(logVan({ ...spec, soort: 'essay' }, f >= 0.8 ? 3 : f >= 0.5 ? 2 : 1, f, 0, 'oefenen', nu, `essay:${nl(punten[k])}/${o.vraag.punten}`))
        }
      }
      await db.examens.add({
        ts: nu.getTime(),
        score: s.op20,
        maxScore: 20,
        procent: s.procent,
        duurSec: t.duurSec,
        aantal: t.opg.length,
        perHoofdstuk: s.perHoofdstuk,
        config: { vak: 'filosofie', variant: t.sam.variant, zitting: t.sam.zitting, hoofdstukken: [...new Set(t.sam.vragen.map((v) => v.hoofdstuk))], minuten: t.einde ? Math.round((t.einde - t.start) / 60_000) : null },
        vragen: t.sam.vragen.map((v, k) => ({ sleutel: v.sleutel, deel: v.deel, punten: punten[k], max: v.punten })),
      })
      bezig.current = false
      zet({ ...t, fase: 'rapport', punten })
      window.scrollTo(0, 0)
    }
    return (
      <div className="space-y-4">
        <PaginaTitel>Essays scoren</PaginaTitel>
        <p className="text-sm text-slate-600 dark:text-slate-400">Vergelijk elk antwoord met het modelantwoord en vink in het rooster aan wat echt (en juist uitgelegd) in je antwoord staat. De trefwoorden hebben al voorgevinkt: controleer dat zelf. Daarna volgt het rapport.</p>
        {essays.map(({ o, k }) => {
          const a = t.antw[k]
          const zitting = o.vraag.ex ? EXAMEN.vragen.find((x) => x.zitting === o.vraag.ex!.zitting && x.nr === o.vraag.ex!.nr) : undefined
          return (
            <div key={k} className="card space-y-3">
              <p className="text-xs font-semibold text-slate-500">Vraag {k + 1} · {o.vraag.punten} punten</p>
              <p className="font-medium">{o.essay!.vraag}</p>
              <div className="rounded-lg border border-slate-200 p-3 text-sm dark:border-slate-700">
                <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-slate-500">Jouw antwoord</p>
                {a.tekst.trim() ? <p className="whitespace-pre-line">{a.tekst}</p> : <p className="italic">Niet ingevuld. Op papier geschreven? Vink dan zelf aan wat erin staat.</p>}
              </div>
              <VolzinMeldingen tekst={a.tekst} />
              <Modelantwoord titel={o.vraag.ex ? 'Modelantwoord van de prof' : 'Modelantwoord'}><Tekst tekst={zitting?.model ?? o.essay!.model} /></Modelantwoord>
              <h3 className="font-semibold">Puntenrooster</h3>
              <Rooster e={o.essay!} aan={a.aan} punten={o.vraag.punten} zet={(aan) => zetAntw(k, { ...a, aan })} />
            </div>
          )
        })}
        <button className="btn btn-primary" onClick={() => void bevestig()}>Bevestig en toon het rapport<Icoon naam="ArrowRight" size={16} /></button>
      </div>
    )
  }

  // ---- rapport
  const s = score(t.sam.vragen, t.punten)
  return (
    <div className="space-y-4">
      <PaginaTitel>Rapport: {t.titel}</PaginaTitel>
      <section className="kerncijfers">
        <div className="card"><p className="text-2xl font-bold">{nl(s.op20)}/20</p><p className="text-xs text-slate-500">totaal</p></div>
        {(['invul', 'essay', 'stelling'] as const).map((d) => (
          <div key={d} className="card"><p className="text-2xl font-bold">{nl(s.perDeel[d].punten)}/{s.perDeel[d].max}</p><p className="text-xs text-slate-500">{DEEL_LABEL[d].toLowerCase()}</p></div>
        ))}
      </section>
      <p className="text-sm text-slate-600 dark:text-slate-400">Tijd: {Math.max(1, Math.round(t.duurSec / 60))} minuten. De essaypunten zijn je eigen score met het rooster.</p>
      <div className="flex flex-wrap gap-2">
        <button className="btn btn-primary" onClick={() => zet(null)}>Nieuw examen</button>
        <Link className="btn" to="/filo/rapport">Naar het rapport</Link>
      </div>
      {t.opg.map((o, k) => <RapportVraag key={k} o={o} a={t.antw[k]} k={k} punt={t.punten[k] ?? 0} />)}
    </div>
  )
}
