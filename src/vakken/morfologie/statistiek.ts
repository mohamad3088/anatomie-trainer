// Logboek van dit vak (kaart-id's "mo:") en kleine hulpfuncties voor de oefenpagina's.
import { useEffect, useState } from 'react'
import { db, type LogRec } from '../../lib/db'
import { shuffle } from '../../lib/questions'
import type { MorfSpec } from './kaarten'

export function useMorfLogs(verversen = 0): LogRec[] {
  const [logs, setLogs] = useState<LogRec[]>([])
  useEffect(() => {
    void db.logs.where('kaartId').startsWith('mo:').toArray().then(setLogs)
  }, [verversen])
  return logs
}
export const keren = (logs: LogRec[]) => { const m = new Map<string, number>(); for (const l of logs) m.set(l.kaartId, (m.get(l.kaartId) ?? 0) + 1); return m }
/** minst geziene eerst, verder willekeurig; een kaart mag meer dan eens als er te weinig zijn (generatoren) */
export function oefenLijst(pool: readonly MorfSpec[], aantal: number, k: ReadonlyMap<string, number>): MorfSpec[] {
  if (!pool.length) return []
  const uit: MorfSpec[] = []
  while (uit.length < aantal) uit.push(...shuffle([...pool]).sort((x, y) => (k.get(x.id) ?? 0) - (k.get(y.id) ?? 0)).slice(0, aantal - uit.length))
  return uit
}
