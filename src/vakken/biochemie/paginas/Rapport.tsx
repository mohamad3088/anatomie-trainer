import { PaginaTitel } from '../../../components/Pagina'
import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { db, type ExamRec, type LogRec } from '../../../lib/db'
import { useKaarten } from '../../../lib/hooks'
import { vergeetLijst, voorspel, examenVerloop } from '../../../lib/stats'
import { parseDatum } from '../../../lib/planning'
import { isBioExamen, isBioKaart } from '../../../lib/vakken'
import { mulberry32, shuffle } from '../../../lib/questions'
import SessieRunner from '../../../components/SessieRunner'
import { BIO_SPECS, SPEC_BY_ID, maakBioVraag, type BioSpec } from '../kaarten'
import { LEERHOOFDSTUKKEN, bcCode } from '../inhoud'
import { MISVATTING_LABEL, STELLINGEN } from '../stellingen'
import { voorspeldeScore } from '../examen'
import { useBioInstellingen, useLeesStatus } from '../opslag'
import { VAARDIGHEDEN, VAARDIGHEID_LABEL } from '../types'

const kleur = (acc: number) => (acc >= 0.8 ? 'bg-emerald-500 text-white' : acc >= 0.6 ? 'bg-lime-300 text-slate-900' : acc >= 0.4 ? 'bg-amber-300 text-slate-900' : 'bg-rose-500 text-white')

export default function BioRapport() {
  const { kaarten, klaar } = useKaarten(0, 'biochemie')
  const [logs, setLogs] = useState<LogRec[]>([])
  const [examens, setExamens] = useState<ExamRec[]>([])
  const [inst] = useBioInstellingen()
  const [gelezen] = useLeesStatus()
  const [oefen, setOefen] = useState<BioSpec[] | null>(null)

  useEffect(() => {
    db.logs.toArray().then((l) => setLogs(l.filter((x) => isBioKaart(x.kaartId))))
    db.examens.toArray().then((e) => setExamens(e.filter(isBioExamen)))
  }, [oefen])

  const cellen = useMemo(() => {
    const m = new Map<string, { n: number; p: number }>()
    for (const l of logs) {
      const k = `${l.hoofdstuk}|${l.soort}`
      const e = m.get(k) ?? { n: 0, p: 0 }
      e.n++
      e.p += Math.max(0, Math.min(1, l.punten))
      m.set(k, e)
    }
    return m
  }, [logs])

  const vergeet = useMemo(
    () =>
      vergeetLijst(kaarten, logs, 12).flatMap((v) => {
        const spec = SPEC_BY_ID.get(v.kaartId)
        if (!spec) return []
        const q = maakBioVraag(spec, { rng: mulberry32(1), bioVorm: 'invul' })!
        return [{ ...v, spec, tekst: q.vorm === 'mc' && spec.kaartSoort === 'stelling' ? q.uitleg ?? q.antwoordTekst : q.prompt }]
      }),
    [kaarten, logs],
  )

  const misvattingen = useMemo(() => {
    const m = new Map<string, number>()
    for (const l of logs) if (l.gegeven?.startsWith('mis:')) m.set(l.gegeven.slice(4), (m.get(l.gegeven.slice(4)) ?? 0) + 1)
    return [...m].sort((a, b) => b[1] - a[1]).slice(0, 8)
  }, [logs])

  const oefenMisvatting = (tag: string) => {
    const sleutels = new Set(STELLINGEN.filter((s) => s.tag === tag).map((s) => s.sleutel))
    setOefen(shuffle(BIO_SPECS.filter((s) => s.kaartSoort === 'stelling' && sleutels.has(s.id.split(':').pop()!))).slice(0, 10))
  }

  if (oefen)
    return (
      <div className="space-y-3">
        <button className="btn !py-1" onClick={() => setOefen(null)}>← Terug naar het rapport</button>
        <SessieRunner specs={oefen} modus="oefenen" onKlaar={() => setOefen(null)} />
      </div>
    )
  if (!klaar) return <p>Laden…</p>

  const verloop = examenVerloop(examens)
  const voorspeld = voorspeldeScore(verloop.map((v) => v.procent))
  const kennis = voorspel(kaarten.filter((k) => SPEC_BY_ID.get(k.id)?.fsrs), BIO_SPECS.filter((s) => s.fsrs).length, parseDatum(inst.examendatum), 0.9)

  return (
    <div className="space-y-5">
      <PaginaTitel>Rapport biochemie</PaginaTitel>

      <section className="grid grid-cols-2 gap-3 text-center">
        <div className="card">
          <p className="text-2xl font-bold">{voorspeld == null ? '–' : `${Math.round(voorspeld * 2) / 10} / 20`}</p>
          <p className="text-xs text-slate-500">verwachte examenscore (laatste 3 simulaties)</p>
        </div>
        <div className="card">
          <p className="text-2xl font-bold">{Math.round(kennis.dekking)} %</p>
          <p className="text-xs text-slate-500">van de kaarten gezien · {kennis.zonderStudie} % zou je op de examendag nog kennen zonder verder te studeren</p>
        </div>
      </section>

      <section className="card space-y-2">
        <h2 className="font-semibold">Hoofdstuk × vaardigheid</h2>
        <p className="text-xs text-slate-500">Percentage juist (aantal antwoorden). Leeg = nog niet geoefend.</p>
        <div className="overflow-x-auto">
          <table className="w-full border-separate border-spacing-0.5 text-center text-xs">
            <thead>
              <tr>
                <th />
                {VAARDIGHEDEN.map((v) => <th key={v} className="px-1 font-medium">{VAARDIGHEID_LABEL[v].split(' ')[0]}</th>)}
              </tr>
            </thead>
            <tbody>
              {LEERHOOFDSTUKKEN.map((h) => (
                <tr key={h.id}>
                  <th className="text-left font-medium" title={h.titel}>{h.id}</th>
                  {VAARDIGHEDEN.map((v) => {
                    const c = cellen.get(`${bcCode(h.id)}|${v}`)
                    return <td key={v} className={`rounded px-1 py-1 ${c ? kleur(c.p / c.n) : 'bg-slate-100 dark:bg-slate-700/50'}`}>{c ? `${Math.round((100 * c.p) / c.n)} (${c.n})` : ''}</td>
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="card space-y-2">
        <h2 className="font-semibold">Terugkerende denkfouten</h2>
        {misvattingen.length === 0 && <p className="text-sm text-slate-500">Nog geen patroon gevonden.</p>}
        {misvattingen.map(([tag, n]) => (
          <div key={tag} className="flex items-center justify-between gap-2 text-sm">
            <span>{MISVATTING_LABEL[tag] ?? tag} <span className="text-slate-500">({n}×)</span></span>
            <button className="btn shrink-0 !py-1" onClick={() => oefenMisvatting(tag)}>Oefen</button>
          </div>
        ))}
      </section>

      <section className="card space-y-2">
        <h2 className="font-semibold">Dit vergeet je steeds</h2>
        {vergeet.length === 0 && <p className="text-sm text-slate-500">Nog niets dat je herhaaldelijk fout had.</p>}
        <ul className="space-y-1 text-sm">
          {vergeet.map((v) => (
            <li key={v.kaartId} className="flex items-start justify-between gap-2">
              <span>{v.tekst} <span className="text-slate-500">({v.fouten}× fout)</span></span>
              <Link className="shrink-0 underline" to={`/bio/lezen/${v.spec.sectie}`}>lees na</Link>
            </li>
          ))}
        </ul>
        {vergeet.length > 0 && <button className="btn" onClick={() => setOefen(vergeet.map((v) => v.spec))}>Oefen deze kaarten</button>}
      </section>

      <section className="card space-y-2">
        <h2 className="font-semibold">Examensimulaties</h2>
        {verloop.length === 0 ? (
          <p className="text-sm text-slate-500">Nog geen simulatie gemaakt. <Link className="underline" to="/bio/examen">Start er een</Link>.</p>
        ) : (
          <ul className="space-y-1 text-sm">
            {verloop.map((e) => (
              <li key={e.ts} className="flex items-center gap-2">
                <span className="w-24 shrink-0">{new Date(e.ts).toLocaleDateString('nl-BE')}</span>
                <span className="h-3 flex-1 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800"><span className="block h-full bg-teal-600" style={{ width: `${e.procent}%` }} /></span>
                <span className="w-16 shrink-0 text-right">{Math.round(e.procent * 2) / 10} / 20</span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="card space-y-1">
        <h2 className="font-semibold">Leesvoortgang</h2>
        {LEERHOOFDSTUKKEN.map((h) => {
          const n = h.secties.length
          const g = h.secties.filter((s) => gelezen[s.id]?.gelezen).length
          const b = h.secties.filter((s) => gelezen[s.id]?.begrepen).length
          return (
            <Link key={h.id} to={`/bio/lezen/${h.secties[0].id}`} className="flex items-center gap-2 text-sm">
              <span className="w-10 shrink-0">{h.id}</span>
              <span className="relative h-3 flex-1 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                <span className="absolute inset-y-0 left-0 bg-teal-300" style={{ width: `${(100 * g) / n}%` }} />
                <span className="absolute inset-y-0 left-0 bg-teal-700" style={{ width: `${(100 * b) / n}%` }} />
              </span>
              <span className="w-12 shrink-0 text-right">{b}/{n}</span>
            </Link>
          )
        })}
        <p className="text-xs text-slate-500">Licht = gelezen, donker = begrepen.</p>
      </section>
    </div>
  )
}
