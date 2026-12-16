// Instellingen, leesvoortgang en notities in de bestaande tabel `kv` (sleutels "epi:*"); geen schemawijziging.
import { useEffect, useState } from 'react'
import { db } from '../../lib/db'

export type EpiInstellingen = {
  /** leeg zolang de datum niet ingevuld is: dan is er geen aftelling */
  examendatum: string
  startdatum: string
  /** nieuwe concepten per dag */
  nieuwPerDag: number
  maxPerSessie: number
  hoofdstukken: string[] | null
  /** examenduur (3 uur volgens OPDRACHT_OEFENEN.md) */
  examenMinuten: number
  /** strafpunt per fout antwoord (onbekend; standaard 1/3) */
  straf: number
  lettergrootte: number
  /** herkentrainer: eerst zelf de doorslaggevende woorden aanklikken */
  moeilijk: boolean
}

export const EPI_STANDAARD: EpiInstellingen = {
  examendatum: '',
  startdatum: new Date().toISOString().slice(0, 10),
  nieuwPerDag: 8,
  maxPerSessie: 60,
  hoofdstukken: null,
  examenMinuten: 180,
  straf: 1 / 3,
  lettergrootte: 16,
  moeilijk: false,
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

export const useEpiInstellingen = () => useKv<EpiInstellingen>('epi:instellingen', EPI_STANDAARD)
export const useLeesStatus = () => useKv<LeesStatus>('epi:gelezen', {})
export const useNotities = () => useKv<Notities>('epi:notities', {})
