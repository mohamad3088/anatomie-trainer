// Het formaat van één opgave in Epidemiologie, los van waar ze vandaan komt (generator, bank, sjabloon, artikel).
import type { Rng } from '../../lib/questions'
import type { Tag, Vaardigheid } from './concepten'

export type Tabel = { titel?: string; kop: string[]; rijen: string[][]; voet?: string }

/** Eigen SVG-grafiek (grafieklezer). Alle waarden in de eenheden van de assen. */
export type Grafiek =
  | { soort: 'spreiding'; titel: string; x: string; y: string; punten: { x: number; y: number; label?: string }[] }
  | { soort: 'lijnen'; titel: string; x: string; y: string; y2?: string; reeksen: { naam: string; punten: [number, number][]; rechts?: boolean; streep?: boolean }[] }
  | { soort: 'staven'; titel: string; x: string; y: string; staven: { label: string; waarde: number }[] }
  | { soort: 'gestapeld'; titel: string; x: string; y: string; delen: string[]; kolommen: { label: string; waarden: number[] }[] }

/** Persoonsjaren tellen uit een tijdlijn. `ziek` = jaar van diagnose, `uit` = reden van uitstappen. */
export type Tijdlijn = { van: number; tot: number; personen: { naam: string; in: number; uit: number; ziek?: number; reden: string }[] }

/** Rothman: voldoende oorzaken als taarten met componenten. */
export type Taarten = { taarten: string[][] }

export type Visueel = { tabellen?: Tabel[]; grafiek?: Grafiek; tijdlijn?: Tijdlijn; taarten?: Taarten }

/** Een benoemde rekenfout: zo zegt de uitleg welke fout je maakte (en telt het rapport ze). */
export type RekenFout =
  | 'omgekeerd'
  | 'or-ipv-rr'
  | 'rr-ipv-or'
  | 'rr-in-case-controle'
  | 'kans-ipv-odds'
  | 'odds-ipv-kans'
  | 'rij-ipv-kolom'
  | 'kolom-ipv-rij'
  | 'noemer-niet-at-risk'
  | 'oude-gevallen-meegeteld'
  | 'personen-ipv-persoonsjaren'
  | 'volle-periode-geteld'
  | 'na-diagnose-geteld'
  | 'pid-omgekeerd'
  | 'pid-eenheid'
  | 'ruwe-or'
  | 'stratum-gemiddeld'
  | 'ware-waarde'
  | 'verkeerde-richting'
  | 'procent-verwisseld'
  | 'ratio-ipv-proportie'
  | 'proportie-ipv-ratio'
  | 'aantallen-ipv-risicos'
  | 'verkeerde-kolom'
  | 'andere-groep'
  | 'prevalentie-ipv-incidentie'
  | 'incidentie-ipv-prevalentie'
  | 'verkeerde-cellen'
  | 'latere-gevallen-meegeteld'
  | 'se-sp-verwisseld'
  | 'ppv-npv-verwisseld'
  | 'prevalentie-ipv-testmaat'
  | 'niet-zieken-ipv-zieken'
  | 'verkeerde-maat'
  | 'interval-verkeerd-gelezen'
  | 'significant-is-oorzaak'
  | 'strata-verkeerd-gelezen'
  | 'niet-uit-stratificatie'
  | 'nulwaarde-verkeerd'
  | 'persoonsjaren-klopt-wel'

export const REKENFOUT_LABEL: Record<RekenFout, string> = {
  omgekeerd: 'Je nam het omgekeerde (1/OR of 1/RR): rijen of kolommen verwisseld',
  'or-ipv-rr': 'Je berekende de OR (ad/bc) terwijl het RR gevraagd was',
  'rr-ipv-or': 'Je berekende een RR terwijl de OR gevraagd was',
  'rr-in-case-controle': 'Je berekende een RR in een case-controlestudie (de totalen zijn daar zelf gekozen)',
  'kans-ipv-odds': 'Je berekende een kans (a/(a+b)) in plaats van odds (a/b)',
  'odds-ipv-kans': 'Je berekende odds (a/b) in plaats van een kans (a/(a+b))',
  'rij-ipv-kolom': 'Je las de rij (vertrek van de test) in plaats van de kolom (vertrek van de ziekte)',
  'kolom-ipv-rij': 'Je las de kolom (vertrek van de ziekte) in plaats van de rij (vertrek van de test)',
  'noemer-niet-at-risk': 'Je liet wie al ziek was in de noemer staan: die hoort niet meer bij de risicopopulatie',
  'oude-gevallen-meegeteld': 'Je telde bestaande gevallen mee als nieuwe gevallen',
  'personen-ipv-persoonsjaren': 'Je deelde door het aantal personen in plaats van door de persoonsjaren',
  'volle-periode-geteld': 'Je gaf iedereen de volle studieperiode, ook wie later instapte, uitstapte of ziek werd',
  'na-diagnose-geteld': 'Je telde de jaren na de diagnose mee: dan is iemand niet meer "at risk"',
  'pid-omgekeerd': 'Je deelde verkeerd om in P ≈ I × D',
  'pid-eenheid': 'Je vergat de eenheden gelijk te maken (per 100.000, jaren of maanden)',
  'ruwe-or': 'Je nam de ruwe OR, die nog vertekend is door de confounder',
  'stratum-gemiddeld': 'Je middelde ruwe en gestratificeerde waarden',
  'ware-waarde': 'Dat is de echte waarde, niet wat men met de misclassificatie meet',
  'verkeerde-richting': 'Non-differentiële misclassificatie verschuift naar 1 toe, niet weg van 1',
  'procent-verwisseld': 'RR 1,4 betekent 40 % meer risico, niet 140 % of 1,4 %',
  'ratio-ipv-proportie': 'Je nam een ratio (zieken/niet-zieken) in plaats van een proportie (zieken/allen)',
  'proportie-ipv-ratio': 'Je nam een proportie (zieken/allen) in plaats van een ratio (zieken/niet-zieken)',
  'aantallen-ipv-risicos': 'Je vergeleek aantallen zieken zonder te delen door de grootte van elke groep',
  'verkeerde-kolom': 'Je nam de kolom "niet ziek" in plaats van "ziek"',
  'andere-groep': 'Je nam de andere groep (blootgesteld en niet-blootgesteld verwisseld)',
  'prevalentie-ipv-incidentie': 'Je telde de bestaande gevallen (prevalentie) in plaats van de nieuwe (incidentie)',
  'incidentie-ipv-prevalentie': 'Je telde alleen de nieuwe gevallen; de prevalentie telt alle zieken op dat moment',
  'verkeerde-cellen': 'Je vermenigvuldigde de verkeerde cellen (bv. ac/bd in plaats van ad/bc)',
  'latere-gevallen-meegeteld': 'Je telde ook gevallen mee die pas na het meetmoment ontstonden',
  'se-sp-verwisseld': 'Je verwisselde sensitiviteit en specificiteit (de kolom zieken en de kolom gezonden)',
  'ppv-npv-verwisseld': 'Je verwisselde PPV en NPV (de rij positieve en de rij negatieve testen)',
  'prevalentie-ipv-testmaat': 'Je berekende de prevalentie (zieken/allen), geen eigenschap van de test',
  'niet-zieken-ipv-zieken': 'Je nam de niet-zieken in de teller in plaats van de zieken',
  'verkeerde-maat': 'Je koos een maat die niet past bij dit design of deze vraag',
  'interval-verkeerd-gelezen': 'Je las het betrouwbaarheidsinterval verkeerd: kijk of de nulwaarde 1 erin ligt',
  'significant-is-oorzaak': 'Je las een significante associatie als bewijs van een oorzakelijk verband',
  'strata-verkeerd-gelezen': 'Je las de strata verkeerd: vergelijk eerst de strata onderling, dan met de ruwe waarde',
  'niet-uit-stratificatie': 'Dat volgt niet uit stratificatietabellen (die tonen confounding of effectmodificatie)',
  'nulwaarde-verkeerd': 'Geen verschil is RR = 1; een RR boven of onder 1 is wel een verschil',
  'persoonsjaren-klopt-wel': 'Deze combinatie geeft wél het gevraagde aantal persoonsjaren',
}

export type Optie = {
  tekst: string
  juist?: boolean
  waarom?: string
  /** herkenning: de sleutel van het antwoordlabel (voor de verwarringsmatrix) */
  sleutel?: string
  /** rekenen: welke typische fout achter deze optie zit */
  fout?: RekenFout
}

/** Wat de herkentrainer na het antwoord oplicht en uitlegt. */
export type Herken = {
  sjabloon: string
  /** het ingevulde scenario (zonder de vraagzin) */
  tekst: string
  /** letterlijke fragmenten uit `tekst` die het antwoord bepalen */
  verklappend: string[]
  assen: Record<string, string>
  antwoord: string
  verwarring: string[]
  valkuil?: string
  contrast?: string
}

export type Opgave = {
  /** markdown; $…$ is KaTeX */
  vraag: string
  sub?: string
  opties: Optie[]
  /** opties staan al in een vaste volgorde (bv. oplopende getallen) */
  vast?: boolean
  uitleg: string
  visual?: Visueel
  /** pas na het antwoord: de uitgewerkte tabel en formule */
  uitwerking?: { tabellen?: Tabel[]; formule?: string; tekst?: string }
  herken?: Herken
  hoofdstuk: number
  /** kop (### of ####) in de samenvatting */
  kop: string
  bron: string
  tags: Tag[]
  vaardigheid: Vaardigheid
  letop?: string
  teControleren?: boolean
  /** id van het artikel waar deze vraag over gaat */
  artikel?: string
  /** oude examenvraag: zo vaak kwam ze (in wezen) terug */
  klassieker?: number
  /** antwoord onzeker: wel oefenen, niet meetellen */
  onzeker?: string
}

export type GenGroep = 'reken' | 'grafiek' | 'hill' | 'design'

export type Generator = {
  /** begint met "ep:gen:" en wordt nooit hernoemd */
  id: string
  titel: string
  groep: GenGroep
  hoofdstuk: number
  kop: string
  tags: [Tag, ...Tag[]]
  vaardigheid: Vaardigheid
  maak: (rng: Rng) => Opgave
}
