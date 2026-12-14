// Dia-figuren met afgedekte labels (met de hand geplaatst; nakijken als een figuur verandert).
// Coördinaten relatief 0–1: links, boven, breedte, hoogte.
import type { Masker } from '../types'

export type Figuurkaart = { naam: string; bestand: string; hoofdstuk: number; sectie: string; vraag: string; labels: string[]; maskers: Masker[] }

const M = (x0: number, y0: number, x1: number, y1: number): Masker => [x0, y0, +(x1 - x0).toFixed(3), +(y1 - y0).toFixed(3)]

const NEUS_BOVEN = [M(0.71, 0.03, 0.99, 0.08), M(0.72, 0.165, 1, 0.21), M(0.72, 0.232, 0.99, 0.278), M(0.71, 0.276, 0.98, 0.318), M(0.72, 0.352, 0.99, 0.39), M(0.71, 0.406, 0.98, 0.45)]
const NEUS_ONDER = [M(0.58, 0.55, 0.83, 0.59), M(0.72, 0.62, 0.9, 0.69), M(0.33, 0.665, 0.49, 0.725), M(0.8, 0.705, 0.955, 0.775), M(0.34, 0.795, 0.49, 0.86), M(0.78, 0.905, 0.94, 0.98), M(0.355, 0.92, 0.505, 0.99)]
const SINUS = [M(0.755, 0.17, 0.97, 0.31)]
const FARYNX = [M(0.06, 0.005, 0.21, 0.065), M(0.155, 0.685, 0.34, 0.785), M(0.235, 0.8, 0.42, 0.91), M(0.295, 0.945, 0.485, 1)]
const WAND = [M(0.8, 0.045, 0.965, 0.135), M(0.775, 0.275, 1, 0.345), M(0.775, 0.41, 0.97, 0.485), M(0.775, 0.525, 0.945, 0.665), M(0.77, 0.675, 0.97, 0.82), M(0.775, 0.835, 0.995, 0.905)]
const EPITHEEL = [M(0.025, 0.79, 0.15, 0.9), M(0.19, 0.79, 0.27, 0.9), M(0.34, 0.79, 0.405, 0.9), M(0.505, 0.79, 0.625, 0.9), M(0.675, 0.79, 0.815, 0.9), M(0.9, 0.79, 0.98, 0.9), M(0.01, 0.885, 0.11, 0.995), M(0.17, 0.885, 0.235, 0.96), M(0.275, 0.875, 0.37, 0.995), M(0.39, 0.875, 0.485, 0.995), M(0.645, 0.885, 0.715, 0.96), M(0.875, 0.885, 0.975, 0.995)]
const LARYNX_ETAGES = [M(0.6, 0, 0.72, 0.055), M(0.625, 0.085, 0.725, 0.145), M(0.6, 0.165, 0.74, 0.225), M(0.62, 0.335, 0.81, 0.395), M(0.62, 0.44, 1, 0.5), M(0.645, 0.515, 0.835, 0.575), M(0.61, 0.595, 0.865, 0.655), M(0.63, 0.75, 0.845, 0.81), M(0.61, 0.945, 0.81, 1)]
const ACINUS = [M(0.4, 0, 0.98, 0.095), M(0.4, 0.14, 0.76, 0.225), M(0.575, 0.42, 1, 0.515), M(0.575, 0.91, 0.87, 1)]
const MEDIASTINUM = [M(0.41, 0.285, 0.7, 0.38), M(0.31, 0.565, 0.6, 0.665), M(0.19, 0.45, 0.3, 0.86), M(0.64, 0.39, 0.8, 0.82)]
const ALVEOOL = [M(0.11, 0.01, 0.415, 0.165), M(0.485, 0.02, 0.77, 0.115), M(0.825, 0.085, 1, 0.185), M(0.085, 0.18, 0.33, 0.23), M(0.03, 0.238, 0.23, 0.29), M(0.08, 0.525, 0.23, 0.625), M(0.515, 0.495, 0.635, 0.55), M(0.835, 0.945, 0.995, 1)]
const OP_ALVEOOL = [M(0.03, 0, 0.165, 0.04), M(0.03, 0.135, 0.165, 0.18), M(0.86, 0.035, 0.97, 0.08), M(0.435, 0.09, 0.6, 0.12), M(0.84, 0.145, 0.98, 0.19), M(0.855, 0.23, 0.975, 0.262)]

export const FIGUREN: Figuurkaart[] = [
  { naam: 'WE1_p013', bestand: 'WE1_p013.jpg', hoofdstuk: 1, sectie: 'ad1-uitwendige-neus-en-neusholte', vraag: 'De neusholte: benoem de conchae, de meatus en de structuur in het midden.', labels: ['Concha superior', 'Meatus nasi superior', 'Concha media', 'Meatus nasi medius', 'Concha inferior', 'Meatus nasi inferior', 'Neusseptum (frontale doorsnede)'], maskers: [...NEUS_BOVEN, ...NEUS_ONDER] },
  { naam: 'WE1_p021', bestand: 'WE1_p021.jpg', hoofdstuk: 1, sectie: 'ad1-de-neusbijholten-paranasale-sinussen', vraag: 'Welke neusbijholten horen bij de vier kleuren (2, 9, 5 en 7)?', labels: ['2 (oranje): voorhoofdsholten (sinus frontalis)', '9 (blauw): wiggebeenholten (sinus sphenoidalis)', '5 (groen): zeefbeenholten (sinus ethmoidalis)', '7 (paars): kaakholten (sinus maxillaris)'], maskers: SINUS },
  { naam: 'WE1_p031', bestand: 'WE1_p031.jpg', hoofdstuk: 1, sectie: 'ad1-de-farynx', vraag: 'Mediane doorsnede van hoofd en hals: benoem de vier structuren met een pijl en de etages N, O en H van de farynx.', labels: ['Palatum', 'Os hyoideum', 'Cartilago epiglottica', 'Cartilago cricoidea', 'N = nasofarynx', 'O = orofarynx', 'H = hypofarynx (laryngofarynx)'], maskers: FARYNX },
  { naam: 'WE1_p035', bestand: 'WE1_p035.jpg', hoofdstuk: 1, sectie: 'ad1-zes-lagen-die-geleidelijk-veranderen', vraag: 'Benoem de lagen van de wand van het gasgeleidingsstelsel.', labels: ['Epitheel', 'Basale membraan', 'Lamina propria', 'Glad spierweefsel', 'Seromucineuze klieren', 'Bot of kraakbeen'], maskers: WAND },
  { naam: 'WE1_p056', bestand: 'WE1_p056.jpg', hoofdstuk: 1, sectie: 'ad1-de-epithelia-van-het-gasgeleidingsstelsel', vraag: 'Respiratoir epitheel: benoem eerst de zes cellen van de bovenste rij labels (van links naar rechts), dan wat in de onderste rij staat: membraan en zenuwen, en de twee andere celtypes.', labels: ['Slijmbekercel (goblet cell)', 'Trilhaarcellen', 'Borstelcel (brush cell)', 'Slijmbekercel die secreet loslaat', 'Ongedifferentieerde cel', 'Sereuze cel', 'Basale membraan en zenuwuiteinden', 'Basale cellen', 'Kulchitsky-cel (neuro-endocrien)'], maskers: EPITHEEL },
  { naam: 'WE2_p048', bestand: 'WE2_p048.jpg', hoofdstuk: 2, sectie: 'ad2-de-plooien-en-etages', vraag: 'Frontale doorsnede van de larynx: benoem de structuren en etages aan de rechterkant.', labels: ['Epiglottis', 'Thyroid', 'Vestibulum', 'Valse stemband', 'Ventriculus (sinus van Morgagni)', 'Ware stemband', 'Cavum infraglotticum', 'Lamina van het cricoid', 'Arcus van het cricoid'], maskers: LARYNX_ETAGES },
  { naam: 'WE3_p025', bestand: 'WE3_p025.jpg', hoofdstuk: 3, sectie: 'ad3-van-hoofdbronchus-tot-acinus', vraag: 'Van bronchiolus tot sacculus: benoem de vier onderdelen (van boven naar onder).', labels: ['Terminale bronchiolus', 'Respiratoire bronchioli', 'Alveolaire ductulus', 'Alveolaire sacculus'], maskers: ACINUS },
  { naam: 'WE3_p045', bestand: 'WE3_p045.jpg', hoofdstuk: 3, sectie: 'ad3-het-mediastinum', vraag: 'Benoem de vier compartimenten van het mediastinum.', labels: ['Mediastinum superius', 'Mediastinum medium', 'Mediastinum anterius', 'Mediastinum posterius'], maskers: MEDIASTINUM },
  { naam: 'WE3_p077', bestand: 'WE3_p077.jpg', hoofdstuk: 3, sectie: 'ad3-kleine-en-grote-alveolaire-epitheelcellen', vraag: 'De alveolaire wand: benoem de cellen en onderdelen.', labels: ['Type II-alveolaire cel (maakt surfactant)', 'Vochtlaag met surfactant', 'Alveolaire macrofaag', 'Type I-alveolaire cel', 'Interstitieel vocht', 'Longcapillair', 'Alveool', 'Erytrocyt'], maskers: ALVEOOL },
  { naam: 'BL_p011', bestand: 'BL_p011.jpg', hoofdstuk: 4, sectie: 'ad4-organiserende-pneumonie-wondheling-in-de-alveool', vraag: 'Benoem de onderdelen van de normale alveool (bovenste tekening).', labels: ['Type I-alveolaire cel', 'Type II-alveolaire cel', 'Alveolaire capillair', 'Alveolaire ruimte', 'Alveolaire macrofaag', 'Fibroblast'], maskers: OP_ALVEOOL },
]

/** Afdekvlakken voor beeldvragen waarvan de figuur het antwoord verklapt. */
export const VRAAGMASKERS: Record<string, Masker[]> = {
  'ad-h1-099': FARYNX,
  'ad-h2-033': [M(0.2, 0.208, 0.32, 0.24), M(0.235, 0.47, 0.405, 0.51)],
  'ad-h2-080': LARYNX_ETAGES,
  'ad-h3-066': MEDIASTINUM,
  'ad-h3-112': [M(0.11, 0.01, 0.415, 0.165)],
  'ad-h4-063': [M(0.85, 0.205, 0.98, 0.28)],
}
