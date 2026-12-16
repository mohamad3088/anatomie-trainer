import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import Inklapbaar from '../../../components/Inklapbaar'
import { SessieKaart, VakKop, VakTegels } from '../../../components/VakStart'
import { useKaarten } from '../../../lib/hooks'
import { berekenPlanning } from '../../../lib/planning'
import { schatMinuten } from '../../../lib/sessie'
import { BIO_SPECS } from '../kaarten'
import { LEERHOOFDSTUKKEN, bcCode } from '../inhoud'
import { aantalGeleerd, planBio, useBioInstellingen, useLeesStatus } from '../opslag'

export default function BioStart() {
  const { kaarten, map, klaar } = useKaarten(0, 'biochemie')
  const [inst, setInst, instKlaar] = useBioInstellingen()
  const [gelezen, , leesKlaar] = useLeesStatus()
  const plan = useMemo(() => (klaar && instKlaar && leesKlaar ? planBio(inst, map, gelezen) : null), [klaar, instKlaar, leesKlaar, kaarten, inst, gelezen])

  const alle = BIO_SPECS.filter((s) => s.fsrs && (!inst.hoofdstukken || inst.hoofdstukken.includes(s.hoofdstuk)))
  const ids = new Set(alle.map((s) => s.id))
  const gestart = kaarten.filter((k) => ids.has(k.id)).length
  const planning = berekenPlanning(alle.length, gestart, inst.examendatum, inst.startdatum, new Date())
  const drie = kaarten.filter((k) => k.reps >= 3).length

  if (!plan) return <p>Laden…</p>
  const totaal = plan.volgorde.length
  return (
    <div className="space-y-5">
      <VakKop vak="biochemie" titel="Biochemie en moleculaire biologie">Lezen, begrijpen, oefenen en het examen nabootsen.</VakKop>

      <SessieKaart totaal={totaal} eenheid="kaarten" minuten={schatMinuten(totaal)} herhalen={plan.due.length} nieuw={plan.nieuw.length} zwak={plan.zwak.length} naar="/bio/sessie" leeg={inst.alleenGelezen ? 'Nieuwe kaarten komen pas na het lezen van een sectie.' : undefined} extra={<Link className="underline" to="/bio/sessie?vak=alles">Gemengde sessie: anatomie én biochemie</Link>} />

      <VakTegels vak="biochemie" />

      <section className="kerncijfers">
        <div className="card"><p className="text-2xl font-bold">{gestart}</p><p className="text-xs text-slate-500">gestart van {alle.length}</p></div>
        <div className="card"><p className="text-2xl font-bold">{aantalGeleerd(kaarten)}</p><p className="text-xs text-slate-500">in lange termijn</p></div>
        <div className="card"><p className="text-2xl font-bold">{planning.dagenTotExamen}</p><p className="text-xs text-slate-500">dagen tot examen</p></div>
      </section>

      <Inklapbaar titel="Planning en instellingen">
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="text-sm">Examendatum biochemie<input type="date" className="input mt-1" value={inst.examendatum} onChange={(e) => e.target.value && setInst({ examendatum: e.target.value })} /></label>
          <label className="text-sm">Nieuwe kaarten per dag<input type="number" min={0} max={300} className="input mt-1" value={inst.nieuwPerDag} onChange={(e) => setInst({ nieuwPerDag: Number(e.target.value) || 0 })} /></label>
        </div>
        <p className="text-xs text-slate-500">Kijk de examendatum na: de standaardwaarde is een schatting.</p>
        <p className={planning.opSchema ? 'text-emerald-600' : 'text-rose-600'}>{planning.opSchema ? '✓ Je zit op schema' : `✗ Je loopt ${Math.abs(planning.verschil)} kaarten achter`}</p>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          Om alles minstens drie keer te herhalen moet elke kaart gestart zijn tegen {planning.deadline}: nog {planning.resterendNieuw} nieuwe, ongeveer <b>{planning.nodigPerDag} per dag</b>. Al {drie} kaarten ≥ 3× herhaald.
        </p>
        {planning.nodigPerDag > inst.nieuwPerDag && <p className="text-sm text-amber-600">Te veel? Beperk hieronder de hoofdstukken, of verhoog het aantal per dag.</p>}
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={inst.alleenGelezen} onChange={(e) => setInst({ alleenGelezen: e.target.checked })} />Nieuwe kaarten pas na het lezen van de sectie</label>
        <fieldset>
          <legend className="text-sm font-medium">Hoofdstukken in de sessie</legend>
          <div className="mt-1 flex flex-wrap gap-2">
            {LEERHOOFDSTUKKEN.map((h) => {
              const code = bcCode(h.id)
              const alleCodes = LEERHOOFDSTUKKEN.map((x) => bcCode(x.id))
              const aan = !inst.hoofdstukken || inst.hoofdstukken.includes(code)
              return (
                <label key={h.id} className="flex items-center gap-1 text-sm" title={h.titel}>
                  <input
                    type="checkbox"
                    checked={aan}
                    onChange={() => {
                      const huidig = inst.hoofdstukken ?? alleCodes
                      const n = aan ? huidig.filter((x) => x !== code) : [...huidig, code]
                      setInst({ hoofdstukken: n.length === alleCodes.length ? null : n })
                    }}
                  />
                  {h.id}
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
