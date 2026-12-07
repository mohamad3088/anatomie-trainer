// Instellingen, leesvoortgang en notities in de bestaande tabel `kv` (sleutels "cel:*"); geen schemawijziging.
import { useEffect, useState } from 'react'
import { db, type KaartRec } from '../../lib/db'
import { planSessie } from '../../lib/sessie'
import { vandaagStart } from '../../lib/hooks'
import { CEL_SPECS, SPEC_BY_ID, type CelSpec } from './kaarten'

export type CelInstellingen = {
  examendatum: string
  startdatum: string
  nieuwPerDag: number
  maxPerSessie: number
  hoofdstukken: string[] | null
  /** minuten voor het proefexamen */
  examenMinuten: number
  lettergrootte: number
}

export const CEL_STANDAARD: CelInstellingen = {
  examendatum: '2027-01-14',
  startdatum: new Date().toISOString().slice(0, 10),
  nieuwPerDag: 25,
  maxPerSessie: 60,
  hoofdstukken: null,
  examenMinuten: 180,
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

export const useCelInstellingen = () => useKv<CelInstellingen>('cel:instellingen', CEL_STANDAARD)
export const useLeesStatus = () => useKv<LeesStatus>('cel:gelezen', {})
export const useNotities = () => useKv<Notities>('cel:notities', {})

/** Dagelijkse selectie, gemengd over hoofdstukken en vaardigheden. */
export function planCel(inst: CelInstellingen, kaarten: Map<string, KaartRec>, now = new Date()) {
  const nieuwVandaag = [...kaarten.values()].filter((k) => k.eersteKeer >= vandaagStart()).length
  // nieuwe kaarten: eerst vaardigheden (generatoren), dan examenvragen en feiten door elkaar
  const rang = { generator: 0, examen: 1, feit: 1 }
  const plan = planSessie({
    specs: [...CEL_SPECS].sort((a, b) => rang[a.kaartSoort] - rang[b.kaartSoort]).map((s) => ({ ...s, type: s.soort as CelSpec['type'] })),
    kaarten,
    now,
    nieuwPerDag: inst.nieuwPerDag,
    nieuwVandaagGedaan: nieuwVandaag,
    maxPerSessie: inst.maxPerSessie,
    extraZwak: 5,
    hoofdstukken: inst.hoofdstukken,
  })
  return { ...plan, volgorde: plan.volgorde.map((s) => SPEC_BY_ID.get(s.id)!) }
}
