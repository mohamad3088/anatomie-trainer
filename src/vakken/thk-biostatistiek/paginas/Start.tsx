// Tandheelkunde – Biostatistiek: startpagina (vaste opbouw: VakKop, SessieKaart, VakTegels, kerncijfers, instellingen).
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import Inklapbaar from '../../../components/Inklapbaar'
import { SessieKaart, VakKop, VakTegels } from '../../../components/VakStart'
import { useKaarten } from '../../../lib/hooks'
import { schatMinuten } from '../../../lib/sessie'
import { K } from '../bank'
import { LEES_SECTIES } from '../inhoud'
import { db, type ExamRec } from '../../../lib/db'
import { isThkBiostatExamen } from '../../../lib/vakken'
import { kaartInfo, laadPlan, thkBiostatLogs } from '../laad'
import { dagenTot, useLeesStatus, useThkBiostatInstellingen } from '../opslag'
import type { Plan } from '../plan'
import { voorspel, type Voorspelling } from '../rapport'
import { BLOKKEN, BLOK_KORT } from '../types'

export default function ThkBiostatStart() {
  const [inst, setInst, instKlaar] = useThkBiostatInstellingen()
  const [gelezen, , leesKlaar] = useLeesStatus()
  const { kaarten, klaar } = useKaarten(0, 'thk-biostatistiek')
  const [plan, setPlan] = useState<Plan | null>(null)
  const [score, setScore] = useState<{ v: Voorspelling; laatste: ExamRec | null } | null>(null)
  useEffect(() => {
    if (instKlaar) void laadPlan(inst).then(setPlan)
  }, [instKlaar, inst])
  useEffect(() => {
    void Promise.all([thkBiostatLogs(), db.examens.toArray()]).then(([logs, ex]) => {
      const eigen = ex.filter(isThkBiostatExamen).sort((a, b) => b.ts - a.ts)
      setScore({ v: voorspel(logs, kaartInfo), laatste: eigen[0] ?? null })
    })
  }, [])
  if (!instKlaar || !leesKlaar || !klaar || !plan) return <p>Laden…</p>
  const n = LEES_SECTIES.length
  const nGelezen = LEES_SECTIES.filter((s) => gelezen[s.id]?.gelezen || gelezen[s.id]?.begrepen).length
  const dagen = dagenTot(inst.examendatum)
  const ids = new Set(K.concepten.filter((s) => !inst.blokken || inst.blokken.includes(s.blok)).map((s) => s.id))
  const gestart = kaarten.filter((k) => ids.has(k.id)).length
  const varianten = K.vragen.filter((s) => s.herkomst === 'v').reduce((t, s) => t + s.varianten, 0)
  const totaal = plan.volgorde.length
  return (
    <div className="space-y-5">
      <VakKop vak="thk-biostatistiek" titel="Biostatistiek">40 meerkeuzevragen met 4 opties (+1, blanco 0, fout −1/3), zonder rekenmachine: 18 over de theorie van Molenberghs, 9 over de werkzittingen (SPSS-uitvoer), 7 van Verbakel en 6 over het tandheelkundige deel.</VakKop>

      <SessieKaart totaal={totaal} minuten={schatMinuten(totaal)} herhalen={plan.due.length} herhaalLabel="concepten te herhalen" nieuw={plan.nieuw.length} zwak={plan.zwak.length} naar="/thk/biostat/sessie"
        leeg={<>Morgen staat er weer iets klaar. <Link className="underline" to="/thk/biostat/oefenen">Vrij oefenen</Link> kan altijd.</>} />

      <VakTegels vak="thk-biostatistiek" />

      <section className="kerncijfers">
        <div className="card"><p className="text-2xl font-bold">{gestart}</p><p className="text-xs text-slate-500">van {ids.size} concepten gestart</p></div>
        <div className="card"><p className="text-2xl font-bold">{varianten}</p><p className="text-xs text-slate-500">varianten in de vragenbank</p></div>
        <div className="card"><p className="text-2xl font-bold">{nGelezen}</p><p className="text-xs text-slate-500">van {n} secties gelezen</p></div>
        <div className="card"><p className="text-2xl font-bold">{dagen ?? '?'}</p><p className="text-xs text-slate-500">{dagen === null ? 'examen in januari 2027' : 'dagen tot examen'}</p></div>
        {score && score.v.n > 0 && (
          <Link to="/thk/biostat/rapport" className="card"><p className="text-2xl font-bold">{score.v.op20.toLocaleString('nl-BE')}/20</p><p className="text-xs text-slate-500">voorspelde score{score.v.weinig ? ' (ruwe schatting)' : ''}, {score.v.laag.toLocaleString('nl-BE')}–{score.v.hoog.toLocaleString('nl-BE')}</p></Link>
        )}
        {score?.laatste && (
          <Link to="/thk/biostat/rapport" className="card"><p className="text-2xl font-bold">{score.laatste.score.toLocaleString('nl-BE')}/20</p><p className="text-xs text-slate-500">laatste proefexamen ({new Date(score.laatste.ts).toLocaleDateString('nl-BE')})</p></Link>
        )}
      </section>

      <Inklapbaar titel="Planning en instellingen">
        <div className="grid gap-3 sm:grid-cols-3">
          <label className="text-sm">Examendatum
            <input type="date" className="input mt-1" value={inst.examendatum} onChange={(e) => setInst({ examendatum: e.target.value })} />
            <span className="mt-1 block text-xs text-slate-500">{inst.examendatum ? 'Leegmaken = geen aftelling.' : 'januari 2027 (instelbaar): vul de juiste dag in zodra je ze kent.'}</span>
          </label>
          <label className="text-sm">Nieuwe concepten per dag
            <input type="number" min={0} max={50} className="input mt-1" value={inst.nieuwPerDag} onChange={(e) => setInst({ nieuwPerDag: Math.max(0, Number(e.target.value) || 0) })} />
            {plan.nieuwVandaag > inst.nieuwPerDag && <span className="mt-1 block text-xs text-slate-500">Vandaag {plan.nieuwVandaag}, om een week voor het examen{inst.examendatum ? '' : ' (zonder datum: begin januari 2027)'} alles gestart te hebben.</span>}
          </label>
          <label className="text-sm">Max. vragen per sessie
            <input type="number" min={5} max={200} className="input mt-1" value={inst.maxPerSessie} onChange={(e) => setInst({ maxPerSessie: Math.max(5, Number(e.target.value) || 40) })} />
          </label>
        </div>
        <fieldset>
          <legend className="text-sm font-medium">Blokken in de sessie</legend>
          <div className="mt-1 flex flex-wrap gap-3">
            {BLOKKEN.map((b) => {
              const aan = !inst.blokken || inst.blokken.includes(b)
              return (
                <label key={b} className="flex items-center gap-1 text-sm">
                  <input type="checkbox" checked={aan} onChange={() => { const huidig = inst.blokken ?? [...BLOKKEN]; const nieuw = aan ? huidig.filter((x) => x !== b) : [...huidig, b]; setInst({ blokken: nieuw.length === BLOKKEN.length ? null : nieuw }) }} />
                  {BLOK_KORT[b]}
                </label>
              )
            })}
          </div>
        </fieldset>
      </Inklapbaar>
      <p className="text-sm"><Link className="underline" to="/instellingen">Instellingen en back-up van je voortgang</Link></p>
    </div>
  )
}
