// Rapport: per vaardigheid (ook elk type open vraag), per hoofdstuk, je verwarringen, wat je steeds vergeet en je proefexamens.
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { PaginaTitel } from '../../../components/Pagina'
import { db, type ExamRec, type LogRec } from '../../../lib/db'
import { isMpvExamen } from '../../../lib/vakken'
import { VRAAG_BY_KAART, zeker } from '../bank'
import { PRESET_LABEL, type Preset } from '../examen'
import { LEERSTOF, kort } from '../inhoud'
import { kaartTekst } from '../kaarten'
import { perSleutel, vergeetlijst, verwarringen } from '../rapport'
import { OPEN_LABEL, OPEN_TYPES, VAARDIGHEDEN, VAARDIGHEID_LABEL } from '../types'

const pct = (x: number) => `${Math.round(x * 100)} %`
function Balk({ f }: { f: number }) {
  return <div className="h-2 w-full overflow-hidden rounded bg-slate-200 dark:bg-slate-700"><div className={`h-full ${f >= 0.8 ? 'bg-emerald-500' : f >= 0.5 ? 'bg-amber-500' : 'bg-rose-500'}`} style={{ width: `${Math.round(f * 100)}%` }} /></div>
}
function Tabel({ rijen }: { rijen: { label: string; stat?: { aantal: number; gemiddeld: number }; link?: string }[] }) {
  return (
    <ul className="space-y-1.5">
      {rijen.map((r) => (
        <li key={r.label} className="grid grid-cols-[minmax(0,1fr)_5rem_3rem] items-center gap-2 text-sm sm:grid-cols-[minmax(0,1fr)_10rem_4rem]">
          <span className="truncate">{r.link ? <Link className="underline" to={r.link}>{r.label}</Link> : r.label}</span>
          {r.stat ? <Balk f={r.stat.gemiddeld} /> : <span />}
          <span className="text-right tabular-nums text-xs text-slate-500">{r.stat ? `${pct(r.stat.gemiddeld)} · ${r.stat.aantal}` : '–'}</span>
        </li>
      ))}
    </ul>
  )
}

/** Telt een log mee? Onzekere en te controleren bankvragen niet; flashcards (zelfbeoordeling) en bouwstenen ook niet. */
const telMee = (l: LogRec) => {
  if (l.kaartId.startsWith('mp:fc:') || l.kaartId.startsWith('mp:bs:') || l.kaartId.startsWith('mp:concept:')) return false
  const v = VRAAG_BY_KAART.get(l.kaartId)
  return !v || zeker(v)
}

export default function Rapport() {
  const [logs, setLogs] = useState<LogRec[] | null>(null)
  const [examens, setExamens] = useState<ExamRec[]>([])
  useEffect(() => {
    void db.logs.where('kaartId').startsWith('mp:').toArray().then((l) => setLogs(l.filter(telMee)))
    void db.examens.toArray().then((e) => setExamens(e.filter(isMpvExamen).sort((a, b) => a.ts - b.ts)))
  }, [])
  if (!logs) return <p>Laden…</p>
  if (!logs.length && !examens.length) return <div className="space-y-4"><PaginaTitel>Rapport</PaginaTitel><p className="card">Nog geen antwoorden. Begin met de <Link className="underline" to="/mpv/sessie">dagelijkse sessie</Link> of <Link className="underline" to="/mpv/oefenen">oefenen</Link>.</p></div>
  const perV = perSleutel(logs, (l) => l.soort ?? null)
  const perH = perSleutel(logs.filter((l) => !l.kaartId.startsWith('mp:ov:')), (l) => l.hoofdstuk ?? null)
  const verwar = verwarringen(logs)
  const vergeet = vergeetlijst(logs)
  return (
    <div className="space-y-6">
      <PaginaTitel>Rapport</PaginaTitel>
      <section className="card space-y-3 !p-4">
        <h2 className="text-lg font-semibold">Per vaardigheid</h2>
        <Tabel rijen={VAARDIGHEDEN.map((v) => ({ label: VAARDIGHEID_LABEL[v], stat: perV.get(v), link: `/mpv/oefenen?v=${v}` }))} />
        <h3 className="pt-2 font-semibold">Open vragen (roosterscore)</h3>
        <Tabel rijen={OPEN_TYPES.map((t) => ({ label: OPEN_LABEL[t], stat: perV.get(`open-${t}`), link: '/mpv/open' }))} />
      </section>
      <section className="card space-y-3 !p-4">
        <h2 className="text-lg font-semibold">Per hoofdstuk</h2>
        <Tabel rijen={LEERSTOF.map((h) => ({ label: `${kort(h.id)} ${h.titel}`, stat: perH.get(h.id), link: `/mpv/oefenen?h=${h.id.slice(2)}` }))} />
      </section>
      <section className="card space-y-2 !p-4">
        <h2 className="text-lg font-semibold">Wat je door elkaar haalt</h2>
        {verwar.length ? (
          <ul className="space-y-1 text-sm">{verwar.map((x) => <li key={`${x.gekozen}@${x.juist}`}><b>{x.gekozen}</b> gekozen waar <b>{x.juist}</b> juist was <span className="text-slate-500">({x.aantal}×)</span></li>)}</ul>
        ) : <p className="text-sm text-slate-500">Nog geen verwarringen (alleen bij korte opties zoals een kader, fase, model of ICF-component, en bij sorteervragen).</p>}
      </section>
      {vergeet.length > 0 && (
        <section className="card space-y-2 !p-4">
          <h2 className="text-lg font-semibold">Wat je steeds fout hebt</h2>
          <ul className="space-y-1 text-sm">{vergeet.map((x) => <li key={x.kaartId} className="truncate">{x.fout}× · {kaartTekst(x.kaartId)}</li>)}</ul>
        </section>
      )}
      <section className="card space-y-2 !p-4">
        <h2 className="text-lg font-semibold">Proefexamens</h2>
        {examens.length ? (
          <ul className="space-y-1 text-sm">{examens.map((e) => { const c = e.config as { preset?: Preset; gesloten?: number | null; open?: number | null }; return <li key={e.id}>{new Date(e.ts).toLocaleDateString('nl-BE')} · {c.preset ? PRESET_LABEL[c.preset].split(' (')[0] : ''} · <b>{String(e.score).replace('.', ',')}/20</b>{c.gesloten != null && ` · gesloten ${pct(c.gesloten)}`}{c.open != null && ` · open ${pct(c.open)}`}</li> })}</ul>
        ) : <p className="text-sm text-slate-500">Nog geen proefexamen. <Link className="underline" to="/mpv/examen">Start er een</Link>.</p>}
      </section>
      <p className="text-xs text-slate-500">Vragen met een onzeker of te controleren antwoord tellen niet mee; flashcards ook niet (zelfbeoordeling).</p>
    </div>
  )
}
