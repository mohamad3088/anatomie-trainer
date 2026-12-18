// Startpagina van Medische praktijkvoering: kop, dagelijkse sessie (FSRS per concept), tegels, kerncijfers en planning.
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import Inklapbaar from '../../../components/Inklapbaar'
import { SessieKaart, VakKop, VakTegels } from '../../../components/VakStart'
import { useKaarten } from '../../../lib/hooks'
import { parseDatum } from '../../../lib/planning'
import { schatMinuten } from '../../../lib/sessie'
import { BANK, OPEN, VRAGEN, conceptKaart } from '../bank'
import { GENERATOREN } from '../gen'
import { LEERSTOF, kort } from '../inhoud'
import { CONCEPTEN } from '../kaarten'
import { laadPlan } from '../laad'
import { useMpvInstellingen } from '../opslag'
import type { Plan } from '../plan'

export default function MpvStart() {
  const { kaarten, klaar } = useKaarten(0, 'mpv')
  const [inst, setInst, instKlaar] = useMpvInstellingen()
  const [plan, setPlan] = useState<Plan | null>(null)
  useEffect(() => {
    if (instKlaar) void laadPlan(inst).then(setPlan)
  }, [instKlaar, inst])
  if (!klaar || !plan) return <p>Laden…</p>

  const alle = [...CONCEPTEN.values()].filter((c) => !inst.hoofdstukken || inst.hoofdstukken.includes(`MP${c.hoofdstuk}`))
  const ids = new Set(alle.map((c) => conceptKaart(c.tag)))
  const gestart = kaarten.filter((k) => ids.has(k.id)).length
  const datum = inst.examendatum ? parseDatum(inst.examendatum) : null
  const dagen = datum ? Math.max(0, Math.ceil((datum.getTime() - Date.now()) / 86_400_000)) : null
  const nogNieuw = alle.length - gestart
  const totaal = plan.volgorde.length
  const alleCodes = LEERSTOF.map((h) => h.id)
  return (
    <div className="space-y-5">
      <VakKop vak="mpv">Computerexamen: 50 casusvragen met 6 à 8 opties zonder giscorrectie (¾ van de punten), soms "kies de 3 beste" of "rangschik", en 4 open vragen met woordlimiet (¼): VIEWS, visgraat, de vier ethische kaders en ars moriendi. Een toepassingsvak: het juiste model herkennen en toepassen.</VakKop>

      <SessieKaart totaal={totaal} eenheid="vragen" minuten={schatMinuten(totaal)} herhalen={plan.due.length} herhaalLabel="concepten te herhalen" nieuw={plan.nieuw.length} zwak={plan.zwak.length} naar="/mpv/sessie"
        leeg={CONCEPTEN.size ? 'Morgen staan er weer concepten klaar. Oefen intussen een open vraag of de trainers.' : 'De vragenbank wordt nog gevuld; de trainers werken al.'}
        extra={<><Link to="/mpv/open">Open vragen</Link> · <Link to="/mpv/trainers">Trainers</Link> · <Link to="/mpv/oud">Oude examens</Link></>} />

      <VakTegels vak="mpv" />

      <section className="kerncijfers">
        <div className="card"><p className="text-2xl font-bold">{gestart}</p><p className="text-xs text-slate-500">van {alle.length} concepten gestart</p></div>
        <div className="card"><p className="text-2xl font-bold">{VRAGEN.length + GENERATOREN.length}</p><p className="text-xs text-slate-500">vragen en trainers</p></div>
        <div className="card"><p className="text-2xl font-bold">{OPEN.length}</p><p className="text-xs text-slate-500">open vragen</p></div>
        <div className="card"><p className="text-2xl font-bold">{dagen ?? '?'}</p><p className="text-xs text-slate-500">dagen tot examen</p></div>
      </section>

      <Inklapbaar titel="Planning en instellingen">
        <div className="grid gap-3 sm:grid-cols-3">
          <label className="text-sm">Examendatum<input type="date" className="input mt-1" value={inst.examendatum} onChange={(e) => setInst({ examendatum: e.target.value })} /></label>
          <label className="text-sm">Nieuwe concepten per dag<input type="number" min={0} max={50} className="input mt-1" value={inst.nieuwPerDag} onChange={(e) => setInst({ nieuwPerDag: Number(e.target.value) || 0 })} /></label>
          <label className="text-sm">Max. vragen per sessie<input type="number" min={5} max={200} className="input mt-1" value={inst.maxPerSessie} onChange={(e) => setInst({ maxPerSessie: Number(e.target.value) || 40 })} /></label>
        </div>
        {dagen !== null && dagen > 7 && nogNieuw > 0 && <p className="text-sm text-slate-600 dark:text-slate-400">Nog {nogNieuw} concepten te starten; om een week voor het examen rond te zijn: ongeveer <b>{Math.ceil(nogNieuw / (dagen - 7))} per dag</b>.</p>}
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={inst.metTwijfel} onChange={(e) => setInst({ metTwijfel: e.target.checked })} /> Ook vragen met een onzeker antwoord (gelabeld)</label>
        <fieldset>
          <legend className="text-sm font-medium">Hoofdstukken in de sessie</legend>
          <div className="mt-1 flex flex-wrap gap-2">
            {LEERSTOF.map((h) => {
              const aan = !inst.hoofdstukken || inst.hoofdstukken.includes(h.id)
              return (
                <label key={h.id} className="flex items-center gap-1 text-sm" title={h.titel}>
                  <input type="checkbox" checked={aan} onChange={() => { const huidig = inst.hoofdstukken ?? alleCodes; const n = aan ? huidig.filter((x) => x !== h.id) : [...huidig, h.id]; setInst({ hoofdstukken: n.length === alleCodes.length ? null : n }) }} />
                  {kort(h.id)}
                </label>
              )
            })}
          </div>
        </fieldset>
      </Inklapbaar>
      <p className="text-xs text-slate-500">Vragenbank: {BANK.vignettes.length} casusvragen, {BANK.oud.length} oude examenvragen, {BANK.flashcards.length} flashcards, {BANK.modelkaarten.length} modelkaarten · {CONCEPTEN.size} concepten.</p>
      <p className="text-sm"><Link className="underline" to="/instellingen">Instellingen en back-up van je voortgang</Link></p>
    </div>
  )
}
