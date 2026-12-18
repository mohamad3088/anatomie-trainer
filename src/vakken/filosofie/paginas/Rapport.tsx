// Rapport (/filo/rapport): voorspelde score (schatting), hoofdstuk × vaardigheid, "dit vergeet je steeds",
// verwarringsmatrix (lab:<gekozen>@<juist>) en de proefexamens. Logica puur in rapport.ts.
import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { PaginaTitel } from '../../../components/Pagina'
import { db, type ExamRec, type KaartRec, type LogRec } from '../../../lib/db'
import { isFiloExamen } from '../../../lib/vakken'
import { CONCEPTEN, conceptNaam } from '../bank'
import { LEERSTOF, kort } from '../inhoud'
import { SPEC_BY_ID } from '../kaarten'
import { VAARDIGHEDEN, VAARDIGHEID_LABEL, hoofdstukVaardigheid, matrix, pct, vergeetLijst, verwarringen, voorspelling } from '../rapport'

function kleur(p: number | null) {
  if (p === null) return 'bg-slate-100 text-slate-400 dark:bg-slate-800'
  if (p >= 80) return 'bg-emerald-200 text-emerald-900 dark:bg-emerald-700/50 dark:text-emerald-100'
  if (p >= 60) return 'bg-lime-100 text-lime-900 dark:bg-lime-700/40 dark:text-lime-100'
  if (p >= 40) return 'bg-amber-100 text-amber-900 dark:bg-amber-700/40 dark:text-amber-100'
  return 'bg-rose-200 text-rose-900 dark:bg-rose-700/50 dark:text-rose-100'
}
const nl = (x: number) => x.toLocaleString('nl-BE', { maximumFractionDigits: 1 })
/** Een label als naam: een concepttag wordt zijn naam, anders de tekst zelf. */
const naam = (t: string) => (CONCEPTEN.has(t) ? conceptNaam(t) : t)

export default function FiloRapport() {
  const [logs, setLogs] = useState<LogRec[] | null>(null)
  const [kaarten, setKaarten] = useState<KaartRec[]>([])
  const [examens, setExamens] = useState<ExamRec[]>([])
  useEffect(() => {
    void db.logs.where('kaartId').startsWith('fi:').toArray().then(setLogs)
    void db.kaarten.where('id').startsWith('fi:concept:').toArray().then(setKaarten)
    void db.examens.toArray().then((e) => setExamens(e.filter(isFiloExamen).sort((a, b) => a.ts - b.ts)))
  }, [])
  const hv = useMemo(() => hoofdstukVaardigheid(logs ?? []), [logs])
  const vergeet = useMemo(() => vergeetLijst(logs ?? [], kaarten, (id) => SPEC_BY_ID.get(id)?.tags ?? []), [logs, kaarten])
  const verwar = useMemo(() => verwarringen(logs ?? []), [logs])
  const m = useMemo(() => matrix(verwar), [verwar])
  const v = useMemo(() => voorspelling(logs ?? [], examens), [logs, examens])
  if (!logs) return <p className="text-slate-500">Laden…</p>
  const aantal = logs.filter((l) => !l.kaartId.startsWith('fi:concept:')).length
  const p = v.prestatie

  return (
    <div className="space-y-5">
      <PaginaTitel>Rapport</PaginaTitel>
      <p className="text-sm text-slate-600 dark:text-slate-400">{aantal} antwoorden geteld (sessie, oefenen, trainers, essays en proefexamens). Groen = sterk, rood = werkpunt.</p>

      <section className="card space-y-2">
        <h2 className="text-base font-bold">Voorspelde score <span className="text-sm font-normal text-slate-500">(schatting)</span></h2>
        {v.waarde === null ? (
          <p className="text-sm text-slate-500">Nog te weinig gegevens: oefen invulvragen, stellingen en minstens één essay, of maak een proefexamen.</p>
        ) : (
          <>
            <p className="font-display text-4xl font-extrabold tabular-nums">{nl(v.waarde)}<span className="text-xl text-slate-500">/20</span></p>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Uit je laatste antwoorden per vorm (invul streng: een spelfout telt als fout){v.uitLogs !== null && <>: invul {Math.round(100 * p.invul!)} % × 6, essays {Math.round(100 * p.essay!)} % × 8, stellingen {Math.round(100 * p.stelling!)} % × 6 = {nl(v.uitLogs)}</>}
              {v.uitExamens !== null && <>{v.uitLogs !== null ? '; ' : ': '}gemiddelde van je laatste proefexamens {nl(v.uitExamens)}{v.uitLogs !== null && ' (weegt voor de helft)'}</>}.
            </p>
            {v.weinig && <p className="text-xs text-amber-700 dark:text-amber-300">Weinig gegevens (minder dan 10 invulvragen of stellingen, of minder dan 2 essays): de schatting kan sterk schommelen.</p>}
          </>
        )}
      </section>

      <section className="card space-y-2 overflow-x-auto">
        <h2 className="text-base font-bold">Hoofdstuk × vaardigheid</h2>
        {hv.size === 0 ? (
          <p className="text-sm text-slate-500">Nog geen antwoorden. <Link className="underline" to="/filo/sessie">Start de sessie</Link>.</p>
        ) : (
          <table className="w-full min-w-[30rem] text-center text-xs">
            <thead>
              <tr><th className="text-left">Hoofdstuk</th>{VAARDIGHEDEN.map((x) => <th key={x} className="px-1">{VAARDIGHEID_LABEL[x]}</th>)}</tr>
            </thead>
            <tbody>
              {LEERSTOF.map((h) => (
                <tr key={h.id}>
                  <td className="py-1 text-left font-medium" title={h.titel}>{kort(h.id)}</td>
                  {VAARDIGHEDEN.map((x) => {
                    const c = hv.get(`${h.id}|${x}`)
                    const q = pct(c)
                    return <td key={x} className="p-0.5"><span className={`block rounded px-1 py-1 ${kleur(q)}`} title={c ? `${c.n} antwoorden` : ''}>{q === null ? '·' : `${q}%`}</span></td>
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>

      <section className="card space-y-2">
        <h2 className="text-base font-bold">Dit vergeet je steeds</h2>
        {vergeet.length === 0 ? (
          <p className="text-sm text-slate-500">Nog niets dat telkens terugkomt.</p>
        ) : (
          <ul className="grid gap-1 text-sm sm:grid-cols-2">
            {vergeet.map((x) => (
              <li key={x.concept} className="flex items-center justify-between gap-2 rounded-lg border border-slate-200 px-2 py-1 dark:border-slate-700">
                <span>{conceptNaam(x.concept)} <span className="text-xs text-slate-500">({x.fout} keer fout{x.lapses ? `, ${x.lapses} keer vergeten` : ''})</span></span>
                <Link className="chip" to={`/filo/oefenen?concept=${x.concept}`}>oefen</Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="card space-y-3">
        <h2 className="text-base font-bold">Wat haal je door elkaar?</h2>
        {verwar.length === 0 ? (
          <p className="text-sm text-slate-500">Nog geen verwarringen tussen denkers, stromingen of begrippen.</p>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="text-center text-xs">
                <thead>
                  <tr>
                    <th className="p-1 text-left text-slate-500">juist ↓ · gekozen →</th>
                    {m.namen.map((g) => <th key={g} className="max-w-24 p-1 align-bottom font-medium">{naam(g)}</th>)}
                  </tr>
                </thead>
                <tbody>
                  {m.namen.map((j) => (
                    <tr key={j}>
                      <th className="max-w-32 p-1 text-left font-medium">{naam(j)}</th>
                      {m.namen.map((g) => {
                        const n = m.cel(j, g)
                        return <td key={g} className="p-0.5"><span className={`block min-w-8 rounded px-1 py-1 ${j === g ? 'bg-slate-50 dark:bg-slate-800/40' : n ? (n >= 3 ? 'bg-rose-200 dark:bg-rose-700/50' : 'bg-amber-100 dark:bg-amber-700/40') : 'bg-slate-100 text-slate-400 dark:bg-slate-800'}`}>{j === g ? '' : n || '·'}</span></td>
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <ul className="space-y-1 text-sm">
              {verwar.slice(0, 12).map((x) => <li key={`${x.gekozen}@${x.juist}`}>Je koos <b>{naam(x.gekozen)}</b> terwijl het <b>{naam(x.juist)}</b> was <span className="text-slate-500">({x.n}×)</span></li>)}
            </ul>
            <Link className="text-sm underline" to="/filo/families">Bekijk de verwarbare families</Link>
          </>
        )}
      </section>

      <section className="card space-y-2">
        <h2 className="text-base font-bold">Proefexamens</h2>
        {examens.length === 0 ? (
          <p className="text-sm text-slate-500">Nog geen proefexamen. <Link className="underline" to="/filo/examen">Start er een</Link>.</p>
        ) : (
          <div className="flex h-32 items-end gap-1">
            {examens.map((e) => (
              <div key={e.id} className="flex flex-1 flex-col items-center justify-end gap-1" title={new Date(e.ts).toLocaleString('nl-BE')}>
                <span className="text-[10px]">{nl(e.score)}</span>
                <div className={`w-full max-w-8 rounded-t ${e.score >= 10 ? 'bg-emerald-500' : 'bg-rose-500'}`} style={{ height: `${Math.max(3, Math.round((e.score / 20) * 90))}px` }} />
                <span className="text-[10px] text-slate-500">{new Date(e.ts).toLocaleDateString('nl-BE', { day: 'numeric', month: 'numeric' })}</span>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
