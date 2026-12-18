// Ingrediënten van tandpasta, spoeling, gel en vernis: data, geen kaarten (FORMAAT.md).
// INGREDIENTEN komt uit inhoud/ingredienten.json (vragenmaker, via scripts/pmz/import.mjs).
// ETIKET_STOFFEN = de bouwstenen van de etiketlezer (gen/etiket.ts): elk met rollen, `sectie` en `bron` uit de samenvatting.
import ruw from '../inhoud/ingredienten.json'

export type Ingredient = {
  id: string
  naam: string
  soort: string
  functie: string
  nuttigVoor: string[]
  vermijdenVoor: string[]
  opmerking?: string
  ppm?: string
  sectie: string
  hoofdstuk: string
  bron: string
  concepten: string[]
  teControleren?: boolean
  twijfel?: string
}
export const INGREDIENTEN = ruw as Ingredient[]

/** Wat een stof op een etiket doet. Een vraag "welke stof doet X?" gebruikt alleen rollen die precies één stof op het etiket heeft. */
export type Rol =
  | 'fluoride' | 'schuren' | 'schuimen' | 'bevochtigen' | 'binden'
  | 'zenuw-dempen' | 'tubuli-afsluiten' | 'anti-tandsteen' | 'antibacterieel' | 'remineraliseren-melkeiwit' | 'tijdelijk-wit'

export const ROL_TEKST: Record<Rol, string> = {
  fluoride: 'beschermt tegen cariës (remt demineralisatie, bevordert remineralisatie)',
  schuren: 'verwijdert aanslag als schuurmiddel (abrasief)',
  schuimen: 'laat de pasta schuimen (surfactans)',
  bevochtigen: 'houdt de pasta vochtig (humectans)',
  binden: 'houdt de pasta samen (bindmiddel)',
  'zenuw-dempen': 'dempt de zenuwprikkel bij gevoelige tanden',
  'tubuli-afsluiten': 'sluit de open dentinetubuli af bij gevoelige tanden',
  'anti-tandsteen': 'remt de (her)vorming van tandsteen',
  antibacterieel: 'werkt antibacterieel tegen plaque en gingivitis',
  'remineraliseren-melkeiwit': 'levert calcium en fosfaat via een melkeiwit (remineralisatie van witte vlekken)',
  'tijdelijk-wit': 'geeft een tijdelijke optische witheid',
}

export type Stof = {
  id: string
  /** zoals op een etiket */
  naam: string
  rollen: Rol[]
  /** ionisch fluoride: niet samen met een calciumhoudend schuurmiddel (H7) */
  ionischFluoride?: boolean
  /** calciumhoudend schuurmiddel */
  calcium?: boolean
  sls?: boolean
  melkeiwit?: boolean
  tin?: boolean
  sectie: string
  bron: string
}

const H6_TUBE = { sectie: 'pm6-wat-zit-er-tube', bron: 'H6 · Wat zit er in een tube?' }
const H6_WERKZAAM = { sectie: 'pm6-wat-doen-werkzame-stoffen', bron: 'H6 · Wat doen de werkzame stoffen?' }
const H7_COMPAT = { sectie: 'pm7-tandpasta-chemische-compatibiliteit-bepaalt', bron: 'H7 · Tandpasta: chemische compatibiliteit' }

export const STOFFEN: Stof[] = [
  { id: 'naf', naam: 'natriumfluoride (NaF)', rollen: ['fluoride'], ionischFluoride: true, ...H7_COMPAT },
  { id: 'mfp', naam: 'natriummonofluorfosfaat (MFP)', rollen: ['fluoride'], ...H7_COMPAT },
  { id: 'amf', naam: 'aminefluoride (AmF)', rollen: ['fluoride'], ionischFluoride: true, ...H7_COMPAT },
  { id: 'snf2', naam: 'tinfluoride (SnF₂, gestabiliseerd)', rollen: ['fluoride', 'antibacterieel', 'tubuli-afsluiten'], ionischFluoride: true, tin: true, sectie: 'pm6-tegen-plaque-gingivitis', bron: 'H6 · Tegen plaque en gingivitis; H7 · chemische compatibiliteit' },
  { id: 'silica', naam: 'silica', rollen: ['schuren'], ...H6_TUBE },
  { id: 'caco3', naam: 'calciumcarbonaat', rollen: ['schuren'], calcium: true, ...H6_TUBE },
  { id: 'sls', naam: 'natriumlaurylsulfaat (SLS)', rollen: ['schuimen'], sls: true, ...H6_TUBE },
  { id: 'betaine', naam: 'cocamidopropylbetaïne', rollen: ['schuimen'], sectie: 'pm6-droge-mond-welke-tandpasta', bron: 'H6 · Droge mond: welke tandpasta?' },
  { id: 'glycerol', naam: 'glycerol', rollen: ['bevochtigen'], ...H6_TUBE },
  { id: 'sorbitol', naam: 'sorbitol', rollen: ['bevochtigen'], ...H6_TUBE },
  { id: 'xanthaan', naam: 'xanthaan', rollen: ['binden'], ...H6_TUBE },
  { id: 'kno3', naam: 'kaliumnitraat', rollen: ['zenuw-dempen'], sectie: 'pm6-twee-strategieen', bron: 'H6 · Gevoelige tanden: twee strategieën' },
  { id: 'arginine', naam: 'arginine', rollen: ['tubuli-afsluiten'], sectie: 'pm6-twee-strategieen', bron: 'H6 · Gevoelige tanden: twee strategieën' },
  { id: 'pyrofosfaat', naam: 'pyrofosfaat', rollen: ['anti-tandsteen'], sectie: 'pm6-tegen-plaque-gingivitis', bron: 'H6 · Anti-tandsteen' },
  { id: 'cpc', naam: 'cetylpyridiniumchloride (CPC)', rollen: ['antibacterieel'], ...H6_WERKZAAM },
  { id: 'cppacp', naam: 'caseïnefosfopeptide-amorf calciumfosfaat (CPP-ACP)', rollen: ['remineraliseren-melkeiwit'], melkeiwit: true, sectie: 'pm6-cpp-acp', bron: 'H6 · CPP-ACP' },
  { id: 'covarine', naam: 'blauw covarine', rollen: ['tijdelijk-wit'], sectie: 'pm6-whitening-tandpasta', bron: 'H6 · Whitening-tandpasta' },
]
export const STOF = new Map(STOFFEN.map((s) => [s.id, s]))
