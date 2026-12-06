import { useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import SessieRunner, { type Samenvatting } from '../../../components/SessieRunner'
import { useApp } from '../../../state'
import { useKaarten, vandaagStart } from '../../../lib/hooks'
import { interleave, planSessie } from '../../../lib/sessie'
import type { KaartSpec } from '../../../lib/questions'
import { planBio, useBioInstellingen, useLeesStatus } from '../opslag'

/** Dagelijkse sessie biochemie; met ?vak=alles worden anatomie en biochemie gemengd. */
export default function BioSessie() {
  const [params] = useSearchParams()
  const alles = params.get('vak') === 'alles'
  const { specs, inst } = useApp()
  const bio = useKaarten(0, 'biochemie')
  const anatomie = useKaarten(0, 'anatomie')
  const [bioInst, , instKlaar] = useBioInstellingen()
  const [gelezen, , leesKlaar] = useLeesStatus()
  const [res, setRes] = useState<Samenvatting | null>(null)
  const klaar = bio.klaar && anatomie.klaar && instKlaar && leesKlaar

  // plan één keer vastzetten bij het openen
  const rij = useMemo<KaartSpec[] | null>(() => {
    if (!klaar) return null
    const b = planBio(bioInst, bio.map, gelezen).volgorde
    if (!alles) return b
    const a = planSessie({
      specs,
      kaarten: anatomie.map,
      now: new Date(),
      nieuwPerDag: inst.nieuwPerDag,
      nieuwVandaagGedaan: anatomie.kaarten.filter((k) => k.eersteKeer >= vandaagStart()).length,
      maxPerSessie: inst.maxPerSessie,
      extraZwak: inst.extraZwak,
      hoofdstukken: inst.hoofdstukken,
    }).volgorde
    return interleave([...a, ...b])
  }, [klaar, alles])

  if (!rij) return <p>Laden…</p>
  if (res)
    return (
      <div className="card space-y-3 text-center">
        <h1 className="text-2xl font-bold">Sessie klaar 🎉</h1>
        <p>{res.totaal} kaarten · {res.juist} juist · {res.bijna} bijna · {res.fout} fout · {res.nieuw} nieuw · {Math.round(res.ms / 60000)} min</p>
        <div className="flex justify-center gap-2">
          <Link to="/bio" className="btn btn-primary">Terug naar start</Link>
          <Link to="/bio/rapport" className="btn">Rapport</Link>
        </div>
      </div>
    )
  if (!rij.length) return <div className="card">Niets te doen vandaag. <Link to="/bio" className="underline">Terug</Link></div>
  return <SessieRunner specs={rij} modus="sessie" onKlaar={setRes} />
}
