// Hulpjes voor de stellingenpools. Elke stelling komt uit de samenvatting (zie `sectie`).
import type { Uitspraak } from '../../basis'

export type Pool = { id: string; titel: string; onderwerp: string; hoofdstuk: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8; sectie: string; stellingen: Uitspraak[]; klassieker?: string }

/** Juiste stelling, met optionele toelichting. */
export const J = (t: string, waarom?: string): Uitspraak => ({ t, w: true, waarom })
/** Foute stelling: `waarom` zegt hoe het wel zit. */
export const F = (t: string, waarom: string, mis = 'eigenschap-verwisseld'): Uitspraak => ({ t, w: false, waarom, mis })
