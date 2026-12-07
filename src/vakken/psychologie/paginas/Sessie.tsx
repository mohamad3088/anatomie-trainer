import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import SessieRunner, { type Samenvatting } from '../../../components/SessieRunner'
import { useKaarten } from '../../../lib/hooks'
import type { KaartSpec } from '../../../lib/questions'
import { planPsy, usePsyInstellingen, usePsyLogs } from '../opslag'

export default function PsySessie() {
  const { map, klaar } = useKaarten(0, 'psychologie')
  const [inst, , instKlaar] = usePsyInstellingen()
  const boek = usePsyLogs()
  const [res, setRes] = useState<Samenvatting | null>(null)
  // plan één keer vastzetten bij het openen
  const rij = useMemo<KaartSpec[] | null>(() => (klaar && instKlaar && boek ? planPsy(inst, map, boek.verwar).volgorde : null), [klaar, instKlaar, boek])

  if (!rij) return <p>Laden…</p>
  if (res)
    return (
      <div className="card space-y-3 text-center">
        <h1 className="text-2xl font-bold">Sessie klaar 🎉</h1>
        <p>{res.totaal} vragen · {res.juist} juist · {res.fout} fout · {res.nieuw} nieuw · {Math.round(res.ms / 60000)} min</p>
        <div className="flex justify-center gap-2">
          <Link to="/psy" className="btn btn-primary">Terug naar start</Link>
          <Link to="/psy/rapport" className="btn">Rapport</Link>
        </div>
      </div>
    )
  if (!rij.length) return <div className="card">Niets te doen vandaag. <Link to="/psy" className="underline">Terug</Link></div>
  return <SessieRunner specs={rij} modus="sessie" onKlaar={setRes} />
}
