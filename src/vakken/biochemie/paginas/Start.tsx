import { useMemo } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import Inklapbaar from '../../../components/Inklapbaar'
import { useKaarten } from '../../../lib/hooks'
import { berekenPlanning } from '../../../lib/planning'
import { schatMinuten } from '../../../lib/sessie'
import { BIO_SPECS } from '../kaarten'
import { LEERHOOFDSTUKKEN, bcCode } from '../inhoud'
import { aantalGeleerd, planBio, useBioInstellingen, useLeesStatus } from '../opslag'

export default function BioStart() {
  const nav = useNavigate()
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
      <header>
        <h1 className="text-2xl font-bold">Biochemie en moleculaire biologie</h1>
        <p className="text-slate-600 dark:text-slate-400">Lezen, begrijpen, oefenen en het examen nabootsen.</p>
      </header>

      <section className="card space-y-3 text-center">
        {totaal ? (
          <>
            <p className="text-5xl font-bold">{totaal}</p>
            <p>kaarten · ongeveer <b>{schatMinuten(totaal)} min</b></p>
            <p className="text-sm text-slate-600 dark:text-slate-400">{plan.due.length} te herhalen · {plan.nieuw.length} nieuw · {plan.zwak.length} zwakke punten</p>
            <button className="btn btn-primary !px-10 !py-3 text-lg" onClick={() => nav('/bio/sessie')}>Start dagelijkse sessie</button>
          </>
        ) : (
          <>
            <p className="text-xl font-semibold">Voor vandaag is alles gedaan 🎉</p>
            {inst.alleenGelezen && <p className="text-sm text-slate-500">Nieuwe kaarten komen pas na het lezen van een sectie.</p>}
          </>
        )}
        <p className="text-sm"><Link className="underline" to="/bio/sessie?vak=alles">Gemengde sessie: anatomie én biochemie</Link></p>
      </section>

      <section className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          ['/bio/lezen', '📖', 'Lezen'],
          ['/bio/videos', '▶️', "Video's"],
          ['/bio/oefenen', '🎯', 'Oefenen'],
          ['/bio/examen', '📝', 'Examen'],
          ['/bio/reken', '🧮', 'Rekentrainer'],
          ['/bio/paden', '🔁', 'Padkaarten'],
          ['/bio/rapport', '📊', 'Rapport'],
        ].map(([to, icoon, naam]) => (
          <Link key={to} to={to} className="card text-center hover:border-teal-500">
            <span className="block text-2xl">{icoon}</span>
            <span className="text-sm font-medium">{naam}</span>
          </Link>
        ))}
      </section>

      <section className="grid grid-cols-3 gap-3 text-center">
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
