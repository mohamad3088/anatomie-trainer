// Welke kaart hoort bij welke sectie van de samenvatting (via de bron "H3 › kop")? Voor Lezen (controlevragen, geoefend).
import { DB } from './databank'
import { sectieVanBron } from './inhoud'
import { REL, SPECS, THK, type OkSpec } from './kaarten'

export const SECTIE_VAN = new Map<string, string>()
for (const k of REL) {
  const s = sectieVanBron(k.feiten[0].bron)
  if (s) SECTIE_VAN.set(k.id, s)
}
for (const st of DB.stellingen) {
  const s = sectieVanBron(st.bron)
  if (s) SECTIE_VAN.set(`${THK}st:${st.id}`, s)
}
for (const r of DB.routes) {
  const s = sectieVanBron(r.bron)
  if (s) SECTIE_VAN.set(`${THK}route:${r.id}`, s)
}

export const SPECS_PER_SECTIE = new Map<string, OkSpec[]>()
for (const sp of SPECS) {
  const s = SECTIE_VAN.get(sp.id)
  if (!s) continue
  if (!SPECS_PER_SECTIE.has(s)) SPECS_PER_SECTIE.set(s, [])
  SPECS_PER_SECTIE.get(s)!.push(sp)
}
