// Instellingen, leesvoortgang en notities in de bestaande tabel `kv` (sleutels "morf:*"); geen schemawijziging.
import { useEffect, useState } from 'react'
import { db } from '../../lib/db'

export type MorfInstellingen = {
  /** leeg zolang de gebruiker ze niet invult: dan is er geen aftelling */
  examendatum: string
  startdatum: string
  /** nieuwe kaarten per dag (vanaf fase 2) */
  nieuwPerDag: number
  /** vragen per sessie (vanaf fase 2) */
  maxPerSessie: number
  lettergrootte: number
}

export const MORF_STANDAARD: MorfInstellingen = {
  examendatum: '',
  startdatum: new Date().toISOString().slice(0, 10),
  nieuwPerDag: 10,
  maxPerSessie: 40,
  lettergrootte: 16,
}

export const MORF_KV = { instellingen: 'morf:instellingen', gelezen: 'morf:gelezen', notities: 'morf:notities' } as const

export type LeesStatus = Record<string, { gelezen?: number; begrepen?: number }>
export type Notities = Record<string, { tekst?: string; gemarkeerd?: boolean }>

function useKv<T extends object>(sleutel: string, standaard: T): [T, (deel: Partial<T>) => void, boolean] {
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

export const useMorfInstellingen = () => useKv<MorfInstellingen>(MORF_KV.instellingen, MORF_STANDAARD)
export const useLeesStatus = () => useKv<LeesStatus>(MORF_KV.gelezen, {})
export const useNotities = () => useKv<Notities>(MORF_KV.notities, {})

/** Dagen tot de examendatum (null zonder datum). */
export function dagenTot(examendatum: string, nu = new Date()): number | null {
  if (!examendatum) return null
  const d = new Date(`${examendatum}T00:00:00`)
  if (Number.isNaN(d.getTime())) return null
  return Math.max(0, Math.ceil((d.getTime() - nu.getTime()) / 86_400_000))
}
