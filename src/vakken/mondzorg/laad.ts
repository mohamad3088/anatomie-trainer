// Laadt kaarten en logs van dit vak en maakt het sessieplan (gedeeld door Start, Sessie, Planning en VakkenPage).
import { db, type KaartRec, type LogRec } from '../../lib/db'
import { isMondzorgKaart } from '../../lib/vakken'
import type { PmzInstellingen } from './opslag'
import { planPmz } from './plan'

export async function laadData() {
  const [kaarten, logs] = await Promise.all([
    db.kaarten.where('id').startsWith('pm:concept:').toArray(),
    db.logs.filter((l) => isMondzorgKaart(l.kaartId)).toArray(),
  ])
  return { kaarten: new Map(kaarten.map((k) => [k.id, k] as [string, KaartRec])), logs }
}

export const gezienVanLogs = (logs: LogRec[]) => {
  const m = new Map<string, number>()
  for (const l of logs) m.set(l.kaartId, (m.get(l.kaartId) ?? 0) + 1)
  return m
}

export async function laadPlan(inst: PmzInstellingen, now = new Date()) {
  const { kaarten, logs } = await laadData()
  return planPmz({ kaarten, gezien: gezienVanLogs(logs), now, nieuwPerDag: inst.nieuwPerDag, maxPerSessie: inst.maxPerSessie, hoofdstukken: inst.hoofdstukken })
}
