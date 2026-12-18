// Tandheelkunde – Biostatistiek: instellingen, leesvoortgang en notities in de bestaande tabel `kv`
// (sleutels "thkbs:*"); geen schemawijziging, geen gedeelde sleutels met andere vakken.
import { useEffect, useState } from 'react'
import { db } from '../../lib/db'

export type ThkBiostatInstellingen = {
  /** leeg zolang de datum niet ingevuld is (examen in januari 2027, juiste dag nog niet gekend): dan is er geen aftelling */
  examendatum: string
  startdatum: string
  lettergrootte: number
  /** nieuwe concepten per dag in de sessie (met een examendatum soms meer, zie plan.ts) */
  nieuwPerDag: number
  maxPerSessie: number
  /** blokken in de sessie (null = alle) */
  blokken: string[] | null
}

export const THKBS_STANDAARD: ThkBiostatInstellingen = {
  examendatum: '',
  startdatum: new Date().toISOString().slice(0, 10),
  lettergrootte: 16,
  nieuwPerDag: 8,
  maxPerSessie: 40,
  blokken: null,
}

export type LeesStatus = Record<string, { gelezen?: number; begrepen?: number }>
export type Notities = Record<string, { tekst?: string; gemarkeerd?: boolean }>

export const KV = { instellingen: 'thkbs:instellingen', lees: 'thkbs:lees', notities: 'thkbs:notities' } as const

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

export const useThkBiostatInstellingen = () => useKv<ThkBiostatInstellingen>(KV.instellingen, THKBS_STANDAARD)
export const useLeesStatus = () => useKv<LeesStatus>(KV.lees, {})
export const useNotities = () => useKv<Notities>(KV.notities, {})

/** Dagen tot het examen, of null zonder datum. */
export function dagenTot(examendatum: string, nu = Date.now()): number | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(examendatum)) return null
  const [j, m, d] = examendatum.split('-').map(Number)
  return Math.max(0, Math.ceil((new Date(j, m - 1, d).getTime() - nu) / 86_400_000))
}

/** zolang er geen datum is: het begin van de examenperiode in januari 2027 (schatting), alleen voor het tempo van de sessie */
export const EXAMEN_SCHATTING = '2027-01-04'
/** dagen tot het examen voor het tempo van nieuwe concepten: de ingevulde datum, anders de schatting */
export const tempoDagen = (examendatum: string, nu = Date.now()) => dagenTot(examendatum || EXAMEN_SCHATTING, nu)
