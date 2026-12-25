import { PaginaTitel } from '../../../components/Pagina'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { db, type ExamRec, type LogRec } from '../../../lib/db'
import { useKaarten } from '../../../lib/hooks'
import { berekenPlanning, parseDatum } from '../../../lib/planning'
import { vergeetLijst, voorspel } from '../../../lib/stats'
import { isCelExamen, isCelKaart } from '../../../lib/vakken'
import { examenVerdeling, hoofdstukGewicht } from '../examen'
import { HOOFDSTUKKEN } from '../inhoud'
import { GENERATOR_BY_ID, PLAN_SPECS, SPEC_BY_ID } from '../kaarten'
import { useCelInstellingen } from '../opslag'
import { denkfouten, rooster, sleutel, verwachteScore } from '../rapport'
import { VAARDIGHEDEN, VAARDIGHEID_LABEL } from '../types'

const kleur = (p: number) => (p >= 0.8 ? 'bg-emerald-500 text-white' : p >= 0.6 ? 'bg-lime-400 text-slate-900' : p >= 0.4 ? 'bg-amber-400 text-slate-900' : 'bg-rose-500 text-white')

export default function CelRapport() {
  const { kaarten, klaar } = useKaarten(0, 'celbiologie')
  const [inst] = useCelInstellingen()
  const [logs, setLogs] = useState<LogRec[]>([])
  const [examens, setExamens] = useState<ExamRec[]>([])
  useEffect(() => {
    db.logs.toArray().then((l) => setLogs(l.filter((x) => isCelKaart(x.kaartId))))
    db.examens.toArray().then((e) => setExamens(e.filter(isCelExamen)))
  }, [])
  if (!klaar) return <p>Laden…</p>

  const m = rooster(logs)
  const score = verwachteScore(m, hoofdstukGewicht(), examenVerdeling())
  const fouten = denkfouten(logs)
  // de vragen in examenstijl zijn extra: ze tellen niet mee in de planning
  const gepland = kaarten.filter((k) => !k.id.startsWith('cb:stijl:'))
  const planning = berekenPlanning(PLAN_SPECS.length, gepland.length, inst.examendatum, inst.startdatum, new Date())
  const datum = parseDatum(inst.examendatum)
  const vooruit = datum ? voorspel(gepland, PLAN_SPECS.length, datum, 0.9) : null
  const vergeten = vergeetLijst(kaarten, logs, 8)

  return (
    <div className="space-y-5">
      <PaginaTitel>Rapport celbiologie</PaginaTitel>
      {!logs.length && <p className="card">Nog geen antwoorden. Doe eerst een <Link className="underline" to="/cel/sessie">sessie</Link> of een <Link className="underline" to="/cel/examen">proefexamen</Link>.</p>}

      <section className="grid grid-cols-3 gap-3 text-center">
        <div className="card"><p className="text-3xl font-bold">{logs.length ? score.opTwintig : '–'}</p><p className="text-xs text-slate-500">verwachte score /20</p></div>
        <div className="card"><p className="text-3xl font-bold">{logs.length}</p><p className="text-xs text-slate-500">antwoorden</p></div>
        <div className="card"><p className="text-3xl font-bold">{planning.dagenTotExamen}</p><p className="text-xs text-slate-500">dagen tot examen</p></div>
      </section>
      <p className="text-xs text-slate-500">Voorzichtige schatting met giscorrectie: wat je nog niet geoefend hebt telt als gokken.{vooruit ? ` Je hebt ${Math.round(vooruit.dekking)} % van de kaarten gestart; zonder verdere studie ken je er op de examendag naar schatting ${Math.round(vooruit.zonderStudie)} %.` : ''}</p>

      <section className="card space-y-2">
        <h2 className="font-semibold">Eerst oefenen</h2>
        <ol className="list-decimal space-y-1 pl-5 text-sm">
          {score.prioriteit.slice(0, 6).map((p) => (
            <li key={p.hoofdstuk + p.vaardigheid}>
              {p.hoofdstuk.replace('CB', 'H')} · {VAARDIGHEID_LABEL[p.vaardigheid]} <span className="text-slate-500">({p.n ? `${Math.round(p.kans * 100)} % juist` : 'nog niet geoefend'})</span>
            </li>
          ))}
        </ol>
        <Link className="btn" to="/cel/oefenen">Naar oefenen</Link>
      </section>

      <section className="card">
        <h2 className="mb-2 font-semibold">Hoofdstuk × vaardigheid (% juist)</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-center text-xs">
            <thead>
              <tr>
                <th />
                {HOOFDSTUKKEN.map((h) => <th key={h.id} className="px-1" title={h.titel}>{h.id.replace('CB', 'H')}</th>)}
              </tr>
            </thead>
            <tbody>
              {VAARDIGHEDEN.map((v) => (
                <tr key={v}>
                  <th className="whitespace-nowrap pr-2 text-left font-normal">{VAARDIGHEID_LABEL[v]}</th>
                  {HOOFDSTUKKEN.map((h) => {
                    const e = m.get(sleutel(h.id, v))
                    return <td key={h.id} className="p-0.5"><div className={`rounded px-1 py-1 ${e ? kleur(e.juist / e.n) : 'bg-slate-100 text-slate-400 dark:bg-slate-700'}`} title={e ? `${e.juist}/${e.n}` : 'nog niet geoefend'}>{e ? Math.round((100 * e.juist) / e.n) : '·'}</div></td>
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="card space-y-1">
        <h2 className="font-semibold">Je vaakste denkfouten</h2>
        {fouten.length ? fouten.map((f) => <p key={f.tag} className="flex justify-between gap-3 text-sm"><span>{f.label}</span><b>{f.n}×</b></p>) : <p className="text-sm text-slate-500">Nog niets geregistreerd.</p>}
      </section>

      {vergeten.length > 0 && (
        <section className="card space-y-1">
          <h2 className="font-semibold">Wat je blijft vergeten</h2>
          {vergeten.map((v) => {
            const s = SPEC_BY_ID.get(v.kaartId)
            if (!s) return null
            const g = GENERATOR_BY_ID.get(v.kaartId)
            return (
              <p key={v.kaartId} className="flex justify-between gap-3 text-sm">
                <Link className="underline" to={g ? `/cel/trainer/${g.id.replace('cb:gen:', '')}` : `/cel/lezen/${s.sectie}`}>{g?.titel ?? `${{ examen: 'Examenvraag', feit: 'Feitkaart', stijl: 'Vraag in examenstijl', generator: 'Trainer' }[s.kaartSoort]} ${s.hoofdstuk.replace('CB', 'H')}`}</Link>
                <span className="text-slate-500">{v.fouten}× fout</span>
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
              <b className="w-24 text-right">{Math.round(e.procent * 2) / 10} /20 ({e.aantal})</b>
            </div>
          ))
        ) : (
          <p className="text-sm text-slate-500">Nog geen proefexamen gemaakt.</p>
        )}
      </section>
    </div>
  )
}
