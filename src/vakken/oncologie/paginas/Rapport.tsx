import { PaginaTitel } from '../../../components/Pagina'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { db, type ExamRec } from '../../../lib/db'
import { isOncoExamen } from '../../../lib/vakken'
import { STANDAARD_VERDELING } from '../examen'
import { DOCENTEN, LEERSTOF, kort, nummer, sectieTitel } from '../inhoud'
import { KAARTSOORTEN, KAARTSOORT_LABEL, ONCO_SPECS, kaartTekst } from '../kaarten'
import { dekking, heatmap, herhaalSecties, openGemiddelde, perDocent, useOncoLogs, vergeetlijst, verwarringen } from '../statistiek'

const kleur = (p: number | null) => (p === null ? 'bg-slate-100 text-slate-400 dark:bg-slate-800' : p >= 0.8 ? 'bg-emerald-200 dark:bg-emerald-800' : p >= 0.6 ? 'bg-lime-200 dark:bg-lime-800' : p >= 0.4 ? 'bg-amber-200 dark:bg-amber-800' : 'bg-rose-200 dark:bg-rose-800')

export default function OncoRapport() {
  const logs = useOncoLogs()
  const [examens, setExamens] = useState<ExamRec[]>([])
  useEffect(() => { db.examens.toArray().then((e) => setExamens(e.filter(isOncoExamen).sort((a, b) => a.ts - b.ts))) }, [])
  const hm = heatmap(logs)
  const kolommen = KAARTSOORTEN.filter((k) => ONCO_SPECS.some((s) => s.kaartSoort === k))
  const vergeet = vergeetlijst(logs)
  const open = openGemiddelde(logs)
  const laatste = examens.slice(-3)
  // voorspelling: gemiddelde van de laatste examens; anders de heatmap gewogen met de verdeling van januari 2026
  let voorspelling: number | null = null
  if (laatste.length) voorspelling = Math.round((laatste.reduce((a, e) => a + e.score, 0) / laatste.length) * 10) / 10
  else if (logs.length) {
    let w = 0, som = 0
    for (const h of LEERSTOF) { const n = nummer(h.id); const gewicht = (STANDAARD_VERDELING[`H${n}` as keyof typeof STANDAARD_VERDELING] ?? 0) + (n === 7 || n === 10 ? STANDAARD_VERDELING.BV : 0); const l = logs.filter((x) => ONCO_SPECS.find((s) => s.id === x.kaartId)?.nummer === n); if (l.length) { som += gewicht * (l.reduce((a, x) => a + x.punten, 0) / l.length); w += gewicht } }
    voorspelling = w ? Math.round((som / w) * 200) / 10 : null
  }
  return (
    <div className="space-y-5">
      <PaginaTitel>Rapport</PaginaTitel>
      {!logs.length && <p className="card text-sm">Nog niets geoefend. Start een sessie of een reeks in Oefenen.</p>}
      <section className="grid grid-cols-2 gap-3 text-center sm:grid-cols-4">
        <div className="card"><p className="text-2xl font-bold">{logs.length}</p><p className="text-xs text-slate-500">antwoorden</p></div>
        <div className="card"><p className="text-2xl font-bold">{voorspelling ?? '–'}{voorspelling !== null && ' / 20'}</p><p className="text-xs text-slate-500">{laatste.length ? 'voorspelling (laatste examens)' : 'voorspelling (uit je oefening)'}</p></div>
        <div className="card"><p className="text-2xl font-bold">{open.pct !== null ? `${open.pct} %` : '–'}</p><p className="text-xs text-slate-500">open vragen: kernpunten</p></div>
        <div className="card"><p className="text-2xl font-bold">{examens.length}</p><p className="text-xs text-slate-500">proefexamens</p></div>
      </section>
      <section className="card space-y-2">
        <h2 className="font-semibold">Heatmap: hoofdstuk × soort kaart</h2>
        <div className="overflow-x-auto"><table className="w-full border-separate border-spacing-1 text-xs"><thead><tr><th />{kolommen.map((k) => <th key={k} className="font-medium">{KAARTSOORT_LABEL[k]}</th>)}</tr></thead>
          <tbody>{LEERSTOF.map((h) => <tr key={h.id}><th className="text-left font-medium">{kort(h.id)}</th>{kolommen.map((k) => { const c = hm.get(`${h.id}|${k}`); const p = c ? c.goed / c.n : null; return <td key={k} className={`rounded px-1 py-1.5 text-center ${kleur(p)}`} title={c ? `${c.n} antwoorden` : 'nog niet geoefend'}>{p === null ? '·' : `${Math.round(100 * p)}%`}</td> })}</tr>)}</tbody></table></div>
      </section>
      <section className="grid gap-3 sm:grid-cols-2">
        <div className="card space-y-1 text-sm"><h2 className="font-semibold">Dit vergeet je steeds</h2>{vergeet.length ? vergeet.map((v) => <p key={v.id} className="flex justify-between gap-2"><span>{kaartTekst(v.id).slice(0, 90)}</span><span className="shrink-0 text-rose-600">{v.fout}× fout</span></p>) : <p className="text-slate-500">Nog geen kaart twee keer fout.</p>}</div>
        <div className="card space-y-1 text-sm"><h2 className="font-semibold">Verwarringsparen</h2>{verwarringen(logs).length ? verwarringen(logs).map((v) => <p key={v.paar} className="flex justify-between gap-2"><span>{v.paar}</span><span className="shrink-0 text-rose-600">{v.fout}×</span></p>) : <p className="text-slate-500">Nog geen verwarringen gemeten.</p>}</div>
      </section>
      <section className="grid gap-3 sm:grid-cols-2">
        <div className="card space-y-1 text-sm"><h2 className="font-semibold">Score per docent</h2>{perDocent(logs).map((d) => <p key={d.docent} className="flex justify-between"><span>{d.docent}</span><span className="tabular-nums">{d.pct === null ? '–' : `${d.pct} %`} <span className="text-xs text-slate-500">({d.n})</span></span></p>)}</div>
        <div className="card space-y-1 text-sm"><h2 className="font-semibold">Verloop van de examenscores</h2>{examens.length ? examens.map((e) => <p key={e.ts} className="flex justify-between"><span>{new Date(e.ts).toLocaleDateString('nl-BE')}</span><b>{e.score} / 20</b></p>) : <p className="text-slate-500">Nog geen proefexamen gemaakt.</p>}</div>
      </section>
      <section className="card space-y-2 text-sm">
        <h2 className="font-semibold">Dekking: wat heb je al geoefend?</h2>
        <div className="overflow-x-auto"><table className="w-full text-left"><thead><tr className="text-xs text-slate-500"><th>Hoofdstuk</th><th>Begrippen</th><th>Matrices</th><th>Let op’s (kaarten)</th><th>Alle kaarten</th></tr></thead>
          <tbody>{dekking(logs).map((d) => <tr key={d.hoofdstuk}><td>{kort(d.hoofdstuk)}</td><td>{d.begrippen.geoefend}/{d.begrippen.totaal}</td><td>{d.matrices.geoefend}/{d.matrices.totaal}</td><td>{d.letop.geoefend}/{d.letop.totaal}</td><td>{d.alle.geoefend}/{d.alle.totaal}</td></tr>)}</tbody></table></div>
      </section>
      <section className="card space-y-1 text-sm"><h2 className="font-semibold">Herhaal dit</h2>
        {herhaalSecties(logs).length ? herhaalSecties(logs).map((h) => <p key={h.sectie} className="flex justify-between gap-2"><Link className="underline" to={`/onco/lezen/${h.sectie}`}>{sectieTitel(h.sectie)}</Link><span className="shrink-0 text-rose-600">{h.fout}× fout</span></p>) : <p className="text-slate-500">Geen secties met fouten.</p>}
        <p className="pt-1 text-xs text-slate-500">Docenten: {DOCENTEN.join(', ')}.</p>
      </section>
    </div>
  )
}
