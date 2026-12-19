// Rapport: heatmap hoofdstuk × vaardigheid, dit vergeet je steeds, trainerstatistieken, proefexamens en een voorspelde
// score (schatting). Oude vragen met `telt: false` en te controleren vragen tellen niet mee (kaartInfo in laad.ts).
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import Icoon from '../../../components/Icoon'
import { PaginaTitel } from '../../../components/Pagina'
import { db, type ExamRec, type LogRec } from '../../../lib/db'
import { isBloedExamen } from '../../../lib/vakken'
import { PRESET_LABEL, type BloedExamenConfig } from '../examen'
import { LEERSTOF, kort } from '../inhoud'
import { VAARDIGHEID_LABEL } from '../kaarten'
import { kaartInfo } from '../laad'
import { VAARDIGHEDEN, heatmap, isGenLog, leesGegeven, trainerStatistiek, vergeetLijst, voorspelling } from '../rapport'
import { generatorVan } from '../trainers/register'
import { TRAINER } from '../trainers/trainers'

const kleur = (p: number) => (p >= 0.8 ? 'bg-emerald-500 text-white' : p >= 0.6 ? 'bg-lime-400 text-slate-900' : p >= 0.4 ? 'bg-amber-400 text-slate-900' : 'bg-rose-500 text-white')
const pct = (juist: number, n: number) => Math.round((100 * juist) / n)
const datum = (ts: number) => new Date(ts).toLocaleDateString('nl-BE', { day: 'numeric', month: 'short' })

export default function BloedRapport() {
  const [logs, setLogs] = useState<LogRec[] | null>(null)
  const [examens, setExamens] = useState<ExamRec[]>([])
  useEffect(() => {
    db.logs.where('kaartId').startsWith('bl:').toArray().then(setLogs)
    db.examens.toArray().then((e) => setExamens(e.filter(isBloedExamen).sort((a, b) => a.ts - b.ts)))
  }, [])
  if (!logs) return <p>Laden…</p>

  const tellend = logs.filter((l) => isGenLog(l) || kaartInfo(l.kaartId))
  const juist = tellend.filter((l) => l.rating >= 2).length
  const kaart = heatmap(logs, kaartInfo)
  const vergeten = vergeetLijst(logs, kaartInfo)
  const stat = trainerStatistiek(logs)
  const voorspeld = voorspelling(examens.map((e) => e.score), logs, kaartInfo)
  const reeks = examens.slice(-12)
  const naamVan = (id: string) => {
    if (id.startsWith('bl:gen:')) { const g = generatorVan(id); return g ? `${TRAINER[g.trainer].titel}: ${g.titel}` : id }
    return kaartInfo(id)?.tekst ?? id
  }
  const linkVan = (id: string) => {
    if (id.startsWith('bl:gen:')) { const g = generatorVan(id); return g ? TRAINER[g.trainer].pad : '/bloed' }
    const s = kaartInfo(id)?.sectie
    return s ? `/bloed/lezen/${s}` : '/bloed/oefenen'
  }
  const rekenfouten = stat.fouten.rekenen ?? []

  return (
    <div className="space-y-5">
      <PaginaTitel>Rapport</PaginaTitel>
      {!tellend.length && <p className="card">Nog geen antwoorden. Doe eerst een <Link className="underline" to="/bloed/sessie">sessie</Link> of een <Link className="underline" to="/bloed/examen">proefexamen</Link>.</p>}

      <section className="kerncijfers">
        <div className="card"><p className="text-2xl font-bold">{tellend.length ? `${pct(juist, tellend.length)} %` : '–'}</p><p className="text-xs text-slate-500">juist van {tellend.length} antwoorden</p></div>
        <div className="card"><p className="whitespace-nowrap text-2xl font-bold">{examens.length ? <>{examens[examens.length - 1].score.toString().replace('.', ',')}<span className="text-base font-semibold text-slate-500"> / 20</span></> : '–'}</p><p className="text-xs text-slate-500">laatste proefexamen</p></div>
        <div className="card"><p className="whitespace-nowrap text-2xl font-bold">{voorspeld ? <>{voorspeld.op20.toString().replace('.', ',')}<span className="text-base font-semibold text-slate-500"> / 20</span></> : '–'}</p><p className="text-xs text-slate-500">{voorspeld ? `voorspelde score (schatting uit ${voorspeld.basis})` : 'voorspelde score: nog te weinig gegevens'}</p></div>
      </section>

      <section className="card space-y-2">
        <h2 className="font-semibold">Per hoofdstuk en vaardigheid</h2>
        <p className="text-xs text-slate-500">% juist (aantal antwoorden). Oude examenvragen hebben geen vaardigheid en staan hier alleen als rekenvraag; onvolledige of betwiste oude vragen tellen nergens mee.</p>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[36rem] text-xs">
            <thead><tr><th className="p-1 text-left">Hoofdstuk</th>{VAARDIGHEDEN.map((v) => <th key={v} className="p-1 text-center font-medium">{VAARDIGHEID_LABEL[v]}</th>)}</tr></thead>
            <tbody>
              {LEERSTOF.map((h) => (
                <tr key={h.id}>
                  <td className="max-w-48 truncate p-1" title={h.titel}>{kort(h.id)} {h.titel}</td>
                  {VAARDIGHEDEN.map((v) => {
                    const c = kaart.get(h.id)?.get(v)
                    return <td key={v} className="p-0.5 text-center">{c ? <span className={`block rounded px-1 py-1 tabular-nums ${kleur(c.juist / c.n)}`}>{pct(c.juist, c.n)} % ({c.n})</span> : <span className="text-slate-300 dark:text-slate-600">·</span>}</td>
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="card space-y-2">
        <h2 className="font-semibold">Dit vergeet je steeds</h2>
        {!vergeten.length && <p className="text-sm text-slate-500">Nog niets dat je herhaaldelijk fout hebt.</p>}
        {vergeten.map((v) => (
          <p key={v.kaartId} className="flex flex-wrap items-center justify-between gap-2 text-sm">
            <Link className="min-w-0 flex-1 underline" to={linkVan(v.kaartId)}>{naamVan(v.kaartId)}</Link>
            <span className="shrink-0 text-slate-500">{v.fout} van {v.n} fout</span>
          </p>
        ))}
      </section>

      <section className="card space-y-3">
        <h2 className="font-semibold">Trainers</h2>
        {!stat.perConcept.length && <p className="text-sm text-slate-500">Nog geen trainer-opgaven beantwoord.</p>}
        {stat.hartas && <p className="text-sm"><b>Hartas:</b> gemiddeld {stat.hartas.gemFout}° naast de juiste as ({stat.hartas.n} {stat.hartas.n === 1 ? 'antwoord' : 'antwoorden'} met een getal).</p>}
        {stat.ritmes.length > 0 && (
          <div className="text-sm">
            <p className="font-medium">Ritmes die je verwart</p>
            <ul className="list-disc pl-5">{stat.ritmes.slice(0, 6).map((r) => <li key={`${r.juist}|${r.gekozen}`}>{r.juist}: je koos {r.gekozen} ({r.n}×)</li>)}</ul>
          </div>
        )}
        {rekenfouten.length > 0 && (
          <div className="text-sm">
            <p className="font-medium">Rekenfouten die je het vaakst maakt</p>
            <ul className="list-disc pl-5">{rekenfouten.slice(0, 5).map((f) => <li key={f.fout}>{f.fout} ({f.n}×)</li>)}</ul>
          </div>
        )}
        {(Object.keys(stat.fouten) as (keyof typeof stat.fouten)[]).filter((t) => t !== 'rekenen' && stat.fouten[t]!.length).map((t) => (
          <details key={t} className="text-sm">
            <summary className="cursor-pointer font-medium">{TRAINER[t].titel}: typische fouten</summary>
            <ul className="list-disc pl-5">{stat.fouten[t]!.slice(0, 5).map((f) => <li key={f.fout}>{f.fout} ({f.n}×)</li>)}</ul>
          </details>
        ))}
        {stat.perConcept.length > 0 && (
          <ul className="space-y-1 text-sm">
            {stat.perConcept.slice(0, 12).map((c) => (
              <li key={`${c.trainer}|${c.concept}`} className="flex items-center gap-2">
                <span className={`w-14 shrink-0 rounded px-1 text-center text-xs tabular-nums ${kleur(c.juist / c.n)}`}>{pct(c.juist, c.n)} %</span>
                <Link className="min-w-0 flex-1 truncate underline" to={TRAINER[c.trainer].pad}>{TRAINER[c.trainer].titel} · {c.concept.replace(/-/g, ' ')}</Link>
                <span className="shrink-0 text-xs text-slate-500">{c.n}×</span>
              </li>
            ))}
          </ul>
        )}
        {logs.some((l) => isGenLog(l) && !leesGegeven(l.gegeven)?.g) && <p className="text-xs text-slate-500">Van sommige trainerantwoorden (blanco, of van vóór 19/12/2026) is alleen de benoemde fout bewaard, niet het gekozen antwoord: die tellen niet mee voor de verwarde ritmes en de hartasfout. Antwoorden op de trainerpagina’s zelf worden niet bewaard.</p>}
      </section>

      <section className="card space-y-2">
        <h2 className="font-semibold">Proefexamens</h2>
        {!reeks.length && <p className="text-sm text-slate-500">Nog geen proefexamen. <Link className="underline" to="/bloed/examen">Doe er een</Link>.</p>}
        {reeks.length > 1 && (
          <div className="flex h-28 items-end gap-1" aria-label="Verloop van je proefexamens">
            {reeks.map((e) => (
              <div key={e.id ?? e.ts} className="flex min-w-0 flex-1 flex-col items-center gap-1">
                <span className="text-[10px] tabular-nums text-slate-500">{e.score.toString().replace('.', ',')}</span>
                <div className="w-full rounded-t bg-teal-600 dark:bg-teal-500" style={{ height: `${Math.max(4, (e.score / 20) * 80)}px` }} />
              </div>
            ))}
          </div>
        )}
        {[...reeks].reverse().map((e) => {
          const c = e.config as BloedExamenConfig
          return <p key={e.id ?? e.ts} className="flex justify-between gap-2 text-sm"><span>{datum(e.ts)} · {PRESET_LABEL[c.preset] ?? 'Proefexamen'} · {e.aantal} vragen</span><b className="tabular-nums">{e.score.toString().replace('.', ',')} / 20</b></p>
        })}
        <p className="text-xs text-slate-500">Scores op 20 zijn schattingen (giscorrectie en weging van de open vragen zijn niet bekend).</p>
      </section>
      <p className="flex flex-wrap gap-2 text-sm">
        <Link className="btn" to="/bloed/sessie"><Icoon naam="CirclePlay" size={16} />Dagelijkse sessie</Link>
        <Link className="btn" to="/bloed/examen"><Icoon naam="Timer" size={16} />Proefexamen</Link>
      </p>
    </div>
  )
}
