// Startpagina: VakKop, SessieKaart, VakTegels (uit register.ts), kerncijfers en instellingen.
// Fase 1: nog geen vragen; de sessiekaart wijst naar Lezen en de kerncijfers tellen de leesvoortgang.
import { Link } from 'react-router-dom'
import Icoon from '../../../components/Icoon'
import Inklapbaar from '../../../components/Inklapbaar'
import { SessieKaart, VakKop, VakTegels } from '../../../components/VakStart'
import type { Vak } from '../../../lib/vakken'
import { ANALYSE, FORMULES, HOOFDSTUK_VAN_SECTIE, LEERSTOF, OEFENVRAGEN, kort, leesbaar } from '../inhoud'
import { dagenTot, useBloedInstellingen, useLeesStatus } from '../opslag'

/** Het vak-id. */
export const BLOED: Vak = 'bloedsomloop'

export default function BloedStart() {
  const [inst, setInst, instKlaar] = useBloedInstellingen()
  const [gelezen, , leesKlaar] = useLeesStatus()
  if (!instKlaar || !leesKlaar) return <p>Laden…</p>

  const secties = LEERSTOF.flatMap(leesbaar)
  const nGelezen = secties.filter((s) => gelezen[s.id]?.gelezen || gelezen[s.id]?.begrepen).length
  const nBegrepen = secties.filter((s) => gelezen[s.id]?.begrepen).length
  const dagen = dagenTot(inst.examendatum)
  const volgende = secties.find((s) => !gelezen[s.id]?.begrepen) ?? secties[0]
  const jaren = OEFENVRAGEN.secties.filter((s) => s.niveau === 3).length
  return (
    <div className="space-y-5">
      <VakKop vak={BLOED}>
        Schriftelijk examen over de vier delen (fysiologie, biofysica, morfologie, bloed en hemostase): meerkeuzevragen, vaak in casussen, afbeeldingsvragen (ECG, Wiggers-diagram of PV-lus, foto van een hart) en open vragen, meestal één per docent. Het formularium biofysica is toegelaten.
      </VakKop>

      <SessieKaart totaal={0} minuten={0} herhalen={0} nieuw={0} zwak={0} naar="/bloed" leegTitel="Begin met lezen" leegIcoon="BookOpen"
        leeg={<>De dagelijkse sessie komt er met de vragen en trainers. Lees intussen verder: <Link className="underline" to={`/bloed/lezen/${volgende.id}`}>{kort(HOOFDSTUK_VAN_SECTIE.get(volgende.id) ?? '')} · {volgende.titel}</Link>.</>} />

      <VakTegels vak={BLOED} />

      <section className="kerncijfers">
        <div className="card"><p className="text-2xl font-bold">{nGelezen}</p><p className="text-xs text-slate-500">van {secties.length} secties gelezen ({nBegrepen} begrepen)</p></div>
        <div className="card"><p className="text-2xl font-bold">{FORMULES.length}</p><p className="text-xs text-slate-500">formules in de samenvatting · oude examens van {jaren} academiejaren uitgewerkt</p></div>
        <div className="card"><p className="text-2xl font-bold">{dagen ?? '?'}</p><p className="text-xs text-slate-500">{dagen === null ? 'examendatum nog niet ingevuld' : 'dagen tot het examen'}</p></div>
      </section>

      <p className="flex flex-wrap gap-2 text-sm">
        <Link className="btn" to={`/bloed/lezen/${OEFENVRAGEN.secties[0]?.id}`}><Icoon naam="MessageSquareText" size={16} />Oude examenvragen met uitwerking</Link>
        <Link className="btn" to={ANALYSE}><Icoon naam="ChartColumn" size={16} />Oud examen analyse: wat komt terug?</Link>
      </p>

      <Inklapbaar titel="Planning en instellingen">
        <label className="block max-w-xs text-sm">Examendatum<input type="date" className="input mt-1" value={inst.examendatum} onChange={(e) => setInst({ examendatum: e.target.value })} /></label>
        <p className="text-xs text-slate-500 dark:text-slate-400">De datum staat leeg tot je ze invult (januari 2027).</p>
        {dagen !== null && dagen > 7 && nGelezen < secties.length && (
          <p className="text-sm text-slate-600 dark:text-slate-400">Nog {secties.length - nGelezen} secties te lezen; om een week voor het examen rond te zijn: ongeveer <b>{Math.ceil((secties.length - nGelezen) / (dagen - 7))} per dag</b>.</p>
        )}
      </Inklapbaar>
      <p className="text-sm"><Link className="underline" to="/instellingen">Instellingen en back-up van je voortgang</Link></p>
    </div>
  )
}
