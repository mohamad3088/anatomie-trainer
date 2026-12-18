// Rapport Morfologie der tanden (/morf/rapport): per vraagtype, per tand (gebit-overzicht), verwarringsparen
// (lab:<gekozen>@<juist>), de herkenningsstap die het vaakst fout gaat (stap:<n>) en het verloop van de proefexamens.
// Logica in rapport.ts (getest).
import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { PaginaTitel } from '../../../components/Pagina'
import { db, type ExamRec } from '../../../lib/db'
import { STAP_NAAM } from '../gen/herkennen'
import { TAND } from '../inhoud'
import { VRAAG } from '../kaarten'
import { SOORT_LABEL, VRAAGSOORTEN } from '../opgave'
import { fouteStappen, morfExamens, pct, perSoort, perTand, verwarringen, zwaksteTanden, type Cel, type ExamenConfig } from '../rapport'
import { useMorfLogs } from '../statistiek'

function kleur(p: number | null) {
  if (p === null) return 'bg-slate-100 text-slate-400 dark:bg-slate-800 dark:text-slate-500'
  if (p >= 80) return 'bg-emerald-200 text-emerald-900 dark:bg-emerald-700/50 dark:text-emerald-100'
  if (p >= 60) return 'bg-lime-100 text-lime-900 dark:bg-lime-700/40 dark:text-lime-100'
  if (p >= 40) return 'bg-amber-100 text-amber-900 dark:bg-amber-700/40 dark:text-amber-100'
  return 'bg-rose-200 text-rose-900 dark:bg-rose-700/50 dark:text-rose-100'
}

const vasteSoort = (id: string) => VRAAG.get(id)?.soort
const vasteTanden = (id: string) => VRAAG.get(id)?.tanden
/** rijen van het gebit-overzicht: boven 18→11 | 21→28 wordt per type 11–17 (+18), onder 41–47 (+48), melk 51–55, 81–85 */
const RIJEN: { titel: string; ids: string[] }[] = [
  { titel: 'Boven (definitief)', ids: ['t11', 't12', 't13', 't14', 't15', 't16', 't17', 't18'] },
  { titel: 'Onder (definitief)', ids: ['t41', 't42', 't43', 't44', 't45', 't46', 't47', 't48'] },
  { titel: 'Boven (melk)', ids: ['t51', 't52', 't53', 't54', 't55'] },
  { titel: 'Onder (melk)', ids: ['t81', 't82', 't83', 't84', 't85'] },
]

function Tegel({ label, c, titel }: { label: string; c?: Cel; titel?: string }) {
  const p = pct(c)
  return (
    <div className={`rounded-lg px-1 py-2 text-center text-xs ${kleur(p)}`} title={titel ? `${titel}${c ? ` · ${c.n} antwoorden` : ''}` : undefined}>
      <b>{label}</b><br />{p === null ? '·' : `${p}%`}
    </div>
  )
}

export default function MorfRapport() {
  const logs = useMorfLogs()
  const [examens, setExamens] = useState<ExamRec[]>([])
  useEffect(() => { void db.examens.toArray().then((e) => setExamens(morfExamens(e))) }, [])
  const soorten = useMemo(() => perSoort(logs, vasteSoort), [logs])
  const tanden = useMemo(() => perTand(logs, vasteTanden), [logs])
  const verwar = useMemo(() => verwarringen(logs).slice(0, 12), [logs])
  const stappen = useMemo(() => fouteStappen(logs), [logs])
  const zwak = useMemo(() => zwaksteTanden(tanden), [tanden])
  const nr = (id: string) => TAND.get(id)?.fdi ?? id.slice(1)

  return (
    <div className="space-y-5">
      <PaginaTitel>Rapport</PaginaTitel>
      <p className="text-sm text-slate-600 dark:text-slate-400">{logs.length} antwoorden in het logboek. Groen = sterk, rood = werkpunt.</p>

      <section className="card space-y-2">
        <h2 className="text-base font-bold">Per vraagtype</h2>
        <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-5">
          {VRAAGSOORTEN.map((s) => <Tegel key={s} label={SOORT_LABEL[s]} c={soorten.get(s)} titel={SOORT_LABEL[s]} />)}
        </div>
      </section>

      <section className="card space-y-2">
        <h2 className="text-base font-bold">Per tand</h2>
        {RIJEN.map((r) => (
          <div key={r.titel} className="space-y-1">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">{r.titel}</p>
            <div className="grid grid-cols-4 gap-1 sm:grid-cols-8">
              {r.ids.filter((id) => TAND.has(id)).map((id) => <Tegel key={id} label={String(nr(id))} c={tanden.get(id)} titel={TAND.get(id)?.naam} />)}
            </div>
          </div>
        ))}
        {zwak.length > 0 && <p className="text-sm">Zwakste tanden: {zwak.map((z) => `${nr(z.tand)} (${z.pct}%)`).join(', ')}.</p>}
      </section>

      <section className="card space-y-2">
        <h2 className="text-base font-bold">Wat je door elkaar haalt</h2>
        {verwar.length === 0 ? <p className="text-sm text-slate-500">Nog geen verwarringen bij het herkennen of de tandnummers.</p> : (
          <ul className="space-y-1 text-sm">
            {verwar.map((v) => (
              <li key={`${v.a}|${v.b}`}>Je haalt <b>{v.a}</b> en <b>{v.b}</b> {v.n > 1 ? 'vaak ' : ''}door elkaar <span className="text-slate-500">({v.n}×{v.richting.length > 1 ? `; ${v.richting.map((r) => `${r.gekozen} gekozen voor ${r.juist}: ${r.n}×`).join(', ')}` : `; ${v.richting[0].gekozen} gekozen terwijl het ${v.richting[0].juist} was`})</span></li>
            ))}
          </ul>
        )}
        <Link className="text-sm underline" to="/morf/herkennen">Naar de herkenningstrainer</Link>
      </section>

      <section className="card space-y-2">
        <h2 className="text-base font-bold">Welke herkenningsstap het vaakst fout gaat</h2>
        {stappen.length === 0 ? <p className="text-sm text-slate-500">Nog geen fouten in de stappen van de herkenningstrainer.</p> : (
          <ul className="space-y-1.5 text-sm">
            {stappen.map((s) => (
              <li key={s.stap} className="flex items-center gap-2">
                <span className="w-44 shrink-0">Stap {s.stap}: {STAP_NAAM[s.stap] ?? '?'}</span>
                <span className="h-2.5 rounded-full bg-rose-400 dark:bg-rose-500" style={{ width: `${Math.max(6, (70 * s.n) / stappen[0].n)}%` }} />
                <span className="tabular-nums text-slate-500">{s.n}×</span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="card space-y-2">
        <h2 className="text-base font-bold">Proefexamens</h2>
        {examens.length === 0 ? <p className="text-sm text-slate-500">Nog geen proefexamen. <Link className="underline" to="/morf/examen">Start er een</Link>.</p> : (
          <>
            <div className="flex h-32 items-end gap-1">
              {examens.map((e) => (
                <div key={e.id ?? e.ts} className="flex flex-1 flex-col items-center justify-end gap-1" title={new Date(e.ts).toLocaleString('nl-BE')}>
                  <span className="text-[10px] tabular-nums">{e.score.toLocaleString('nl-BE')}</span>
                  <div className={`w-full max-w-8 rounded-t ${e.score >= e.maxScore / 2 ? 'bg-emerald-500' : 'bg-rose-500'}`} style={{ height: `${Math.max(4, (100 * e.score) / (e.maxScore || 20))}%` }} />
                  <span className="text-[10px] text-slate-500">{new Date(e.ts).toLocaleDateString('nl-BE', { day: 'numeric', month: 'numeric' })}</span>
                </div>
              ))}
            </div>
            {(() => {
              const c = examens[examens.length - 1].config as ExamenConfig
              return c.perSoort?.length ? <p className="text-sm">Laatste examen: {c.perSoort.map((r) => `${SOORT_LABEL[r.soort]} ${r.punten.toLocaleString('nl-BE')}/${r.max.toLocaleString('nl-BE')}`).join(' · ')}.</p> : null
            })()}
          </>
        )}
      </section>
    </div>
  )
}
