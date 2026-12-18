// Medische praktijkvoering: instellingen, leesvoortgang en notities in de tabel `kv` (sleutels "mpv:*"); geen schemawijziging.
import { useEffect, useState } from 'react'
import { db } from '../../lib/db'

export type MpvInstellingen = {
  /** leeg zolang de datum niet ingevuld is: dan is er geen aftelling */
  examendatum: string
  /** nieuwe concepten per dag in de sessie */
  nieuwPerDag: number
  /** maximum aantal vragen per sessie */
  maxPerSessie: number
  /** hoofdstukken in de sessie (null = alle) */
  hoofdstukken: string[] | null
  /** twijfelvragen (teControleren, onzeker) meenemen in sessie en oefenen */
  metTwijfel: boolean
  /** deel C (oud curriculum) meenemen; standaard uit */
  metOudC: boolean
  lettergrootte: number
}

export const MPV_STANDAARD: MpvInstellingen = { examendatum: '', nieuwPerDag: 8, maxPerSessie: 40, hoofdstukken: null, metTwijfel: true, metOudC: false, lettergrootte: 16 }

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

export const useMpvInstellingen = () => useKv<MpvInstellingen>('mpv:instellingen', MPV_STANDAARD)
export const useLeesStatus = () => useKv<LeesStatus>('mpv:gelezen', {})
export const useNotities = () => useKv<Notities>('mpv:notities', {})
