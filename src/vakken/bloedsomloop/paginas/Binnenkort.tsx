// Fase 1: Oefenen, Proefexamen en Rapport bestaan al in de vaste indeling, maar hun inhoud komt in een volgende fase.
import { Link } from 'react-router-dom'
import Icoon from '../../../components/Icoon'
import { PaginaTitel } from '../../../components/Pagina'
import { ANALYSE, OEFENVRAGEN } from '../inhoud'

const TEKST = {
  oefenen: { titel: 'Oefenen', uitleg: 'De vragenbank per hoofdstuk en de trainers (ECG, hartcyclus en PV-lus, functiecurves, biofysica rekenen, pijltjes, hemostase, vaatboom) komen hier.' },
  examen: { titel: 'Proefexamen', uitleg: 'Het proefexamen (meerkeuze met beeldvragen en drie open vragen, met timer en rapport per vraag) komt hier.' },
  rapport: { titel: 'Rapport', uitleg: 'Je voortgang per hoofdstuk en vaardigheid, wat je steeds vergeet en een voorspelde score komen hier, zodra je oefent.' },
} as const

export default function Binnenkort({ soort }: { soort: keyof typeof TEKST }) {
  const t = TEKST[soort]
  return (
    <div className="space-y-4">
      <PaginaTitel>{t.titel}</PaginaTitel>
      <section className="card space-y-3">
        <p className="flex items-center gap-2 font-semibold"><Icoon naam="Timer" size={18} />Nog in opbouw</p>
        <p className="text-sm text-slate-600 dark:text-slate-400">{t.uitleg}</p>
        <div className="flex flex-wrap gap-2 text-sm">
          <Link className="btn btn-primary" to="/bloed/lezen"><Icoon naam="BookOpen" size={16} />Naar Lezen</Link>
          <Link className="btn" to={`/bloed/lezen/${OEFENVRAGEN.secties[0]?.id}`}><Icoon naam="MessageSquareText" size={16} />Oude examenvragen met uitwerking</Link>
          <Link className="btn" to={ANALYSE}><Icoon naam="ChartColumn" size={16} />Oud examen analyse</Link>
        </div>
      </section>
    </div>
  )
}
