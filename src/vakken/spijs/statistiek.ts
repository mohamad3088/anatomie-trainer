// Logboek van dit vak (kaart-id's "sp:") en kleine hulpfuncties voor de oefenpagina's.
import { useEffect, useState } from 'react'
import { db, type LogRec } from '../../lib/db'
import { shuffle } from '../../lib/questions'
import type { SpijsSpec } from './kaarten'

export function useSpijsLogs(verversen = 0): LogRec[] {
  const [logs, setLogs] = useState<LogRec[]>([])
  useEffect(() => {
    void db.logs.where('kaartId').startsWith('sp:').toArray().then(setLogs)
  }, [verversen])
  return logs
}
export const keren = (logs: LogRec[]) => { const m = new Map<string, number>(); for (const l of logs) m.set(l.kaartId, (m.get(l.kaartId) ?? 0) + 1); return m }
/** kaarten waarvan het laatste antwoord fout was */
export function fouten(logs: LogRec[]): Set<string> {
  const laatste = new Map<string, LogRec>()
  for (const l of logs) if (!laatste.has(l.kaartId) || laatste.get(l.kaartId)!.ts < l.ts) laatste.set(l.kaartId, l)
  return new Set([...laatste].filter(([, l]) => l.rating === 1).map(([id]) => id))
}
/** minst geziene eerst, verder willekeurig */
export const oefenLijst = (pool: readonly SpijsSpec[], aantal: number, k: ReadonlyMap<string, number>) => shuffle([...pool]).sort((x, y) => (k.get(x.id) ?? 0) - (k.get(y.id) ?? 0)).slice(0, aantal)
