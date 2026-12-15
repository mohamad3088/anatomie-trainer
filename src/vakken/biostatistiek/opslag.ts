// Instellingen, leesvoortgang en notities in de bestaande tabel `kv` (sleutels "biostat:*"); geen schemawijziging.
import { useEffect, useState } from 'react'
import { db } from '../../lib/db'

export type BiostatInstellingen = {
  /** leeg zolang de datum niet ingevuld is: dan is er geen aftelling */
  examendatum: string
  startdatum: string
  /** nieuwe concepten per dag */
  nieuwPerDag: number
  /** vragen per sessie */
  maxPerSessie: number
  hoofdstukken: string[] | null
  examenMinuten: number
  lettergrootte: number
}

export const BIOSTAT_STANDAARD: BiostatInstellingen = {
  examendatum: '',
  startdatum: new Date().toISOString().slice(0, 10),
  nieuwPerDag: 8,
  maxPerSessie: 60,
  hoofdstukken: null,
  examenMinuten: 90,
  lettergrootte: 16,
}

export type LeesStatus = Record<string, { gelezen?: number; begrepen?: number }>
export type Notities = Record<string, { tekst?: string; gemarkeerd?: boolean }>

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

export const useBiostatInstellingen = () => useKv<BiostatInstellingen>('biostat:instellingen', BIOSTAT_STANDAARD)
export const useLeesStatus = () => useKv<LeesStatus>('biostat:gelezen', {})
export const useNotities = () => useKv<Notities>('biostat:notities', {})
