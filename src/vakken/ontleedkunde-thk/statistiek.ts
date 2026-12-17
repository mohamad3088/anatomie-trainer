// Logboek van dit vak: wat zag je al, wat ging fout. Oefenpagina's geven eerst wat je nog niet (of het minst) zag.
import { useEffect, useState } from 'react'
import type { LogRec } from '../../lib/db'
import { shuffle } from '../../lib/questions'
import { thkLogs } from './laad'

export function useThkLogs(versie = 0) {
  const [logs, setLogs] = useState<LogRec[]>([])
  useEffect(() => {
    void thkLogs().then(setLogs)
  }, [versie])
  return logs
}

/** kaart-id → hoe vaak beantwoord */
export function keren(logs: readonly LogRec[]) {
  const m = new Map<string, number>()
  for (const l of logs) m.set(l.kaartId, (m.get(l.kaartId) ?? 0) + 1)
  return m
}

/** kaarten waarvan het laatste antwoord fout was */
export function fouten(logs: readonly LogRec[]) {
  const laatste = new Map<string, LogRec>()
  for (const l of logs) if ((laatste.get(l.kaartId)?.ts ?? 0) <= l.ts) laatste.set(l.kaartId, l)
  return new Set([...laatste.values()].filter((l) => l.punten < 1).map((l) => l.kaartId))
}

/** n uit de pool: minst geziene eerst, binnen dezelfde telling willekeurig */
export function oefenLijst<T extends { id: string }>(pool: readonly T[], n: number, gezien: Map<string, number>): T[] {
  return shuffle([...pool]).sort((a, b) => (gezien.get(a.id) ?? 0) - (gezien.get(b.id) ?? 0)).slice(0, n)
}
