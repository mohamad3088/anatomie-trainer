// Types van de zorgplan-bouwer, de patiëntgenerator en de rekengenerators van Preventieve mondzorg.
// De waarheid zit in data/regels.ts en gen/*.ts, nooit in een taalmodel op het moment zelf.

export type Kleur = 'groen' | 'geel' | 'rood'
/** 0 = fluoridevrij */
export type Ppm = 0 | 500 | 1000 | 1450 | 5000
/** borstel = 0,5–1 g (1–2 cm) */
export type Hoeveelheid = 'rijstkorrel' | 'erwt' | 'borstel'
export type PastaSoort = 'gewoon' | 'sls-vrij' | 'tinfluoride' | 'zonder-melkeiwit' | 'whitening'
export type Interdentaal = 'geen' | 'floss-melkmolaren' | 'floss' | 'ragers' | 'beugel'
export type RecallId = 'groen' | 'geel' | 'rood' | 'radiotherapie' | 'molaren' | 'zes-maanden'
export type DrogeMond = 'nee' | 'medicatie' | 'sjogren' | 'radiotherapie-gepland' | 'na-radiotherapie'

export type ExtraId =
  | 'lak' | 'gel' | 'mallen' | 'spoeling' | 'cppacp' | 'sealing' | 'infiltratie' | 'ptc' | 'speeksel'
  | 'chx-kort' | 'chx-lang' | 'afsluiten' | 'sanering' | 'rookstop' | 'mondbeschermer' | 'dagboek'
  | 'elektrisch' | 'huisarts' | 'orthodontist'
  | 'water-nacht' | 'ouder-poetst' | 'wacht-zuur' | 'suiker-maaltijd' | 'naspoelen'

/** nodig = hoort zeker in het plan; mag = verdedigbaar; overbodig = niet nodig voor deze patiënt; fout = hoort er niet in (valkuil) */
export type Status = 'nodig' | 'mag' | 'overbodig' | 'fout'

export type Onderdeel = 'kleur' | 'ppm' | 'hoeveelheid' | 'soort' | 'interdentaal' | 'extras' | 'recall'

export type Patient = {
  naam: string
  geslacht: 'm' | 'v'
  /** jaren */
  leeftijd: number
  /** kg (nodig voor de fluoridegenerator) */
  gewicht: number
  /** aantal actieve cariëslaesies (gecaviteerd of niet) */
  actieveLaesies: number
  /** open, niet-reinigbare caviteit */
  caviteitOpen: boolean
  /** actieve, niet-gecaviteerde approximale laesie */
  approximaal: boolean
  /** actieve occlusale laesie in een fissuur */
  occlusaal: 'geen' | 'actief' | 'actief-ondanks-instructie'
  wortelcaries: boolean
  /** actieve witte vlekken rond de brackets */
  witteVlekkenBeugel: boolean
  doorbrekendeMolaren: boolean
  /** een niet-behoudbare tand (belangrijk vóór radiotherapie) */
  nietBehoudbaar: boolean
  erosie: boolean
  plaque: 'weinig' | 'veel'
  gingivitis: boolean
  /** suiker- of zuurmomenten per dag (maaltijden meegeteld) */
  suikermomenten: number
  /** suikerhoudende drank in de fles 's nachts */
  nachtfles: boolean
  /** frisdrank, sap of energiedrank tussendoor */
  suikerdrank: boolean
  zureDranken: boolean
  /** hoe vaak per dag poetsen */
  poetsen: 0 | 1 | 2
  /** de tandpasta die de patiënt nu gebruikt */
  tandpastaPpm: Ppm
  drogeMond: DrogeMond
  beugel: boolean
  /** sigaretten per dag */
  sigaretten: number
  contactsport: boolean
  zorgafhankelijk: boolean
  beperkteHanden: boolean
  melkeiwitallergie: boolean
  /** smal = papil vult de ruimte (type I); open = ruimte of recessie (type II–III) */
  ruimte: 'smal' | 'open'
  therapietrouw: 'goed' | 'onvoldoende'
  /** vrije tekst die in het dossier bij de bevindingen komt */
  extraTekst?: string
}

export type Reden = { tekst: string; regels: string[] }

export type Plan = {
  kleur: Kleur
  ppm: Ppm
  /** ook goed gerekend (bv. 1450 ppm bij een kind van 2–6 jaar met hoog risico) */
  ppmOok: Ppm[]
  hoeveelheid: Hoeveelheid
  soort: PastaSoort
  soortOok: PastaSoort[]
  interdentaal: Interdentaal
  extras: Record<ExtraId, Status>
  recall: RecallId
  redenen: Record<Onderdeel, Reden>
  /** per extra de regel die de status bepaalt */
  extraRegel: Record<ExtraId, string>
}

/** Visuele elementen bij een vraag (getekend in ui/Visueel.tsx). */
export type PmzVisual =
  | { soort: 'stephan'; reeksen: { naam: string; innames: Inname[]; hyposialie?: boolean }[]; titel?: string }
  | { soort: 'tabel'; titel?: string; kolommen: string[]; rijen: string[][] }
  /** etiketlezer (gen/etiket.ts): fictief product */
  | { soort: 'etiket'; naam: string; type: string; ppm: string; ingredienten: string[] }

export type InnameSoort = 'suiker' | 'kleverig' | 'drank' | 'maaltijd' | 'water' | 'kaas'
/** tijd in minuten sinds middernacht; nacht = in slaap gevallen zonder poetsen (bijna geen speeksel) */
export type Inname = { tijd: number; soort: InnameSoort; nacht?: boolean; label?: string }
