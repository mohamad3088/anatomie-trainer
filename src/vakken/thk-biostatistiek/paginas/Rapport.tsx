// Rapport (/thk/biostat/rapport): per blok en per vaardigheid (% juist, aantal, trend), voorspelde examenscore,
// "dit vergeet je steeds", verwarringsparen, leesvoortgang per hoofdstuk en de proefexamens. Rekenwerk in rapport.ts
// (puur, getest). Onzekere oude vragen en te controleren vragen tellen niet mee.
import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { PaginaTitel } from '../../../components/Pagina'
import { db, type ExamRec, type LogRec } from '../../../lib/db'
import { isThkBiostatExamen } from '../../../lib/vakken'
import { DATA, K } from '../bank'
import { EXAMEN_BLOKKEN, PRESETS, type ExamenConfig } from '../examen'
import { HOOFDSTUKKEN, kort, sectieTitel } from '../inhoud'
import { kaartInfo, thkBiostatLogs } from '../laad'
import { useLeesStatus } from '../opslag'
import { leesPerHoofdstuk, perBlok, perVaardigheid, telbaar, verwarringsparen, vergeetConcepten, vergeetVragen, voorspel, type Groep } from '../rapport'
import { BLOKKEN, BLOK_KORT, VAARDIGHEDEN, VAARDIGHEID_LABEL } from '../types'

const CONCEPTEN = new Set(DATA.concepten.map((c) => c.tag))
const BEKEND: [string, string][] = DATA.concepten.flatMap((c) => c.verwar.map((v) => [c.tag, v] as [string, string]))
const info = kaartInfo
const EXAMEN_NAAM = Object.fromEntries(EXAMEN_BLOKKEN.map((b) => [b.id, b.naam])) as Record<string, string>

function kleur(p: number | null) {
  if (p === null) return 'bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400'
  if (p >= 80) return 'bg-emerald-200 text-emerald-900 dark:bg-emerald-700/50 dark:text-emerald-100'
  if (p >= 60) return 'bg-lime-100 text-lime-900 dark:bg-lime-700/40 dark:text-lime-100'
  if (p >= 40) return 'bg-amber-100 text-amber-900 dark:bg-amber-700/40 dark:text-amber-100'
  return 'bg-rose-200 text-rose-900 dark:bg-rose-700/50 dark:text-rose-100'
}
const trendTekst = (t: number | null) => (t === null ? '' : t > 0 ? `↑ ${t}` : t < 0 ? `↓ ${-t}` : '=')

function Tegels({ rijen }: { rijen: { id: string; naam: string; g: Groep }[] }) {
  return (
    <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
      {rijen.map(({ id, naam, g }) => (
        <div key={id} className={`rounded-lg px-2 py-2 text-center text-sm ${kleur(g.pct)}`} title={g.trend === null ? 'Te weinig antwoorden voor een trend.' : 'Trend: laatste 15 antwoorden tegenover de 15 ervoor (procentpunt).'}>
          <p className="font-semibold">{naam}</p>
          <p className="text-lg font-bold">{g.pct === null ? '–' : `${g.pct}%`}</p>
          <p className="text-xs">{g.n} antwoorden {trendTekst(g.trend) && <span>· {trendTekst(g.trend)}</span>}</p>
        </div>
      ))}
    </div>
  )
}

export default function ThkBiostatRapport() {
  const [logs, setLogs] = useState<LogRec[] | null>(null)
  const [examens, setExamens] = useState<ExamRec[]>([])
  const [lees, , leesKlaar] = useLeesStatus()
  useEffect(() => {
    void thkBiostatLogs().then(setLogs)
    void db.examens.toArray().then((e) => setExamens(e.filter(isThkBiostatExamen).sort((a, b) => b.ts - a.ts)))
  }, [])
  const r = useMemo(() => {
    if (!logs) return null
    return {
      n: telbaar(logs, info).length,
      blok: perBlok(logs, info),
      vaard: perVaardigheid(logs, info),
      voorspelling: voorspel(logs, info),
      concepten: vergeetConcepten(logs, info).slice(0, 15),
      vragen: vergeetVragen(logs, info).slice(0, 10),
      paren: verwarringsparen(logs, info, (t) => CONCEPTEN.has(t), BEKEND),
    }
  }, [logs])
  if (!r || !leesKlaar) return <p>Laden…</p>
  const leesRijen = leesPerHoofdstuk(HOOFDSTUKKEN, lees)
  const v = r.voorspelling
  const paren = r.paren.filter((p) => p.n > 0 || p.bekend).slice(0, 20)

  return (
    <div className="space-y-5">
      <PaginaTitel>Rapport</PaginaTitel>
      <p className="text-sm text-slate-600 dark:text-slate-400">{r.n} antwoorden geteld uit oefenen, sessie, trainers en proefexamens. Oude vragen met een onzeker antwoord of zonder opties en vragen die nog nagekeken worden tellen niet mee.</p>

      <section className="card space-y-2" data-sectie="voorspelling">
        <h2 className="text-base font-bold">Voorspelde examenscore</h2>
        {r.n === 0 ? <p className="text-sm text-slate-500 dark:text-slate-400">Nog geen gegevens. Oefen wat of maak een <Link className="underline" to="/thk/biostat/examen">proefexamen</Link>.</p> : (
          <>
            <p><span className="text-3xl font-bold">{v.op20.toLocaleString('nl-BE')}/20</span> <span className="text-sm text-slate-600 dark:text-slate-300">waarschijnlijk tussen {v.laag.toLocaleString('nl-BE')} en {v.hoog.toLocaleString('nl-BE')} (90 %)</span></p>
            {v.weinig && <p className="text-sm text-amber-700 dark:text-amber-300">Weinig gegevens: dit is een ruwe schatting, vandaar het brede interval. Blokken zonder antwoorden tellen als 50 % kans.</p>}
            <ul className="grid gap-1 text-sm sm:grid-cols-2">
              {v.blokken.map((b) => <li key={b.id}>{EXAMEN_NAAM[b.id]} ({b.vragen} vragen): {Math.round(b.kans * 100)} % kans op juist <span className="text-xs text-slate-500 dark:text-slate-400">uit {b.n} antwoorden</span></li>)}
            </ul>
            <p className="text-xs text-slate-500 dark:text-slate-400">Gewogen naar het examen (18 theorie, 9 werkzittingen, 7 Verbakel, 6 tandheelkundig), met giscorrectie (fout −1/3) en uit je recentste antwoorden per blok. Alleen het meerkeuze-examen (90 % van het eindcijfer); de bibliotheektaak (10 %) zit er niet in.</p>
          </>
        )}
      </section>

      <section className="card space-y-2">
        <h2 className="text-base font-bold">Per blok</h2>
        <Tegels rijen={BLOKKEN.map((b) => ({ id: b, naam: BLOK_KORT[b], g: r.blok[b] }))} />
      </section>
      <section className="card space-y-2">
        <h2 className="text-base font-bold">Per vaardigheid</h2>
        <Tegels rijen={VAARDIGHEDEN.map((x) => ({ id: x, naam: VAARDIGHEID_LABEL[x].split(' (')[0], g: r.vaard[x] }))} />
      </section>

      <section className="card space-y-2">
        <h2 className="text-base font-bold">Dit vergeet je steeds</h2>
        {r.concepten.length === 0 && r.vragen.length === 0 ? <p className="text-sm text-slate-500 dark:text-slate-400">Nog geen concepten of vragen die je meermaals fout had.</p> : (
          <>
            <ul className="grid gap-1 text-sm sm:grid-cols-2">
              {r.concepten.map((c) => (
                <li key={c.sleutel} className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200 px-2 py-1 dark:border-slate-700">
                  <span>{K.conceptNaam(c.sleutel)} <span className="text-xs text-slate-500 dark:text-slate-400">({c.fout} van {c.n} fout{c.laatsteFout ? ', laatst fout' : ''})</span></span>
                  <span className="flex gap-1"><Link className="chip" to={`/thk/biostat/oefenen?sectie=${c.sectie}`}>oefen</Link><Link className="chip" to={`/thk/biostat/lezen/${c.sectie}`}>lees</Link></span>
                </li>
              ))}
            </ul>
            {r.vragen.length > 0 && (
              <details className="text-sm">
                <summary className="cursor-pointer">Vragen die je meermaals fout had ({r.vragen.length})</summary>
                <ul className="mt-2 space-y-1">{r.vragen.map((x) => <li key={x.sleutel}>{K.tekst(x.sleutel).slice(0, 110)} <span className="text-xs text-slate-500 dark:text-slate-400">({x.fout}× fout)</span> · <Link className="underline" to={`/thk/biostat/lezen/${x.sectie}`}>{sectieTitel(x.sectie)}</Link></li>)}</ul>
              </details>
            )}
          </>
        )}
      </section>

      <section className="card space-y-2" data-sectie="verwarring">
        <h2 className="text-base font-bold">Wat je met elkaar verwart</h2>
        <p className="text-xs text-slate-500 dark:text-slate-400">Uit je foute antwoorden: wat je koos tegenover wat juist was, en de bekende valkuil van de vraag. Bekende valkuilen staan er altijd bij.</p>
        <ul className="space-y-1 text-sm">
          {paren.map((p) => (
            <li key={`${p.a}↔${p.b}`} className="flex items-center justify-between gap-2 border-b border-slate-100 py-1 last:border-0 dark:border-slate-800">
              <span>{K.conceptNaam(p.a)} <span className="text-slate-400">↔</span> {K.conceptNaam(p.b)}{p.bekend && <span className="chip ml-2 text-xs">bekende valkuil</span>}</span>
              <b className={p.n ? 'text-rose-600 dark:text-rose-400' : 'text-slate-400'}>{p.n}×</b>
            </li>
          ))}
        </ul>
      </section>

      <section className="card space-y-2">
        <h2 className="text-base font-bold">Leesvoortgang</h2>
        <ul className="space-y-1.5 text-sm">
          {leesRijen.map((h) => (
            <li key={h.id}>
              <Link to={`/thk/biostat/lezen/${HOOFDSTUKKEN.find((x) => x.id === h.id)?.secties[0]?.id ?? ''}`} className="flex items-center gap-2">
                <span className="w-10 shrink-0 font-semibold">{kort(h.id)}</span>
                <span className="min-w-0 flex-1 truncate">{h.titel}</span>
                <span className="w-24 shrink-0 text-right text-xs text-slate-500 dark:text-slate-400">{h.begrepen}/{h.secties} begrepen</span>
              </Link>
              <div className="mt-1 h-1.5 overflow-hidden rounded bg-slate-100 dark:bg-slate-800">
                <div className="h-full bg-teal-600" style={{ width: `${h.secties ? (100 * h.gelezen) / h.secties : 0}%`, opacity: 0.45 }} />
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section className="card space-y-2">
        <h2 className="text-base font-bold">Proefexamens</h2>
        {examens.length === 0 ? <p className="text-sm text-slate-500 dark:text-slate-400">Nog geen proefexamen. <Link className="underline" to="/thk/biostat/examen">Start er een</Link>.</p> : (
          <ul className="space-y-1 text-sm">
            {examens.map((e) => {
              const c = e.config as ExamenConfig
              return (
                <li key={e.id} className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 py-1 last:border-0 dark:border-slate-800">
                  <span>{new Date(e.ts).toLocaleDateString('nl-BE')} · {PRESETS.find((p) => p.id === c.preset)?.naam ?? c.preset}{c.blok ? ` (${EXAMEN_NAAM[c.blok]})` : ''} · {e.aantal} vragen</span>
                  <span><b>{e.score.toLocaleString('nl-BE')}/20</b> <span className="text-xs text-slate-500 dark:text-slate-400">{Object.entries(e.perHoofdstuk).map(([b, x]) => `${EXAMEN_NAAM[b] ?? b} ${Math.round(x.punten * 10) / 10}/${x.max}`).join(' · ')}</span></span>
                </li>
              )
            })}
          </ul>
        )}
      </section>
    </div>
  )
}
