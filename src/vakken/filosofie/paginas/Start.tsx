// Startpagina van Filosofie (ATHF, 1e bachelor tandheelkunde): VakKop, SessieKaart (dagelijkse sessie per concept),
// VakTegels, kerncijfers en instellingen (examendatum, examenduur, nieuwe concepten per dag, opgaven per sessie).
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import Inklapbaar from '../../../components/Inklapbaar'
import { SessieKaart, VakKop, VakTegels } from '../../../components/VakStart'
import { db, type ExamRec } from '../../../lib/db'
import { schatMinuten } from '../../../lib/sessie'
import { isFiloExamen } from '../../../lib/vakken'
import { LEERSTOF } from '../inhoud'
import { NIEUW_VOLGORDE, laadData, laadPlan } from '../laad'
import { dagenTot, useFiloInstellingen, useLeesStatus } from '../opslag'
import { MARGE_DAGEN, type Plan } from '../plan'

export default function FiloStart() {
  const [inst, setInst, klaar] = useFiloInstellingen()
  const [gelezen, , leesKlaar] = useLeesStatus()
  const [plan, setPlan] = useState<Plan | null>(null)
  const [gestart, setGestart] = useState(0)
  const [examen, setExamen] = useState<ExamRec | null>(null)
  useEffect(() => {
    if (!klaar) return
    void laadPlan(inst).then(setPlan)
    void laadData().then((d) => setGestart(NIEUW_VOLGORDE.filter((t) => d.kaarten.has(`fi:concept:${t}`)).length))
  }, [klaar, inst.nieuwPerDag, inst.maxPerSessie])
  useEffect(() => {
    void db.examens.toArray().then((e) => setExamen(e.filter(isFiloExamen).sort((a, b) => b.ts - a.ts)[0] ?? null))
  }, [])
  if (!klaar || !leesKlaar || !plan) return <p className="text-slate-500">Laden…</p>

  const secties = LEERSTOF.flatMap((h) => h.secties)
  const begrepen = secties.filter((s) => gelezen[s.id]?.begrepen).length
  const volgende = secties.find((s) => !gelezen[s.id]?.begrepen) ?? secties[0]
  const dagen = dagenTot(inst.examendatum)
  const nogNieuw = NIEUW_VOLGORDE.length - gestart
  const totaal = plan.volgorde.length
  return (
    <div className="space-y-5">
      <VakKop vak="filosofie">
        Wetenschapsfilosofie en filosofie van de zorg. Schriftelijk examen met open vragen op 20: <b>6 invulvragen</b>, <b>3 essayvragen</b> (8 punten, in volzinnen) en <b>6 stellingen</b> (juist of fout, altijd met de reden).
      </VakKop>

      <SessieKaart
        totaal={totaal}
        eenheid="opgaven"
        minuten={schatMinuten(totaal) + (plan.essay ? 10 : 0)}
        herhalen={plan.due.length}
        herhaalLabel="concepten te herhalen"
        nieuw={plan.nieuw.length}
        zwak={plan.zwak.length}
        naar="/filo/sessie"
        leeg={<>Lees verder in de samenvatting: <Link className="underline" to={`/filo/lezen/${volgende.id}`}>{volgende.titel}</Link>.</>}
        extra={plan.essay ? <span className="text-sm">+ één essay om af te sluiten</span> : undefined}
      />

      <VakTegels vak="filosofie" />

      <section className="kerncijfers">
        <div className="card"><p className="text-2xl font-bold">{gestart}/{NIEUW_VOLGORDE.length}</p><p className="text-xs text-slate-500">concepten gestart</p></div>
        <div className="card"><p className="text-2xl font-bold">{begrepen}/{secties.length}</p><p className="text-xs text-slate-500">secties begrepen (H1–H11)</p></div>
        <div className="card"><p className="text-2xl font-bold">{dagen ?? '?'}</p><p className="text-xs text-slate-500">dagen tot examen</p></div>
        <div className="card"><p className="text-2xl font-bold">{examen ? `${examen.score.toLocaleString('nl-BE')}/20` : '–'}</p><p className="text-xs text-slate-500">laatste proefexamen</p></div>
      </section>

      <Inklapbaar titel="Planning en instellingen">
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="text-sm">Examendatum<input type="date" className="input mt-1" value={inst.examendatum} onChange={(e) => setInst({ examendatum: e.target.value })} /></label>
          <label className="text-sm">Examenduur (minuten, voor de timer van het proefexamen)<input type="number" min={10} max={600} placeholder="niet gekend: geen timer" className="input mt-1" value={inst.examenMinuten ?? ''} onChange={(e) => setInst({ examenMinuten: e.target.value === '' ? null : Math.max(10, Number(e.target.value) || 0) })} /></label>
          <label className="text-sm">Nieuwe concepten per dag<input type="number" min={0} max={50} className="input mt-1" value={inst.nieuwPerDag} onChange={(e) => setInst({ nieuwPerDag: Math.max(0, Number(e.target.value) || 0) })} /></label>
          <label className="text-sm">Hoogstens opgaven per sessie<input type="number" min={5} max={200} className="input mt-1" value={inst.maxPerSessie} onChange={(e) => setInst({ maxPerSessie: Math.max(5, Number(e.target.value) || 40) })} /></label>
        </div>
        {dagen === null ? (
          <p className="text-xs text-slate-500">Datum en duur van het examen zijn nog niet gekend: vul ze in zodra ze vastliggen. Dan rekent de <Link className="underline" to="/filo/planning">planning</Link> uit hoeveel nieuwe concepten per dag nodig zijn.</p>
        ) : (
          nogNieuw > 0 && (
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Nog {nogNieuw} concepten te starten; om {MARGE_DAGEN} dagen voor het examen rond te zijn: ongeveer <b>{Math.ceil(nogNieuw / Math.max(1, dagen - MARGE_DAGEN))} per dag</b>. <Link className="underline" to="/filo/planning">Planning</Link>
            </p>
          )
        )}
      </Inklapbaar>
      <p className="text-sm"><Link className="underline" to="/instellingen">Instellingen en back-up van je voortgang</Link></p>
    </div>
  )
}
