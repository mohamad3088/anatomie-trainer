import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import SessieRunner, { type Samenvatting } from '../../../components/SessieRunner'
import { useKaarten } from '../../../lib/hooks'
import type { KaartSpec } from '../../../lib/questions'
import { planAdem, useAdemInstellingen } from '../opslag'

export default function AdemSessie() {
  const { map, klaar } = useKaarten(0, 'adem')
  const [inst, , instKlaar] = useAdemInstellingen()
  const [res, setRes] = useState<Samenvatting | null>(null)
  // plan één keer vastzetten bij het openen
  const rij = useMemo<KaartSpec[] | null>(() => (klaar && instKlaar ? planAdem(inst, map).volgorde : null), [klaar, instKlaar])

  if (!rij) return <p>Laden…</p>
  if (res)
    return (
      <div className="card space-y-3 text-center">
        <h1 className="text-2xl font-bold">Sessie klaar 🎉</h1>
        <p>{res.totaal} vragen · {res.juist} juist · {res.fout} fout · {res.nieuw} nieuw · {Math.round(res.ms / 60000)} min</p>
        <div className="flex justify-center gap-2">
          <Link to="/adem" className="btn btn-primary">Terug naar start</Link>
          <Link to="/adem/rapport" className="btn">Rapport</Link>
        </div>
      </div>
    )
  if (!rij.length) return <div className="card">Niets te doen vandaag. <Link to="/adem" className="underline">Terug</Link></div>
  return <SessieRunner specs={rij} modus="sessie" onKlaar={setRes} />
}
