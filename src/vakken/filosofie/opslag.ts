// Instellingen, leesvoortgang en notities in de bestaande tabel `kv` (sleutels "filo:*"); geen schemawijziging.
import { useEffect, useState } from 'react'
import { db } from '../../lib/db'

export type FiloInstellingen = {
  /** leeg zolang de datum niet ingevuld is: dan is er geen aftelling */
  examendatum: string
  /** leeg = niet gekend (in minuten) */
  examenMinuten: number | null
  lettergrootte: number
}

export const FILO_STANDAARD: FiloInstellingen = { examendatum: '', examenMinuten: null, lettergrootte: 16 }

export type LeesStatus = Record<string, { gelezen?: number; begrepen?: number }>
export type Notities = Record<string, { tekst?: string; gemarkeerd?: boolean }>

function useKv<T extends object>(sleutel: string, standaard: T): [T, (deel: Partial<T>) => void, boolean] {
  const [waarde, setWaarde] = useState<T>(standaard)
  const [klaar, setKlaar] = useState(false)
  useEffect(() => {
    void db.kv.get(sleutel).then((r) => {
      if (r) setWaarde((oud) => ({ ...oud, ...(r.value as T) }))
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

export const useFiloInstellingen = () => useKv<FiloInstellingen>('filo:instellingen', FILO_STANDAARD)
export const useLeesStatus = () => useKv<LeesStatus>('filo:gelezen', {})
export const useNotities = () => useKv<Notities>('filo:notities', {})

/** Dagen tot het examen, of null zonder datum. */
export const dagenTot = (datum: string) => (datum ? Math.max(0, Math.ceil((new Date(datum).getTime() - Date.now()) / 86_400_000)) : null)
