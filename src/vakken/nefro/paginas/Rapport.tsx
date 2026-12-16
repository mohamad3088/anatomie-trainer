import { PaginaTitel } from '../../../components/Pagina'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { db, type ExamRec, type LogRec } from '../../../lib/db'
import { useKaarten } from '../../../lib/hooks'
import { berekenPlanning, parseDatum } from '../../../lib/planning'
import { vergeetLijst, voorspel } from '../../../lib/stats'
import { isNefroExamen } from '../../../lib/vakken'
import { LEERSTOF, kort, sectieTitel } from '../inhoud'
import { NEFRO_SOORTEN, NEFRO_SPECS, SPEC_BY_ID, TYPE_LABEL, VRAAG_BIJ_KAART } from '../kaarten'
import { useNefroInstellingen } from '../opslag'

const kleur = (p: number) => (p >= 0.8 ? 'bg-emerald-500 text-white' : p >= 0.6 ? 'bg-lime-400 text-slate-900' : p >= 0.4 ? 'bg-amber-400 text-slate-900' : 'bg-rose-500 text-white')

export default function NefroRapport() {
  const { kaarten, klaar } = useKaarten(0, 'nefro')
  const [inst] = useNefroInstellingen()
  const [logs, setLogs] = useState<LogRec[] | null>(null)
  const [examens, setExamens] = useState<ExamRec[]>([])
  useEffect(() => {
    db.logs.where('kaartId').startsWith('nu:').toArray().then(setLogs)
    db.examens.toArray().then((e) => setExamens(e.filter(isNefroExamen)))
  }, [])
  if (!klaar || !logs) return <p>Laden…</p>

  const gezien = new Set([...logs.map((l) => l.kaartId), ...kaarten.map((k) => k.id)])
  const cel = new Map<string, { n: number; juist: number }>()
  for (const l of logs) {
    const s = SPEC_BY_ID.get(l.kaartId)
    if (!s) continue
    for (const k of [`${s.hoofdstuk}|${s.kaartSoort}`, `${s.hoofdstuk}|alles`]) {
      const e = cel.get(k) ?? { n: 0, juist: 0 }
      e.n++
      if (l.rating > 1) e.juist++
      cel.set(k, e)
    }
  }
  const deel = (e?: { n: number; juist: number }) => (e ? e.juist / e.n : -1)
  const zwakste = LEERSTOF.map((h) => ({ h, e: cel.get(`${h.id}|alles`) })).sort((a, b) => deel(a.e) - deel(b.e)).slice(0, 4)
  const planning = berekenPlanning(NEFRO_SPECS.length, kaarten.length, inst.examendatum, inst.startdatum, new Date())
  const datum = parseDatum(inst.examendatum)
  const vooruit = datum ? voorspel(kaarten, NEFRO_SPECS.length, datum, 0.9) : null
  const vergeten = vergeetLijst(kaarten, logs, 8)
  const juist = logs.filter((l) => l.rating > 1).length

  return (
    <div className="space-y-5">
      <PaginaTitel>Rapport nier en urinewegen</PaginaTitel>
      {!logs.length && <p className="card">Nog geen antwoorden. Doe eerst een <Link className="underline" to="/nefro/sessie">sessie</Link> of een <Link className="underline" to="/nefro/examen">proefexamen</Link>.</p>}

      <section className="grid grid-cols-2 gap-3 text-center sm:grid-cols-4">
        <div className="card"><p className="text-3xl font-bold">{logs.length ? `${Math.round((100 * juist) / logs.length)} %` : '–'}</p><p className="text-xs text-slate-500">juist</p></div>
        <div className="card"><p className="text-3xl font-bold">{logs.length}</p><p className="text-xs text-slate-500">antwoorden</p></div>
        <div className="card"><p className="text-3xl font-bold">{Math.round((100 * gezien.size) / Math.max(1, NEFRO_SPECS.length))} %</p><p className="text-xs text-slate-500">van de vragen gezien</p></div>
        <div className="card"><p className="text-3xl font-bold">{planning.dagenTotExamen}</p><p className="text-xs text-slate-500">dagen tot examen</p></div>
      </section>
      {vooruit && <p className="text-xs text-slate-500">Je hebt {Math.round(vooruit.dekking)} % van de kaarten in de planning gestart; zonder verdere studie ken je er op de examendag naar schatting {Math.round(vooruit.zonderStudie)} %.</p>}

      <section className="card space-y-2">
        <h2 className="font-semibold">Eerst oefenen</h2>
        <ol className="list-decimal space-y-1 pl-5 text-sm">
          {zwakste.map(({ h, e }) => (
            <li key={h.id}>
              <Link className="underline" to={`/nefro/oefenen?hoofdstuk=${h.id}`}>{kort(h.id)} {h.titel}</Link>{' '}
              <span className="text-slate-500">({e ? `${Math.round((100 * e.juist) / e.n)} % van ${e.n}` : 'nog niet geoefend'})</span>
            </li>
          ))}
        </ol>
      </section>

      <section className="card">
        <h2 className="mb-2 font-semibold">Hoofdstuk × soort vraag (% juist)</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-center text-xs">
            <thead>
              <tr>
                <th />
                {LEERSTOF.map((h) => <th key={h.id} className="px-1" title={h.titel}>{kort(h.id)}</th>)}
              </tr>
            </thead>
            <tbody>
              {NEFRO_SOORTEN.map((g) => (
                <tr key={g}>
                  <th className="whitespace-nowrap pr-2 text-left font-normal">{TYPE_LABEL[g]}</th>
                  {LEERSTOF.map((h) => {
                    const e = cel.get(`${h.id}|${g}`)
                    return <td key={h.id} className="p-0.5"><div className={`rounded px-1 py-1 ${e ? kleur(e.juist / e.n) : 'bg-slate-100 text-slate-400 dark:bg-slate-700'}`} title={e ? `${e.juist}/${e.n}` : 'nog niet geoefend'}>{e ? Math.round((100 * e.juist) / e.n) : '·'}</div></td>
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {vergeten.length > 0 && (
        <section className="card space-y-2">
          <h2 className="font-semibold">Wat je blijft vergeten</h2>
          {vergeten.map((v) => {
            const q = VRAAG_BIJ_KAART.get(v.kaartId)
            if (!q) return null
            return (
              <p key={v.kaartId} className="flex justify-between gap-3 text-sm">
                <Link className="min-w-0 underline" to={`/nefro/lezen/${q.sectie}`}>{q.vraag} <span className="text-slate-500">({sectieTitel(q.sectie)})</span></Link>
                <span className="shrink-0 text-slate-500">{v.fouten}× fout</span>
              </p>
            )
          })}
        </section>
      )}

      <section className="card space-y-1">
        <h2 className="font-semibold">Proefexamens</h2>
        {examens.length ? (
          [...examens].sort((a, b) => b.ts - a.ts).slice(0, 12).map((e) => (
            <div key={e.ts} className="flex items-center gap-2 text-sm">
              <span className="w-24 shrink-0">{new Date(e.ts).toLocaleDateString('nl-BE')}</span>
              <div className="h-3 flex-1 rounded-full bg-slate-100 dark:bg-slate-800"><div className="h-3 rounded bg-teal-600" style={{ width: `${Math.max(0, e.procent)}%` }} /></div>
              <b className="w-16 shrink-0 text-right">{e.score} /20</b>
            </div>
          ))
        ) : (
          <p className="text-sm text-slate-500">Nog geen proefexamen gemaakt.</p>
        )}
      </section>
    </div>
  )
}
