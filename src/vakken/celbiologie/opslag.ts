// Instellingen, leesvoortgang en notities in de bestaande tabel `kv` (sleutels "cel:*"); geen schemawijziging.
import { useEffect, useState } from 'react'
import { db, type KaartRec } from '../../lib/db'
import { interleave, planSessie, schatMinuten } from '../../lib/sessie'
import { vandaagStart } from '../../lib/hooks'
import { gewogenPerHoofdstuk, hoofdstukGewicht } from './examen'
import { CEL_SPECS, PLAN_SPECS, SPEC_BY_ID, type CelSpec } from './kaarten'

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
  const vandaag = [...kaarten.values()].filter((k) => k.eersteKeer >= vandaagStart())
  const stijlVandaag = vandaag.filter((k) => k.id.startsWith('cb:stijl:')).length
  const mag = (s: CelSpec) => !inst.hoofdstukken || inst.hoofdstukken.includes(s.hoofdstuk)
  // een derde van de nieuwe vragen is in examenstijl; zijn de andere kaarten op, dan alles
  const nogAndere = PLAN_SPECS.filter((s) => mag(s) && !kaarten.has(s.id)).length + vandaag.length - stijlVandaag
  const stijlDeel = Math.max(Math.floor(inst.nieuwPerDag / 3), inst.nieuwPerDag - nogAndere)
  // nieuwe kaarten: eerst vaardigheden (generatoren), dan examenvragen en feiten door elkaar
  const rang = { generator: 0, examen: 1, feit: 1, stijl: 2 }
  const plan = planSessie({
    specs: CEL_SPECS.filter((s) => s.kaartSoort !== 'stijl' || kaarten.has(s.id))
      .sort((a, b) => rang[a.kaartSoort] - rang[b.kaartSoort])
      .map((s) => ({ ...s, type: s.soort as CelSpec['type'] })),
    kaarten,
    now,
    nieuwPerDag: inst.nieuwPerDag - stijlDeel,
    nieuwVandaagGedaan: vandaag.length - stijlVandaag,
    maxPerSessie: inst.maxPerSessie,
    extraZwak: 5,
    hoofdstukken: inst.hoofdstukken,
  })
  const stijl = gewogenPerHoofdstuk(CEL_SPECS.filter((s) => s.kaartSoort === 'stijl' && mag(s) && !kaarten.has(s.id)), hoofdstukGewicht()).slice(0, Math.max(0, stijlDeel - stijlVandaag))
  const nieuw = [...plan.nieuw, ...stijl]
  const volgorde = interleave([...plan.due, ...nieuw, ...plan.zwak].map((s) => ({ ...s, type: s.soort as CelSpec['type'] })))
  return { ...plan, nieuw, minuten: schatMinuten(volgorde.length), volgorde: volgorde.map((s) => SPEC_BY_ID.get(s.id)!) }
}
