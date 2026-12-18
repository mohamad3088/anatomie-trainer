// Biologie THK: nette lege staat voor pagina's die in een volgende fase komen (Oefenen, Proefexamen, Oude vragen, Rapport).
import { Link } from 'react-router-dom'
import Icoon from '../../../components/Icoon'
import { PaginaTitel } from '../../../components/Pagina'

export default function Binnenkort({ titel, wat }: { titel: string; wat: string }) {
  return (
    <div className="space-y-4">
      <PaginaTitel>{titel}</PaginaTitel>
      <section className="card flex items-start gap-4">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400"><Icoon naam="Timer" size={22} /></span>
        <div className="space-y-2">
          <p className="font-semibold">Komt binnenkort</p>
          <p className="text-sm text-slate-600 dark:text-slate-400">{wat}</p>
          <div className="flex flex-wrap gap-2 pt-1">
            <Link className="btn btn-primary" to="/thk-bio/lezen">Naar Lezen</Link>
            <Link className="btn" to="/thk-bio/vergelijken">Vergelijken</Link>
            <Link className="btn" to="/thk-bio/lezen/btz2-deel-a-oude-examens">Oude examenvragen met uitleg</Link>
          </div>
        </div>
      </section>
    </div>
  )
}
