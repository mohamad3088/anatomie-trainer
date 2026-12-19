// Instellingen, leesvoortgang en notities in de bestaande tabel `kv` (sleutels "bloed:*"); geen schemawijziging.
import { useEffect, useState } from 'react'
import { db } from '../../lib/db'

export type BloedInstellingen = {
  /** leeg tot de gebruiker de datum invult (januari 2027): dan geen aftelling */
  examendatum: string
  startdatum: string
  /** nieuwe kaarten per dag (vanaf fase 4) */
  nieuwPerDag: number
  /** vragen per sessie (vanaf fase 4) */
  maxPerSessie: number
  /** nieuwe trainerconcepten per dag */
  conceptenPerDag: number
  /** duur van het proefexamen in minuten (schatting, instelbaar) */
  examenMinuten: number
  /** giscorrectie van het proefexamen (schatting, instelbaar) */
  gis: { juist: number; fout: number; blanco: number }
  lettergrootte: number
}

export const BLOED_STANDAARD: BloedInstellingen = {
  examendatum: '',
  startdatum: new Date().toISOString().slice(0, 10),
  nieuwPerDag: 10,
  maxPerSessie: 40,
  conceptenPerDag: 4,
  examenMinuten: 180,
  gis: { juist: 1, fout: -1 / 3, blanco: 0 },
  lettergrootte: 16,
}

export const SLEUTEL = { instellingen: 'bloed:instellingen', gelezen: 'bloed:gelezen', notities: 'bloed:notities', examen: 'bloed:examen' } as const

export type LeesStatus = Record<string, { gelezen?: number; begrepen?: number }>
export type Notities = Record<string, { tekst?: string; gemarkeerd?: boolean }>

/** Dagen tot het examen (nooit negatief); null zonder datum. */
export function dagenTot(examendatum: string, nu = new Date()): number | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(examendatum)) return null
  const [j, m, d] = examendatum.split('-').map(Number)
  const vandaag = new Date(nu.getFullYear(), nu.getMonth(), nu.getDate())
  return Math.max(0, Math.round((new Date(j, m - 1, d).getTime() - vandaag.getTime()) / 86_400_000))
}

function useKv<T extends object>(sleutel: string, standaard: T): [T, (deel: Partial<T>) => void, boolean] {
  const [waarde, setWaarde] = useState<T>(standaard)
  const [klaar, setKlaar] = useState(false)
  useEffect(() => {
    db.kv.get(sleutel).then((r) => {
      if (r) setWaarde({ ...standaard, ...(r.value as T) })
      setKlaar(true)
    })
  }, [sleutel])
  const bewaar = (deel: Partial<T>) => {
    setWaarde((oud) => {
      const nieuw = { ...oud, ...deel }
      void db.kv.put({ key: sleutel, value: nieuw })
      return nieuw
    })
  }
  return [waarde, bewaar, klaar]
}

export const useBloedInstellingen = () => useKv<BloedInstellingen>(SLEUTEL.instellingen, BLOED_STANDAARD)
export const useLeesStatus = () => useKv<LeesStatus>(SLEUTEL.gelezen, {})
export const useNotities = () => useKv<Notities>(SLEUTEL.notities, {})
