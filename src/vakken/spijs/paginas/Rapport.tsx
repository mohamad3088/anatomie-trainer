// Rapport (/spijs/rapport): docent × vaardigheid, heatmap per hoofdstuk, klassiekers die je nog niet beheerst
// (bovenaan), vergeetlijst, verloop van de proefexamens en de verwarringsmatrix (lab:<gekozen>@<juist>).
// Betwiste oude vragen tellen niet mee.
import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { PaginaTitel } from '../../../components/Pagina'
import { db, type ExamRec } from '../../../lib/db'
import { LEERSTOF, kort } from '../inhoud'
import { DATA, K, conceptNaam } from '../kaarten'
import type { FicheVol } from '../gen/casus'
import { BARI_LABEL, HBV_LABEL, HINCHEY_LABEL, ICTERUS_LABEL, LEVER_LABEL, PANC_LABEL, SAAG_LABEL } from '../gen/reken'
import { TEKENS, ZIEKTEN } from '../gen/tekens'
import { docentVaardigheid, klassiekersOpen, pct, perHoofdstuk, telbaar, vergeetlijst, verwarringen } from '../rapport'
import { useSpijsLogs } from '../statistiek'
import { VAARDIGHEID_LABEL } from '../types'

const NAMEN = (() => {
  const m = new Map<string, string>()
  for (const f of DATA.fiches as FicheVol[]) {
    m.set(f.id, f.naam)
    m.set(`eo:${f.id}`, `onderzoek bij ${f.naam}`)
    m.set(`beh:${f.id}`, `behandeling bij ${f.naam}`)
    m.set(`fd:${f.id}`, `cijfer bij ${f.naam}`)
  }
  for (const [k, v] of Object.entries(ZIEKTEN)) m.set(`z:${k}`, v)
  for (const t of TEKENS) m.set(`t:${t.id}`, t.naam)
  const lijsten: [string, Record<string, string>][] = [['saag', SAAG_LABEL], ['icterus', ICTERUS_LABEL], ['hbv', HBV_LABEL], ['lever', LEVER_LABEL], ['bari', BARI_LABEL], ['panc', PANC_LABEL], ['hinchey', HINCHEY_LABEL]]
  for (const [p, l] of lijsten) for (const [k, v] of Object.entries(l)) m.set(`${p}:${k}`, v)
  return m
})()
const naam = (id: string) => NAMEN.get(id) ?? id

function kleur(p: number | null) {
  if (p === null) return 'bg-slate-100 text-slate-400 dark:bg-slate-800'
  if (p >= 80) return 'bg-emerald-200 text-emerald-900 dark:bg-emerald-700/50 dark:text-emerald-100'
  if (p >= 60) return 'bg-lime-100 text-lime-900 dark:bg-lime-700/40 dark:text-lime-100'
  if (p >= 40) return 'bg-amber-100 text-amber-900 dark:bg-amber-700/40 dark:text-amber-100'
  return 'bg-rose-200 text-rose-900 dark:bg-rose-700/50 dark:text-rose-100'
}

export default function SpijsRapport() {
  const logs = useSpijsLogs()
  const [kaarten, setKaarten] = useState<{ id: string; due: Date }[]>([])
  const [examens, setExamens] = useState<ExamRec[]>([])
  useEffect(() => {
    void db.kaarten.where('id').startsWith('sp:concept:').toArray().then((k) => setKaarten(k.map((x) => ({ id: x.id, due: x.due }))))
    void db.examens.toArray().then((e) => setExamens(e.filter((x) => (x.config as { vak?: string } | null)?.vak === 'spijs').sort((a, b) => a.ts - b.ts)))
  }, [])
  const spec = (id: string) => K.byId.get(id)
  const dv = useMemo(() => docentVaardigheid(logs, spec), [logs])
  const heat = useMemo(() => perHoofdstuk(logs, spec), [logs])
  const verwar = useMemo(() => verwarringen(logs).slice(0, 15), [logs])
  const oudPerConcept = useMemo(() => {
    const m = new Map<string, typeof K.vragen[number][]>()
    for (const o of DATA.oud) { const s = K.byId.get(`sp:ex:${o.id.replace(/^sp-ex-/, '')}`); if (s) m.set(o.concept, [...(m.get(o.concept) ?? []), s]) }
    return m
  }, [])
  const klassiek = useMemo(() => klassiekersOpen(K.klassiekers, (c) => oudPerConcept.get(c) ?? [], logs), [logs, oudPerConcept])
  const vergeet = useMemo(() => vergeetlijst(kaarten, Date.now()).slice(0, 20), [kaarten])
  const aantal = telbaar(logs, spec).length
  const oudSectie = (c: string) => oudPerConcept.get(c)?.[0]?.sectie

  return (
    <div className="space-y-5">
      <PaginaTitel>Rapport</PaginaTitel>
      <p className="text-sm text-slate-600 dark:text-slate-400">{aantal} antwoorden geteld (betwiste oude vragen en vragen die nog nagekeken moeten worden niet). Groen = sterk, rood = werkpunt.</p>

      <section className="card space-y-2">
        <h2 className="text-base font-bold">Klassiekers die je nog niet beheerst</h2>
        {klassiek.length === 0 ? <p className="text-sm text-slate-500">Alle klassiekers zitten goed.</p> : (
          <ul className="grid gap-1 text-sm sm:grid-cols-2">
            {klassiek.slice(0, 20).map((k) => (
              <li key={k.concept} className="flex items-center justify-between gap-2 rounded-lg border border-slate-200 px-2 py-1 dark:border-slate-700">
                <span title={k.concept}>{conceptNaam(k.concept)} <span className="text-xs text-slate-500">({k.zittingen} examenperiodes{k.status === 'fout' ? ', laatst fout' : ', nog niet geoefend'})</span></span>
                {oudSectie(k.concept) && <Link className="chip" to={`/spijs/oud?sectie=${oudSectie(k.concept)}`}>oefen</Link>}
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="card space-y-2 overflow-x-auto">
        <h2 className="text-base font-bold">Docent × vaardigheid</h2>
        {dv.docenten.length === 0 ? <p className="text-sm text-slate-500">Nog geen antwoorden.</p> : (
          <table className="w-full min-w-[36rem] text-center text-xs">
            <thead><tr><th className="text-left">Docent</th>{dv.vaardigheden.map((v) => <th key={v} className="px-1">{VAARDIGHEID_LABEL[v]}</th>)}</tr></thead>
            <tbody>
              {dv.docenten.map((d) => (
                <tr key={d}><td className="py-1 text-left font-medium">{d}</td>{dv.vaardigheden.map((v) => { const c = dv.cel(d, v); const p = pct(c); return <td key={v} className="p-0.5"><span className={`block rounded px-1 py-1 ${kleur(p)}`} title={c ? `${c.n} antwoorden` : ''}>{p === null ? '·' : `${p}%`}</span></td> })}</tr>
              ))}
            </tbody>
          </table>
        )}
      </section>

      <section className="card space-y-2">
        <h2 className="text-base font-bold">Per hoofdstuk</h2>
        <div className="grid grid-cols-4 gap-1 sm:grid-cols-8 lg:grid-cols-12">
          {LEERSTOF.map((h) => { const c = heat.get(h.id); const p = pct(c); return <Link key={h.id} to={`/spijs/oefenen?hoofdstuk=${h.id}`} title={`${h.titel}${c ? ` · ${c.n} antwoorden` : ''}`} className={`rounded-lg px-1 py-2 text-center text-xs ${kleur(p)}`}><b>{kort(h.id)}</b><br />{p === null ? '·' : `${p}%`}</Link> })}
        </div>
      </section>

      <section className="card space-y-2">
        <h2 className="text-base font-bold">Wat je verwart</h2>
        {verwar.length === 0 ? <p className="text-sm text-slate-500">Nog geen verwarringen in de casussen, tekens of berekeningen.</p> : (
          <ul className="space-y-1 text-sm">{verwar.map((v) => <li key={`${v.gekozen}@${v.juist}`}>Je koos <b>{naam(v.gekozen)}</b> terwijl het <b>{naam(v.juist)}</b> was <span className="text-slate-500">({v.n}×)</span></li>)}</ul>
        )}
      </section>

      <section className="card space-y-2">
        <h2 className="text-base font-bold">Vergeetlijst</h2>
        {vergeet.length === 0 ? <p className="text-sm text-slate-500">Niets achterstallig.</p> : (
          <ul className="grid gap-1 text-sm sm:grid-cols-2">{vergeet.map((v) => <li key={v.id}>{K.conceptNaam(v.concept)} <span className="text-xs text-slate-500">({v.dagen === 0 ? 'vandaag' : `${v.dagen} dagen te laat`})</span></li>)}</ul>
        )}
        <Link className="text-sm underline" to="/spijs/sessie">Naar de sessie</Link>
      </section>

      <section className="card space-y-2">
        <h2 className="text-base font-bold">Proefexamens</h2>
        {examens.length === 0 ? <p className="text-sm text-slate-500">Nog geen proefexamen. <Link className="underline" to="/spijs/proefexamen">Start er een</Link>.</p> : (
          <div className="flex h-32 items-end gap-1">
            {examens.map((e) => (
              <div key={e.id} className="flex flex-1 flex-col items-center justify-end gap-1" title={new Date(e.ts).toLocaleString('nl-BE')}>
                <span className="text-[10px]">{e.score.toLocaleString('nl-BE')}</span>
                <div className={`w-full max-w-8 rounded-t ${e.score >= 10 ? 'bg-emerald-500' : 'bg-rose-500'}`} style={{ height: `${Math.max(4, e.score * 5)}%` }} />
                <span className="text-[10px] text-slate-500">{new Date(e.ts).toLocaleDateString('nl-BE', { day: 'numeric', month: 'numeric' })}</span>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
