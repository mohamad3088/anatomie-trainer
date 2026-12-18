// Instellingen, leesvoortgang en notities in de bestaande tabel `kv` (sleutels "pmz:*"); geen schemawijziging.
import { useEffect, useState } from 'react'
import { db } from '../../lib/db'
import { EXAMEN } from './inhoud'

export type PmzInstellingen = {
  examendatum: string
  startdatum: string
  nieuwPerDag: number
  maxPerSessie: number
  hoofdstukken: string[] | null
  lettergrootte: number
  /** "Durf ik?" in de sessie: zekerheid aanduiden */
  durfIk?: boolean
  /** proefexamen: aantal vragen en duur in minuten (0 = geen tijdslimiet); beide niet gekend */
  examenAantal?: number
  examenMinuten?: number
}
export const PMZ_STANDAARD: PmzInstellingen = {
  examendatum: EXAMEN.datum,
  startdatum: new Date().toISOString().slice(0, 10),
  nieuwPerDag: 15,
  maxPerSessie: 60,
  hoofdstukken: null,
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
export const usePmzInstellingen = () => useKv<PmzInstellingen>('pmz:instellingen', PMZ_STANDAARD)
export const useLeesStatus = () => useKv<LeesStatus>('pmz:gelezen', {})
export const useNotities = () => useKv<Notities>('pmz:notities', {})
