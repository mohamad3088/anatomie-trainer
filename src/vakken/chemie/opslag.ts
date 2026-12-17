// Instellingen, leesvoortgang en notities in de bestaande tabel `kv` (sleutels "chem:*"); geen schemawijziging.
import { useEffect, useState } from 'react'
import { db } from '../../lib/db'

export type ChemInstellingen = {
  /** standaard 7 januari 2027 (opdracht), aanpasbaar */
  examendatum: string
  /** duur van het chemiedeel; het hele examen (chemie, biologie, biofysica) duurt 3 uur */
  examenMinuten: number
  lettergrootte: number
}

export const CHEM_STANDAARD: ChemInstellingen = { examendatum: '2027-01-07', examenMinuten: 60, lettergrootte: 16 }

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

export const useChemInstellingen = () => useKv<ChemInstellingen>('chem:instellingen', CHEM_STANDAARD)
export const useLeesStatus = () => useKv<LeesStatus>('chem:gelezen', {})
export const useNotities = () => useKv<Notities>('chem:notities', {})

/** Dagen tot het examen, of null zonder datum. */
export const dagenTot = (datum: string, nu = Date.now()) => (datum ? Math.max(0, Math.ceil((new Date(datum).getTime() - nu) / 86_400_000)) : null)
