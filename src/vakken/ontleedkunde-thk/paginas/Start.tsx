// Startpagina: VakKop, SessieKaart, VakTegels (uit register.ts), kerncijfers en instellingen.
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import Inklapbaar from '../../../components/Inklapbaar'
import { SessieKaart, VakKop, VakTegels } from '../../../components/VakStart'
import { useKaarten } from '../../../lib/hooks'
import { parseDatum } from '../../../lib/planning'
import { schatMinuten } from '../../../lib/sessie'
import type { Vak } from '../../../lib/vakken'
import { DB } from '../databank'
import { FLASHCARDS, SPECS } from '../kaarten'
import { laadPlan } from '../laad'
import { H_CODES, H_TITEL } from '../indeling'
import { useThkInstellingen } from '../opslag'
import type { Plan } from '../plan'

const THK_VAK: Vak = 'ontleedkunde-thk'
const HOOFDSTUKKEN: string[] = [...H_CODES]

export default function ThkStart() {
  const { kaarten, klaar } = useKaarten(0, 'ontleedkunde-thk')
  const [inst, setInst, instKlaar] = useThkInstellingen()
  const [plan, setPlan] = useState<Plan | null>(null)
  useEffect(() => {
    if (instKlaar) void laadPlan(inst).then(setPlan)
  }, [instKlaar, inst])
  if (!klaar || !plan) return <p>Laden…</p>

  const alle = SPECS.filter((s) => s.fsrs && s.herkomst !== 'fc' && (!inst.hoofdstukken || inst.hoofdstukken.includes(s.hoofdstuk)))
  const ids = new Set(alle.map((s) => s.id))
  const gestart = kaarten.filter((k) => ids.has(k.id)).length
  const datum = inst.examendatum ? parseDatum(inst.examendatum) : null
  const dagen = datum ? Math.max(0, Math.ceil((datum.getTime() - Date.now()) / 86_400_000)) : null
  const nogNieuw = alle.length - gestart
  const totaal = plan.volgorde.length
  return (
    <div className="space-y-5">
      <VakKop vak={THK_VAK} titel="Ontleedkunde van het menselijk lichaam">
        1e bachelor tandheelkunde. Het examen telt heel veel korte vragen: open, meerkeuze en juist/fout met giscorrectie, en 25 structuren benoemen op genummerde beelden (15 hoofd-hals, 10 lichaam). Bijna altijd relaties: wat loopt waardoor, wat innerveert wat, waarvan is iets een tak.
      </VakKop>

      <SessieKaart totaal={totaal} eenheid="vragen" minuten={schatMinuten(totaal)} herhalen={plan.due.length} herhaalLabel="kaarten te herhalen" nieuw={plan.nieuw.length} zwak={plan.zwak.length} naar="/thk-ontleed/sessie" />

      <VakTegels vak={THK_VAK} />

      <section className="kerncijfers">
        <div className="card"><p className="text-2xl font-bold">{gestart}</p><p className="text-xs text-slate-500">van {alle.length} kaarten gestart</p></div>
        <div className="card"><p className="text-2xl font-bold">{DB.feiten.length}</p><p className="text-xs text-slate-500">relaties tussen {DB.entiteiten.size} structuren</p></div>
        <div className="card"><p className="text-2xl font-bold">{FLASHCARDS.length}</p><p className="text-xs text-slate-500">flashcards met beeld</p></div>
        <div className="card"><p className="text-2xl font-bold">{dagen ?? '?'}</p><p className="text-xs text-slate-500">dagen tot examen</p></div>
      </section>

      <Inklapbaar titel="Planning en instellingen">
        <div className="grid gap-3 sm:grid-cols-3">
          <label className="text-sm">Examendatum<input type="date" className="input mt-1" value={inst.examendatum} onChange={(e) => setInst({ examendatum: e.target.value })} /></label>
          <label className="text-sm">Nieuwe kaarten per dag<input type="number" min={0} max={200} className="input mt-1" value={inst.nieuwPerDag} onChange={(e) => setInst({ nieuwPerDag: Number(e.target.value) || 0 })} /></label>
          <label className="text-sm">Max. vragen per sessie<input type="number" min={5} max={300} className="input mt-1" value={inst.maxPerSessie} onChange={(e) => setInst({ maxPerSessie: Number(e.target.value) || 60 })} /></label>
        </div>
        {dagen !== null && dagen > 7 && nogNieuw > 0 && (
          <p className="text-sm text-slate-600 dark:text-slate-400">Nog {nogNieuw} kaarten te starten; om een week voor het examen rond te zijn: ongeveer <b>{Math.ceil(nogNieuw / (dagen - 7))} per dag</b>.</p>
        )}
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={inst.flashcardsInSessie} onChange={(e) => setInst({ flashcardsInSessie: e.target.checked })} /> Vervallen flashcards ook in de dagelijkse sessie</label>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={inst.metTwijfel} onChange={(e) => setInst({ metTwijfel: e.target.checked })} /> Ook feiten die nog te controleren zijn (met gele label)</label>
        <fieldset>
          <legend className="text-sm font-medium">Hoofdstukken in de sessie</legend>
          <div className="mt-1 flex flex-wrap gap-2">
            {HOOFDSTUKKEN.map((h) => {
              const aan = !inst.hoofdstukken || inst.hoofdstukken.includes(h)
              return (
                <label key={h} className="flex items-center gap-1 text-sm" title={H_TITEL[h]}>
                  <input type="checkbox" checked={aan} onChange={() => { const huidig = inst.hoofdstukken ?? HOOFDSTUKKEN; const n = aan ? huidig.filter((x) => x !== h) : [...huidig, h]; setInst({ hoofdstukken: n.length === HOOFDSTUKKEN.length ? null : n }) }} />
                  {h} {H_TITEL[h]}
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
