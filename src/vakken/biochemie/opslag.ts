// Biochemie bewaart zijn instellingen, leesvoortgang en notities in de bestaande tabel `kv`
// (sleutels met "bio:"). Het databaseschema verandert niet en export/import neemt alles mee.
import { useEffect, useState } from 'react'
import { State } from 'ts-fsrs'
import { db, type KaartRec } from '../../lib/db'
import { planSessie } from '../../lib/sessie'
import { vandaagStart } from '../../lib/hooks'
import { BIO_SPECS, SPEC_BY_ID, type BioSpec } from './kaarten'

export type BioInstellingen = {
  examendatum: string
  startdatum: string
  nieuwPerDag: number
  maxPerSessie: number
  /** Codes "BC1"…; null = alle hoofdstukken. */
  hoofdstukken: string[] | null
  /** Nieuwe kaarten pas na het lezen van de sectie. */
  alleenGelezen: boolean
  lettergrootte: number
}

export const BIO_STANDAARD: BioInstellingen = {
  examendatum: '2027-01-18',
  startdatum: new Date().toISOString().slice(0, 10),
  nieuwPerDag: 40,
  maxPerSessie: 150,
  hoofdstukken: null,
  alleenGelezen: false,
  lettergrootte: 16,
}

export type LeesStatus = Record<string, { gelezen?: number; begrepen?: number }>
export type Notities = Record<string, { tekst?: string; gemarkeerd?: boolean }>

export async function lees<T>(sleutel: string, standaard: T): Promise<T> {
  const r = await db.kv.get(sleutel)
  return r ? { ...standaard, ...(r.value as T) } : standaard
}

function useKv<T extends object>(sleutel: string, standaard: T): [T, (deel: Partial<T>) => void, boolean] {
  const [waarde, setWaarde] = useState<T>(standaard)
  const [klaar, setKlaar] = useState(false)
  useEffect(() => {
    lees(sleutel, standaard).then((w) => {
      setWaarde(w)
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

export const useBioInstellingen = () => useKv<BioInstellingen>('bio:instellingen', BIO_STANDAARD)
export const useLeesStatus = () => useKv<LeesStatus>('bio:gelezen', {})
export const useNotities = () => useKv<Notities>('bio:notities', {})

/** De dagelijkse selectie voor biochemie, geïnterleaved over hoofdstukken en soorten vragen. */
export function planBio(inst: BioInstellingen, kaarten: Map<string, KaartRec>, gelezen: LeesStatus, now = new Date()) {
  const toegelaten = BIO_SPECS.filter((s) => kaarten.has(s.id) || !inst.alleenGelezen || !!gelezen[s.sectie]?.gelezen)
  const nieuwVandaag = [...kaarten.values()].filter((k) => k.eersteKeer >= vandaagStart()).length
  const plan = planSessie({
    // voor het mengen telt de soort kaart als "type"
    specs: toegelaten.map((s) => ({ ...s, type: s.kaartSoort as BioSpec['type'] })),
    kaarten,
    now,
    nieuwPerDag: inst.nieuwPerDag,
    nieuwVandaagGedaan: nieuwVandaag,
    maxPerSessie: inst.maxPerSessie,
    extraZwak: 8,
    hoofdstukken: inst.hoofdstukken,
  })
  return { ...plan, volgorde: plan.volgorde.map((s) => SPEC_BY_ID.get(s.id)!) }
}

export const aantalGeleerd = (kaarten: KaartRec[]) => kaarten.filter((k) => k.state === State.Review).length
