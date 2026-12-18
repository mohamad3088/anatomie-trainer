// Instellingen, leesvoortgang en notities in de bestaande tabel `kv` (sleutels "thk:*"); geen schemawijziging.
import { useEffect, useState } from 'react'
import { db } from '../../lib/db'

export type ThkInstellingen = {
  /** leeg zolang de datum niet ingevuld is: dan is er geen aftelling */
  examendatum: string
  /** nieuwe kaarten per dag (relatievragen, strikvragen, benoemen, routes) */
  nieuwPerDag: number
  maxPerSessie: number
  /** hoofdstukken (H1–H7) in de sessie, null = alles */
  hoofdstukken: string[] | null
  /** vervallen flashcards mee in de dagelijkse sessie */
  flashcardsInSessie: boolean
  /** feiten die nog te controleren zijn ook vragen */
  metTwijfel: boolean
}

export const THK_STANDAARD: ThkInstellingen = {
  examendatum: '',
  nieuwPerDag: 25,
  maxPerSessie: 60,
  hoofdstukken: null,
  flashcardsInSessie: true,
  metTwijfel: true,
}

export type LeesStatus = Record<string, { gelezen?: number; begrepen?: number }>
export type Notities = Record<string, { tekst?: string; gemarkeerd?: boolean }>

export function useKv<T extends object>(sleutel: string, standaard: T): [T, (deel: Partial<T>) => void, boolean] {
  const [waarde, setWaarde] = useState<T>(standaard)
  const [klaar, setKlaar] = useState(false)
  useEffect(() => {
    void db.kv.get(sleutel).then((r) => {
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

export const useThkInstellingen = () => useKv<ThkInstellingen>('thk:instellingen', THK_STANDAARD)
export const useLeesStatus = () => useKv<LeesStatus>('thk:gelezen', {})
export const useNotities = () => useKv<Notities>('thk:notities', {})
