// Vlakken die tekst op een diafiguur afdekken zolang die het antwoord zou verklappen; na het antwoord verdwijnen ze.
// Per vraag (dezelfde figuur dient soms voor meerdere vragen). Relatief: [links, boven, breedte, hoogte].
import type { Masker } from '../types'

const P: Record<string, Masker[]> = {
  nierligging: [[0.52, 0.1, 0.48, 0.78]],
  jga: [[0, 0.12, 0.22, 0.7], [0.48, 0.02, 0.34, 0.09], [0.855, 0.235, 0.145, 0.06]],
  natrium: [[0.72, 0.93, 0.2, 0.07], [0.44, 0.97, 0.29, 0.03]],
  exfoliatie: [[0.62, 0.29, 0.07, 0.05]],
  ureum: [[0.485, 0.055, 0.25, 0.09], [0.33, 0.175, 0.212, 0.11]],
  natriumbalans: [[0.03, 0.02, 0.96, 0.17], [0.68, 0.59, 0.12, 0.1], [0.44, 0.67, 0.13, 0.09], [0.04, 0.875, 0.92, 0.125]],
  adh: [[0.02, 0.05, 0.94, 0.11], [0.04, 0.26, 0.76, 0.17], [0.04, 0.5, 0.43, 0.25], [0.645, 0.52, 0.11, 0.075], [0.82, 0.745, 0.11, 0.085]],
  volumeprikkel: [[0.39, 0.775, 0.17, 0.075]],
  mictie: [[0, 0.16, 0.47, 0.84], [0.695, 0.39, 0.095, 0.095]],
  cystometrie: [[0.63, 0.2, 0.37, 0.8]],
  urgentie: [[0.58, 0.84, 0.42, 0.16], [0, 0, 0.65, 0.2], [0, 0.2, 0.49, 0.8], [0.565, 0.51, 0.155, 0.06]],
  stress: [[0, 0, 0.69, 0.21], [0, 0.22, 0.487, 0.78], [0.6, 0.36, 0.32, 0.048]],
  segmenten: [[0.39, 0.485, 0.066, 0.028], [0.757, 0.419, 0.064, 0.03], [0.745, 0.945, 0.066, 0.033]],
  enac: [[0.045, 0.63, 0.06, 0.062]],
  proteinurie: [[0, 0, 1, 0.61]],
  heterogeniteit: [[0, 0.03, 1, 0.11], [0.685, 0.17, 0.315, 0.75]],
  hyperfiltratie: [[0, 0.04, 1, 0.33], [0.515, 0.44, 0.485, 0.52]],
  stenose: [[0, 0.05, 1, 0.25]],
  splay: [[0.25, 0.68, 0.055, 0.05]],
}

export const MASKERS: Record<string, Masker[]> = {
  'nu-h1-021': P.nierligging,
  'nu-h1-035': P.segmenten,
  'nu-h1-086': P.jga,
  'nu-h1-087': P.natrium,
  'nu-h1-158': P.exfoliatie,
  'nu-h5-031': P.splay,
  'nu-h7-032': P.enac,
  'nu-h8-056': P.ureum,
  'nu-h8-057': P.ureum,
  'nu-h9-013': P.natriumbalans,
  'nu-h9-014': P.natriumbalans,
  'nu-h9-036': P.volumeprikkel,
  'nu-h9-046': P.adh,
  'nu-h9-047': P.adh,
  'nu-h11-072': P.mictie,
  'nu-h11-083': P.cystometrie,
  'nu-h11-101': P.stress,
  'nu-h11-102': P.urgentie,
  'nu-h12-014': P.proteinurie,
  'nu-h12-057': P.heterogeniteit,
  'nu-h12-066': P.hyperfiltratie,
  'nu-h12-067': P.stenose,
}

export const maskersVoor = (vraagId: string): Masker[] => MASKERS[vraagId] ?? []
