// Instellingen, leesvoortgang en notities in de bestaande tabel `kv` (sleutels "thkbio:*"); geen schemawijziging.
import { useEffect, useState } from 'react'
import { db } from '../../lib/db'

export type ThkBioInstellingen = {
  /** leeg zolang de datum niet ingevuld is: dan is er geen aftelling */
  examendatum: string
  startdatum: string
  lettergrootte: number
  /** sessie per concept: nieuwe concepten per dag en maximum vragen per sessie */
  nieuwPerDag: number
  maxPerSessie: number
}

export const THKBIO_STANDAARD: ThkBioInstellingen = {
  examendatum: '',
  startdatum: new Date().toISOString().slice(0, 10),
  lettergrootte: 16,
  nieuwPerDag: 8,
  maxPerSessie: 40,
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

export const useThkBioInstellingen = () => useKv<ThkBioInstellingen>('thkbio:instellingen', THKBIO_STANDAARD)
export const useLeesStatus = () => useKv<LeesStatus>('thkbio:gelezen', {})
export const useNotities = () => useKv<Notities>('thkbio:notities', {})
