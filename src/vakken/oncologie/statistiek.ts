// Tellingen voor het rapport en de keuze van kaarten, uit de logboeken (alleen "on:"-kaarten).
import { useEffect, useState } from 'react'
import { db, type LogRec } from '../../lib/db'
import { shuffle } from '../../lib/questions'
import { ELEMENTEN, FAMILIES, ONCO_SPECS, SPEC_BY_ID, type OncoSpec } from './kaarten'
import { ALLE_DELEN, DOCENTEN, nummer } from './inhoud'

export function useOncoLogs(verversen = 0): LogRec[] {
  const [logs, setLogs] = useState<LogRec[]>([])
  useEffect(() => { db.logs.where('kaartId').startsWith('on:').toArray().then(setLogs) }, [verversen])
  return logs
}

export const keren = (logs: LogRec[]) => { const m = new Map<string, number>(); for (const l of logs) m.set(l.kaartId, (m.get(l.kaartId) ?? 0) + 1); return m }
/** Kaarten die je vaak fout had: meer dan 1 fout, of de laatste keer fout. */
export function fouten(logs: LogRec[]): Set<string> {
  const n = new Map<string, number>()
  const laatste = new Map<string, LogRec>()
  for (const l of logs) { if (l.rating === 1) n.set(l.kaartId, (n.get(l.kaartId) ?? 0) + 1); const x = laatste.get(l.kaartId); if (!x || x.ts < l.ts) laatste.set(l.kaartId, l) }
  return new Set([...laatste.keys()].filter((id) => (n.get(id) ?? 0) >= 2 || laatste.get(id)!.rating === 1))
}
/** Eerst wat je nog niet (of het minst) beantwoordde. */
export const oefenLijst = (pool: OncoSpec[], aantal: number, k: ReadonlyMap<string, number>) => shuffle(pool).sort((x, y) => (k.get(x.id) ?? 0) - (k.get(y.id) ?? 0)).slice(0, aantal)

/** Heatmap: per hoofdstuk en kaartsoort het aandeel juist (null = nog niet geoefend). */
export function heatmap(logs: LogRec[]) {
  const cellen = new Map<string, { n: number; goed: number }>()
  for (const l of logs) {
    const s = SPEC_BY_ID.get(l.kaartId)
    if (!s) continue
    const k = `${s.hoofdstuk}|${s.kaartSoort}`
    const c = cellen.get(k) ?? { n: 0, goed: 0 }
    c.n++
    c.goed += l.punten
    cellen.set(k, c)
  }
  return cellen
}

export type Vergeet = { id: string; fout: number; keren: number }
export function vergeetlijst(logs: LogRec[], max = 15): Vergeet[] {
  const m = new Map<string, Vergeet>()
  for (const l of logs) { const v = m.get(l.kaartId) ?? { id: l.kaartId, fout: 0, keren: 0 }; v.keren++; if (l.rating === 1) v.fout++; m.set(l.kaartId, v) }
  return [...m.values()].filter((v) => v.fout >= 2).sort((a, b) => b.fout - a.fout || b.keren - a.keren).slice(0, max)
}

/** Verwarringsparen: begrippen/families waar je vaak fout op antwoordt, met hun buren (lijktOp of de andere leden). */
export function verwarringen(logs: LogRec[], max = 10): { paar: string; fout: number }[] {
  const uit = new Map<string, number>()
  for (const l of logs.filter((x) => x.rating === 1)) {
    if (l.kaartId.startsWith('on:el:')) {
      const e = ELEMENTEN.find((x) => `on:el:${x.id.replace(/^on-el-/, '')}` === l.kaartId)
      if (e) uit.set(`${e.term} ↔ ${(e.lijktOp ?? []).join(', ') || '…'}`, (uit.get(`${e.term} ↔ ${(e.lijktOp ?? []).join(', ') || '…'}`) ?? 0) + 1)
    } else if (l.kaartId.startsWith('on:fam:')) {
      const f = FAMILIES.find((x) => `on:fam:${x.id}` === l.kaartId)
      if (f) { const p = f.leden.map((x) => x.naam).join(' ↔ '); uit.set(p, (uit.get(p) ?? 0) + 1) }
    }
  }
  return [...uit].map(([paar, fout]) => ({ paar, fout })).sort((a, b) => b.fout - a.fout).slice(0, max)
}

/** Gemiddeld aandeel kernpunten bij open vragen (log.punten, 0–1). */
export function openGemiddelde(logs: LogRec[]) {
  const o = logs.filter((l) => SPEC_BY_ID.get(l.kaartId)?.soort === 'open')
  return { n: o.length, pct: o.length ? Math.round((100 * o.reduce((a, l) => a + l.punten, 0)) / o.length) : null }
}

export function perDocent(logs: LogRec[]) {
  return DOCENTEN.map((d) => {
    const l = logs.filter((x) => SPEC_BY_ID.get(x.kaartId)?.docent === d)
    return { docent: d, n: l.length, pct: l.length ? Math.round((100 * l.reduce((a, x) => a + x.punten, 0)) / l.length) : null }
  })
}

/** Dekking per hoofdstuk: begrippen, Let op's en matrices die je al geoefend hebt. */
export function dekking(logs: LogRec[]) {
  const geoefend = new Set(logs.map((l) => l.kaartId))
  return ALLE_DELEN.filter((h) => nummer(h.id) >= 1).map((h) => {
    const n = nummer(h.id)
    const specs = ONCO_SPECS.filter((s) => s.nummer === n && !s.oudVak)
    const per = (soort: OncoSpec['kaartSoort']) => { const l = specs.filter((s) => s.kaartSoort === soort); return { totaal: l.length, geoefend: l.filter((s) => geoefend.has(s.id)).length } }
    const letops = new Set(specs.filter((s) => s.letop).map((s) => s.letop!))
    const letopGeoefend = new Set(specs.filter((s) => s.letop && geoefend.has(s.id)).map((s) => s.letop!))
    const aantalLetop = h.secties.reduce((a, s) => a + s.blokken.filter((b) => b.t === 'callout' && b.soort === 'letop').length, 0)
    return { hoofdstuk: h.id, begrippen: per('element'), matrices: per('oefening'), alle: { totaal: specs.length, geoefend: specs.filter((s) => geoefend.has(s.id)).length }, letop: { totaal: aantalLetop, gedekt: letops.size, geoefend: letopGeoefend.size } }
  })
}

/** Secties waar je recent fouten maakte, met aantal fouten. */
export function herhaalSecties(logs: LogRec[], max = 12) {
  const m = new Map<string, number>()
  for (const l of logs.filter((x) => x.rating === 1)) { const s = SPEC_BY_ID.get(l.kaartId)?.sectie; if (s) m.set(s, (m.get(s) ?? 0) + 1) }
  return [...m].sort((a, b) => b[1] - a[1]).slice(0, max).map(([sectie, fout]) => ({ sectie, fout }))
}
