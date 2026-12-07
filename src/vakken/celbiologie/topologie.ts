// Topologie van membraaneiwitten en de weg van een eiwit door de cel, uit regels berekend.

export type Ontwerp = {
  segmenten: number
  signaalpeptide: boolean
  /** kant van de N-terminus (met signaalpeptide altijd exoplasmatisch) */
  nCyto: boolean
}
export type Zijde = 'cyto' | 'exo'
export type SegmentRol = 'starttransfer (type II)' | 'starttransfer (type III)' | 'starttransfer' | 'stoptransfer'

export const nCytoVan = (o: Ontwerp) => !o.signaalpeptide && o.nCyto

/** Stuk i (0 = N-terminus, i = lus na segment i, laatste = C-terminus). */
export function zijde(o: Ontwerp, i: number): Zijde {
  return nCytoVan(o) === (i % 2 === 0) ? 'cyto' : 'exo'
}

export const stukken = (o: Ontwerp): Zijde[] => Array.from({ length: o.segmenten + 1 }, (_, i) => zijde(o, i))

export function segmentRol(o: Ontwerp, k: number): SegmentRol {
  if (k === 1 && !o.signaalpeptide) return o.nCyto ? 'starttransfer (type II)' : 'starttransfer (type III)'
  return zijde(o, k - 1) === 'cyto' ? 'starttransfer' : 'stoptransfer'
}

export const eiwitType = (o: Ontwerp): 'type I' | 'type II' | 'type III' | 'type IV' =>
  o.segmenten > 1 ? 'type IV' : o.signaalpeptide ? 'type I' : o.nCyto ? 'type II' : 'type III'

export const stukNaam = (o: Ontwerp, i: number) => (i === 0 ? 'het N-terminale stuk' : i === o.segmenten ? 'het C-terminale stuk' : `de lus tussen TM${i} en TM${i + 1}`)

export const beschrijf = (o: Ontwerp) =>
  o.signaalpeptide
    ? `een N-terminaal signaalpeptide gevolgd door ${o.segmenten} hydrofobe transmembraansegment${o.segmenten > 1 ? 'en' : ''}`
    : `geen signaalpeptide en ${o.segmenten} transmembraansegment${o.segmenten > 1 ? 'en' : ''}, met de N-terminus ${o.nCyto ? 'in het cytosol' : 'aan de exoplasmatische kant'}`

// ---------- routes ----------

export type Eiwit = {
  id: string
  naam: string
  soort: string
  stappen: string[]
  eind: Bestemming
  signaalpeptide: boolean
  golgi: boolean
  nglyc: boolean
}
export type Bestemming = 'het cytosol' | 'het ER-lumen' | 'de ER-membraan' | 'de plasmamembraan' | 'buiten de cel' | 'het lysosoom' | 'het proteasoom (afbraak)'

const ER_IN = ['Translatie start op een vrij ribosoom', 'SRP bindt het signaalpeptide en brengt het ribosoom naar het translocon', 'Cotranslationele translocatie in het ruw ER met N-glycosylering']
const NAAR_GOLGI = ['Vouwing en kwaliteitscontrole in het ER', 'COPII-vesikel naar het cis-Golgi']

export const EIWITTEN: Eiwit[] = [
  {
    id: 'albumine', naam: 'albumine (een bloedeiwit uit de levercel)', soort: 'gesecreteerd, constitutief', eind: 'buiten de cel', signaalpeptide: true, golgi: true, nglyc: false,
    stappen: ['Translatie start op een vrij ribosoom', 'SRP brengt het ribosoom naar het translocon', 'Cotranslationele translocatie in het ruw ER', ...NAAR_GOLGI, 'Cisternale maturatie tot het trans-Golgi-netwerk', 'Constitutieve exocytose'],
  },
  {
    id: 'insuline', naam: 'insuline in de β-cel', soort: 'gesecreteerd, geregeld', eind: 'buiten de cel', signaalpeptide: true, golgi: true, nglyc: false,
    stappen: ['Translatie start op een vrij ribosoom', 'SRP brengt het ribosoom naar het translocon', 'Cotranslationele translocatie in het ruw ER', ...NAAR_GOLGI, 'Sortering in het trans-Golgi-netwerk naar secretorische vesikels', 'Exocytose na een Ca²⁺-signaal'],
  },
  {
    id: 'gcase', naam: 'glucocerebrosidase (een lysosomaal enzym)', soort: 'lysosomaal', eind: 'het lysosoom', signaalpeptide: true, golgi: true, nglyc: true,
    stappen: [...ER_IN, ...NAAR_GOLGI, 'Vorming van mannose-6-fosfaat in het Golgi', 'Binding aan de M6P-receptor in het trans-Golgi-netwerk', 'Clathrine/AP1-vesikel naar het endosoom en lysosoom'],
  },
  {
    id: 'cftr', naam: 'CFTR (een Cl⁻-kanaal van epitheel)', soort: 'plasmamembraaneiwit', eind: 'de plasmamembraan', signaalpeptide: false, golgi: true, nglyc: true,
    stappen: ['Translatie start op een vrij ribosoom', 'SRP herkent de eerste starttransfersequentie', 'Insertie in de membraan van het ruw ER met N-glycosylering', ...NAAR_GOLGI, 'Complexe glycosylering in het Golgi', 'Constitutief transport naar de plasmamembraan'],
  },
  {
    id: 'pdi', naam: 'PDI (proteïnedisulfide-isomerase)', soort: 'ER-lumen', eind: 'het ER-lumen', signaalpeptide: true, golgi: false, nglyc: false,
    stappen: ['Translatie start op een vrij ribosoom', 'SRP brengt het ribosoom naar het translocon', 'Cotranslationele translocatie in het ruw ER', 'Ontsnapte moleculen binden in het cis-Golgi de KDEL-receptor', 'COPI-vesikel terug naar het ER'],
  },
  {
    id: 'actine', naam: 'actine', soort: 'cytosolisch', eind: 'het cytosol', signaalpeptide: false, golgi: false, nglyc: false,
    stappen: ['Translatie op een vrij ribosoom', 'Geen sorteersignaal: het eiwit blijft in het cytosol'],
  },
]

export type RouteMutatie = { eiwit: string; mutatie: string; eind: Bestemming; waarom: string }

export const ROUTE_MUTATIES: RouteMutatie[] = [
  { eiwit: 'albumine', mutatie: 'het signaalpeptide ontbreekt', eind: 'het cytosol', waarom: 'Zonder signaalpeptide herkent SRP de keten niet: ze blijft in het cytosol.' },
  { eiwit: 'insuline', mutatie: 'het signaalpeptide ontbreekt', eind: 'het cytosol', waarom: 'Zonder signaalpeptide komt het eiwit niet in het ER.' },
  { eiwit: 'gcase', mutatie: 'er wordt geen mannose-6-fosfaat gevormd', eind: 'buiten de cel', waarom: 'Zonder M6P volgt het enzym in het TGN de standaardroute en wordt het gesecreteerd.' },
  { eiwit: 'gcase', mutatie: 'het signaalpeptide ontbreekt', eind: 'het cytosol', waarom: 'Zonder signaalpeptide geen import in het ER.' },
  { eiwit: 'gcase', mutatie: 'het eiwit vouwt onherstelbaar verkeerd', eind: 'het proteasoom (afbraak)', waarom: 'De kwaliteitscontrole stuurt het via ERAD naar het proteasoom.' },
  { eiwit: 'cftr', mutatie: 'het kanaal vouwt onherstelbaar verkeerd', eind: 'het proteasoom (afbraak)', waarom: 'Misvouwd CFTR gaat via ERAD naar het proteasoom.' },
  { eiwit: 'pdi', mutatie: 'het KDEL-signaal ontbreekt', eind: 'buiten de cel', waarom: 'PDI kan niet teruggehaald worden en volgt de standaardroute tot exocytose.' },
  { eiwit: 'pdi', mutatie: 'het signaalpeptide ontbreekt', eind: 'het cytosol', waarom: 'Zonder signaalpeptide komt PDI niet in het ER.' },
  { eiwit: 'albumine', mutatie: 'er wordt een C-terminaal KDEL-signaal toegevoegd', eind: 'het ER-lumen', waarom: 'De KDEL-receptor haalt het eiwit telkens terug naar het ER.' },
]
