// Instellingen, leesvoortgang en notities in de bestaande tabel `kv` (sleutels "biofys:*"); geen schemawijziging.
import { useEffect, useState } from 'react'
import { db } from '../../lib/db'

/** Schatting: het examen is in januari 2027 (EXAMENANALYSE levert later misschien de echte datum). Eén plaats om ze te wijzigen. */
export const STANDAARD_EXAMENDATUM = '2027-01-15'

export type BiofysInstellingen = {
  /** standaard STANDAARD_EXAMENDATUM; de gebruiker kan ze op de startpagina wijzigen (leeg = geen aftelling) */
  examendatum: string
  startdatum: string
  /** nieuwe kaarten per dag (vanaf fase 2) */
  nieuwPerDag: number
  /** vragen per sessie (vanaf fase 2) */
  maxPerSessie: number
  hoofdstukken: string[] | null
  lettergrootte: number
}

export const BIOFYS_STANDAARD: BiofysInstellingen = {
  examendatum: STANDAARD_EXAMENDATUM,
  startdatum: new Date().toISOString().slice(0, 10),
  nieuwPerDag: 8,
  maxPerSessie: 40,
  hoofdstukken: null,
  lettergrootte: 16,
}

export const SLEUTEL = { instellingen: 'biofys:instellingen', gelezen: 'biofys:gelezen', notities: 'biofys:notities' } as const

export type LeesStatus = Record<string, { gelezen?: number; begrepen?: number }>
export type Notities = Record<string, { tekst?: string; gemarkeerd?: boolean }>

/** Dagen tot het examen (afgerond naar boven, nooit negatief); null zonder datum. */
export function dagenTot(examendatum: string, nu = new Date()): number | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(examendatum)) return null
  const [j, m, d] = examendatum.split('-').map(Number)
  const vandaag = new Date(nu.getFullYear(), nu.getMonth(), nu.getDate())
  return Math.max(0, Math.round((new Date(j, m - 1, d).getTime() - vandaag.getTime()) / 86_400_000))
}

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

export const useBiofysInstellingen = () => useKv<BiofysInstellingen>(SLEUTEL.instellingen, BIOFYS_STANDAARD)
export const useLeesStatus = () => useKv<LeesStatus>(SLEUTEL.gelezen, {})
export const useNotities = () => useKv<Notities>(SLEUTEL.notities, {})
