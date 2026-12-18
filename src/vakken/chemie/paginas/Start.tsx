// Startpagina van Chemie voor tandartsen (1e bachelor tandheelkunde): dagelijkse sessie, tegels, kerncijfers,
// examenplanning (naar de examendatum, standaard 7/1/2027) en instellingen.
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import Icoon from '../../../components/Icoon'
import Inklapbaar from '../../../components/Inklapbaar'
import { SessieKaart, VakKop, VakTegels } from '../../../components/VakStart'
import { berekenPlanning } from '../../../lib/planning'
import { FUNDAMENTEN, eindcijfer, type OnderdeelId } from '../fundamenten'
import { LEERSTOF, kort } from '../inhoud'
import { KAARTEN } from '../kaarten'
import { SESSIE_KAARTEN, laadPlan } from '../laad'
import type { ChemPlan } from '../plan'
import { CHEM_HOOFDSTUKKEN } from '../types'
import { dagenTot, useChemInstellingen, useLeesStatus } from '../opslag'

/** Rekenhulp voor de slaagregel van Wetenschappelijke fundamenten (chemie, biologie, biofysica). */
function Slaagregel() {
  const [c, setC] = useState<Record<OnderdeelId, number>>({ chemie: 12, biologie: 12, biofysica: 12 })
  const u = eindcijfer(c)
  return (
    <div className="space-y-3">
      <p className="text-sm text-slate-600 dark:text-slate-400">
        Chemie is één derde van <b>{FUNDAMENTEN.naam}</b>. Eindcijfer = het gemiddelde van de drie delen; wie op een deel minder dan {FUNDAMENTEN.minimumPerOnderdeel}/20 haalt, krijgt hoogstens {FUNDAMENTEN.maximumBijTekort}/20.
      </p>
      <div className="grid grid-cols-3 gap-2 sm:max-w-md">
        {FUNDAMENTEN.onderdelen.map((o) => (
          <label key={o.id} className="text-sm">{o.naam}{!o.vak && <span className="text-xs text-slate-500"> (nog niet in de trainer)</span>}
            <input type="number" min={0} max={20} step={0.5} className="input mt-1" value={c[o.id]} onChange={(e) => setC({ ...c, [o.id]: Math.min(20, Math.max(0, Number(e.target.value) || 0)) })} />
          </label>
        ))}
      </div>
      <p className="text-sm">Eindcijfer: <b className="tabular-nums">{String(u.eindcijfer).replace('.', ',')}/20</b>
        {u.begrensd && <span className="text-amber-700 dark:text-amber-300"> (begrensd: gemiddelde {String(u.gemiddelde).replace('.', ',')}, maar een deel onder {FUNDAMENTEN.minimumPerOnderdeel})</span>}
      </p>
    </div>
  )
}

export default function ChemStart() {
  const [inst, setInst, klaar] = useChemInstellingen()
  const [gelezen, , leesKlaar] = useLeesStatus()
  const [stand, setStand] = useState<{ plan: ChemPlan; gestart: string[] } | null>(null)
  useEffect(() => {
    if (klaar) void laadPlan(inst).then(setStand)
  }, [klaar, inst.nieuwPerDag, inst.maxPerSessie, inst.extraZwak, inst.hoofdstukken])
  if (!klaar || !leesKlaar || !stand) return <p className="text-slate-500">Laden…</p>

  const secties = LEERSTOF.flatMap((h) => h.secties)
  const begrepen = secties.filter((s) => gelezen[s.id]?.begrepen).length
  const volgende = secties.find((s) => !gelezen[s.id]?.begrepen) ?? secties[0]
  const dagen = dagenTot(inst.examendatum)
  const { plan } = stand
  const inSessie = SESSIE_KAARTEN.filter((k) => !inst.hoofdstukken || inst.hoofdstukken.includes(k.hoofdstuk))
  const ids = new Set(inSessie.map((k) => k.id))
  const gestart = stand.gestart.filter((id) => ids.has(id)).length
  const planning = berekenPlanning(inSessie.length, gestart, inst.examendatum || '2027-01-07', inst.startdatum, new Date())
  const totaal = plan.volgorde.length
  return (
    <div className="space-y-5">
      <VakKop vak="chemie">
        Het chemiedeel van Wetenschappelijke fundamenten (prof. B. Goderis): <b>7 à 8 meerkeuzevragen</b>, en bij elke vraag <b>verantwoord je je antwoord schriftelijk</b>. Je krijgt alleen het periodiek systeem, de bufferformule en de formule voor kookpuntsverhoging.
      </VakKop>

      <SessieKaart totaal={totaal} eenheid="vragen" minuten={totaal * 2} herhalen={plan.due.length} nieuw={plan.nieuw.length} zwak={plan.zwak.length + plan.misvatting.length} naar="/chem/sessie"
        leeg={<Link className="underline" to={`/chem/lezen/${volgende.id}`}>Verder lezen: {volgende.titel}</Link>}
        extra={<Link className="underline" to="/chem/oefenen?klassiekers=1"><Icoon naam="Star" size={16} className="inline-block align-[-0.15em]" /> Klassiekers: wat elk jaar terugkomt</Link>} />

      <VakTegels vak="chemie" />

      <section className="kerncijfers">
        <div className="card"><p className="text-2xl font-bold">{gestart}/{inSessie.length}</p><p className="text-xs text-slate-500">kaarten gestart</p></div>
        <div className="card"><p className="text-2xl font-bold">{begrepen}/{secties.length}</p><p className="text-xs text-slate-500">secties begrepen (H1–H8)</p></div>
        <div className="card"><p className="text-2xl font-bold">{KAARTEN.length}</p><p className="text-xs text-slate-500">oefenkaarten ({KAARTEN.filter((k) => k.herkomst === 'gen').length} generatoren, {KAARTEN.filter((k) => k.herkomst === 'ex').length} oude examenvragen)</p></div>
        <div className="card"><p className="text-2xl font-bold">{dagen ?? '?'}</p><p className="text-xs text-slate-500">dagen tot examen</p></div>
        <div className="card"><p className="text-2xl font-bold">{inst.examenMinuten}</p><p className="text-xs text-slate-500">minuten voor chemie (examen 3 u voor 3 delen)</p></div>
      </section>

      <Inklapbaar titel="Wetenschappelijke fundamenten: de slaagregel">
        <Slaagregel />
      </Inklapbaar>

      <Inklapbaar titel="Planning en instellingen">
        <div className="grid gap-3 sm:grid-cols-3">
          <label className="text-sm">Examendatum<input type="date" className="input mt-1" value={inst.examendatum} onChange={(e) => e.target.value && setInst({ examendatum: e.target.value })} /></label>
          <label className="text-sm">Tijd voor het chemiedeel (minuten)<input type="number" min={10} max={180} className="input mt-1" value={inst.examenMinuten} onChange={(e) => setInst({ examenMinuten: Math.max(10, Number(e.target.value) || 60) })} /></label>
          <label className="text-sm">Begin van de planning<input type="date" className="input mt-1" value={inst.startdatum} onChange={(e) => e.target.value && setInst({ startdatum: e.target.value })} /></label>
          <label className="text-sm">Nieuwe kaarten per dag<input type="number" min={0} max={200} className="input mt-1" value={inst.nieuwPerDag} onChange={(e) => setInst({ nieuwPerDag: Math.max(0, Number(e.target.value) || 0) })} /></label>
          <label className="text-sm">Maximum per sessie<input type="number" min={5} max={300} className="input mt-1" value={inst.maxPerSessie} onChange={(e) => setInst({ maxPerSessie: Math.max(5, Number(e.target.value) || 30) })} /></label>
          <label className="text-sm">Extra (zwak en misvattingen)<input type="number" min={0} max={40} className="input mt-1" value={inst.extraZwak} onChange={(e) => setInst({ extraZwak: Math.max(0, Number(e.target.value) || 0) })} /></label>
        </div>
        <p className="text-xs text-slate-500">Standaard 7 januari 2027 en een uur (het hele examen duurt 3 uur voor drie delen): kijk de datum na.</p>
        <p className={planning.opSchema ? 'text-emerald-700 dark:text-emerald-300' : 'text-rose-700 dark:text-rose-300'}>{planning.opSchema ? 'Je zit op schema.' : `Je loopt ${Math.abs(planning.verschil)} kaarten achter op het schema.`}</p>
        <p className="text-sm text-slate-600 dark:text-slate-400">Nog {planning.resterendNieuw} nieuwe kaarten te starten tegen {planning.deadline} (14 dagen voor het examen, zodat elke kaart nog drie keer terugkomt): ongeveer <b>{planning.nodigPerDag} per dag</b>.{planning.nodigPerDag > inst.nieuwPerDag && ' Zet "nieuwe kaarten per dag" minstens zo hoog.'}</p>
        <fieldset>
          <legend className="text-sm font-medium">Hoofdstukken in de sessie</legend>
          <div className="mt-1 flex flex-wrap gap-3">
            {CHEM_HOOFDSTUKKEN.map((h) => {
              const aan = !inst.hoofdstukken || inst.hoofdstukken.includes(h)
              return (
                <label key={h} className="flex items-center gap-1 text-sm">
                  <input type="checkbox" checked={aan} onChange={() => { const huidig = inst.hoofdstukken ?? CHEM_HOOFDSTUKKEN; const n = aan ? huidig.filter((x) => x !== h) : [...huidig, h]; setInst({ hoofdstukken: n.length === CHEM_HOOFDSTUKKEN.length ? null : n }) }} />
                  {kort(h)}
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
