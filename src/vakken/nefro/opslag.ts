// Instellingen, leesvoortgang en notities in de bestaande tabel `kv` (sleutels "nefro:*"); geen schemawijziging.
import { useEffect, useState } from 'react'
import { db, type KaartRec } from '../../lib/db'
import { vandaagStart } from '../../lib/hooks'
import { planSessie } from '../../lib/sessie'
import { NEFRO_SPECS, SPEC_BY_ID, type NefroSpec } from './kaarten'

export type NefroInstellingen = {
  examendatum: string
  startdatum: string
  nieuwPerDag: number
  maxPerSessie: number
  hoofdstukken: string[] | null
  examenMinuten: number
  lettergrootte: number
}

export const NEFRO_STANDAARD: NefroInstellingen = {
  // schatting: vorig academiejaar was het examen half januari (13/01 en 26/01/2026)
  examendatum: '2027-01-12',
  startdatum: new Date().toISOString().slice(0, 10),
  nieuwPerDag: 40,
  maxPerSessie: 80,
  hoofdstukken: null,
  examenMinuten: 120,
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

export const useNefroInstellingen = () => useKv<NefroInstellingen>('nefro:instellingen', NEFRO_STANDAARD)
export const useLeesStatus = () => useKv<LeesStatus>('nefro:gelezen', {})
export const useNotities = () => useKv<Notities>('nefro:notities', {})

export const binnenSelectie = (s: NefroSpec, inst: NefroInstellingen) => !inst.hoofdstukken || inst.hoofdstukken.includes(s.hoofdstuk)

/** Dagelijkse selectie: herhalingen, nieuwe en zwakke kaarten, gemengd over hoofdstukken en vraagsoorten. */
export function planNefro(inst: NefroInstellingen, kaarten: Map<string, KaartRec>, now = new Date()) {
  const nieuwVandaag = [...kaarten.values()].filter((k) => k.eersteKeer >= vandaagStart()).length
  const plan = planSessie({
    // voor het mengen telt de soort vraag
    specs: NEFRO_SPECS.filter((s) => binnenSelectie(s, inst)).map((s) => ({ ...s, type: s.soort as NefroSpec['type'] })),
    kaarten,
    now,
    nieuwPerDag: inst.nieuwPerDag,
    nieuwVandaagGedaan: nieuwVandaag,
    maxPerSessie: inst.maxPerSessie,
    extraZwak: 5,
  })
  return { ...plan, volgorde: plan.volgorde.map((s) => SPEC_BY_ID.get(s.id)!) }
}
