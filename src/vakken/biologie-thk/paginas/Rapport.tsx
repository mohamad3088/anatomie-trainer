// Rapport (/thk-bio/rapport): heatmap hoofdstuk × soort, voorspelde score, vergeetlijst (concepten), verwarringsparen
// en de proefexamens. Rekenwerk in rapport.ts (getest).
import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { PaginaTitel } from '../../../components/Pagina'
import { db, type ExamRec, type KaartRec, type LogRec } from '../../../lib/db'
import { isThkBioExamen } from '../../../lib/vakken'
import { SOORT_NAAM } from '../bank'
import { LEERSTOF, kort, sectieTitel } from '../inhoud'
import { BRON_VAN } from '../opgaven'
import { SOORTEN, heatmap, pct, telbaar, vergeetlijst, verwarringen, voorspel } from '../rapport'

const kleur = (p: number | null) =>
  p === null ? 'bg-slate-50 text-slate-400 dark:bg-slate-900 dark:text-slate-600'
    : p >= 80 ? 'bg-emerald-200 text-emerald-950 dark:bg-emerald-800 dark:text-emerald-50'
      : p >= 60 ? 'bg-lime-100 text-lime-950 dark:bg-lime-900/60 dark:text-lime-50'
        : p >= 40 ? 'bg-amber-100 text-amber-950 dark:bg-amber-900/60 dark:text-amber-50'
          : 'bg-rose-200 text-rose-950 dark:bg-rose-900/70 dark:text-rose-50'

export default function ThkBioRapport() {
  const [logs, setLogs] = useState<LogRec[] | null>(null)
  const [kaarten, setKaarten] = useState<KaartRec[]>([])
  const [examens, setExamens] = useState<ExamRec[]>([])
  useEffect(() => {
    void db.logs.where('kaartId').startsWith('bt:').toArray().then((l) => setLogs(telbaar(l, (id) => BRON_VAN.get(id))))
    void db.kaarten.where('id').startsWith('bt:concept:').toArray().then(setKaarten)
    void db.examens.toArray().then((e) => setExamens(e.filter(isThkBioExamen).sort((a, b) => b.ts - a.ts)))
  }, [])
  const h = useMemo(() => heatmap(logs ?? []), [logs])
  if (!logs) return <p>Laden…</p>
  const voorspelling = voorspel(logs)
  const vergeet = vergeetlijst(kaarten, Date.now()).slice(0, 15)
  const verwar = verwarringen(logs).slice(0, 12)
  const soorten = SOORTEN.filter((s) => h('*', s))

  return (
    <div className="space-y-5">
      <PaginaTitel>Rapport</PaginaTitel>
      <section className="kerncijfers">
        <div className="card"><p className="text-2xl font-bold">{logs.length}</p><p className="text-xs text-slate-500">antwoorden die meetellen</p></div>
        <div className="card"><p className="text-2xl font-bold">{pct({ n: logs.length, punten: logs.reduce((s, l) => s + l.punten, 0) }) ?? '–'}%</p><p className="text-xs text-slate-500">juist</p></div>
        <div className="card"><p className="text-2xl font-bold">{voorspelling ? `${voorspelling.op20.toLocaleString('nl-BE')}/20` : '–'}</p><p className="text-xs text-slate-500">{voorspelling ? `voorspeld (zonder giscorrectie ${voorspelling.zonderStraf.toLocaleString('nl-BE')})` : 'voorspelling vanaf 30 antwoorden'}</p></div>
      </section>

      <section className="card space-y-2">
        <h2 className="text-lg font-semibold">Hoofdstuk × soort</h2>
        {logs.length === 0 ? <p className="text-sm text-slate-500">Nog geen antwoorden. <Link className="underline" to="/thk-bio/oefenen">Begin met oefenen</Link>.</p> : (
          <div className="overflow-x-auto">
            <table className="w-full border-separate border-spacing-1 text-center text-xs">
              <thead><tr><th className="align-bottom text-left">Hoofdstuk</th>{soorten.map((s) => <th key={s} className="min-w-[3.25rem] px-1 align-bottom font-medium leading-tight [hyphens:auto]" lang="nl">{SOORT_NAAM[s]}</th>)}<th className="min-w-[3rem] px-1 align-bottom">Totaal</th></tr></thead>
              <tbody>
                {LEERSTOF.map((hs) => (
                  <tr key={hs.id}>
                    <td className="whitespace-nowrap text-left"><Link className="underline" to={`/thk-bio/oefenen?hoofdstuk=${hs.id}`}>{kort(hs.id)}</Link> <span className="hidden text-slate-500 sm:inline">{hs.titel}</span></td>
                    {soorten.map((s) => { const c = h(hs.id, s); return <td key={s} className={`rounded px-1 py-1.5 ${kleur(pct(c))}`} title={c ? `${c.n} antwoorden` : 'nog niet geoefend'}>{pct(c) ?? '·'}</td> })}
                    <td className={`rounded px-1 py-1.5 font-semibold ${kleur(pct(h(hs.id, '*')))}`}>{pct(h(hs.id, '*')) ?? '·'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="mt-1 text-xs text-slate-500">Percentage juist; · = nog niet geoefend. Onvolledig overgeleverde en te controleren vragen en de begrippenkaarten tellen niet mee.</p>
          </div>
        )}
      </section>

      <div className="grid gap-4 md:grid-cols-2">
        <section className="card space-y-2">
          <h2 className="text-lg font-semibold">Vergeetlijst</h2>
          {vergeet.length === 0 ? <p className="text-sm text-slate-500">Geen achterstallige concepten.</p> : (
            <ul className="space-y-1 text-sm">{vergeet.map((v) => <li key={v.concept}><Link className="underline" to={`/thk-bio/lezen/${v.concept}`}>{sectieTitel(v.concept)}</Link> <span className="text-slate-500">· {v.dagen === 0 ? 'vandaag' : `${v.dagen} d over tijd`}</span></li>)}</ul>
          )}
          <Link className="btn btn-primary" to="/thk-bio/sessie">Naar de sessie</Link>
        </section>
        <section className="card space-y-2">
          <h2 className="text-lg font-semibold">Verwarringsparen</h2>
          {verwar.length === 0 ? <p className="text-sm text-slate-500">Nog geen fouten met een gekozen antwoord.</p> : (
            <ul className="space-y-1.5 text-sm">{verwar.map((v) => <li key={`${v.gekozen}@${v.juist}`}><span className="text-rose-700 dark:text-rose-300">{v.gekozen}</span> <span className="text-slate-500">gekozen i.p.v.</span> <span className="text-emerald-700 dark:text-emerald-300">{v.juist}</span>{v.n > 1 && <span className="text-slate-500"> · {v.n}×</span>}</li>)}</ul>
          )}
        </section>
      </div>

      <section className="card space-y-2">
        <h2 className="text-lg font-semibold">Proefexamens</h2>
        {examens.length === 0 ? <p className="text-sm text-slate-500">Nog geen proefexamen. <Link className="underline" to="/thk-bio/examen">Start er een</Link>.</p> : (
          <table className="w-full text-sm">
            <thead><tr className="text-left text-xs text-slate-500"><th>Datum</th><th>Score</th><th>Vragen</th><th>Duur</th><th className="hidden sm:table-cell">Zwakste hoofdstuk</th></tr></thead>
            <tbody>
              {examens.map((e) => {
                const zwak = Object.entries(e.perHoofdstuk).sort((a, b) => a[1].punten / a[1].max - b[1].punten / b[1].max)[0]
                return (
                  <tr key={e.id ?? e.ts} className="border-t border-slate-200 dark:border-slate-800">
                    <td className="py-1">{new Date(e.ts).toLocaleDateString('nl-BE')}</td>
                    <td className="font-semibold">{e.score.toLocaleString('nl-BE')}/20</td>
                    <td>{e.aantal}</td>
                    <td>{Math.round(e.duurSec / 60)} min</td>
                    <td className="hidden sm:table-cell">{zwak ? `${kort(zwak[0])} (${zwak[1].punten}/${zwak[1].max})` : '–'}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        )}
      </section>
    </div>
  )
}
