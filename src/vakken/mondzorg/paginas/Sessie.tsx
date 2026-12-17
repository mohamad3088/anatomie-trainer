// Dagelijkse sessie. Fase 2 (skelet): er zijn nog geen vragen; de sessie per concept komt in een latere fase.
import { Link } from 'react-router-dom'
import { PaginaTitel } from '../../../components/Pagina'
import { PMZ_SPECS } from '../kaarten'

export default function PmzSessie() {
  return (
    <div className="space-y-4">
      <PaginaTitel>Dagelijkse sessie</PaginaTitel>
      <div className="card space-y-2">
        <p>{PMZ_SPECS.length ? `${PMZ_SPECS.length} vragen klaar.` : 'Er zijn nog geen oefenvragen voor dit vak.'} Begin intussen met de samenvatting.</p>
        <div className="flex flex-wrap gap-2"><Link className="btn btn-primary" to="/pmz/lezen">Lezen</Link><Link className="btn" to="/pmz/grote-lijn">De grote lijn</Link><Link className="btn" to="/pmz">Terug naar start</Link></div>
      </div>
    </div>
  )
}
