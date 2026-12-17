// Instellingen, leesvoortgang en notities in de bestaande tabel `kv` (sleutels "zorg:*"); geen schemawijziging.
import { useEffect, useState } from 'react'
import { db } from '../../lib/db'

export type ZorgInstellingen = {
  /** leeg zolang de datum niet ingevuld is: dan is er geen aftelling */
  examendatum: string
  /** aantal trainer-opgaven in de dagelijkse sessie */
  perSessie: number
  /** nieuwe kaarten (vragen, kernfeiten, bouwstenen) per dag */
  nieuwPerDag: number
  /** maximum aantal kaarten per sessie (zonder de trainers) */
  maxPerSessie: number
  /** onderdelen in de sessie (null = alle) */
  onderdelen: string[] | null
  /** twijfelvragen (teControleren) meenemen in sessie en oefenen */
  metTwijfel: boolean
  lettergrootte: number
}

export const ZORG_STANDAARD: ZorgInstellingen = { examendatum: '', perSessie: 2, nieuwPerDag: 15, maxPerSessie: 40, onderdelen: null, metTwijfel: true, lettergrootte: 16 }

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

export const useZorgInstellingen = () => useKv<ZorgInstellingen>('zorg:instellingen', ZORG_STANDAARD)
export const useLeesStatus = () => useKv<LeesStatus>('zorg:gelezen', {})
export const useNotities = () => useKv<Notities>('zorg:notities', {})
