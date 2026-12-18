// Logboek voor de interactieve trainers: alleen db.logs (rapport), geen FSRS. Bestaande kaarten (tbs:pico:*, tbs:st:*,
// tbs:sc:*) loggen met hun spec; eigen oefeningen (tbs:oef:*) met een eigen record. Kaart-id's nooit hernoemen.
import { db } from '../../../../lib/db'
import { logVan } from '../../../../lib/srs'
import { K } from '../../bank'
import { TBS_TYPE } from '../../kaarten'
import { blokVan } from '../../types'

/** Een eigen oefening (geen kaart in de bank): tbs:oef:<id>. */
export const oefId = (id: string) => `tbs:oef:${id}`

export async function logOefening(kaartId: string, o: { juist: boolean; ms: number; gegeven?: string; hoofdstuk: number; punten?: number }) {
  const spec = K.byId.get(kaartId)
  const rec = spec ?? { id: kaartId, hoofdstuk: `TBS${o.hoofdstuk}`, soort: 'begrijpen', type: TBS_TYPE, prof: blokVan(o.hoofdstuk) }
  await db.logs.add(logVan(rec, o.juist ? 3 : 1, o.punten ?? (o.juist ? 1 : 0), o.ms, 'oefenen', new Date(), o.gegeven))
}
