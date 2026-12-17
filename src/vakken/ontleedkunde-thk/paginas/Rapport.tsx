// Rapport (/thk-ontleed/rapport): percentage juist per relatiesoort × regio, "dit vergeet je steeds", verwarringsparen,
// verloop van de proefexamens en een voorspelde score (schatting). Aggregaties in rapport.ts.
import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { PaginaTitel } from '../../../components/Pagina'
import { db, type ExamRec, type KaartRec, type LogRec } from '../../../lib/db'
import { DB, RELATIE_LABEL, REGIO_LABEL, type Relatie } from '../databank'
import { tekstVan, vraagZin } from '../gen/relatie'
import { HERKOMST_LABEL, IX, maakOkVraag, relKaart, SPEC_BY } from '../kaarten'
import { examensVan, pct, REGIO_KOLOMMEN, soortRegio, vergeetLijst, verwarringen, voorspelling } from '../rapport'

const SOORT_NAAM: Record<string, string> = { strik: 'Strikvragen', benoemen: 'Benoem op beeld', route: 'Routepuzzels', flashcard: 'Flashcards', oud: 'Oude examenvragen' }
const soortNaam = (s: string) => (s in RELATIE_LABEL ? RELATIE_LABEL[s as Relatie] : SOORT_NAAM[s] ?? s)

function kleur(p: number | null) {
  if (p === null) return 'bg-slate-100 text-slate-400 dark:bg-slate-800'
  if (p >= 80) return 'bg-emerald-200 text-emerald-900 dark:bg-emerald-700/50 dark:text-emerald-100'
  if (p >= 60) return 'bg-lime-100 text-lime-900 dark:bg-lime-700/40 dark:text-lime-100'
  if (p >= 40) return 'bg-amber-100 text-amber-900 dark:bg-amber-700/40 dark:text-amber-100'
  return 'bg-rose-200 text-rose-900 dark:bg-rose-700/50 dark:text-rose-100'
}

/** de vraag bij een kaart, leesbaar (relatievraag: de vraagzin, anders de prompt) */
function vraagTekst(id: string): string {
  const k = relKaart(id)
  if (k) return vraagZin(IX, k)
  const sp = SPEC_BY.get(id)
  if (!sp) return id
  return maakOkVraag(sp, () => 0.5)?.prompt ?? id
}

export default function ThkRapport() {
  const [data, setData] = useState<{ logs: LogRec[]; kaarten: KaartRec[]; examens: ExamRec[] } | null>(null)
  useEffect(() => {
    void Promise.all([db.logs.where('kaartId').startsWith('ok:').toArray(), db.kaarten.where('id').startsWith('ok:').toArray(), db.examens.toArray()]).then(([logs, kaarten, examens]) => setData({ logs, kaarten, examens }))
  }, [])
  const r = useMemo(() => (data ? soortRegio(data.logs) : null), [data])
  if (!data || !r) return <p>Laden…</p>

  const vergeet = vergeetLijst(data.logs, data.kaarten)
  const verwar = verwarringen(data.logs).slice(0, 15)
  const examens = examensVan(data.examens)
  const voorsp = voorspelling(data.examens, data.logs)
  const maxScore = 20

  return (
    <div className="space-y-5">
      <PaginaTitel>Rapport</PaginaTitel>
      {!data.logs.length && <p className="card text-sm">Nog geen antwoorden. Begin met de <Link className="underline" to="/thk-ontleed/sessie">sessie van vandaag</Link> of een <Link className="underline" to="/thk-ontleed/examen">proefexamen</Link>.</p>}

      <section className="kerncijfers">
        <div className="card"><p className="text-2xl font-bold">{data.logs.length}</p><p className="text-xs text-slate-500">antwoorden</p></div>
        <div className="card"><p className="text-2xl font-bold">{examens.length}</p><p className="text-xs text-slate-500">proefexamens</p></div>
        <div className="card">
          <p className="text-2xl font-bold">{voorsp ? `${voorsp.op20.toLocaleString('nl-BE')}/20` : '?'}</p>
          <p className="text-xs text-slate-500">voorspelde score (schatting{voorsp ? (voorsp.basis === 'examens' ? `: gemiddelde van de laatste ${voorsp.n} proefexamens` : `: uit je laatste ${voorsp.n} antwoorden, zonder giscorrectie`) : ': nog te weinig gegevens'})</p>
        </div>
      </section>

      <section className="card space-y-2">
        <h2 className="text-lg font-semibold">Per relatiesoort en regio</h2>
        <p className="text-xs text-slate-500">Percentage van de punten (bijna juist telt half). Rood = hier verlies je punten.</p>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead><tr><th className="p-1 text-left">Soort</th>{REGIO_KOLOMMEN.map((g) => <th key={g} className="p-1">{REGIO_LABEL[g]}</th>)}</tr></thead>
            <tbody>
              {r.soorten.map((s) => (
                <tr key={s}>
                  <td className="p-1">{soortNaam(s)}</td>
                  {REGIO_KOLOMMEN.map((g) => {
                    const c = r.cel(s, g)
                    const p = pct(c)
                    return <td key={g} className="p-1"><span className={`block rounded px-2 py-1 text-center ${kleur(p)}`}>{p === null ? '–' : `${p} %`}{c ? <span className="ml-1 text-[10px] opacity-70">({c.n})</span> : null}</span></td>
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="card space-y-2">
        <h2 className="text-lg font-semibold">Dit vergeet je steeds</h2>
        {vergeet.length ? (
          <ul className="divide-y divide-slate-200 text-sm dark:divide-slate-700">
            {vergeet.map((x) => {
              const sp = SPEC_BY.get(x.id)
              return (
                <li key={x.id} className="py-1.5">
                  <span>{vraagTekst(x.id)}</span>
                  <span className="ml-2 text-xs text-slate-500">{sp ? HERKOMST_LABEL[sp.herkomst] : ''} · {x.fouten}× fout{x.lapses ? ` · ${x.lapses}× vergeten` : ''}</span>
                </li>
              )
            })}
          </ul>
        ) : <p className="text-sm text-slate-500">Nog niets: een kaart komt hier na twee foute antwoorden.</p>}
      </section>

      <section className="card space-y-2">
        <h2 className="text-lg font-semibold">Verwarringsparen</h2>
        <p className="text-xs text-slate-500">Uit de meerkeuzevragen van je proefexamens: welke twee structuren je door elkaar haalt.</p>
        {verwar.length ? (
          <ul className="text-sm">
            {verwar.map((v) => <li key={`${v.a}@${v.b}`}>{tekstVan(DB, v.a)} ↔ {tekstVan(DB, v.b)} <span className="text-xs text-slate-500">({v.n}×)</span></li>)}
          </ul>
        ) : <p className="text-sm text-slate-500">Nog geen verwarringen gevonden.</p>}
      </section>

      <section className="card space-y-2">
        <h2 className="text-lg font-semibold">Proefexamens</h2>
        {examens.length ? (
          <ul className="space-y-1 text-sm">
            {examens.map((e, k) => {
              const cfg = e.config as { preset?: string; perDeel?: Record<string, number> }
              return (
                <li key={e.id ?? k} className="flex items-center gap-2">
                  <span className="w-24 shrink-0 text-xs text-slate-500">{new Date(e.ts).toLocaleDateString('nl-BE')}</span>
                  <span className="h-3 rounded bg-teal-600" style={{ width: `${Math.max(2, (100 * e.score) / maxScore) * 1.5}px` }} />
                  <b>{e.score.toLocaleString('nl-BE')}/20</b>
                  <span className="text-xs text-slate-500">{e.aantal} vragen{cfg.perDeel ? ` · ${Object.entries(cfg.perDeel).map(([d, s]) => `${d === 'osteo' ? 'osteologie' : d === 'hoofdhals' ? 'hoofd-hals' : d} ${s}`).join(' · ')}` : ''}</span>
                </li>
              )
            })}
          </ul>
        ) : <p className="text-sm text-slate-500">Nog geen proefexamen. <Link className="underline" to="/thk-ontleed/examen">Start er een</Link>.</p>}
      </section>
    </div>
  )
}
