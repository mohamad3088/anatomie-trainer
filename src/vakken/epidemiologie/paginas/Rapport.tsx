import { PaginaTitel } from '../../../components/Pagina'
// Rapport: heatmap vaardigheid × hoofdstuk, verwarringsmatrix, "dit vergeet je steeds", meest gemaakte rekenfouten,
// verloop per week, proefexamens en een voorspelde score met giscorrectie. Onzekere oude vragen tellen niet mee.
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { db, type ExamRec, type LogRec } from '../../../lib/db'
import { CONCEPTEN, VAARDIGHEDEN, VAARDIGHEID_LABEL } from '../concepten'
import { LEERSTOF, nummer, sectieVoor } from '../inhoud'
import { useEpiInstellingen } from '../opslag'
import { heatmap, isEpiExamenRec, labelTekst, rekenfouten, verloop, vergeetlijst, verwarringen, voorspelling } from '../statistiek'

const komma = (x: number) => x.toLocaleString('nl-BE', { maximumFractionDigits: 2 })
const kleur = (p: number) => (p >= 0.8 ? 'bg-emerald-400/70' : p >= 0.6 ? 'bg-lime-300/70' : p >= 0.4 ? 'bg-amber-300/70' : 'bg-red-400/70')

export default function EpiRapport() {
  const [inst] = useEpiInstellingen()
  const [logs, setLogs] = useState<LogRec[] | null>(null)
  const [examens, setExamens] = useState<ExamRec[]>([])
  useEffect(() => {
    void db.logs.where('kaartId').startsWith('ep:').toArray().then(setLogs)
    void db.examens.toArray().then((e) => setExamens(e.filter(isEpiExamenRec).sort((a, b) => b.ts - a.ts)))
  }, [])
  if (!logs) return <p>Laden…</p>
  if (!logs.length) return <div className="card">Nog geen antwoorden. Begin met de <Link className="underline" to="/epi/sessie">dagelijkse sessie</Link> of <Link className="underline" to="/epi/herkennen">herkennen</Link>.</div>
  const hm = heatmap(logs)
  const vw = verwarringen(logs)
  const vg = vergeetlijst(logs)
  const rf = rekenfouten(logs)
  const vl = verloop(logs)
  const vs = voorspelling(logs, inst.straf)
  const hs = LEERSTOF.map((h) => nummer(h.id))
  return (
    <div className="space-y-4">
      <PaginaTitel>Rapport</PaginaTitel>

      <section className="card space-y-1">
        <h2 className="text-lg font-semibold">Voorspelde score</h2>
        <p className="text-3xl font-bold">{komma(vs.op20)} / 20</p>
        <p className="text-sm text-slate-600 dark:text-slate-400">Gewogen naar het examen (design en bias wegen het zwaarst), met strafpunt {inst.straf === 0 ? 'geen' : `−${inst.straf === 1 / 3 ? '1/3' : inst.straf === 0.25 ? '1/4' : komma(inst.straf)}`} en blanco bij volledige twijfel. Gebaseerd op je laatste 30 antwoorden per vaardigheid ({vs.gegevens} antwoorden in totaal). Een schatting, geen belofte.</p>
      </section>

      <section className="card space-y-2">
        <h2 className="text-lg font-semibold">Vaardigheid × hoofdstuk</h2>
        <div className="overflow-x-auto">
          <table className="text-center text-xs">
            <thead><tr><th />{hs.map((h) => <th key={h} className="px-1">H{h}</th>)}</tr></thead>
            <tbody>
              {VAARDIGHEDEN.map((v) => (
                <tr key={v}>
                  <th className="pr-2 text-left font-medium">{VAARDIGHEID_LABEL[v]}</th>
                  {hs.map((h) => {
                    const c = hm.get(`${v}|${h}`)
                    return <td key={h} className={`h-8 min-w-9 border border-white dark:border-slate-900 ${c ? kleur(c.juist / c.totaal) : 'bg-slate-100 dark:bg-slate-800'}`} title={c ? `${c.juist}/${c.totaal}` : 'nog niets'}>{c ? `${Math.round((100 * c.juist) / c.totaal)}` : ''}</td>
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="text-xs text-slate-500">Procent juist; grijs = nog niet geoefend.</p>
      </section>

      <section className="card space-y-2">
        <h2 className="text-lg font-semibold">Wat verwar je?</h2>
        {vw.length ? (
          [...new Set(vw.map((v) => v.vaardigheid))].map((vd) => {
            const deze = vw.filter((v) => v.vaardigheid === vd)
            const rijen = [...new Set(deze.map((v) => v.juist))]
            const kolommen = [...new Set(deze.map((v) => v.gekozen))]
            return (
              <div key={vd} className="space-y-1">
                <h3 className="text-sm font-semibold">{VAARDIGHEID_LABEL[(vd === 'screening-bias' ? 'bias' : vd === 'rothman' ? 'hill' : vd) as keyof typeof VAARDIGHEID_LABEL] ?? vd}</h3>
                <div className="overflow-x-auto">
                  <table className="text-xs">
                    <thead>
                      <tr><th className="pr-2 text-left font-normal text-slate-500">juist ↓ / gekozen →</th>{kolommen.map((k) => <th key={k} className="max-w-28 px-1 align-bottom font-medium">{labelTekst(vd, k)}</th>)}</tr>
                    </thead>
                    <tbody>
                      {rijen.map((r) => (
                        <tr key={r}>
                          <th className="pr-2 text-left font-medium">{labelTekst(vd, r)}</th>
                          {kolommen.map((k) => {
                            const n = deze.find((v) => v.juist === r && v.gekozen === k)?.n ?? 0
                            return <td key={k} className={`h-7 min-w-9 border border-white text-center dark:border-slate-900 ${n ? (n >= 3 ? 'bg-red-400/70' : 'bg-amber-300/70') : 'bg-slate-100 dark:bg-slate-800'}`}>{n || ''}</td>
                          })}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )
          })
        ) : <p className="text-sm text-slate-500">Nog geen verwarringen bij herkennen of Hill.</p>}
      </section>

      <section className="card space-y-2">
        <h2 className="text-lg font-semibold">Dit vergeet je steeds</h2>
        {vg.length ? (
          <ul className="space-y-1 text-sm">
            {vg.map((r) => <li key={r.tag}><Link className="underline" to={`/epi/lezen/${sectieVoor(CONCEPTEN[r.tag].hoofdstuk, CONCEPTEN[r.tag].kop)}`}>{CONCEPTEN[r.tag].label}</Link> · {r.fout} van {r.totaal} fout</li>)}
          </ul>
        ) : <p className="text-sm text-slate-500">Nog niets dat steeds terugvalt.</p>}
      </section>

      <section className="card space-y-2">
        <h2 className="text-lg font-semibold">Meest gemaakte rekenfouten</h2>
        {rf.length ? <ul className="space-y-1 text-sm">{rf.map((r) => <li key={r.fout}>{r.n}× {r.label}</li>)}</ul> : <p className="text-sm text-slate-500">Nog geen rekenfouten.</p>}
      </section>

      <section className="card space-y-2">
        <h2 className="text-lg font-semibold">Verloop per week</h2>
        <ul className="space-y-1 text-sm">
          {vl.map((w) => (
            <li key={w.week} className="flex items-center gap-2">
              <span className="w-24 shrink-0 text-slate-500">{w.week}</span>
              <span className="h-3 rounded bg-teal-500" style={{ width: `${Math.round((100 * w.juist) / w.totaal) * 1.5}px` }} />
              <span>{Math.round((100 * w.juist) / w.totaal)} % ({w.totaal})</span>
            </li>
          ))}
        </ul>
      </section>

      <section className="card space-y-2">
        <h2 className="text-lg font-semibold">Proefexamens</h2>
        {examens.length ? <ul className="space-y-1 text-sm">{examens.map((e) => <li key={e.ts}>{new Date(e.ts).toLocaleDateString('nl-BE')}: <b>{komma(e.score)}/20</b> ({Math.round(e.duurSec / 60)} min)</li>)}</ul> : <p className="text-sm text-slate-500">Nog geen proefexamen. <Link className="underline" to="/epi/examen">Start er een</Link>.</p>}
      </section>
    </div>
  )
}
