// De kaarten van Preventieve mondzorg. Fase 2 (skelet): de vragenbank is nog leeg.
// Later: `scripts/pmz/import.mjs` schrijft `inhoud/*.json` uit `../tandheelkunde/Preventieve mondzorg/vragen/*.json`.
// Kaart-id's beginnen met `pm:` (zie MONDZORG_PREFIX in lib/vakken.ts) en worden nooit hernoemd.
import ruw from './inhoud/vragen.json'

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

export const PMZ_SPECS: PmzSpec[] = (ruw as unknown as { vragen: PmzSpec[] }).vragen
