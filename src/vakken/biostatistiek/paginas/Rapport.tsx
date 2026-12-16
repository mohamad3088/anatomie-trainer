import { PaginaTitel } from '../../../components/Pagina'
// Heatmap hoofdstuk × concept, wat je steeds vergeet, misvattingen, gemiste assen en het verloop van de examens.
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { db, type ExamRec, type LogRec } from '../../../lib/db'
import { isBiostatExamen } from '../../../lib/vakken'
import { AS_LABEL } from '../boom'
import { CONCEPTEN, CONCEPT_TAGS, conceptLabel } from '../concepten'
import { LEERSTOF, SECTIES, conceptSectie, kort, nummer } from '../inhoud'
import { CONCEPT_SPECS, SPEC_BY_ID, kaartTekst } from '../kaarten'
import { asFouten, misvattingenRapport, perConcept, vergetenVragen } from '../statistiek'

const kleur = (p: number) => (p >= 0.8 ? 'bg-emerald-500 text-white' : p >= 0.6 ? 'bg-lime-400 text-slate-900' : p >= 0.4 ? 'bg-amber-400 text-slate-900' : 'bg-rose-500 text-white')
const pct = (juist: number, n: number) => Math.round((100 * juist) / n)

export default function BiostatRapport() {
  const [logs, setLogs] = useState<LogRec[] | null>(null)
  const [examens, setExamens] = useState<ExamRec[]>([])
  useEffect(() => {
    db.logs.where('kaartId').startsWith('bs:').toArray().then(setLogs)
    db.examens.toArray().then((e) => setExamens(e.filter(isBiostatExamen)))
  }, [])
  if (!logs) return <p>Laden…</p>

  const concepten = perConcept(logs)
  const metVragen = new Set(CONCEPT_SPECS.map((s) => s.concepten[0]))
  const zwak = [...concepten].filter(([, e]) => e.n - e.juist >= 2).sort((a, b) => a[1].juist / a[1].n - b[1].juist / b[1].n || b[1].n - a[1].n).slice(0, 6)
  const vergeten = vergetenVragen(logs)
  const mis = misvattingenRapport(logs)
  const assen = asFouten(logs)
  const juist = logs.filter((l) => l.rating > 1).length
  const reeks = [...examens].sort((a, b) => a.ts - b.ts).slice(-12)

  return (
    <div className="space-y-5">
      <PaginaTitel>Rapport biostatistiek</PaginaTitel>
      {!logs.length && <p className="card">Nog geen antwoorden. Doe eerst een <Link className="underline" to="/biostat/sessie">sessie</Link> of een <Link className="underline" to="/biostat/examen">proefexamen</Link>.</p>}

      <section className="grid grid-cols-3 gap-3 text-center">
        <div className="card"><p className="text-3xl font-bold">{logs.length ? `${pct(juist, logs.length)} %` : '–'}</p><p className="text-xs text-slate-500">juist</p></div>
        <div className="card"><p className="text-3xl font-bold">{logs.length}</p><p className="text-xs text-slate-500">antwoorden</p></div>
        <div className="card"><p className="text-3xl font-bold">{concepten.size}<span className="text-base text-slate-500"> / {metVragen.size}</span></p><p className="text-xs text-slate-500">concepten geoefend</p></div>
      </section>

      <section className="card space-y-2">
        <h2 className="font-semibold">Dit vergeet je steeds</h2>
        {zwak.length === 0 && vergeten.length === 0 && <p className="text-sm text-slate-500">Nog niets dat je herhaaldelijk fout hebt.</p>}
        {zwak.map(([c, e]) => (
          <p key={c} className="flex flex-wrap items-center justify-between gap-2 text-sm">
            <Link className="min-w-0 underline" to={`/biostat/lezen/${conceptSectie(c)}`}>{conceptLabel(c)}</Link>
            <span className="flex shrink-0 items-center gap-2">
              <span className="text-slate-500">{e.n - e.juist} van {e.n} fout</span>
              <Link className="btn !px-2 !py-1" to={`/biostat/oefenen?concept=${c}`}>Oefen</Link>
            </span>
          </p>
        ))}
        {vergeten.length > 0 && (
          <div className="space-y-1 border-t border-slate-200 pt-2 dark:border-slate-700">
            {vergeten.map((v) => (
              <p key={v.kaartId} className="flex justify-between gap-3 text-sm">
                <Link className="min-w-0 break-words underline" to={`/biostat/lezen/${SPEC_BY_ID.get(v.kaartId)!.sectie}`}>{kaartTekst(v.kaartId)} <span className="text-slate-500">({SECTIES.get(SPEC_BY_ID.get(v.kaartId)!.sectie)?.titel})</span></Link>
                <span className="shrink-0 text-slate-500">{v.fouten}× fout</span>
              </p>
            ))}
          </div>
        )}
      </section>

      <section className="card space-y-2">
        <h2 className="font-semibold">Hoofdstuk × concept (% juist)</h2>
        {LEERSTOF.map((h) => {
          const tags = CONCEPT_TAGS.filter((c) => CONCEPTEN[c].hoofdstuk === nummer(h.id) && metVragen.has(c))
          if (!tags.length) return null
          return (
            <div key={h.id} className="flex gap-2">
              <span className="w-9 shrink-0 pt-1 text-xs font-semibold" title={h.titel}>{kort(h.id)}</span>
              <div className="flex min-w-0 flex-1 flex-wrap gap-1">
                {tags.map((c) => {
                  const e = concepten.get(c)
                  return (
                    <Link key={c} to={`/biostat/oefenen?concept=${c}`} title={e ? `${e.juist} van ${e.n} juist` : 'nog niet geoefend'} className={`rounded px-2 py-1 text-xs ${e ? kleur(e.juist / e.n) : 'bg-slate-100 text-slate-500 dark:bg-slate-700 dark:text-slate-300'}`}>
                      {conceptLabel(c)}{e ? ` · ${pct(e.juist, e.n)}` : ''}
                    </Link>
                  )
                })}
              </div>
            </div>
          )
        })}
      </section>

      {mis.length > 0 && (
        <section className="card space-y-2">
          <h2 className="font-semibold">Uitspraken waar je intrapt</h2>
          {mis.map((m) => (
            <div key={m.sleutel} className="text-sm">
              <p><span className="text-rose-700 dark:text-rose-400">✗ {m.fout}</span> <span className="text-slate-500">({m.n}× · {conceptLabel(m.concept)})</span></p>
              <p className="text-slate-600 dark:text-slate-400">{m.waarom}</p>
            </div>
          ))}
        </section>
      )}

      {assen.pogingen > 0 && (
        <section className="card space-y-1 text-sm">
          <h2 className="font-semibold">Keuzeboom: welke as mis je?</h2>
          {Object.entries(AS_LABEL).map(([a, label]) => (
            <p key={a} className="flex justify-between gap-2"><span>{label}</span><span className="tabular-nums">{assen.gemist[a] ?? 0}× van {assen.pogingen}</span></p>
          ))}
          <Link className="btn mt-1 inline-block" to="/biostat/keuzeboom">Oefen de keuzeboom</Link>
        </section>
      )}

      <section className="card space-y-1">
        <h2 className="font-semibold">Proefexamens</h2>
        {reeks.length ? (
          reeks.map((e) => (
            <div key={e.ts} className="flex items-center gap-2 text-sm">
              <span className="w-24 shrink-0">{new Date(e.ts).toLocaleDateString('nl-BE')}</span>
              <div className="h-3 flex-1 rounded-full bg-slate-100 dark:bg-slate-800"><div className="h-3 rounded bg-teal-600" style={{ width: `${Math.max(0, e.procent)}%` }} /></div>
              <b className="w-20 shrink-0 text-right">{String(e.score).replace('.', ',')} /20</b>
            </div>
          ))
        ) : (
          <p className="text-sm text-slate-500">Nog geen proefexamen gemaakt.</p>
        )}
      </section>
    </div>
  )
}
