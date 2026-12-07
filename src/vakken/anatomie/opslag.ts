// Leesvoortgang, notities en lettergrootte in de bestaande tabel `kv` (sleutels "anat:*"); geen schemawijziging.
import { useEffect, useState } from 'react'
import { db } from '../../lib/db'

export type LeesStatus = Record<string, { gelezen?: number; begrepen?: number }>
export type Notities = Record<string, { tekst?: string; gemarkeerd?: boolean }>

function useKv<T extends object>(sleutel: string, standaard: T): [T, (deel: Partial<T>) => void] {
  const [waarde, setWaarde] = useState<T>(standaard)
  useEffect(() => {
    db.kv.get(sleutel).then((r) => r && setWaarde({ ...standaard, ...(r.value as T) }))
  }, [sleutel])
  const bewaar = (deel: Partial<T>) => {
    setWaarde((oud) => {
      const nieuw = { ...oud, ...deel }
      void db.kv.put({ key: sleutel, value: nieuw })
      return nieuw
    })
  }
  return [waarde, bewaar]
}

export const useLeesStatus = () => useKv<LeesStatus>('anat:gelezen', {})
export const useNotities = () => useKv<Notities>('anat:notities', {})
export const useLeesOpmaak = () => useKv<{ lettergrootte: number }>('anat:opmaak', { lettergrootte: 16 })
