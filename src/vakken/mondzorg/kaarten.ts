// De kaarten van de vragenbank van Preventieve mondzorg (bank.ts; `scripts/pmz/import.mjs` schrijft `inhoud/*.json`
// uit `../tandheelkunde/Preventieve mondzorg/vragen/*.json`).
// Kaart-id's beginnen met `pm:` (zie MONDZORG_PREFIX in lib/vakken.ts) en worden nooit hernoemd.
import { BANK } from './bank'

export type PmzSpec = {
  /** `pm:<vorm>:<id>` */
  id: string
  /** PM1–PM13 */
  hoofdstuk: string
  /** sectie-id uit samenvatting.json */
  sectie: string
  /** waar het feit vandaan komt, bv. "H10 · Recall-interval" */
  bron: string
  teControleren?: boolean
}

export const PMZ_SPECS: PmzSpec[] = BANK.map((s) => ({ id: s.id, hoofdstuk: s.hoofdstuk, sectie: s.sectie, bron: s.bron, teControleren: !!s.teControleren }))
