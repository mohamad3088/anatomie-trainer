// Alle generatoren van fase 3 en de eigen SVG-figuren bij oude vragen.
import type { Gen } from './basis'
import { EXPERIMENT } from './experiment'
import { GRAFIEK } from './grafiek'
import { HERKENNEN } from './herken'
import { REKEN } from './reken'
import { VOLGORDE } from './volgorde'
import { apLijn, apPaneel, maaltijdPaneel, O2_X, O2_Y, o2Lijn, type Visueel } from './visueel'

export const GENERATOREN: Gen[] = [...GRAFIEK, ...REKEN, ...HERKENNEN, ...EXPERIMENT, ...VOLGORDE]
export type { Gen }

/** Eigen tekening bij een oude vraag (nr → figuur); vervangt de dia of de beschrijving. */
export const OUD_VISUEEL: Record<number, Visueel> = {
  2: { soort: 'molecule', id: 'triglyceride' },
  80: { soort: 'hart', nadruk: 'mitralis' },
  13: { soort: 'grafiek', panelen: [{ x: O2_X, y: O2_Y, lijnen: [o2Lijn(18, { label: 'A', kleur: 0 }), o2Lijn(26, { label: 'B', kleur: 1 }), o2Lijn(36, { label: 'C', kleur: 2 })] }] },
  47: { soort: 'grafiek', panelen: [apPaneel([apLijn('normaal', { label: 'normaal' }), apLijn('kblok', { stip: true, kleur: 1, label: 'na de stof' })])] },
  65: {
    soort: 'grafiek',
    panelen: (['glucose', 'insuline', 'glucagon'] as const).map((s, i) => { const p = maaltijdPaneel(s, `Grafiek ${i + 1}`); return { ...p, y: { ...p.y, label: ['mg/dL', 'µU/ml', 'pg/ml'][i] } } }),
  },
  74: { soort: 'grafiek', panelen: [{ x: O2_X, y: O2_Y, lijnen: [o2Lijn(18, { label: 'A (gans)', kleur: 0 }), o2Lijn(32, { label: 'B (eend)', kleur: 1 })] }] },
}
