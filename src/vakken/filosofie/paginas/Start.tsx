// Startpagina van Filosofie (ATHF, 1e bachelor tandheelkunde). Fase 3a: nog geen dagelijkse sessie; de kaart leidt naar Oefenen.
import { Link } from 'react-router-dom'
import Icoon from '../../../components/Icoon'
import Inklapbaar from '../../../components/Inklapbaar'
import { VakKop, VakTegels } from '../../../components/VakStart'
import { LEERSTOF } from '../inhoud'
import { dagenTot, useFiloInstellingen, useLeesStatus } from '../opslag'

/** Zelfde plaats en vorm als `SessieKaart`, zolang er nog geen sessie is. */
function NogGeenSessie({ verder }: { verder: string }) {
  return (
    <section className="hero" aria-label="Dagelijkse sessie">
      <div className="relative flex flex-col gap-5 p-6 sm:flex-row sm:items-center sm:justify-between sm:p-7">
        <div>
          <p className="kicker">Dagelijkse sessie</p>
          <p className="mt-1 font-display text-2xl font-bold">Nog geen sessie</p>
          <p className="hero-zacht mt-1 max-w-xl text-sm">De dagelijkse sessie komt eraan. Tot dan: oefen invulvragen en stellingen per hoofdstuk, of <Link className="underline" to={verder}>lees verder</Link> in de samenvatting.</p>
        </div>
        <Link to="/filo/oefenen" className="hero-knop">Oefenen<Icoon naam="ArrowRight" size={18} /></Link>
      </div>
    </section>
  )
}

export default function FiloStart() {
  const [inst, setInst, klaar] = useFiloInstellingen()
  const [gelezen, , leesKlaar] = useLeesStatus()
  if (!klaar || !leesKlaar) return <p className="text-slate-500">Laden…</p>

  const secties = LEERSTOF.flatMap((h) => h.secties)
  const begrepen = secties.filter((s) => gelezen[s.id]?.begrepen).length
  const volgende = secties.find((s) => !gelezen[s.id]?.begrepen) ?? secties[0]
  const dagen = dagenTot(inst.examendatum)
  return (
    <div className="space-y-5">
      <VakKop vak="filosofie">
        Wetenschapsfilosofie en filosofie van de zorg. Schriftelijk examen met open vragen op 20: <b>6 invulvragen</b>, <b>3 essayvragen</b> (8 punten, in volzinnen) en <b>6 stellingen</b> (juist of fout, altijd met de reden).
      </VakKop>

      <NogGeenSessie verder={`/filo/lezen/${volgende.id}`} />

      <VakTegels vak="filosofie" />

      <section className="kerncijfers">
        <div className="card"><p className="text-2xl font-bold">{begrepen}/{secties.length}</p><p className="text-xs text-slate-500">secties begrepen (H1–H11)</p></div>
        <div className="card"><p className="text-2xl font-bold">{LEERSTOF.length}</p><p className="text-xs text-slate-500">hoofdstukken</p></div>
        <div className="card"><p className="text-2xl font-bold">{dagen ?? '?'}</p><p className="text-xs text-slate-500">dagen tot examen</p></div>
        <div className="card"><p className="text-2xl font-bold">{inst.examenMinuten ?? '?'}</p><p className="text-xs text-slate-500">minuten examen</p></div>
      </section>

      <Inklapbaar titel="Planning en instellingen">
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="text-sm">Examendatum<input type="date" className="input mt-1" value={inst.examendatum} onChange={(e) => setInst({ examendatum: e.target.value })} /></label>
          <label className="text-sm">Examenduur (minuten)<input type="number" min={10} max={600} placeholder="niet gekend" className="input mt-1" value={inst.examenMinuten ?? ''} onChange={(e) => setInst({ examenMinuten: e.target.value === '' ? null : Math.max(10, Number(e.target.value) || 0) })} /></label>
        </div>
        <p className="text-xs text-slate-500">Datum en duur van het examen zijn nog niet gekend: vul ze in zodra ze vastliggen.</p>
      </Inklapbaar>
      <p className="text-sm"><Link className="underline" to="/instellingen">Instellingen en back-up van je voortgang</Link></p>
    </div>
  )
}
