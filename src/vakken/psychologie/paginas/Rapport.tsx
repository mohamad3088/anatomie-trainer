import { PaginaTitel } from '../../../components/Pagina'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { db, type ExamRec } from '../../../lib/db'
import { useKaarten } from '../../../lib/hooks'
import { berekenPlanning, parseDatum } from '../../../lib/planning'
import { vergeetLijst, voorspel } from '../../../lib/stats'
import { isPsyExamen } from '../../../lib/vakken'
import { GROEP_LABEL, SOORTGROEPEN, hoofdstukGewicht } from '../examen'
import { alleGezien } from '../gezien'
import { HOOFDSTUKKEN, sectieTitel } from '../inhoud'
import { PSY_SPECS, SPEC_BY_ID } from '../kaarten'
import { binnenSelectie, usePsyInstellingen, usePsyLogs } from '../opslag'
import { rooster, telPer, valkuilen, verwachteScore, verwarringen } from '../rapport'
import { DEEL_LABEL, deelVan, type Deel } from '../types'

const kleur = (p: number) => (p >= 0.8 ? 'bg-emerald-500 text-white' : p >= 0.6 ? 'bg-lime-400 text-slate-900' : p >= 0.4 ? 'bg-amber-400 text-slate-900' : 'bg-rose-500 text-white')
const pct = (e?: { n: number; juist: number }) => (e?.n ? `${Math.round((100 * e.juist) / e.n)} %` : '–')

export default function PsyRapport() {
  const { kaarten, klaar } = useKaarten(0, 'psychologie')
  const [inst] = usePsyInstellingen()
  const boek = usePsyLogs()
  const [examens, setExamens] = useState<ExamRec[]>([])
  useEffect(() => {
    db.examens.toArray().then((e) => setExamens(e.filter(isPsyExamen)))
  }, [])
  if (!klaar || !boek) return <p>Laden…</p>
  const { logs } = boek

  const specs = PSY_SPECS.filter((s) => binnenSelectie(s, { ...inst, hoofdstukken: null }))
  const gezien = specs.filter((s) => alleGezien().has(s.id)).length
  const m = rooster(logs)
  const score = verwachteScore(logs, hoofdstukGewicht())
  const perDeel = telPer(logs, (l) => deelVan(Number(l.hoofdstuk.slice(2))))
  const paren = verwarringen(logs).slice(0, 10)
  const fouten = valkuilen(logs).slice(0, 6)
  const planning = berekenPlanning(specs.length, kaarten.length, inst.examendatum, inst.startdatum, new Date())
  const datum = parseDatum(inst.examendatum)
  const vooruit = datum ? voorspel(kaarten, specs.length, datum, 0.9) : null
  const vergeten = vergeetLijst(kaarten, logs, 8)

  return (
    <div className="space-y-5">
      <PaginaTitel>Rapport psychologie</PaginaTitel>
      {!logs.length && <p className="card">Nog geen antwoorden. Doe eerst een <Link className="underline" to="/psy/sessie">sessie</Link> of een <Link className="underline" to="/psy/examen">proefexamen</Link>.</p>}

      <section className="grid grid-cols-2 gap-3 text-center sm:grid-cols-4">
        <div className="card"><p className="text-3xl font-bold">{logs.length ? score.opTwintig : '–'}</p><p className="text-xs text-slate-500">verwachte score /20</p></div>
        <div className="card"><p className="text-3xl font-bold">{logs.length}</p><p className="text-xs text-slate-500">antwoorden</p></div>
        <div className="card"><p className="text-3xl font-bold">{Math.round((100 * gezien) / Math.max(1, specs.length))} %</p><p className="text-xs text-slate-500">van de bank gezien</p></div>
        <div className="card"><p className="text-3xl font-bold">{planning.dagenTotExamen}</p><p className="text-xs text-slate-500">dagen tot examen</p></div>
      </section>
      <p className="text-xs text-slate-500">Voorzichtige schatting met giscorrectie: wat je nog niet geoefend hebt telt als gokken.{vooruit ? ` Je hebt ${Math.round(vooruit.dekking)} % van de kaarten gestart; zonder verdere studie ken je er op de examendag naar schatting ${Math.round(vooruit.zonderStudie)} %.` : ''}</p>

      <section className="card space-y-2">
        <h2 className="font-semibold">Wat je door elkaar haalt</h2>
        {paren.length ? (
          <ul className="space-y-2 text-sm">
            {paren.map((p) => (
              <li key={`${p.familie}${p.juist}${p.gekozen}`} className="flex flex-wrap items-center justify-between gap-2">
                <span>Je noemt <b>{p.juist.toLowerCase()}</b> {p.n}× <b>{p.gekozen.toLowerCase()}</b></span>
                <span className="flex gap-2">
                  <Link className="underline" to={`/psy/begrippen/${p.familie}`}>vergelijk</Link>
                  <Link className="underline" to={`/psy/oefenen?familie=${p.familie}`}>oefen</Link>
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-slate-500">Nog niets geregistreerd.</p>
        )}
        {fouten.length > 0 && (
          <>
            <h3 className="pt-2 text-sm font-semibold">Terugkerende valkuilen</h3>
            {fouten.map((f) => <p key={f.label} className="flex justify-between gap-3 text-sm"><span>{f.label}</span><b>{f.n}×</b></p>)}
          </>
        )}
      </section>

      <section className="card space-y-2">
        <h2 className="font-semibold">Eerst oefenen</h2>
        <ol className="list-decimal space-y-1 pl-5 text-sm">
          {score.prioriteit.slice(0, 4).map((p) => (
            <li key={p.hoofdstuk}>
              <Link className="underline" to={`/psy/oefenen?hoofdstuk=${p.hoofdstuk}`}>{p.hoofdstuk.replace('PS', 'H')} {HOOFDSTUKKEN.find((h) => h.id === p.hoofdstuk)?.titel}</Link>{' '}
              <span className="text-slate-500">({p.n ? `${p.n} antwoorden` : 'nog niet geoefend'})</span>
            </li>
          ))}
        </ol>
        <p className="text-sm">{(['I', 'II', 'III'] as Deel[]).map((d) => `${DEEL_LABEL[d]}: ${pct(perDeel.get(d))}`).join(' · ')}</p>
      </section>

      <section className="card">
        <h2 className="mb-2 font-semibold">Hoofdstuk × soort vraag (% juist)</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-center text-xs">
            <thead>
              <tr>
                <th />
                {HOOFDSTUKKEN.map((h) => <th key={h.id} className="px-1" title={h.titel}>{h.id.replace('PS', 'H')}</th>)}
              </tr>
            </thead>
            <tbody>
              {SOORTGROEPEN.map((g) => (
                <tr key={g}>
                  <th className="pr-2 text-left font-normal">{GROEP_LABEL[g]}</th>
                  {HOOFDSTUKKEN.map((h) => {
                    const e = m.get(`${h.id}|${g}`)
                    return <td key={h.id} className="p-0.5"><div className={`rounded px-1 py-1 ${e ? kleur(e.juist / e.n) : 'bg-slate-100 text-slate-400 dark:bg-slate-700'}`} title={e ? `${e.juist}/${e.n}` : 'nog niet geoefend'}>{e ? Math.round((100 * e.juist) / e.n) : '·'}</div></td>
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {vergeten.length > 0 && (
        <section className="card space-y-1">
          <h2 className="font-semibold">Wat je blijft vergeten</h2>
          {vergeten.map((v) => {
            const s = SPEC_BY_ID.get(v.kaartId)
            if (!s) return null
            return (
              <p key={v.kaartId} className="flex justify-between gap-3 text-sm">
                <Link className="underline" to={`/psy/lezen/${s.sectie}`}>{s.hoofdstuk.replace('PS', 'H')} · {sectieTitel(s.sectie)}</Link>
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
