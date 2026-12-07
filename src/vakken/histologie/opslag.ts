// Instellingen, leesvoortgang en notities in de bestaande tabel `kv` (sleutels "histo:*"); geen schemawijziging.
import { useEffect, useState } from 'react'
import { db, type KaartRec, type LogRec } from '../../lib/db'
import { vandaagStart } from '../../lib/hooks'
import { planSessie } from '../../lib/sessie'
import { zetVerwarringen } from './gen/foto'
import { HISTO_SPECS, SPEC_BY_ID, type HistoSpec } from './kaarten'

export type HistoInstellingen = {
  examendatum: string
  startdatum: string
  nieuwPerDag: number
  maxPerSessie: number
  hoofdstukken: string[] | null
  lettergrootte: number
}

export const HISTO_STANDAARD: HistoInstellingen = {
  examendatum: '2027-01-11',
  startdatum: new Date().toISOString().slice(0, 10),
  nieuwPerDag: 25,
  maxPerSessie: 60,
  hoofdstukken: null,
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

export const useHistoInstellingen = () => useKv<HistoInstellingen>('histo:instellingen', HISTO_STANDAARD)
export const useLeesStatus = () => useKv<LeesStatus>('histo:gelezen', {})
export const useNotities = () => useKv<Notities>('histo:notities', {})

/** "mis:w:<juist>|<gekozen>" (weefsel) of "mis:s:…" (structuur) uit het logboek. */
export function verwarringenUit(logs: LogRec[]): { soort: 'w' | 's'; juist: string; gekozen: string; n: number }[] {
  const tel = new Map<string, number>()
  for (const l of logs) if (l.gegeven && /^mis:[ws]:/.test(l.gegeven)) tel.set(l.gegeven, (tel.get(l.gegeven) ?? 0) + 1)
  return [...tel]
    .map(([sleutel, n]) => {
      const [, soort, paar] = sleutel.split(':')
      const [juist, gekozen] = paar.split('|')
      return { soort: soort as 'w' | 's', juist, gekozen, n }
    })
    .sort((a, b) => b.n - a.n)
}

/** Zet je eigen verwarringen klaar als afleiders; true zodra dat gebeurd is. */
export function useVerwarringen() {
  const [klaar, setKlaar] = useState(false)
  useEffect(() => {
    db.logs.toArray().then((logs) => {
      zetVerwarringen(verwarringenUit(logs).map((v) => [v.juist, v.gekozen]))
      setKlaar(true)
    })
  }, [])
  return klaar
}

/** Dagelijkse selectie: foto's, structuren, stellingen en tabellen door elkaar. */
export function planHisto(inst: HistoInstellingen, kaarten: Map<string, KaartRec>, now = new Date()) {
  const nieuwVandaag = [...kaarten.values()].filter((k) => k.eersteKeer >= vandaagStart()).length
  // klassiekers eerst als nieuwe kaart
  const plan = planSessie({
    specs: [...HISTO_SPECS].sort((a, b) => Number(b.klassieker) - Number(a.klassieker)).map((s) => ({ ...s, type: s.groep as unknown as HistoSpec['type'] })),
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
