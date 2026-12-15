// Start een reeks kaarten met de gedeelde SessieRunner en toont daarna de uitslag.
import { useState } from 'react'
import SessieRunner, { type Samenvatting, type SessieModus } from '../../../components/SessieRunner'
import type { KaartSpec, MaakOpties } from '../../../lib/questions'

export default function Reeks({ specs, modus = 'oefenen', maakOpties, onStop, titel }: { specs: KaartSpec[]; modus?: SessieModus; maakOpties?: MaakOpties; onStop: (res?: Samenvatting) => void; titel?: string }) {
  const [res, setRes] = useState<Samenvatting | null>(null)
  if (res)
    return (
      <div className="card space-y-3">
        <h2 className="text-lg font-semibold">{titel ?? 'Reeks'} klaar</h2>
        <p>{res.juist} van {res.totaal} juist{res.bijna ? `, ${res.bijna} bijna` : ''}.</p>
        <button className="btn btn-primary" onClick={() => onStop(res)}>Terug</button>
      </div>
    )
  return (
    <div className="space-y-3">
      <button className="btn !py-1 text-sm" onClick={() => onStop()}>← Stoppen</button>
      <SessieRunner specs={specs} modus={modus} maakOpties={maakOpties} onKlaar={setRes} />
    </div>
  )
}
