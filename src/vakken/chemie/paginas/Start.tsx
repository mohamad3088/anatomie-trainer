// Startpagina van Chemie voor tandartsen (1e bachelor tandheelkunde). Fase 1: lezen, grote lijn en de nieuwe
// vraagvorm (antwoord + verantwoording) met drie voorbeeldvragen; de sessie en de vragenbank volgen.
import { useState } from 'react'
import { Link } from 'react-router-dom'
import Icoon from '../../../components/Icoon'
import Inklapbaar from '../../../components/Inklapbaar'
import { VakKop, VakTegels } from '../../../components/VakStart'
import { FUNDAMENTEN, eindcijfer, type OnderdeelId } from '../fundamenten'
import { LEERSTOF } from '../inhoud'
import { KAARTEN } from '../kaarten'
import { dagenTot, useChemInstellingen, useLeesStatus } from '../opslag'

/** Zelfde plaats en vorm als `SessieKaart`, zolang er nog geen dagelijkse sessie is. */
function NogGeenSessie({ verder }: { verder: string }) {
  return (
    <section className="hero" aria-label="Dagelijkse sessie">
      <div className="relative flex flex-col gap-5 p-6 sm:flex-row sm:items-center sm:justify-between sm:p-7">
        <div>
          <p className="kicker">Dagelijkse sessie</p>
          <p className="mt-1 font-display text-2xl font-bold">Nog geen sessie</p>
          <p className="hero-zacht mt-1 max-w-xl text-sm">De vragenbank en de generatoren komen eraan. Lees ondertussen de samenvatting en probeer de nieuwe vraagvorm: antwoord kiezen én verantwoorden.</p>
        </div>
        <div className="flex flex-col gap-2 sm:items-end">
          <Link to={verder} className="hero-knop">Verder lezen<Icoon naam="ArrowRight" size={18} /></Link>
          <Link to="/chem/oefenen" className="hero-zacht text-sm underline underline-offset-4">Probeer de voorbeeldvragen</Link>
        </div>
      </div>
    </section>
  )
}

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
  if (!klaar || !leesKlaar) return <p className="text-slate-500">Laden…</p>

  const secties = LEERSTOF.flatMap((h) => h.secties)
  const begrepen = secties.filter((s) => gelezen[s.id]?.begrepen).length
  const volgende = secties.find((s) => !gelezen[s.id]?.begrepen) ?? secties[0]
  const dagen = dagenTot(inst.examendatum)
  return (
    <div className="space-y-5">
      <VakKop vak="chemie">
        Het chemiedeel van Wetenschappelijke fundamenten (prof. B. Goderis): <b>7 à 8 meerkeuzevragen</b>, en bij elke vraag <b>verantwoord je je antwoord schriftelijk</b>. Je krijgt alleen het periodiek systeem, de bufferformule en de formule voor kookpuntsverhoging.
      </VakKop>

      <NogGeenSessie verder={`/chem/lezen/${volgende.id}`} />

      <VakTegels vak="chemie" />

      <section className="kerncijfers">
        <div className="card"><p className="text-2xl font-bold">{begrepen}/{secties.length}</p><p className="text-xs text-slate-500">secties begrepen (H1–H8)</p></div>
        <div className="card"><p className="text-2xl font-bold">{KAARTEN.length}</p><p className="text-xs text-slate-500">oefenkaarten ({KAARTEN.filter((k) => k.herkomst === 'gen').length} generatoren, {KAARTEN.filter((k) => k.herkomst === 'ex').length} oude examenvragen)</p></div>
        <div className="card"><p className="text-2xl font-bold">{dagen ?? '?'}</p><p className="text-xs text-slate-500">dagen tot examen</p></div>
        <div className="card"><p className="text-2xl font-bold">{inst.examenMinuten}</p><p className="text-xs text-slate-500">minuten voor chemie (examen 3 u voor 3 delen)</p></div>
      </section>

      <Inklapbaar titel="Wetenschappelijke fundamenten: de slaagregel">
        <Slaagregel />
      </Inklapbaar>

      <Inklapbaar titel="Planning en instellingen">
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="text-sm">Examendatum<input type="date" className="input mt-1" value={inst.examendatum} onChange={(e) => setInst({ examendatum: e.target.value })} /></label>
          <label className="text-sm">Tijd voor het chemiedeel (minuten)<input type="number" min={10} max={180} className="input mt-1" value={inst.examenMinuten} onChange={(e) => setInst({ examenMinuten: Math.max(10, Number(e.target.value) || 60) })} /></label>
        </div>
        <p className="text-xs text-slate-500">Standaard 7 januari 2027 en een uur (het hele examen duurt 3 uur voor drie delen).</p>
      </Inklapbaar>
      <p className="text-sm"><Link className="underline" to="/instellingen">Instellingen en back-up van je voortgang</Link></p>
    </div>
  )
}
