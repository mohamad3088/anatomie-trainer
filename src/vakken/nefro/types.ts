export type NefroSoort = 'juistfout' | 'mc' | 'beeld' | 'reken' | 'tekenen'

/** Vlak over een figuur, in relatieve coördinaten 0–1 (links, boven, breedte, hoogte). */
export type Masker = [number, number, number, number]
export type NefroBeeld = { bestand: string; maskers: Masker[] }

/** Een vraag zoals in vragen.json (uit 2e bachelor/MFP nier en urinewegen/vragen). */
export type BronVraag = {
  id: string
  hoofdstuk: number
  /** sectie-id van de samenvatting; `kop` is de kopnaam uit de bron */
  sectie: string
  kop: string
  type: 'juistfout' | 'mc' | 'beeld' | 'reken' | 'open'
  vraag: string
  casus?: string
  casusId?: string
  figuur?: string
  opties: string[]
  juist: number | null
  waarom: string[]
  modelantwoord?: string[]
  teControleren: boolean
}
