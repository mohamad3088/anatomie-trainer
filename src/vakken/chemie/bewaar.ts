// Eén beantwoorde chemievraag bewaren: log (antwoord en verantwoording apart in `gegeven`) en FSRS-planning
// met als kwaliteit het minimum van beide. Demo-kaarten (fase 1) worden gelogd maar niet gepland.
import { db, type KaartRec, type LogRec } from '../../lib/db'
import { logVan, nieuweKaart, pasToe } from '../../lib/srs'
import { KAART, specVan } from './kaarten'
import { gegevenVan, kwaliteit, rating } from './score'
import type { Uitkomst } from './types'

export async function bewaar(kaartId: string, u: Uitkomst, ms: number, bron: LogRec['bron'], retentie = 0.9) {
  const k = KAART.get(kaartId)
  if (!k) return
  const s = specVan(k)
  const nu = new Date()
  const r = rating(u)
  await db.logs.add(logVan(s, r, kwaliteit(u), ms, bron, nu, gegevenVan(u)))
  if (k.demo || bron === 'leren') return
  const rec: KaartRec = (await db.kaarten.get(kaartId)) ?? nieuweKaart(s, nu)
  await db.kaarten.put(pasToe(rec, r, nu, retentie).rec)
}
