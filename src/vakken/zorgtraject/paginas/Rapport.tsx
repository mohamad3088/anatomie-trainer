// Rapport: per onderdeel en vaardigheid, wat je steeds vergeet, dekking van de herhaalde hoofdvragen, examens en voorspelde score.
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { PaginaTitel } from '../../../components/Pagina'
import { db, type ExamRec, type LogRec } from '../../../lib/db'
import { isZorgExamen } from '../../../lib/vakken'
import { BOUWSTEEN_BY_ID, CASUSVRAAG_BY_ID, HOOFDVRAGEN, ITEM_BY_ID, isEigen, sectieVan } from '../bank'
import { PRESET_LABEL, type Preset } from '../examen'
import { BEHEERST, dekking, laatsteScores } from '../hoofdvraag'
import { kaartTekst } from '../kaarten'
import { perSleutel, vergeetlijst, voorspelling } from '../rapport'
import { EXAMEN_PUNTEN, ONDERDEEL_LABEL, VAARDIGHEDEN, type Onderdeel } from '../types'

const VAARDIGHEID_LABEL: Record<string, string> = { classificeren: 'Classificeren', rekenen: 'Rekenen', bloedgas: 'Bloedgas', medicatiebeleid: 'Medicatiebeleid', herkennen: 'Herkennen', begrip: 'Begrip', opstel: 'Opstel (hoofdvragen)', casus: 'Casus' }
const pct = (x: number) => `${Math.round(x * 100)} %`
const nl = (x: number) => String(x).replace('.', ',')

function Balk({ f }: { f: number }) {
  return <div className="h-2 w-full overflow-hidden rounded bg-slate-200 dark:bg-slate-700"><div className={`h-full ${f >= 0.8 ? 'bg-emerald-500' : f >= 0.5 ? 'bg-amber-500' : 'bg-rose-500'}`} style={{ width: `${Math.round(f * 100)}%` }} /></div>
}

function linkVan(id: string): string | null {
  const [, soort, rest] = /^zt:(v|bs|hv|cs|gen):(.+)$/.exec(id) ?? []
  if (soort === 'v' && ITEM_BY_ID.get(rest)) return `/zorg/lezen/${sectieVan(ITEM_BY_ID.get(rest)!)}`
  if (soort === 'bs' && BOUWSTEEN_BY_ID.get(rest)) return `/zorg/hoofdvragen/${BOUWSTEEN_BY_ID.get(rest)!.hv.id}`
  if (soort === 'hv') return `/zorg/hoofdvragen/${rest}`
  if (soort === 'cs' && CASUSVRAAG_BY_ID.get(rest)) return `/zorg/casussen/${CASUSVRAAG_BY_ID.get(rest)!.casus.id}`
  if (soort === 'gen') return `/zorg/trainers?gen=${encodeURIComponent(id)}`
  return null
}

export default function Rapport() {
  const [logs, setLogs] = useState<LogRec[] | null>(null)
  const [examens, setExamens] = useState<ExamRec[]>([])
  const [scores, setScores] = useState<Map<string, { punten: number; ts: number; aantal: number }>>(new Map())
  useEffect(() => {
    void db.logs.where('kaartId').startsWith('zt:').toArray().then(setLogs)
    void db.examens.toArray().then((e) => setExamens(e.filter(isZorgExamen).sort((a, b) => a.ts - b.ts)))
    void laatsteScores().then(setScores)
  }, [])
  if (!logs) return <p>Laden…</p>
  if (!logs.length) return <div className="space-y-4"><PaginaTitel>Rapport</PaginaTitel><p className="card">Nog geen antwoorden. Begin met de <Link className="underline" to="/zorg/sessie">dagelijkse sessie</Link> of <Link className="underline" to="/zorg/oefenen">oefenen</Link>.</p></div>
  const perOnderdeel = perSleutel(logs, (l) => l.prof)
  const perVaardigheid = perSleutel(logs, (l) => l.soort)
  const vergeet = vergeetlijst(logs)
  const d = dekking(scores)
  const herhaald = HOOFDVRAGEN.filter((h) => !isEigen(h) && (h.herhaal ?? 0) >= 2).sort((a, b) => (b.herhaal ?? 0) - (a.herhaal ?? 0))
  const vs = voorspelling(logs, examens)
  return (
    <div className="space-y-6">
      <PaginaTitel>Rapport</PaginaTitel>

      <section className="space-y-2">
        <h2 className="text-lg font-semibold">Voorspelde score (schatting)</h2>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {EXAMEN_PUNTEN.map(({ onderdeel: o, punten }) => (
            <div key={o} className="card !p-3">
              <p className="text-xs text-slate-500">{ONDERDEEL_LABEL[o]}</p>
              <p className="text-xl font-semibold tabular-nums">{vs[o] ? `${nl(vs[o]!.punten)} / ${punten}` : '–'}</p>
            </div>
          ))}
        </div>
        <p className="text-xs text-slate-500">Gemiddelde van je laatste 40 antwoorden per onderdeel, samen met je laatste examensimulatie. Een ruwe schatting, geen belofte.</p>
      </section>

      <section className="space-y-2">
        <h2 className="text-lg font-semibold">Per onderdeel</h2>
        <ul className="space-y-2">
          {(['ANE', 'HK', 'IZ', 'SEM', 'MULTI'] as Onderdeel[]).filter((o) => perOnderdeel.has(o)).map((o) => (
            <li key={o} className="grid grid-cols-[8rem_1fr_6rem] items-center gap-2 text-sm"><span>{ONDERDEEL_LABEL[o]}</span><Balk f={perOnderdeel.get(o)!.gemiddeld} /><span className="text-right tabular-nums">{pct(perOnderdeel.get(o)!.gemiddeld)} · {perOnderdeel.get(o)!.aantal}</span></li>
          ))}
        </ul>
      </section>

      <section className="space-y-2">
        <h2 className="text-lg font-semibold">Per vaardigheid</h2>
        <ul className="space-y-2">
          {VAARDIGHEDEN.filter((v) => perVaardigheid.has(v)).map((v) => (
            <li key={v} className="grid grid-cols-[8rem_1fr_6rem] items-center gap-2 text-sm"><span>{VAARDIGHEID_LABEL[v]}</span><Balk f={perVaardigheid.get(v)!.gemiddeld} /><span className="text-right tabular-nums">{pct(perVaardigheid.get(v)!.gemiddeld)} · {perVaardigheid.get(v)!.aantal}</span></li>
          ))}
        </ul>
      </section>

      <section className="space-y-2">
        <h2 className="text-lg font-semibold">Dit vergeet je steeds</h2>
        {vergeet.length === 0 ? <p className="text-sm text-slate-500">Nog niets dat je twee keer of vaker fout had.</p> : (
          <ul className="space-y-1.5 text-sm">
            {vergeet.map((v) => {
              const l = linkVan(v.kaartId)
              const t = kaartTekst(v.kaartId).slice(0, 160)
              return <li key={v.kaartId} className="flex gap-2"><span className="chip shrink-0 tabular-nums">{v.fout}× fout</span>{l ? <Link className="underline" to={l}>{t}</Link> : <span>{t}</span>}</li>
            })}
          </ul>
        )}
      </section>

      <section className="space-y-2">
        <h2 className="text-lg font-semibold">Herhaalde hoofdvragen</h2>
        <p className="text-sm">Je beheerst <b>{d.beheerst} van de {d.totaal}</b> standaardhoofdvragen (laatste roosterscore ≥ {BEHEERST * 10}/10). Vaker dan één keer gevraagd:</p>
        <ul className="grid gap-1.5 text-sm sm:grid-cols-2">
          {herhaald.map((h) => {
            const s = scores.get(h.id)
            return (
              <li key={h.id} className="flex items-center gap-2">
                <span className={`chip shrink-0 tabular-nums ${s && s.punten >= BEHEERST ? '!bg-emerald-200 dark:!bg-emerald-800' : ''}`}>{s ? `${nl(Math.round(s.punten * 100) / 10)}/10` : '–'}</span>
                <Link className="underline" to={`/zorg/hoofdvragen/${h.id}`}>{h.vraag.split(/(?<=[.?])\s/)[0]}</Link>
                <span className="ml-auto shrink-0 text-xs text-slate-500">{h.herhaal}×</span>
              </li>
            )
          })}
        </ul>
      </section>

      <section className="space-y-2">
        <h2 className="text-lg font-semibold">Examensimulaties</h2>
        {examens.length === 0 ? <p className="text-sm text-slate-500">Nog geen. <Link className="underline" to="/zorg/examen">Start er een</Link>.</p> : (
          <ul className="space-y-1.5 text-sm">
            {examens.map((e) => (
              <li key={e.id ?? e.ts} className="grid grid-cols-[6.5rem_1fr_5rem] items-center gap-2">
                <span className="text-xs text-slate-500">{new Date(e.ts).toLocaleDateString('nl-BE')}</span>
                <Balk f={e.procent / 100} />
                <span className="text-right tabular-nums">{e.procent} %</span>
                <span className="col-span-3 -mt-1 text-xs text-slate-500">{PRESET_LABEL[(e.config as { preset: Preset }).preset]?.titel ?? ''} · {Object.entries(e.perHoofdstuk).map(([o, x]) => `${o} ${nl(Math.round(x.punten * 10) / 10)}/${nl(x.max)}`).join(' · ')}</span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}
