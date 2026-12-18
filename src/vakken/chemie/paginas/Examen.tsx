// Proefexamen chemie (/chem/examen): 8 meerkeuzevragen volgens de verdeling uit de examenanalyse, bij elke vraag een
// verplichte verantwoording, timer (standaard 60 min), geen feedback tijdens het examen, formuleblad met alleen het
// periodiek systeem, de bufferformule en de kookpuntsverhoging. Daarna: verantwoording tegen de rubriek afvinken
// (bij "typen"), score op 20 en een verslag per vraag. Bewaard in db.examens met config.vak = 'chemie'.
import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import Icoon from '../../../components/Icoon'
import { PaginaTitel } from '../../../components/Pagina'
import { db, type ExamRec } from '../../../lib/db'
import { logVan } from '../../../lib/srs'
import { AANTAL, VERDELING, score, standaardConfig, stelSamen, type ExamenConfig, type ExamenVraag, type VraagUitslag } from '../examen'
import { kort } from '../inhoud'
import { KAART, KAARTEN, specVan, volgendeOpgave } from '../kaarten'
import { useChemInstellingen } from '../opslag'
import { gegevenVan, misvattingenVan, rating, scoreAntwoord, scoreKies, scoreRubriek } from '../score'
import { VAARDIGHEID_LABEL } from '../types'
import { Figuur } from '../ui/figuren/Figuur'
import Formuleblad from '../ui/Formuleblad'
import { Sub } from '../ui/Sub'

const LETTERS = 'ABCDEFGH'

type Antwoord = { gekozen: number[]; tekst: string; redenering: number | null; vinkjes: boolean[] }
type Lopend = { vragen: ExamenVraag[]; antw: Antwoord[]; i: number; start: number; einde: number; cfg: ExamenConfig; fase: 'bezig' | 'nakijken' | 'verslag'; bewaard?: boolean }
/** blijft staan als je wegnavigeert tijdens het examen */
let lopend: Lopend | null = null

function Klok({ einde, op }: { einde: number; op: () => void }) {
  const [nu, setNu] = useState(Date.now())
  useEffect(() => { const t = setInterval(() => setNu(Date.now()), 1000); return () => clearInterval(t) }, [])
  const rest = Math.max(0, einde - nu)
  useEffect(() => { if (rest === 0) op() }, [rest === 0])
  const m = Math.floor(rest / 60_000), s = Math.floor((rest % 60_000) / 1000)
  return <span className={`font-mono font-semibold tabular-nums ${rest < 5 * 60_000 ? 'text-rose-600 dark:text-rose-400' : ''}`}>{m}:{String(s).padStart(2, '0')}</span>
}

const verantwoord = (a: Antwoord, cfg: ExamenConfig) => (cfg.verantwoording === 'typ' ? a.tekst.trim().length >= 10 : a.redenering !== null)

function uitslagVan(v: ExamenVraag, a: Antwoord, cfg: ExamenConfig): VraagUitslag {
  const blanco = !a.gekozen.length
  const verant = blanco ? 0 : cfg.verantwoording === 'kies' ? scoreKies(v.opgave, a.redenering) : a.tekst.trim() ? scoreRubriek(v.opgave.rubriek, a.vinkjes) : 0
  return { antwoord: scoreAntwoord(v.opgave, a.gekozen), verantwoording: verant, blanco, opties: v.opgave.opties.length }
}

function Opties({ v, a, kies, verslag }: { v: ExamenVraag; a: Antwoord; kies?: (i: number) => void; verslag?: boolean }) {
  return (
    <ul className="space-y-2">
      {v.opgave.opties.map((o, i) => {
        const aan = a.gekozen.includes(i)
        const kleur = verslag ? (o.juist ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/30' : aan ? 'border-rose-500 bg-rose-50 dark:bg-rose-950/30' : 'border-slate-200 dark:border-slate-700')
          : aan ? 'border-teal-600 ring-2 ring-teal-500/20' : 'border-slate-200 hover:border-slate-300 dark:border-slate-700'
        return (
          <li key={i}>
            <button type="button" disabled={verslag} onClick={() => kies?.(i)} className={`flex w-full items-start gap-3 rounded-xl border px-3 py-2.5 text-left ${kleur}`}>
              <span className={`flex h-6 w-6 shrink-0 items-center justify-center ${v.opgave.meerdereJuist ? 'rounded-md' : 'rounded-full'} border text-xs font-bold ${aan ? 'border-teal-600 bg-teal-600 text-white' : 'border-slate-300 dark:border-slate-600'}`}>{LETTERS[i]}</span>
              <span className="min-w-0 flex-1">
                <Sub t={o.tekst} />
                {verslag && o.waarom && (aan || o.juist) && <span className="mt-1 block text-sm text-slate-600 dark:text-slate-400">{o.juist ? 'Juist: ' : 'Fout: '}<Sub t={o.waarom} /></span>}
              </span>
            </button>
          </li>
        )
      })}
    </ul>
  )
}

function Stam({ v }: { v: ExamenVraag }) {
  return (
    <>
      <p className="whitespace-pre-line text-[1.05rem] font-medium leading-relaxed"><Sub t={v.opgave.stam} /></p>
      {v.opgave.figuur && <Figuur figuur={v.opgave.figuur} />}
      {v.opgave.figuurTekst && <p className="rounded-xl border border-dashed border-slate-300 px-3 py-2 text-sm dark:border-slate-600"><b>Figuur:</b> {v.opgave.figuurTekst}</p>}
      {v.opgave.meerdereJuist && <p className="text-sm font-semibold text-teal-700 dark:text-teal-300">Meerdere antwoorden kunnen juist zijn: duid ze allemaal aan.</p>}
    </>
  )
}

function Instellen({ start }: { start: (cfg: ExamenConfig) => void }) {
  const [inst, setInst, klaar] = useChemInstellingen()
  if (!klaar) return <p className="text-slate-500">Laden…</p>
  return (
    <div className="space-y-4">
      <PaginaTitel>Proefexamen</PaginaTitel>
      <section className="card space-y-3">
        <p className="text-sm text-slate-600 dark:text-slate-400">
          Het chemiedeel van Wetenschappelijke fundamenten: <b>{AANTAL} meerkeuzevragen</b> ({Object.entries(VERDELING).filter(([, n]) => n).map(([h, n]) => `${kort(h)} ${n}`).join(', ')}, volgens de examenanalyse), bij elke vraag een <b>verplichte verantwoording</b>. Geen feedback tijdens het examen. Als formuleblad krijg je alleen het periodiek systeem, de bufferformule en de formule voor kookpuntsverhoging. Vragen die nog gecontroleerd moeten worden, komen er niet in.
        </p>
        <div className="grid gap-3 sm:grid-cols-3">
          <label className="text-sm">Tijd (minuten)<input type="number" min={5} max={180} className="input mt-1" value={inst.examenMinuten} onChange={(e) => setInst({ examenMinuten: Math.max(5, Number(e.target.value) || 60) })} /></label>
          <label className="text-sm">Verantwoording
            <select className="input mt-1" value={inst.examenVerantwoording} onChange={(e) => setInst({ examenVerantwoording: e.target.value as 'typ' | 'kies' })}>
              <option value="typ">Typen, daarna zelf afvinken (zoals op het examen)</option>
              <option value="kies">De juiste redenering kiezen (sneller)</option>
            </select>
          </label>
          <label className="flex items-center gap-2 self-end text-sm"><input type="checkbox" checked={inst.giscorrectie} onChange={(e) => setInst({ giscorrectie: e.target.checked })} />Giscorrectie</label>
        </div>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Puntentelling (schatting): per vraag 2,5 op 20, de helft voor het antwoord en de helft voor de verantwoording. Giscorrectie staat standaard uit: de bronnen zeggen niet of ze bij chemie met verantwoording geldt (aan = een fout antwoord kost 1/(n−1) van het antwoorddeel).
        </p>
        <button className="btn btn-primary" onClick={() => start(standaardConfig(inst.examenMinuten, inst.giscorrectie, inst.examenVerantwoording))}><Icoon naam="Timer" size={16} />Start het proefexamen</button>
      </section>
    </div>
  )
}

export default function ChemExamen() {
  const [l, setL] = useState<Lopend | null>(lopend)
  const zet = (x: Lopend | null) => { lopend = x; setL(x ? { ...x } : null) }

  if (!l) return <Instellen start={(cfg) => {
    const vragen = stelSamen(KAARTEN, cfg, Math.random, (k, rng) => volgendeOpgave(k, rng))
    const nu = Date.now()
    zet({ vragen, antw: vragen.map((v) => ({ gekozen: [], tekst: '', redenering: null, vinkjes: v.opgave.rubriek.map(() => false) })), i: 0, start: nu, einde: nu + cfg.minuten * 60_000, cfg, fase: 'bezig' })
    window.scrollTo(0, 0)
  }} />
  if (l.fase === 'bezig') return <Bezig l={l} zet={zet} />
  if (l.fase === 'nakijken') return <Nakijken l={l} zet={zet} />
  return <Verslag l={l} zet={zet} />
}

function Bezig({ l, zet }: { l: Lopend; zet: (x: Lopend | null) => void }) {
  const [blad, setBlad] = useState(false)
  const v = l.vragen[l.i]
  const a = l.antw[l.i]
  const pas = (deel: Partial<Antwoord>) => { l.antw[l.i] = { ...a, ...deel }; zet(l) }
  const ontbreekt = l.antw.map((x) => !x.gekozen.length || !verantwoord(x, l.cfg))
  const indienen = () => {
    l.fase = l.cfg.verantwoording === 'typ' ? 'nakijken' : 'verslag'
    l.i = 0
    zet(l)
    window.scrollTo(0, 0)
  }
  const klaar = () => {
    const n = ontbreekt.filter(Boolean).length
    if (n && !window.confirm(`${n} vraag/vragen zonder antwoord of verantwoording: die tellen als 0 (of alleen het antwoord). Toch indienen?`)) return
    indienen()
  }
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <PaginaTitel>Proefexamen</PaginaTitel>
        <div className="flex items-center gap-3 text-sm">
          <span className="flex items-center gap-1"><Icoon naam="Timer" size={16} /><Klok einde={l.einde} op={indienen} /></span>
          <button className="btn" onClick={() => setBlad((b) => !b)}><Icoon naam="Table2" size={16} />{blad ? 'Verberg formuleblad' : 'Formuleblad'}</button>
        </div>
      </div>
      {blad && <Formuleblad />}
      <nav className="flex flex-wrap gap-1.5" aria-label="Vragen">
        {l.vragen.map((_, k) => (
          <button key={k} onClick={() => { l.i = k; zet(l) }} aria-current={k === l.i}
            className={`h-9 w-9 rounded-lg border text-sm font-semibold ${k === l.i ? 'border-teal-600 bg-teal-600 text-white' : ontbreekt[k] ? 'border-slate-300 dark:border-slate-600' : 'border-emerald-500 text-emerald-700 dark:text-emerald-300'}`}>{k + 1}</button>
        ))}
      </nav>
      <section className="card space-y-4">
        <p className="kicker">Vraag {l.i + 1} van {l.vragen.length}</p>
        <Stam v={v} />
        <Opties v={v} a={a} kies={(i) => pas({ gekozen: v.opgave.meerdereJuist ? (a.gekozen.includes(i) ? a.gekozen.filter((x) => x !== i) : [...a.gekozen, i]) : a.gekozen.includes(i) ? [] : [i] })} />
        <div className="space-y-2">
          <p className="text-sm font-semibold">Verantwoording (verplicht)</p>
          {l.cfg.verantwoording === 'typ' ? (
            <textarea className="input min-h-32 text-sm" value={a.tekst} onChange={(e) => pas({ tekst: e.target.value })} placeholder="Welk principe, en hoe volgt het antwoord eruit? Schrijf zoals op het examen." aria-label="Jouw verantwoording" />
          ) : (
            <ul className="space-y-2" role="radiogroup" aria-label="Redeneringen">
              {v.opgave.redeneringen.map((r, k) => (
                <li key={k}>
                  <button type="button" role="radio" aria-checked={a.redenering === k} onClick={() => pas({ redenering: k })}
                    className={`w-full rounded-xl border px-3 py-2 text-left text-sm ${a.redenering === k ? 'border-teal-600 ring-2 ring-teal-500/20' : 'border-slate-200 dark:border-slate-700'}`}><Sub t={r.tekst} /></button>
                </li>
              ))}
            </ul>
          )}
        </div>
        <div className="flex flex-wrap justify-between gap-2">
          <button className="btn" disabled={l.i === 0} onClick={() => { l.i--; zet(l) }}>Vorige</button>
          {l.i < l.vragen.length - 1 ? <button className="btn btn-primary" onClick={() => { l.i++; zet(l); window.scrollTo(0, 0) }}>Volgende<Icoon naam="ArrowRight" size={16} /></button>
            : <button className="btn btn-primary" onClick={klaar}><Icoon naam="Flag" size={16} />Indienen</button>}
        </div>
      </section>
      <p className="text-sm"><button className="underline" onClick={() => { if (window.confirm('Het examen stoppen zonder score?')) zet(null) }}>Stoppen zonder score</button></p>
    </div>
  )
}

/** Bij "typen": per vraag je tekst naast de rubriek, zelf afvinken (pas nu zie je het juiste antwoord). */
function Nakijken({ l, zet }: { l: Lopend; zet: (x: Lopend | null) => void }) {
  return (
    <div className="space-y-4">
      <PaginaTitel>Proefexamen nakijken</PaginaTitel>
      <p className="max-w-2xl text-sm text-slate-600 dark:text-slate-400">Vink per vraag eerlijk aan welke punten van de rubriek in jouw verantwoording staan. Daarna volgt je score op 20.</p>
      {l.vragen.map((v, k) => {
        const a = l.antw[k]
        return (
          <section key={k} className="card space-y-2">
            <p className="kicker">Vraag {k + 1}</p>
            <p className="text-sm font-medium"><Sub t={v.opgave.stam} /></p>
            <p className="rounded-lg bg-slate-50 px-3 py-2 text-sm whitespace-pre-wrap dark:bg-slate-800/60">{a.tekst.trim() || <i>Geen verantwoording geschreven.</i>}</p>
            {a.tekst.trim() && a.gekozen.length > 0 && (
              <ul className="space-y-1.5">
                {v.opgave.rubriek.map((p, j) => (
                  <li key={j}>
                    <label className="flex cursor-pointer items-start gap-2 text-sm">
                      <input type="checkbox" className="mt-0.5" checked={a.vinkjes[j]} onChange={(e) => { a.vinkjes = a.vinkjes.map((x, m) => (m === j ? e.target.checked : x)); zet(l) }} />
                      <span><Sub t={p.tekst} />{p.gewicht && p.gewicht !== 1 ? <span className="text-slate-500"> ({p.gewicht} p)</span> : null}</span>
                    </label>
                  </li>
                ))}
              </ul>
            )}
            <details className="text-sm"><summary className="cursor-pointer font-semibold">Modelantwoord</summary><p className="mt-1"><Sub t={v.opgave.modelantwoord} /></p></details>
          </section>
        )
      })}
      <button className="btn btn-primary" onClick={() => { l.fase = 'verslag'; zet(l); window.scrollTo(0, 0) }}>Bereken mijn score<Icoon naam="ArrowRight" size={16} /></button>
    </div>
  )
}

function Verslag({ l, zet }: { l: Lopend; zet: (x: Lopend | null) => void }) {
  const uit = l.vragen.map((v, k) => uitslagVan(v, l.antw[k], l.cfg))
  const s = score(uit, l.cfg)
  const bewaard = useRef(false)
  useEffect(() => {
    if (l.bewaard || bewaard.current) return
    bewaard.current = true
    l.bewaard = true
    const nu = new Date()
    const perHoofdstuk: ExamRec['perHoofdstuk'] = {}
    l.vragen.forEach((v, k) => {
      const h = (perHoofdstuk[v.opgave.hoofdstuk] ??= { punten: 0, max: 0 })
      h.punten += Math.max(0, s.perVraag[k])
      h.max += s.perVraagMax
    })
    const rec: ExamRec = {
      ts: nu.getTime(), score: s.op20, maxScore: 20, procent: Math.round((s.op20 / 20) * 100), duurSec: Math.round((Math.min(nu.getTime(), l.einde) - l.start) / 1000), aantal: l.vragen.length, perHoofdstuk,
      config: l.cfg,
      vragen: l.vragen.map((v, k) => ({ kaartId: v.kaartId, hoofdstuk: v.opgave.hoofdstuk, vaardigheid: v.opgave.vaardigheid, antwoord: uit[k].antwoord, verantwoording: uit[k].verantwoording, blanco: uit[k].blanco, punten: Math.round(s.perVraag[k] * 100) / 100 })),
    }
    // de antwoorden ook in het logboek (rapport per hoofdstuk en vaardigheid, misvattingen), zonder FSRS-planning
    const logs = l.vragen.flatMap((v, k) => {
      const kaart = KAART.get(v.kaartId)
      if (!kaart || uit[k].blanco) return []
      const mis = misvattingenVan(v.opgave, l.antw[k].gekozen)
      const u = { antwoord: uit[k].antwoord, verantwoording: uit[k].verantwoording, vorm: l.cfg.verantwoording, ...(mis.length ? { mis } : {}) }
      return [logVan(specVan(kaart), rating(u), Math.min(u.antwoord, u.verantwoording), 0, 'oefenen', nu, gegevenVan(u))]
    })
    void db.examens.add(rec).then(() => db.logs.bulkAdd(logs))
  }, [])
  return (
    <div className="space-y-4">
      <PaginaTitel>Uitslag proefexamen</PaginaTitel>
      <section className="kerncijfers">
        <div className="card"><p className="text-3xl font-bold tabular-nums">{String(s.op20).replace('.', ',')}/20</p><p className="text-xs text-slate-500">score (schatting van de puntentelling)</p></div>
        <div className="card"><p className="text-2xl font-bold">{uit.filter((u) => u.antwoord >= 1).length}/{uit.length}</p><p className="text-xs text-slate-500">antwoord juist</p></div>
        <div className="card"><p className="text-2xl font-bold">{Math.round((uit.reduce((x, u) => x + u.verantwoording, 0) / uit.length) * 100)} %</p><p className="text-xs text-slate-500">verantwoording</p></div>
        <div className="card"><p className="text-2xl font-bold text-amber-700 dark:text-amber-300">{uit.filter((u) => u.antwoord >= 1 && u.verantwoording < 0.5).length}</p><p className="text-xs text-slate-500">goed gegokt, fout geredeneerd</p></div>
      </section>
      {l.vragen.map((v, k) => {
        const a = l.antw[k]
        const u = uit[k]
        return (
          <section key={k} className="card space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="kicker">Vraag {k + 1} · {kort(v.opgave.hoofdstuk)} · {VAARDIGHEID_LABEL[v.opgave.vaardigheid]}</p>
              <p className="text-sm font-semibold tabular-nums">{String(Math.round(s.perVraag[k] * 100) / 100).replace('.', ',')} / {String(s.perVraagMax).replace('.', ',')}</p>
            </div>
            <Stam v={v} />
            <Opties v={v} a={a} verslag />
            {u.blanco && <p className="text-sm text-rose-700 dark:text-rose-300">Niet beantwoord.</p>}
            <div className="rounded-xl bg-slate-50 p-3 text-sm dark:bg-slate-800/60">
              <p className="font-semibold">Jouw verantwoording ({Math.round(u.verantwoording * 100)} %)</p>
              {l.cfg.verantwoording === 'typ' ? (
                <>
                  <p className="mt-1 whitespace-pre-wrap">{a.tekst.trim() || <i>Geen verantwoording.</i>}</p>
                  <ul className="mt-2 space-y-0.5">{v.opgave.rubriek.map((p, j) => <li key={j} className={a.vinkjes[j] && a.tekst.trim() ? 'text-emerald-700 dark:text-emerald-300' : 'text-slate-500'}>{a.vinkjes[j] && a.tekst.trim() ? 'Wel: ' : 'Niet: '}<Sub t={p.tekst} /></li>)}</ul>
                </>
              ) : (
                <p className="mt-1">{a.redenering === null ? <i>Geen redenering gekozen.</i> : <Sub t={v.opgave.redeneringen[a.redenering].tekst} />}{a.redenering !== null && !v.opgave.redeneringen[a.redenering].juist && v.opgave.redeneringen[a.redenering].waarom && <span className="mt-1 block text-slate-600 dark:text-slate-400">Fout: <Sub t={v.opgave.redeneringen[a.redenering].waarom!} /></span>}</p>
              )}
              <p className="mt-3 font-semibold">De redenering die de prof wil zien</p>
              <ol className="mt-1 list-decimal space-y-1 pl-5">{v.opgave.stappen.map((x, j) => <li key={j}><Sub t={x} /></li>)}</ol>
              <p className="mt-2"><b>Modelantwoord:</b> <Sub t={v.opgave.modelantwoord} /></p>
              <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">Bron: <Link className="underline" to={`/chem/lezen/${v.opgave.sectie}`}>{v.opgave.bron}</Link>{v.opgave.zitting && ` · oud examen ${v.opgave.zitting}`}</p>
            </div>
          </section>
        )
      })}
      <div className="flex flex-wrap gap-2">
        <button className="btn btn-primary" onClick={() => zet(null)}>Nieuw proefexamen</button>
        <Link className="btn" to="/chem/rapport">Naar het rapport</Link>
      </div>
    </div>
  )
}
