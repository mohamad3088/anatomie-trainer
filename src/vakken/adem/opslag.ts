// Instellingen, leesvoortgang en notities in de bestaande tabel `kv` (sleutels "adem:*"); geen schemawijziging.
import { useEffect, useState } from 'react'
import { db, type KaartRec } from '../../lib/db'
import { vandaagStart } from '../../lib/hooks'
import { planSessie } from '../../lib/sessie'
import { ADEM_SPECS, SPEC_BY_ID, type AdemSpec } from './kaarten'

export type AdemInstellingen = {
  /** leeg zolang de datum niet gekend is (januari 2027) */
  examendatum: string
  startdatum: string
  nieuwPerDag: number
  maxPerSessie: number
  hoofdstukken: string[] | null
  examenMinuten: number
  lettergrootte: number
}

export const ADEM_STANDAARD: AdemInstellingen = {
  examendatum: '',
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

export const useAdemInstellingen = () => useKv<AdemInstellingen>('adem:instellingen', ADEM_STANDAARD)
export const useLeesStatus = () => useKv<LeesStatus>('adem:gelezen', {})
export const useNotities = () => useKv<Notities>('adem:notities', {})

export const binnenSelectie = (s: AdemSpec, inst: AdemInstellingen) => !inst.hoofdstukken || s.hoofdstuk === 'AD0' || inst.hoofdstukken.includes(s.hoofdstuk)

/** Dagelijkse selectie: herhalingen, nieuwe en zwakke kaarten, gemengd over hoofdstukken en vraagsoorten. */
export function planAdem(inst: AdemInstellingen, kaarten: Map<string, KaartRec>, now = new Date()) {
  const nieuwVandaag = [...kaarten.values()].filter((k) => k.eersteKeer >= vandaagStart()).length
  const plan = planSessie({
    // voor het mengen telt de soort vraag
    // AD0 gaat over de cursus en het examen zelf: wel in Oefenen, niet in de dagelijkse planning
    specs: ADEM_SPECS.filter((s) => s.hoofdstuk !== 'AD0' && binnenSelectie(s, inst)).map((s) => ({ ...s, type: s.soort as AdemSpec['type'] })),
    kaarten,
    now,
    nieuwPerDag: inst.nieuwPerDag,
    nieuwVandaagGedaan: nieuwVandaag,
    maxPerSessie: inst.maxPerSessie,
    extraZwak: 5,
  })
  return { ...plan, volgorde: plan.volgorde.map((s) => SPEC_BY_ID.get(s.id)!) }
}
