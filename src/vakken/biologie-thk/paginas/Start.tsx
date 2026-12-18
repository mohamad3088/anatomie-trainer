// Biologie THK — startpagina: VakKop, SessieKaart, VakTegels (uit register.ts), kerncijfers en instellingen.
// Tot de sessie per concept er is (fase 4), is de dagelijkse sessie lezen (de volgende secties die nog niet begrepen zijn).
import { Link } from 'react-router-dom'
import Inklapbaar from '../../../components/Inklapbaar'
import { SessieKaart, VakKop, VakTegels } from '../../../components/VakStart'
import { parseDatum } from '../../../lib/planning'
import type { Vak } from '../../../lib/vakken'
import { LEERSTOF } from '../inhoud'
import { useLeesStatus, useThkBioInstellingen } from '../opslag'
import { OUD } from '../bank'
import { BRONNEN } from '../opgaven'

export const THKBIO: Vak = 'biologie-thk'
/** secties per dag in de leessessie */
export const LEES_PER_DAG = 5

export default function ThkBioStart() {
  const [inst, setInst, instKlaar] = useThkBioInstellingen()
  const [gelezen, , leesKlaar] = useLeesStatus()
  if (!instKlaar || !leesKlaar) return <p>Laden…</p>
  const secties = LEERSTOF.flatMap((h) => h.secties)
  const begrepen = secties.filter((s) => gelezen[s.id]?.begrepen).length
  const vandaag = Math.min(LEES_PER_DAG, secties.length - begrepen)
  const datum = inst.examendatum ? parseDatum(inst.examendatum) : null
  const dagen = datum ? Math.max(0, Math.ceil((datum.getTime() - Date.now()) / 86_400_000)) : null
  return (
    <div className="space-y-5">
      <VakKop vak={THKBIO}>Prof. E. Seuntjens. Meerkeuzevragen, vaak met een figuur of grafiek: gevolgen voorspellen, begrippen en experimenten. De fysiologie (H4–H9) is ongeveer de helft.</VakKop>

      <SessieKaart totaal={vandaag} eenheid="secties lezen" minuten={vandaag * 6} herhalen={0} nieuw={vandaag} zwak={0} naar="/thk-bio/sessie"
        leeg="Je hebt alle secties als begrepen gemarkeerd."
        extra={<>De dagelijkse vragensessie (herhaling per concept) komt in een volgende fase. Tot dan: <Link to="/thk-bio/oefenen">oefenen</Link>, de <Link to="/thk-bio/oud">oude vragen</Link> of de <Link to="/thk-bio/begrippen">begrippen</Link>.</>} />

      <VakTegels vak={THKBIO} />

      <section className="kerncijfers">
        <div className="card"><p className="text-2xl font-bold">{begrepen}</p><p className="text-xs text-slate-500">van {secties.length} secties begrepen</p></div>
        <div className="card"><p className="text-2xl font-bold">{BRONNEN.length}</p><p className="text-xs text-slate-500">oefenvragen, waarvan {OUD.length} oude</p></div>
        <div className="card"><p className="text-2xl font-bold">{dagen ?? '?'}</p><p className="text-xs text-slate-500">dagen tot examen</p></div>
      </section>

      <Inklapbaar titel="Planning en instellingen">
        <label className="block max-w-xs text-sm">Examendatum<input type="date" className="input mt-1" value={inst.examendatum} onChange={(e) => setInst({ examendatum: e.target.value })} /></label>
      </Inklapbaar>
      <p className="text-sm"><Link className="underline" to="/instellingen">Instellingen en back-up van je voortgang</Link></p>
    </div>
  )
}
