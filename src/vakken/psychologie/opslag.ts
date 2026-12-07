// Instellingen, leesvoortgang en notities in de bestaande tabel `kv` (sleutels "psy:*"); geen schemawijziging.
import { useEffect, useState } from 'react'
import { db, type KaartRec, type LogRec } from '../../lib/db'
import { planSessie } from '../../lib/sessie'
import { vandaagStart } from '../../lib/hooks'
import { zetVerwarringen } from './gezien'
import { PSY_SPECS, SPEC_BY_ID, type PsySpec } from './kaarten'

export type PsyInstellingen = {
  examendatum: string
  startdatum: string
  nieuwPerDag: number
  maxPerSessie: number
  hoofdstukken: string[] | null
  /** vragen uit het curriculum van vóór 2023 meenemen in sessies en proefexamens */
  oudCurriculum: boolean
  /** minuten voor het proefexamen van 30 vragen */
  examenMinuten: number
  lettergrootte: number
}

export const PSY_STANDAARD: PsyInstellingen = {
  examendatum: '2027-01-18',
  startdatum: new Date().toISOString().slice(0, 10),
  nieuwPerDag: 30,
  maxPerSessie: 60,
  hoofdstukken: null,
  oudCurriculum: false,
  examenMinuten: 60,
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

export const usePsyInstellingen = () => useKv<PsyInstellingen>('psy:instellingen', PSY_STANDAARD)
export const useLeesStatus = () => useKv<LeesStatus>('psy:gelezen', {})
export const useNotities = () => useKv<Notities>('psy:notities', {})

/** Verwarringen uit het logboek ("mis:familie:juist>gekozen") geven die begrippen voorrang als afleider. */
export function telVerwarringen(logs: Pick<LogRec, 'gegeven'>[]): Map<string, number> {
  const m = new Map<string, number>()
  for (const l of logs) {
    if (!l.gegeven?.startsWith('mis:') || !l.gegeven.includes('>')) continue
    const k = l.gegeven.slice(4)
    m.set(k, (m.get(k) ?? 0) + 1)
  }
  return m
}

export type PsyLogboek = { logs: LogRec[]; verwar: Map<string, number> }

/** Logboek van psychologie lezen en de verwarringen klaarzetten. */
export function usePsyLogs(): PsyLogboek | null {
  const [boek, setBoek] = useState<PsyLogboek | null>(null)
  useEffect(() => {
    db.logs.where('kaartId').startsWith('ps:').toArray().then((logs) => {
      const verwar = telVerwarringen(logs)
      zetVerwarringen(verwar)
      setBoek({ logs, verwar })
    })
  }, [])
  return boek
}

export const binnenSelectie = (s: PsySpec, inst: PsyInstellingen) => (inst.oudCurriculum || !s.oud) && (!inst.hoofdstukken || inst.hoofdstukken.includes(s.hoofdstuk))

/** Dagelijkse selectie, gemengd over vraagtypes; extra uit de families die je verwart. */
export function planPsy(inst: PsyInstellingen, kaarten: Map<string, KaartRec>, verwar: Map<string, number> = new Map(), now = new Date()) {
  const nieuwVandaag = [...kaarten.values()].filter((k) => k.eersteKeer >= vandaagStart()).length
  const specs = PSY_SPECS.filter((s) => binnenSelectie(s, inst))
  const plan = planSessie({
    // voor het mengen telt het vraagtype; klassiekers komen eerst aan bod
    specs: specs.map((s) => ({ ...s, type: s.soort as PsySpec['type'], structuurId: s.klassieker ? 'klassieker' : undefined })),
    kaarten,
    now,
    nieuwPerDag: inst.nieuwPerDag,
    nieuwVandaagGedaan: nieuwVandaag,
    maxPerSessie: inst.maxPerSessie,
    extraZwak: 5,
    voorkeurStructuren: new Set(['klassieker']),
  })
  const volgorde = plan.volgorde.map((s) => SPEC_BY_ID.get(s.id)!)

  // Drie meest verwarde families: telkens één extra, al gekende kaart die nog niet in de rij zit.
  const perFamilie = new Map<string, number>()
  for (const [k, n] of verwar) perFamilie.set(k.split(':')[0], (perFamilie.get(k.split(':')[0]) ?? 0) + n)
  const inRij = new Set(volgorde.map((s) => s.id))
  const extra: PsySpec[] = []
  for (const [familie] of [...perFamilie].sort((a, b) => b[1] - a[1]).slice(0, 3)) {
    const kandidaat = specs.filter((s) => s.familie === familie && !inRij.has(s.id) && kaarten.has(s.id)).sort((a, b) => kaarten.get(b.id)!.lapses - kaarten.get(a.id)!.lapses)[0]
    if (kandidaat) extra.push(kandidaat)
  }
  extra.forEach((s, i) => volgorde.splice(Math.min(volgorde.length, 4 + i * 6), 0, s))
  return { ...plan, extra, volgorde }
}
