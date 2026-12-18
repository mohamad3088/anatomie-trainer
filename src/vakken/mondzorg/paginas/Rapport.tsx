// Rapport: per concept en per hoofdstuk, verwarde paren (familie-afleiders), zwakste zorgplanonderdelen en "Durf ik?".
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { State } from 'ts-fsrs'
import { PaginaTitel } from '../../../components/Pagina'
import { db, type ExamRec, type KaartRec, type LogRec } from '../../../lib/db'
import { retrievability } from '../../../lib/srs'
import { ACTIEVE_CONCEPTEN } from '../alle'
import { CONCEPT, conceptKaartId, conceptNaam } from '../concepten'
import { ONDERDEEL_NAAM } from '../gen/zorgplan'
import { analyse, komma, score, ZEKERHEID_LABEL, type Antwoord } from '../giscorrectie'
import { LEERSTOF, kort } from '../inhoud'
import { laadData } from '../laad'
import type { DurfRec } from './Sessie'
import type { PmzExamenVraagRec } from './Examen'

const pct = (x: number) => `${Math.round(100 * x)} %`

export default function PmzRapport() {
  const [d, setD] = useState<{ kaarten: Map<string, KaartRec>; logs: LogRec[]; examens: ExamRec[]; durf: DurfRec[] } | null>(null)
  useEffect(() => {
    void Promise.all([laadData(), db.examens.toArray(), db.kv.get('pmz:durf')]).then(([a, e, k]) =>
      setD({ ...a, examens: e.filter((x) => (x.config as { vak?: string } | null)?.vak === 'mondzorg'), durf: (k?.value as DurfRec[] | undefined) ?? [] }))
  }, [])
  if (!d) return <p>Laden…</p>
  const nu = new Date()
  const antwoorden = d.logs.filter((l) => !l.kaartId.startsWith('pm:zp:bouw'))

  // per concept: trefkans uit de logs (soort = eerste concept) en geheugen uit FSRS
  const perConcept = ACTIEVE_CONCEPTEN.map((c) => {
    const l = antwoorden.filter((x) => x.soort === c)
    const k = d.kaarten.get(conceptKaartId(c))
    return { c, n: l.length, juist: l.filter((x) => x.punten >= 1).length, r: k && k.state !== State.New ? retrievability(k, nu) : null, lapses: k?.lapses ?? 0 }
  }).filter((x) => x.n)
  const zwak = [...perConcept].sort((a, b) => a.juist / a.n - b.juist / b.n || b.n - a.n).slice(0, 12)

  const perH = LEERSTOF.map((h) => { const l = antwoorden.filter((x) => x.hoofdstuk === h.id); return { h, n: l.length, juist: l.filter((x) => x.punten >= 1).length } })

  // zwakste zorgplanonderdelen: bouwer logt `fout:<onderdeel>,…`
  const bouw = d.logs.filter((l) => l.kaartId === 'pm:zp:bouw')
  const ondFout = new Map<string, number>()
  for (const l of bouw) for (const o of /fout:([a-z,]+)/.exec(l.gegeven ?? '')?.[1]?.split(',') ?? []) ondFout.set(o, (ondFout.get(o) ?? 0) + 1)

  // verwarde paren: `lab:<gekozen>@<juist>` (families)
  const paren = new Map<string, number>()
  for (const l of d.logs) { const m = /lab:(.+)@(.+)/.exec(l.gegeven ?? ''); if (m && m[1] !== m[2]) { const k = [m[1], m[2]].sort().join(' ↔ '); paren.set(k, (paren.get(k) ?? 0) + 1) } }

  // Durf ik?: examenvragen + sessie
  const exVragen = d.examens.flatMap((e) => (e.vragen as PmzExamenVraagRec[]) ?? [])
  const ant: Antwoord[] = [...exVragen.map((v) => ({ zekerheid: v.zekerheid, blanco: v.blanco, juist: v.juist })), ...d.durf]
  const an = analyse(ant)

  return (
    <div className="space-y-5">
      <PaginaTitel>Rapport</PaginaTitel>
      {!d.logs.length && !d.examens.length && <div className="card">Nog geen antwoorden. Begin met de <Link className="underline" to="/pmz/sessie">sessie</Link> of het <Link className="underline" to="/pmz/examen">proefexamen</Link>.</div>}
      <section className="kerncijfers">
        <div className="card"><p className="text-2xl font-bold">{antwoorden.length}</p><p className="text-xs text-slate-500">antwoorden</p></div>
        <div className="card"><p className="text-2xl font-bold">{[...d.kaarten.keys()].length}/{ACTIEVE_CONCEPTEN.length}</p><p className="text-xs text-slate-500">concepten gestart</p></div>
        <div className="card"><p className="text-2xl font-bold">{d.examens.length}</p><p className="text-xs text-slate-500">proefexamens</p></div>
      </section>

      {d.examens.length > 0 && (
        <section className="card space-y-1 text-sm">
          <h2 className="font-semibold">Proefexamens</h2>
          {[...d.examens].reverse().slice(0, 8).map((e) => { const v = (e.vragen as PmzExamenVraagRec[]) ?? []; const j = v.filter((x) => x.juist).length, b = v.filter((x) => x.blanco).length; return <p key={e.id} className="flex justify-between"><span>{new Date(e.ts).toLocaleDateString('nl-BE')} · {v.length} vragen</span><b className="tabular-nums">{komma(score(j, v.length - j - b, b).opTwintig)}/20</b></p> })}
        </section>
      )}

      <section className="card space-y-2 text-sm">
        <h2 className="font-semibold">Durf ik?</h2>
        {ant.some((a) => a.zekerheid) ? (
          <>
            <table className="w-full text-left"><thead><tr className="text-xs text-slate-500"><th>Zekerheid</th><th>Juist</th><th>Fout</th><th>Blanco</th><th>Trefkans</th><th>Invullen bij −⅓</th></tr></thead>
              <tbody>{an.niveaus.map((n) => <tr key={n.zekerheid}><td>{ZEKERHEID_LABEL[n.zekerheid]}</td><td>{n.juist}</td><td>{n.fout}</td><td>{n.blanco}</td><td>{n.trefkans === null ? '–' : pct(n.trefkans)}</td><td>{n.loont === null ? '–' : n.loont ? 'loont' : 'loont niet'}</td></tr>)}</tbody></table>
            <p>Je hebt <b>{komma(an.verloren)}</b> punten verloren door twijfelgevallen in te vullen{an.netto > 0 ? `; netto brachten ze wel ${komma(an.netto)} punten op` : ''}.</p>
            <p>Je hebt ongeveer <b>{komma(an.laten)}</b> punten laten liggen door blanco te laten.</p>
          </>
        ) : <p className="text-slate-500">Duid in het proefexamen (of in de sessie met "Durf ik?") aan hoe zeker je bent.</p>}
        <p className="text-xs text-slate-500">Gokken tussen 4 opties bij −⅓ levert gemiddeld 0 op (bij 5 opties en −¼ ook). Kan je één optie met zekerheid schrappen, dan loont invullen: vanaf 25 % trefkans.</p>
      </section>

      <section className="card space-y-1 text-sm">
        <h2 className="font-semibold">Per hoofdstuk</h2>
        {perH.map(({ h, n, juist }) => <div key={h.id} className="flex items-center gap-2"><span className="w-10 shrink-0">{kort(h.id)}</span><div className="balk flex-1"><div className="bg-teal-600" style={{ width: n ? `${(100 * juist) / n}%` : 0 }} /></div><span className="w-24 shrink-0 text-right tabular-nums text-slate-500">{n ? `${juist}/${n}` : '–'}</span></div>)}
      </section>

      <section className="card space-y-1 text-sm">
        <h2 className="font-semibold">Zwakste concepten</h2>
        {zwak.length ? zwak.map((x) => <p key={x.c} className="flex justify-between gap-2"><span className="min-w-0">H{CONCEPT.get(x.c)?.hoofdstuk.slice(2)} · {conceptNaam(x.c)}</span><span className="shrink-0 tabular-nums">{x.juist}/{x.n}{x.r !== null ? ` · geheugen ${pct(x.r)}` : ''}</span></p>) : <p className="text-slate-500">Nog geen gegevens.</p>}
      </section>

      <section className="card space-y-1 text-sm">
        <h2 className="font-semibold">Zorgplan: zwakste onderdelen</h2>
        {bouw.length ? (ondFout.size ? [...ondFout].sort((a, b) => b[1] - a[1]).map(([o, n]) => <p key={o} className="flex justify-between"><span>{ONDERDEEL_NAAM[o as keyof typeof ONDERDEEL_NAAM] ?? o}</span><span className="tabular-nums">{n} van {bouw.length} keer fout</span></p>) : <p>Alle onderdelen telkens juist.</p>) : <p className="text-slate-500">Nog geen zorgplannen gebouwd. <Link className="underline" to="/pmz/zorgplan">Zorgplan-bouwer</Link></p>}
      </section>

      <section className="card space-y-1 text-sm">
        <h2 className="font-semibold">Meest verwarde paren</h2>
        {paren.size ? [...paren].sort((a, b) => b[1] - a[1]).slice(0, 10).map(([p, n]) => <p key={p} className="flex justify-between"><span>{p}</span><span className="tabular-nums">{n}×</span></p>) : <p className="text-slate-500">Komt uit de familievragen (vragenbank).</p>}
      </section>
    </div>
  )
}
