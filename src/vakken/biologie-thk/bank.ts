// De vragenbank van Biologie THK (bron: voorstellen/biologie-thk/bank/, schema in FORMAAT.md; hier alleen gekopieerd,
// nooit opnieuw gegenereerd). Id's zijn heilig: ze zijn ook de kaart- en log-id's.
import oudRuw from './bank/oud.json'
import stRuw from './bank/stellingen.json'
import bgRuw from './bank/begrippen.json'
import { HOOFDSTUKKEN } from './inhoud'

type Gemeen = { hoofdstuk: string; sectie: string; tand: boolean; concepten: string[]; teControleren: boolean; reden?: string }
export type OudOptie = { tekst: string; juist: boolean; waarom: string; aangevuld?: boolean }
export type OudSoort = 'gevolg' | 'feit' | 'beeld' | 'stelling' | 'volgorde' | 'experiment' | 'rekenen'
export type OudVraag = Gemeen & {
  id: string; nr: number; zitting: string; soort: OudSoort; stam: string; opties: OudOptie[]; uitleg: string
  klassieker: boolean; eigenUitwerking: boolean; onvolledig: boolean
  figuur?: { beschrijving: string; diaSuggestie: string | null } | null
}
export type Stelling = Gemeen & { id: string; tekst: string; juist: boolean; waarom: string; spiegel: string | null }
export type Begrip = Gemeen & { id: string; term: string; definitie: string }

export const OUD = oudRuw as OudVraag[]
export const STELLINGEN = stRuw as Stelling[]
export const BEGRIPPEN = bgRuw as Begrip[]

/** De zittingen in de volgorde van Z2 */
export const ZITTINGEN = ['jan 2024-2025', 'herexamen 2024-2025', '2023-2024', 'werkzitting 2', 'werkzitting 3'] as const
export const ZITTING_NAAM: Record<string, string> = {
  'jan 2024-2025': 'Januari 2024–2025', 'herexamen 2024-2025': 'Herexamen 2024–2025', '2023-2024': '2023–2024',
  'werkzitting 2': 'Werkzitting 2 (H4–H6)', 'werkzitting 3': 'Werkzitting 3 (H7–H9)',
}
export const SOORT_NAAM: Record<OudSoort, string> = {
  gevolg: 'gevolg voorspellen', feit: 'feit of begrip', beeld: 'beeld of grafiek', stelling: 'stelling', volgorde: 'volgorde', experiment: 'experiment', rekenen: 'rekenen',
}

// ---------- sectiekop → sectie-id van de site ----------
const norm = (t: string) => t.replace(/\*\([^()]*\)\*/g, '').replace(/\*/g, '').replace(/\s+/g, ' ').trim().toLowerCase()
const KOPPEN = new Map<string, string>()
for (const h of HOOFDSTUKKEN)
  for (const s of h.secties) {
    const zet = (kop: string) => { const k = `${h.id}|${norm(kop)}`; if (!KOPPEN.has(k)) KOPPEN.set(k, s.id) }
    zet(s.titel)
    if (s.kop) zet(s.kop)
    if (s.groep) zet(s.groep)
    for (const b of s.blokken) if (b.t === 'kop4') zet(b.tekst)
  }
/** De sectie-id bij een exacte kop (### of ####) uit een hoofdstuk; undefined als de kop niet bestaat. */
export const sectieVan = (hoofdstuk: string, kop: string) => KOPPEN.get(`${hoofdstuk}|${norm(kop)}`)

/** Sectie-id van een bankitem (de bank-test eist dat elke kop bestaat) */
export const sectieId = (x: { hoofdstuk: string; sectie: string }) => sectieVan(x.hoofdstuk, x.sectie) ?? ''

/** Oude vragen die meetellen voor proefexamen en rapport: niet onvolledig en precies één juiste optie. */
export const telMee = (o: OudVraag) => !o.onvolledig && o.opties.filter((x) => x.juist).length === 1
export const isJuistFout = (o: OudVraag) => o.opties.length === 2 && o.opties[0].tekst === 'Juist' && o.opties[1].tekst === 'Fout'

/** Pad van een dia-figuur op de site ("figuren/H6_p021.jpg" → "/figs-thkbio/H6_p021.jpg") */
export const diaPad = (dia: string) => `${import.meta.env.BASE_URL}figs-thkbio/${dia.replace(/^figuren\//, '')}`
