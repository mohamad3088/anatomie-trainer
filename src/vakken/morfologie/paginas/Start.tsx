// Startpagina van Morfologie der tanden: VakKop, SessieKaart, VakTegels, kerncijfers en de examendatum (kv morf:instellingen).
// Fase 1: er zijn nog geen kaarten; de sessiekaart zegt dat en verwijst naar Lezen.
import { Link } from 'react-router-dom'
import Inklapbaar from '../../../components/Inklapbaar'
import { SessieKaart, VakKop, VakTegels } from '../../../components/VakStart'
import { INHOUD, ONTBREEKT } from '../inhoud'
import { dagenTot, useLeesStatus, useMorfInstellingen } from '../opslag'
import { HOOFDSTUKKEN } from '../samenvatting'

export default function MorfStart() {
  const [inst, setInst, klaar] = useMorfInstellingen()
  const [gelezen] = useLeesStatus()
  if (!klaar) return <p>Laden…</p>
  const secties = HOOFDSTUKKEN.flatMap((h) => h.secties)
  const begrepen = secties.filter((s) => gelezen[s.id]?.begrepen).length
  const dagen = dagenTot(inst.examendatum)
  const types = INHOUD.tanden.filter((t) => !t.kort).length
  return (
    <div className="space-y-5">
      <VakKop vak="morfologie">
        Schriftelijk examen in januari: 18 meerkeuzevragen met giscorrectie (12/20) en twee open vragen met tekeningen (elk 4/20). Herkennen, kenmerken en uitzonderingen, doorbraaktijden en leeftijd, en tanden tekenen in kaders.
      </VakKop>

      <SessieKaart totaal={0} minuten={0} herhalen={0} nieuw={0} zwak={0} naar="/morf"
        leeg={<>Er zijn nog geen oefenkaarten: die komen er binnenkort. Begin met <Link to="/morf/lezen">lezen</Link>.</>} />

      <VakTegels vak="morfologie" />

      <section className="kerncijfers">
        <div className="card"><p className="text-2xl font-bold">{begrepen}</p><p className="text-xs text-slate-500">van {secties.length} stukken begrepen</p></div>
        <div className="card"><p className="text-2xl font-bold">{types || 24}</p><p className="text-xs text-slate-500">tandtypes om te herkennen</p></div>
        <div className="card"><p className="text-2xl font-bold">{dagen ?? '?'}</p><p className="text-xs text-slate-500">dagen tot het examen</p></div>
      </section>

      <Inklapbaar titel="Planning en instellingen">
        <div className="grid gap-3 sm:grid-cols-3">
          <label className="text-sm">Examendatum<input type="date" className="input mt-1" value={inst.examendatum} onChange={(e) => setInst({ examendatum: e.target.value })} /></label>
        </div>
        <p className="text-sm text-slate-600 dark:text-slate-400">Zolang je geen datum invult, telt de site niet af.</p>
        {ONTBREEKT.length > 0 && import.meta.env.DEV && <p className="text-xs text-slate-500">Nog niet aanwezig (wordt geschreven): {ONTBREEKT.map((n) => `${n}.json`).join(', ')}.</p>}
      </Inklapbaar>
      <p className="text-sm"><Link className="underline" to="/instellingen">Instellingen en back-up van je voortgang</Link></p>
    </div>
  )
}
