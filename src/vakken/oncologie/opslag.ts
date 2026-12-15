// Instellingen, leesvoortgang en notities in de bestaande tabel `kv` (sleutels "onco:*"); geen schemawijziging.
import { useEffect, useState } from 'react'
import { db, type KaartRec } from '../../lib/db'
import { vandaagStart } from '../../lib/hooks'
import { planSessie } from '../../lib/sessie'
import { ONCO_SPECS, SPEC_BY_ID, type OncoSpec } from './kaarten'

export type OncoInstellingen = {
  /** leeg tot de gebruiker de datum invult */
  examendatum: string
  startdatum: string
  nieuwPerDag: number
  maxPerSessie: number
  hoofdstukken: string[] | null
  examenMinuten: number
  lettergrootte: number
}
export const ONCO_STANDAARD: OncoInstellingen = {
  examendatum: '',
  startdatum: new Date().toISOString().slice(0, 10),
  nieuwPerDag: 40,
  maxPerSessie: 80,
  hoofdstukken: null,
  examenMinuten: 150,
  lettergrootte: 16,
}
export type LeesStatus = Record<string, { gelezen?: number; begrepen?: number }>
export type Notities = Record<string, { tekst?: string; gemarkeerd?: boolean }>
/** Leerpad: per hoofdstuk de volgende te lezen sectie en de afgeronde secties. */
export type Leerpad = Record<string, { klaar: string[] }>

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
export const useOncoInstellingen = () => useKv<OncoInstellingen>('onco:instellingen', ONCO_STANDAARD)
export const useLeesStatus = () => useKv<LeesStatus>('onco:gelezen', {})
export const useNotities = () => useKv<Notities>('onco:notities', {})
export const useLeerpad = () => useKv<Leerpad>('onco:leerpad', {})

/** Schakelaar "oud vak" (vroeger vak hematologie-oncologie): standaard uit. */
export function useOudVak(): [boolean, (aan: boolean) => void] {
  const [aan, setAan] = useState(false)
  useEffect(() => { db.kv.get('onco:oudvak').then((r) => setAan(r?.value === true)) }, [])
  return [aan, (a) => { setAan(a); void db.kv.put({ key: 'onco:oudvak', value: a }) }]
}
export const leesOudVak = async () => (await db.kv.get('onco:oudvak'))?.value === true

export const binnenSelectie = (s: OncoSpec, inst: OncoInstellingen, oudVak = false) =>
  (!s.oudVak || oudVak) && (!inst.hoofdstukken || s.nummer === 0 || inst.hoofdstukken.includes(s.hoofdstuk))

/** Dagelijkse selectie: vervallen, nieuwe en zwakke kaarten, gemengd over hoofdstukken en soorten. */
export function planOnco(inst: OncoInstellingen, kaarten: Map<string, KaartRec>, oudVak = false, now = new Date()) {
  const nieuwVandaag = [...kaarten.values()].filter((k) => k.eersteKeer >= vandaagStart()).length
  const plan = planSessie({
    specs: ONCO_SPECS.filter((s) => binnenSelectie(s, inst, oudVak)).map((s) => ({ ...s, type: s.soort as OncoSpec['type'] })),
    kaarten, now, nieuwPerDag: inst.nieuwPerDag, nieuwVandaagGedaan: nieuwVandaag, maxPerSessie: inst.maxPerSessie, extraZwak: 5,
  })
  return { ...plan, volgorde: plan.volgorde.map((s) => SPEC_BY_ID.get(s.id)!) }
}
