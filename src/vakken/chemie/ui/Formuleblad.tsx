// Het formuleblad van het examen chemie: ALLEEN het periodiek systeem, de bufferformule en de formule voor de
// kookpuntsverhoging (H0/Z1 van de samenvatting). Het PSE is de eigen tekening uit ui/struct.
import Formule from '../../celbiologie/ui/Formule'
import { FORMULES } from '../bank'
import PSE from './struct/PSE'

export const EXAMENFORMULES = FORMULES.filter((f) => f.opExamen)

export default function Formuleblad() {
  return (
    <section className="space-y-3 rounded-xl border border-slate-200 bg-white p-3 dark:border-slate-700 dark:bg-slate-900" aria-label="Formuleblad">
      <p className="kicker">Formuleblad (wat je op het examen krijgt)</p>
      <PSE data={{ perioden: 6 }} />
      <p className="text-xs text-slate-500 dark:text-slate-400">Op het echte blad staan ook de relatieve atoommassa’s.</p>
      <div className="grid gap-2 sm:grid-cols-2">
        {EXAMENFORMULES.map((f) => (
          <div key={f.id} className="overflow-x-auto rounded-lg bg-slate-50 px-3 py-2 dark:bg-slate-800/60">
            <p className="text-sm font-semibold">{f.naam}</p>
            <Formule tex={f.latex} blok />
          </div>
        ))}
      </div>
    </section>
  )
}
