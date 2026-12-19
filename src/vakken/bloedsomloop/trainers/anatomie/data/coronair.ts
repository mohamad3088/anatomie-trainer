// De coronairen als redeneerketting (H12, "De coronaire circulatie" en "Veneuze drainage van het hart"):
// dominantie → wie levert de r. interventricularis posterior (PD) → welke papillairspier → welke vene loopt mee.

export const SEC_COR = 'bl12-de-coronaire-circulatie'
export const SEC_COR_VEN = 'bl12-veneuze-drainage-van-het-hart'

export type Dominantie = 'rechts' | 'links'

export const ARTERIE = {
  rca: 'a. coronaria dextra (RCA)',
  lca: 'a. coronaria sinistra (hoofdstam)',
  lad: 'r. interventricularis anterior (LAD)',
  cx: 'r. circumflexus',
  pd: 'r. interventricularis posterior (PD)',
  intermedius: 'r. intermedius',
} as const
export type ArterieId = keyof typeof ARTERIE

/** Wie levert de PD? Rechtsdominant (meest frequent): de RCA; linksdominant: de r. circumflexus. */
export const pdBron = (d: Dominantie): ArterieId => (d === 'rechts' ? 'rca' : 'cx')

export const PAPILLAIR = {
  posterior: 'm. papillaris posterior (posteromediaal) van de mitralisklep',
  anterior: 'm. papillaris anterior (anterolateraal) van de mitralisklep',
  septalis: 'm. papillaris septalis',
} as const
export type PapillairId = keyof typeof PAPILLAIR

/** Bevloeiing van de papillairspieren van de mitralisklep. */
export function papillairBron(p: PapillairId, d: Dominantie): ArterieId[] {
  if (p === 'posterior') return [pdBron(d)]
  if (p === 'anterior') return ['lad', 'cx']
  return [] // septalis hoort bij de tricuspidalisklep (rechter ventrikel)
}
/** De papillairspier van de mitralisklep die van één enkele arterie afhangt (en dus kwetsbaarder is). */
export const kwetsbarePapillair = (): PapillairId => 'posterior'

export const VENE = {
  magna: 'v. cordis magna',
  media: 'v. cordis media',
  parva: 'v. cordis parva',
  sinus: 'sinus coronarius',
  anteriores: 'vv. cordis anteriores',
} as const
export type VeneId = keyof typeof VENE

/** Welke vene loopt mee met welke arterie (de vene ligt in dezelfde sulcus, ongeacht de dominantie). */
export const MEEGAANDE_VENE: Partial<Record<ArterieId, VeneId>> = { lad: 'magna', pd: 'media', rca: 'parva' }

export const VENE_FOUT: Record<VeneId, string> = {
  magna: 'De v. cordis magna klimt op in de sulcus interventricularis anterior, samen met de LAD.',
  media: 'De v. cordis media ligt in de sulcus interventricularis posterior, samen met de PD.',
  parva: 'De v. cordis parva loopt met de RCA in de rechter sulcus coronarius.',
  sinus: 'De sinus coronarius is het verzamelvat in de sulcus coronarius (achteraan), geen vene langs één arterie.',
  anteriores: 'De vv. cordis anteriores liggen op de rechter ventrikel en monden rechtstreeks in het rechter atrium.',
}
export const ARTERIE_FOUT: Record<ArterieId, string> = {
  rca: 'De RCA levert de PD alleen bij een rechtsdominant hart.',
  lca: 'De hoofdstam splitst in LAD en circumflex; ze levert de PD niet rechtstreeks.',
  lad: 'De LAD loopt vooraan in de sulcus interventricularis anterior naar de apex, niet achteraan.',
  cx: 'De r. circumflexus levert de PD alleen bij een linksdominant hart.',
  pd: 'De PD is zelf de tak in de sulcus interventricularis posterior.',
  intermedius: 'De r. intermedius is een soms aanwezige derde tak tussen LAD en circumflex.',
}

/** Wat elke arterie bevloeit (voor uitleg en leermodus). */
export const BEVLOEIT: Record<'rca' | 'lca', string> = {
  rca: 'het rechterhart, de conus en meestal het dorsale deel van het septum en de onderwand van de linker ventrikel; meestal ook de sinusknoop en de AV-knoop',
  lca: 'het grootste deel van het linkerhart (via de LAD met diagonaaltakken en de circumflex met lateraal- en inferolateraaltakken)',
}
