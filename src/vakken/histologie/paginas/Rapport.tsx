import { PaginaTitel } from '../../../components/Pagina'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { db, type ExamRec, type LogRec } from '../../../lib/db'
import { useKaarten } from '../../../lib/hooks'
import { berekenPlanning, parseDatum } from '../../../lib/planning'
import { vergeetLijst, voorspel } from '../../../lib/stats'
import { isHistoKaart } from '../../../lib/vakken'
import { STRUCTUUR } from '../data/structuren'
import { naamVan } from '../data/weefsels'
import { hoofdstukGewicht } from '../examen'
import { HOOFDSTUKKEN } from '../inhoud'
import { GENERATOR_BY_ID, HISTO_SPECS, SPEC_BY_ID } from '../kaarten'
import { useHistoInstellingen, verwarringenUit } from '../opslag'
import { kijkOfKennis, rooster, sleutel, verwachteScore } from '../rapport'
import { VAARDIGHEDEN, VAARDIGHEID_LABEL } from '../types'

const kleur = (p: number) => (p >= 0.8 ? 'bg-emerald-500 text-white' : p >= 0.6 ? 'bg-lime-400 text-slate-900' : p >= 0.4 ? 'bg-amber-400 text-slate-900' : 'bg-rose-500 text-white')

/** Het histologiedeel van een proefexamen (ook uit het gecombineerde examen). */
function histoDeel(e: ExamRec) {
  const rijen = Object.entries(e.perHoofdstuk).filter(([h]) => h.startsWith('HS'))
  const max = rijen.reduce((a, [, r]) => a + r.max, 0)
  const punten = rijen.reduce((a, [, r]) => a + r.punten, 0)
  return max ? { ts: e.ts, max, opTwintig: Math.round((Math.max(0, punten) / max) * 200) / 10 } : null
}

export default function HistoRapport() {
  const { kaarten, klaar } = useKaarten(0, 'histologie')
  const [inst] = useHistoInstellingen()
  const [logs, setLogs] = useState<LogRec[]>([])
  const [examens, setExamens] = useState<NonNullable<ReturnType<typeof histoDeel>>[]>([])
  useEffect(() => {
    db.logs.toArray().then((l) => setLogs(l.filter((x) => isHistoKaart(x.kaartId))))
    db.examens.toArray().then((e) => setExamens(e.map(histoDeel).filter((x): x is NonNullable<typeof x> => !!x)))
  }, [])
  if (!klaar) return <p>Laden…</p>

  const m = rooster(logs)
  const score = verwachteScore(m, hoofdstukGewicht())
  const verwar = verwarringenUit(logs).slice(0, 8)
  const kk = kijkOfKennis(logs)
  const planning = berekenPlanning(HISTO_SPECS.length, kaarten.length, inst.examendatum, inst.startdatum, new Date())
  const datum = parseDatum(inst.examendatum)
  const vooruit = datum ? voorspel(kaarten, HISTO_SPECS.length, datum, 0.9) : null
  const vergeten = vergeetLijst(kaarten, logs, 8)
  const naam = (soort: 'w' | 's', id: string) => (soort === 'w' ? naamVan(id) : STRUCTUUR.get(id)?.naam ?? id)

  return (
    <div className="space-y-5">
      <PaginaTitel>Rapport histologie</PaginaTitel>
      {!logs.length && <p className="card">Nog geen antwoorden. Doe eerst een <Link className="underline" to="/histo/sessie">sessie</Link> of een <Link className="underline" to="/histo/examen">proefexamen</Link>.</p>}

      <section className="grid grid-cols-3 gap-3 text-center">
        <div className="card"><p className="text-3xl font-bold">{logs.length ? score.opTwintig : '–'}</p><p className="text-xs text-slate-500">verwachte score /20</p></div>
        <div className="card"><p className="text-3xl font-bold">{logs.length}</p><p className="text-xs text-slate-500">antwoorden</p></div>
        <div className="card"><p className="text-3xl font-bold">{planning.dagenTotExamen}</p><p className="text-xs text-slate-500">dagen tot examen</p></div>
      </section>
      <p className="text-xs text-slate-500">Voorzichtige schatting met giscorrectie: wat je nog niet geoefend hebt telt als gokken.{vooruit ? ` Je hebt ${Math.round(vooruit.dekking)} % van de kaarten gestart; zonder verdere studie ken je er op de examendag naar schatting ${Math.round(vooruit.zonderStudie)} %.` : ''}</p>

      <section className="card space-y-1">
        <h2 className="font-semibold">Kijkfouten of kennisfouten?</h2>
        <p className="flex justify-between text-sm"><span>Kijken (herkennen en structuren aanduiden)</span><b>{kk.kijk.n ? `${Math.round((100 * kk.kijk.fout) / kk.kijk.n)} % fout` : '–'}</b></p>
        <p className="flex justify-between text-sm"><span>Kennis (stellingen, techniek, volgorde)</span><b>{kk.kennis.n ? `${Math.round((100 * kk.kennis.fout) / kk.kennis.n)} % fout` : '–'}</b></p>
      </section>

      <section className="card space-y-1">
        <h2 className="font-semibold">Wat haal je door elkaar?</h2>
        {verwar.length ? (
          verwar.map((v) => (
            <p key={v.soort + v.juist + v.gekozen} className="flex justify-between gap-3 text-sm">
              <span>Het was <b>{naam(v.soort, v.juist)}</b>, je koos {naam(v.soort, v.gekozen).toLowerCase()}</span><b>{v.n}×</b>
            </p>
          ))
        ) : (
          <p className="text-sm text-slate-500">Nog niets geregistreerd. Je verwarringen komen automatisch terug als afleiders.</p>
        )}
        <Link className="btn mt-1" to="/histo/oefenen?soort=duel">Oefen lookalikes</Link>
      </section>

      <section className="card space-y-2">
        <h2 className="font-semibold">Eerst oefenen</h2>
        <ol className="list-decimal space-y-1 pl-5 text-sm">
          {score.prioriteit.slice(0, 6).map((p) => (
            <li key={p.hoofdstuk + p.vaardigheid}>
              {p.hoofdstuk.replace('HS', 'H')} · {VAARDIGHEID_LABEL[p.vaardigheid]} <span className="text-slate-500">({p.n ? `${Math.round(p.kans * 100)} % juist` : 'nog niet geoefend'})</span>
            </li>
          ))}
        </ol>
      </section>

      <section className="card">
        <h2 className="mb-2 font-semibold">Hoofdstuk × vaardigheid (% juist)</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-center text-xs">
            <thead>
              <tr>
                <th />
                {HOOFDSTUKKEN.map((h) => <th key={h.id} className="px-1" title={h.titel}>{h.id.replace('HS', 'H')}</th>)}
              </tr>
            </thead>
            <tbody>
              {VAARDIGHEDEN.map((v) => (
                <tr key={v}>
                  <th className="pr-2 text-left font-normal">{VAARDIGHEID_LABEL[v]}</th>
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

      {vergeten.length > 0 && (
        <section className="card space-y-1">
          <h2 className="font-semibold">Wat je blijft vergeten</h2>
          {vergeten.map((v) => {
            const s = SPEC_BY_ID.get(v.kaartId)
            if (!s) return null
            const g = GENERATOR_BY_ID.get(v.kaartId)
            return (
              <p key={v.kaartId} className="flex justify-between gap-3 text-sm">
                <Link className="underline" to={`/histo/lezen/${s.sectie}`}>{g?.titel ?? 'Examenvraag'} ({s.hoofdstuk.replace('HS', 'H')})</Link>
                <span className="text-slate-500">{v.fouten}× fout</span>
              </p>
            )
          })}
        </section>
      )}

      <section className="card space-y-1">
        <h2 className="font-semibold">Proefexamens (histologiedeel)</h2>
        {examens.length ? (
          [...examens].sort((a, b) => b.ts - a.ts).slice(0, 12).map((e) => (
            <div key={e.ts} className="flex items-center gap-2 text-sm">
              <span className="w-24 shrink-0">{new Date(e.ts).toLocaleDateString('nl-BE')}</span>
              <div className="h-3 flex-1 rounded-full bg-slate-100 dark:bg-slate-800"><div className="h-3 rounded bg-teal-600" style={{ width: `${e.opTwintig * 5}%` }} /></div>
              <b className="w-24 text-right">{e.opTwintig} /20 ({e.max})</b>
            </div>
          ))
        ) : (
          <p className="text-sm text-slate-500">Nog geen proefexamen gemaakt.</p>
        )}
      </section>
    </div>
  )
}
