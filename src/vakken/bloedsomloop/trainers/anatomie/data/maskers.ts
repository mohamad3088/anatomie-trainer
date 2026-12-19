// Afdekvlakken op de werkzittingfiguren van Verbrugghe (public/figs-bloed/), met de hand geplaatst over de Engelse
// labels (bekeken met een overlay op de figuur). Pixels [x0, y0, x1, y1] in de oorspronkelijke figuur; `rel()` maakt
// er relatieve vlakken van ([links, boven, breedte, hoogte], 0–1, zoals nefro/data/maskers.ts). Een vlak met `label`
// kan gevraagd worden; zonder label dekt het alleen tekst af die het antwoord verklapt. `waar` = waar de structuur
// volgens de samenvatting ligt (wordt de benoemde fout als iemand dit vlak verkeerd kiest).
// Nakijken als een figuur verandert.

export type Vlak = { id: string; px: [number, number, number, number]; label?: string; waar?: string }
export type Figuur = { bestand: string; breed: number; hoog: number; titel: string; sectie: string; vlakken: Vlak[] }

const COR_LABELS = {
  rca: { label: 'a. coronaria dextra', waar: 'ontspringt in de rechter sinus aortae en draait onder de auricula dextra naar rechts in de sulcus coronarius' },
  lca: { label: 'a. coronaria sinistra (hoofdstam)', waar: 'ontspringt in de linker sinus aortae en loopt dorsaal van de truncus pulmonalis naar links' },
  cx: { label: 'r. circumflexus', waar: 'draait langs links rond het hart in de sulcus coronarius' },
  lad: { label: 'r. interventricularis anterior (LAD)', waar: 'loopt vooraan in de sulcus interventricularis anterior naar de apex' },
  diag: { label: 'diagonaaltak van de LAD', waar: 'is een zijtak van de LAD naar de linker ventrikel' },
  pd: { label: 'r. interventricularis posterior (PD)', waar: 'daalt achteraan in de sulcus interventricularis posterior naar de apex' },
  ra: { label: 'rechter atrium', waar: 'ligt rechts, achter de auricula dextra' },
  rv: { label: 'rechter ventrikel', waar: 'ligt vooraan op de facies sternocostalis, rechts van de sulcus interventricularis anterior' },
  lv: { label: 'linker ventrikel', waar: 'ligt links van de sulcus interventricularis anterior en vormt de apex' },
  laur: { label: 'auricula sinistra', waar: 'is het wormvormige linker hartoortje dat rond de truncus pulmonalis naar voren krult' },
}

export const FIGUREN: Record<string, Figuur> = {
  rechtsdominant: {
    bestand: 'MWZ_p022.jpg', breed: 1470, hoog: 1105, titel: 'Coronairen, vooraanzicht', sectie: 'bl12-de-coronaire-circulatie',
    vlakken: [
      { id: 'sa', px: [25, 250, 325, 312] },
      { id: 'rca', px: [5, 442, 270, 474], ...COR_LABELS.rca },
      { id: 'ra', px: [125, 575, 275, 607], ...COR_LABELS.ra },
      { id: 'rv', px: [100, 685, 272, 717], ...COR_LABELS.rv },
      { id: 'rmarg', px: [95, 965, 390, 1034] },
      { id: 'pd', px: [680, 1002, 1060, 1066], ...COR_LABELS.pd },
      { id: 'lca', px: [830, 168, 1078, 200], ...COR_LABELS.lca },
      { id: 'laur', px: [965, 265, 1103, 298], ...COR_LABELS.laur },
      { id: 'cx', px: [1018, 358, 1290, 424], ...COR_LABELS.cx },
      { id: 'lmarg', px: [1060, 510, 1320, 576] },
      { id: 'lad', px: [1072, 630, 1368, 728], ...COR_LABELS.lad },
      { id: 'lv', px: [1080, 768, 1236, 800], ...COR_LABELS.lv },
      { id: 'diag', px: [1082, 876, 1466, 942], ...COR_LABELS.diag },
    ],
  },
  linksdominant: {
    bestand: 'MWZ_p023.jpg', breed: 1258, hoog: 986, titel: 'Coronairen, vooraanzicht', sectie: 'bl12-de-coronaire-circulatie',
    vlakken: [
      { id: 'lca', px: [730, 147, 932, 180], ...COR_LABELS.lca },
      { id: 'sa', px: [25, 234, 286, 292] },
      { id: 'cx', px: [886, 308, 1106, 365], ...COR_LABELS.cx },
      { id: 'lmarg', px: [924, 446, 1136, 503] },
      { id: 'rca', px: [4, 536, 219, 569], ...COR_LABELS.rca },
      { id: 'lad', px: [936, 548, 1230, 608], ...COR_LABELS.lad },
      { id: 'diag', px: [941, 761, 1252, 822], ...COR_LABELS.diag },
      { id: 'rmarg', px: [100, 841, 339, 901] },
      { id: 'pd', px: [580, 876, 1012, 935], ...COR_LABELS.pd },
    ],
  },
  venen: {
    bestand: 'MWZ_p024.jpg', breed: 1335, hoog: 1010, titel: 'Veneuze drainage van het hart (achterzijde)', sectie: 'bl12-veneuze-drainage-van-het-hart',
    vlakken: [
      { id: 'magna', px: [176, 371, 389, 405], label: 'v. cordis magna', waar: 'klimt op in de sulcus interventricularis anterior en loopt via het linker deel van de sulcus coronarius naar de sinus' },
      { id: 'post', px: [6, 534, 259, 568], label: 'v. posterior ventriculi sinistri', waar: 'ligt op de facies diaphragmatica van de linker ventrikel' },
      { id: 'sinus', px: [88, 741, 266, 775], label: 'sinus coronarius', waar: 'ligt achteraan in de sulcus coronarius, tussen linker atrium en linker ventrikel, en mondt uit in het rechter atrium' },
      { id: 'parva', px: [1116, 629, 1329, 663], label: 'v. cordis parva', waar: 'loopt met de RCA in de rechter sulcus coronarius' },
      { id: 'media', px: [939, 883, 1166, 918], label: 'v. cordis media', waar: 'klimt op in de sulcus interventricularis posterior en mondt loodrecht uit in de sinus' },
    ],
  },
  skelet: {
    bestand: 'MWZ_p026.jpg', breed: 887, hoog: 1175, titel: 'Het fibreus skelet van het hart', sectie: 'bl12-het-fibreus-skelet',
    vlakken: [
      { id: 'arch', px: [650, 60, 740, 84], label: 'arcus aortae', waar: 'is de boog bovenaan' },
      { id: 'rpa', px: [695, 220, 840, 244], label: 'a. pulmonalis dextra', waar: 'loopt naar rechts, achter de aorta ascendens' },
      { id: 'tp', px: [84, 388, 192, 410], label: 'truncus pulmonalis', waar: 'ligt het meest anterieur en vertrekt aan de pulmonalisklep' },
      { id: 'asc', px: [692, 384, 800, 405], label: 'aorta ascendens', waar: 'vertrekt aan de aortaklep, achter de truncus pulmonalis' },
      { id: 'conus', px: [54, 421, 250, 466], label: 'conusligament (lig. infundibulare)', waar: 'verbindt de pulmonalisannulus wazig met de aortaklepannulus' },
      { id: 'ostia', px: [660, 458, 818, 480] },
      { id: 'pulmatt', px: [56, 493, 236, 537] },
      { id: 'aortatt', px: [610, 526, 855, 589] },
      { id: 'ltrig', px: [156, 553, 280, 576], label: 'trigonum fibrosum sinistrum', waar: 'is het verstevigde linker uiteinde van de aorto-mitrale verbinding' },
      { id: 'curtain', px: [160, 648, 310, 682], label: 'subaortic curtain', waar: 'is de verbinding van de aortaklepannulus naar het voorste mitralisklepblad (aorto-mitrale continuïteit)' },
      { id: 'antleaf', px: [152, 683, 302, 714] },
      { id: 'mitral', px: [96, 732, 308, 758], label: 'annulus van de mitralisklep', waar: 'is de linker ring, sterk verbonden met de aortaklepannulus' },
      { id: 'todaro', px: [590, 696, 700, 722], label: 'pees van Todaro', waar: 'is de derde zijde van de driehoek van Koch' },
      { id: 'membr', px: [577, 728, 727, 752], label: 'pars membranacea', waar: 'is het fibreuze septumdeel tussen mitralis- en tricuspidalisannulus, waar de bundel van His doorgaat' },
      { id: 'avnode', px: [550, 758, 732, 781], label: 'AV-knoop', waar: 'ligt rechts op het septum in de driehoek van Koch' },
      { id: 'filaL', px: [96, 758, 190, 782] },
      { id: 'sulcL', px: [26, 789, 180, 812] },
      { id: 'septleaf', px: [495, 790, 705, 815] },
      { id: 'tric', px: [494, 826, 725, 849], label: 'annulus van de tricuspidalisklep', waar: 'is de rechter ring, via het trigonum fibrosum dextrum verbonden met aorta- en mitralisannulus' },
      { id: 'filaR', px: [636, 858, 725, 880] },
      { id: 'sulcR', px: [631, 876, 780, 899] },
      { id: 'rtrig', px: [111, 961, 265, 999], label: 'trigonum fibrosum dextrum', waar: 'verbindt de tricuspidalisannulus met aorta- en mitralisannulus (centraal fibreus lichaam)' },
    ],
  },
}

/** Relatief vlak [links, boven, breedte, hoogte] (0–1). */
export function rel(f: Figuur, v: Vlak): [number, number, number, number] {
  const [x0, y0, x1, y1] = v.px
  const r = (x: number) => Math.round(x * 10000) / 10000
  return [r(x0 / f.breed), r(y0 / f.hoog), r((x1 - x0) / f.breed), r((y1 - y0) / f.hoog)]
}
export const vraagbaar = (f: Figuur) => f.vlakken.filter((v) => v.label)
