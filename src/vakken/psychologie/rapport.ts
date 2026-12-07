// Berekeningen voor het rapport: nauwkeurigheid per hoofdstuk en vraaggroep, verwarringen en een verwachte score.
import type { LogRec } from '../../lib/db'
import { groepVan } from './examen'
import { FAMILIE_BY_ID } from './kaarten'

export type Tel = { n: number; juist: number }

export function telPer(logs: LogRec[], sleutel: (l: LogRec) => string): Map<string, Tel> {
  const m = new Map<string, Tel>()
  for (const l of logs) {
    const k = sleutel(l)
    const e = m.get(k) ?? { n: 0, juist: 0 }
    e.n += 1
    e.juist += l.punten >= 0.99 ? 1 : 0
    m.set(k, e)
  }
  return m
}
export const rooster = (logs: LogRec[]) => telPer(logs, (l) => `${l.hoofdstuk}|${groepVan(l.soort)}`)

export type Verwarring = { familie: string; titel: string; sectie: string; juist: string; gekozen: string; n: number }

const misTelling = (logs: LogRec[]) => {
  const tel = new Map<string, number>()
  for (const l of logs) if (l.gegeven?.startsWith('mis:')) tel.set(l.gegeven.slice(4), (tel.get(l.gegeven.slice(4)) ?? 0) + 1)
  return tel
}

const paar = (sleutel: string): Omit<Verwarring, 'n'> | null => {
  const m = /^([^:]+):([^>]+)>(.+)$/.exec(sleutel)
  const f = m && FAMILIE_BY_ID.get(m[1])
  if (!m || !f) return null
  const kandidaten = [...f.begrippen, ...(f.buren ?? []).flatMap((x) => FAMILIE_BY_ID.get(x)?.begrippen ?? [])]
  const juist = kandidaten.find((b) => b.id === m[2])?.naam
  const gekozen = kandidaten.find((b) => b.id === m[3])?.naam
  return juist && gekozen ? { familie: f.id, titel: f.titel, sectie: f.sectie, juist, gekozen } : null
}

/** "mis:familie:juist>gekozen" → leesbare paren, vaakste eerst. */
export function verwarringen(logs: LogRec[]): Verwarring[] {
  return [...misTelling(logs)]
    .flatMap(([sleutel, n]) => {
      const p = paar(sleutel)
      return p ? [{ ...p, n }] : []
    })
    .sort((a, b) => b.n - a.n)
}

/** Namen voor de valkuilen van generatoren die niet uit een begrippenfamilie komen. */
const VALKUIL: Record<string, string> = {
  'pijnpoort:poslaag>hoog': 'Pijnpoort: positieve rust verward met stress-analgesie',
  'pijnpoort:poslaag>neglaag': 'Pijnpoort: positieve rust verward met een open poort',
  'methodiek:ov>av': 'Onafhankelijke en afhankelijke variabele omgewisseld',
  'methodiek:correlatie>causaal': 'Uit een correlatie een oorzaak besloten',
}

/** Terugkerende valkuilen uit de generatoren. */
export function valkuilen(logs: LogRec[]): { label: string; n: number }[] {
  return [...misTelling(logs)]
    .filter(([k]) => !paar(k))
    .map(([k, n]) => ({ label: VALKUIL[k] ?? k.replace(/^([^:]+):([^>]+)>(.+)$/, '$1: “$3” gekozen waar “$2” hoorde'), n }))
    .sort((a, b) => b.n - a.n)
}

/**
 * Verwachte score op 20 met giscorrectie als je alles invult: per hoofdstuk de kans op juist, voorzichtig geschat
 * (nog niet geoefend = gokniveau), gewogen met het aandeel van het hoofdstuk (20 vragen H1–H9, 10 vragen H10).
 */
export function verwachteScore(logs: LogRec[], gewicht: Record<string, number>) {
  const m = telPer(logs, (l) => l.hoofdstuk)
  const somI = Object.entries(gewicht).reduce((a, [h, g]) => (h === 'PS10' ? a : a + g), 0) || 1
  let score = 0
  const prioriteit: { hoofdstuk: string; kans: number; n: number; winst: number }[] = []
  for (const [h, g] of Object.entries(gewicht)) {
    const aandeel = h === 'PS10' ? 10 / 30 : (20 / 30) * (g / somI)
    const e = m.get(h) ?? { n: 0, juist: 0 }
    // vier denkbeeldige pogingen op gokniveau dempen toevalstreffers
    const p = (e.juist + 1) / (e.n + 4)
    score += aandeel * (p - (1 - p) / 3)
    prioriteit.push({ hoofdstuk: h, kans: p, n: e.n, winst: aandeel * (1 - p) })
  }
  return { opTwintig: Math.max(0, Math.round(200 * score) / 10), prioriteit: prioriteit.sort((a, b) => b.winst - a.winst) }
}
