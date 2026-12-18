// Biologie THK: zolang de vragenbank er niet is, is de dagelijkse sessie lezen: door naar de eerste leerstofsectie die nog niet begrepen is.
import { Navigate } from 'react-router-dom'
import { LEERSTOF } from '../inhoud'
import { useLeesStatus } from '../opslag'

export default function ThkBioSessie() {
  const [gelezen, , klaar] = useLeesStatus()
  if (!klaar) return <p className="text-slate-500">Laden…</p>
  const secties = LEERSTOF.flatMap((h) => h.secties)
  const volgende = secties.find((s) => !gelezen[s.id]?.begrepen) ?? secties[0]
  return <Navigate replace to={`/thk-bio/lezen/${volgende.id}`} />
}
