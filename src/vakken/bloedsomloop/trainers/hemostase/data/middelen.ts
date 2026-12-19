// Waarheidstabel van de antitrombotica (H16): elk middel met aangrijpingspunt (knoop in de cascade), test,
// snelheid, toediening, monitoring en antidotum, telkens zoals de samenvatting ze noemt. `null` = staat niet
// in de samenvatting (wordt dan ook niet gevraagd).

export type Groep = 'antiaggregans' | 'anticoagulans' | 'fibrinolyticum'
export type Monitoring = 'aPTT' | 'PT/INR' | 'geen'
export type Snelheid = 'minuten' | 'uren' | 'dagen'
export type Toediening = 'IV' | 'SC' | 'oraal' | 'oraal of IV' | 'parenteraal'

export type Middel = {
  id: string
  naam: string
  groep: Groep
  /** knoop in de cascade waar het middel aangrijpt (één, voor de aanklikvraag) */
  knoop: string
  /** alle knopen die het middel treft (leermodus: oplichten) */
  treft: string[]
  /** mechanisme in één zin */
  mechanisme: string
  /** waarop het werkt, als kort antwoord (MC) */
  doelwit: string
  toediening: Toediening
  snelheid: Snelheid
  /** in woorden zoals de samenvatting (bv. "zeer snel (minuten)") */
  snelheidTekst: string
  monitoring: Monitoring | null
  antidotum: string | null
  sectie: string
}

const AA = 'bl16-antiaggregantia-antiplaatjesmiddelen'
const HEP = 'bl16-heparines'
const VKA = 'bl16-vitamine-k-antagonisten-vka-coumarines'
const DOAC = 'bl16-doac-s-directe-orale-anticoagulantia'
const OVZ = 'bl16-overzicht-van-de-anticoagulantia'
const TL = 'bl16-trombolytica'

export const MIDDELEN: Middel[] = [
  {
    id: 'aspirine', naam: 'Aspirine (acetylsalicylzuur)', groep: 'antiaggregans', knoop: 'cox', treft: ['cox'],
    mechanisme: 'remt cyclo-oxygenase (COX) irreversibel, zodat het plaatje geen tromboxaan A₂ meer maakt',
    doelwit: 'cyclo-oxygenase: geen tromboxaan A₂', toediening: 'oraal of IV', snelheid: 'uren', snelheidTekst: 'start na ± 3 u; effect ± 7 dagen (irreversibel)',
    monitoring: null, antidotum: null, sectie: AA,
  },
  {
    id: 'clopidogrel', naam: 'Clopidogrel', groep: 'antiaggregans', knoop: 'p2y12', treft: ['p2y12'],
    mechanisme: 'blokkeert de ADP-receptor P2Y12 (irreversibel)', doelwit: 'de ADP-receptor P2Y12',
    toediening: 'oraal', snelheid: 'uren', snelheidTekst: 'start na ± 6 u; effect 5–7 dagen (irreversibel)', monitoring: null, antidotum: null, sectie: AA,
  },
  {
    id: 'ticagrelor', naam: 'Ticagrelor', groep: 'antiaggregans', knoop: 'p2y12', treft: ['p2y12'],
    mechanisme: 'blokkeert de ADP-receptor P2Y12 (reversibel)', doelwit: 'de ADP-receptor P2Y12',
    toediening: 'oraal', snelheid: 'uren', snelheidTekst: 'start na ± 2 u; effect ± 5 dagen (reversibel)', monitoring: null, antidotum: null, sectie: AA,
  },
  {
    id: 'gp2b3a-remmer', naam: 'GPIIb/IIIa-antagonist (tirofiban, eptifibatide)', groep: 'antiaggregans', knoop: 'gp2b3a', treft: ['gp2b3a', 'plug'],
    mechanisme: 'blokkeert de fibrinogeenreceptor GPIIb/IIIa: de krachtigste plaatjesremmer', doelwit: 'de fibrinogeenreceptor GPIIb/IIIa',
    toediening: 'IV', snelheid: 'minuten', snelheidTekst: 'start na minuten; effect uren (reversibel)', monitoring: null, antidotum: null, sectie: AA,
  },
  {
    id: 'ufh', naam: 'Ongefractioneerde heparine (UFH)', groep: 'anticoagulans', knoop: 'at', treft: ['at', 'x', 'ii'],
    mechanisme: 'versterkt antitrombine (versnelt de binding van antitrombine aan trombine en Xa); lange ketens remmen ook trombine',
    doelwit: 'antitrombine (remt dan IIa en Xa)', toediening: 'IV', snelheid: 'minuten', snelheidTekst: 'zeer snel (minuten), zeer kort',
    monitoring: 'aPTT', antidotum: 'protamine', sectie: HEP,
  },
  {
    id: 'lmwh', naam: 'Laagmoleculairgewichtheparine (LMWH)', groep: 'anticoagulans', knoop: 'at', treft: ['at', 'x'],
    mechanisme: 'versterkt antitrombine; korte ketens remmen vooral factor Xa', doelwit: 'antitrombine (remt dan vooral Xa)',
    toediening: 'SC', snelheid: 'uren', snelheidTekst: 'snel (uren), kort', monitoring: 'geen', antidotum: 'protamine (gedeeltelijk)', sectie: HEP,
  },
  {
    id: 'fondaparinux', naam: 'Fondaparinux (pentasaccharide)', groep: 'anticoagulans', knoop: 'at', treft: ['at', 'x'],
    mechanisme: 'synthetisch pentasaccharide: versterkt antitrombine en remt zo alleen factor Xa', doelwit: 'antitrombine (remt dan alleen Xa)',
    toediening: 'SC', snelheid: 'uren', snelheidTekst: 'snel', monitoring: 'geen', antidotum: 'geen', sectie: HEP,
  },
  {
    id: 'vka', naam: 'Vitamine K-antagonist (warfarine, fenprocoumon)', groep: 'anticoagulans', knoop: 'vitk', treft: ['vitk', 'ii', 'tf', 'ix', 'x', 'pc'],
    mechanisme: 'remt de vitamine K-cyclus (VKOR): II, VII, IX en X (en proteïne C en S) worden zonder werkende GLA-domeinen aangemaakt',
    doelwit: 'de vitamine K-cyclus (VKOR): factoren II, VII, IX en X', toediening: 'oraal', snelheid: 'dagen', snelheidTekst: '(zeer) traag (dagen), (zeer) lang nawerkend',
    monitoring: 'PT/INR', antidotum: 'vitamine K (traag) of stollingsfactorconcentraat (snel)', sectie: VKA,
  },
  {
    id: 'xa-remmer', naam: 'Directe Xa-remmer (rivaroxaban, apixaban, edoxaban)', groep: 'anticoagulans', knoop: 'x', treft: ['x'],
    mechanisme: 'remt factor Xa rechtstreeks, onafhankelijk van antitrombine en vitamine K', doelwit: 'factor Xa (direct)',
    toediening: 'oraal', snelheid: 'uren', snelheidTekst: 'snel (uren), kort', monitoring: 'geen', antidotum: 'andexanet', sectie: DOAC,
  },
  {
    id: 'dabigatran', naam: 'Dabigatran', groep: 'anticoagulans', knoop: 'ii', treft: ['ii'],
    mechanisme: 'remt trombine (IIa) rechtstreeks, onafhankelijk van antitrombine en vitamine K', doelwit: 'trombine (IIa, direct)',
    toediening: 'oraal', snelheid: 'uren', snelheidTekst: 'snel (uren), kort', monitoring: 'geen', antidotum: 'idarucizumab', sectie: DOAC,
  },
  {
    id: 'rtpa', naam: 'rt-PA (recombinant t-PA)', groep: 'fibrinolyticum', knoop: 'tpa', treft: ['tpa', 'plasmine', 'ddimeer'],
    mechanisme: 'plasminogeenactivator: zet plasminogeen om in plasmine, dat fibrine oplost (trombolyse)', doelwit: 'plasminogeen → plasmine',
    toediening: 'IV', snelheid: 'minuten', snelheidTekst: 'lost een bestaand stolsel snel op (halfwaardetijd 3–4 min: bolus + infuus)',
    monitoring: null, antidotum: null, sectie: TL,
  },
]

export const MIDDEL: Record<string, Middel> = Object.fromEntries(MIDDELEN.map((m) => [m.id, m]))

/** Situatie → middel (klassiekers uit Z2 en de tabellen van H16). `fout` per afleider-middel. */
export type Situatie = { id: string; tekst: string; juist: string; afleiders: Record<string, string>; reden: string; sectie: string; moeilijkheid: 1 | 2 | 3 }

export const SITUATIES: Situatie[] = [
  {
    id: 'hartlong', tekst: 'Een patiënt komt aan de hart-longmachine. Welk anticoagulans gebruik je?', juist: 'ufh', sectie: HEP, moeilijkheid: 1,
    reden: 'UFH werkt meteen en kort, is te monitoren met de aPTT en heeft een antidotum (protamine).',
    afleiders: { vka: 'Een VKA werkt pas na dagen.', 'xa-remmer': 'Een DOAC is oraal en niet de keuze voor snel en kort antistollen tijdens een procedure.', rtpa: 'rt-PA lost fibrine op, het voorkomt geen stolling.', aspirine: 'Aspirine remt alleen de plaatjes, niet de stolling.' },
  },
  {
    id: 'oraal', tekst: 'Je wilt een patiënt met voorkamerfibrillatie oraal antistollen, bij voorkeur zonder monitoring.', juist: 'xa-remmer', sectie: DOAC, moeilijkheid: 1,
    reden: 'DOAC\'s (directe Xa- of trombineremmers) zijn oraal, hebben een vaste dosis en vragen geen monitoring.',
    afleiders: { vka: 'Een VKA is oraal, maar vraagt regelmatig een PT/INR.', ufh: 'UFH is intraveneus en wordt gevolgd met de aPTT.', lmwh: 'LMWH wordt subcutaan gegeven, niet oraal.', aspirine: 'Aspirine is een plaatjesremmer, geen anticoagulans.' },
  },
  {
    id: 'oplossen', tekst: 'Je wilt een bestaand stolsel (ernstige longembolie) zo snel mogelijk oplossen.', juist: 'rtpa', sectie: TL, moeilijkheid: 1,
    reden: 'Een plasminogeenactivator (rt-PA) lost fibrine snel op. Anticoagulantia beletten alleen dat de trombus groeit.',
    afleiders: { ufh: 'Heparine remt de aanmaak van nieuw fibrine, maar lost het stolsel niet op.', vka: 'Een VKA werkt pas na dagen en lost niets op.', 'xa-remmer': 'Een DOAC remt alleen nieuwe fibrinevorming.', aspirine: 'Aspirine remt de plaatjes en lost geen fibrine op.' },
  },
  {
    // geen "plaatjesremmer" in de stam: met één plaatjesremmer tussen de opties verklapte dat het antwoord (controle 19/12)
    id: 'plaatjesremmer', tekst: 'Welk middel remt cyclo-oxygenase en is de hoeksteen van de secundaire preventie van atherotrombose?', juist: 'aspirine', sectie: AA, moeilijkheid: 1,
    reden: 'Aspirine remt COX irreversibel: geen tromboxaan A₂ meer, voor de hele levensduur van het plaatje.',
    afleiders: { clopidogrel: 'Clopidogrel is ook een plaatjesremmer, maar blokkeert de ADP-receptor P2Y12, niet cyclo-oxygenase.', ufh: 'Heparine is een anticoagulans (via antitrombine), geen plaatjesremmer.', vka: 'Een VKA is een anticoagulans.' },
  },
  {
    id: 'klep', tekst: 'Een patiënt met een mechanische kunstklep moet oraal antistollen. Welk middel past?', juist: 'vka', sectie: DOAC, moeilijkheid: 2,
    reden: 'DOAC\'s zijn niet aangewezen bij mechanische kunstkleppen (meer kleptrombose en bloedingen); dan blijft een VKA (met INR-controle).',
    afleiders: { 'xa-remmer': 'DOAC\'s geven bij mechanische kunstkleppen meer kleptrombose en bloedingen.', dabigatran: 'Dabigatran is een DOAC: niet bij mechanische kunstkleppen.', ufh: 'UFH is intraveneus, niet oraal.' },
  },
  {
    id: 'pci', tekst: 'Tijdens een coronaire interventie wil je de krachtigste plaatjesremming, intraveneus.', juist: 'gp2b3a-remmer', sectie: AA, moeilijkheid: 2,
    reden: 'GPIIb/IIIa-antagonisten blokkeren de finale gemeenschappelijke weg van de aggregatie (de fibrinogeenreceptor): de krachtigste, alleen IV.',
    afleiders: { aspirine: 'Aspirine is de zwakste (+) plaatjesremmer.', clopidogrel: 'Clopidogrel is oraal en start pas na uren.', ufh: 'Heparine is een anticoagulans, geen plaatjesremmer.' },
  },
  {
    id: 'lijnen', tekst: 'Welk middel gebruik je sterk verdund om IV-lijnen open te houden?', juist: 'ufh', sectie: HEP, moeilijkheid: 2,
    reden: 'UFH wordt sterk verdund gebruikt om IV-lijnen open te houden (snel en kort werkend).',
    afleiders: { vka: 'Een VKA is oraal en werkt pas na dagen.', rtpa: 'rt-PA lost stolsels op en is geen spoelmiddel.', fondaparinux: 'Fondaparinux wordt subcutaan gegeven.' },
  },
  {
    id: 'nier', tekst: 'Welke heparine wordt niet renaal geklaard en is dus te verkiezen bij een ernstige nierinsufficiëntie?', juist: 'ufh', sectie: HEP, moeilijkheid: 3,
    reden: 'UFH wordt niet renaal geklaard; LMWH en fondaparinux wel (dosis aanpassen bij nierinsufficiëntie).',
    afleiders: { lmwh: 'LMWH wordt renaal geklaard.', fondaparinux: 'Fondaparinux wordt renaal geklaard.', 'xa-remmer': 'Een DOAC is geen heparine (en opgelet bij ernstige nierinsufficiëntie).' },
  },
  {
    id: 'overbruggen', tekst: 'Je start een VKA voor een diepe veneuze trombose. Wat geef je tegelijk tot de INR boven 2 komt?', juist: 'lmwh', sectie: VKA, moeilijkheid: 3,
    reden: 'Een VKA werkt pas na dagen: je overbrugt met een snelwerkend middel (heparine of LMWH) tot de INR > 2.',
    afleiders: { aspirine: 'Aspirine remt de plaatjes en overbrugt de stolling niet.', rtpa: 'rt-PA is trombolyse, geen overbrugging.', 'gp2b3a-remmer': 'Een GPIIb/IIIa-remmer is een IV-plaatjesremmer voor coronaire interventies.' },
  },
  {
    id: 'geen-hit', tekst: 'Welk middel is synthetisch (geen dierlijke bron), geeft minder allergie en geen HIT, en heeft geen antidotum?', juist: 'fondaparinux', sectie: HEP, moeilijkheid: 3,
    reden: 'Fondaparinux is een synthetisch pentasaccharide: geen HIT, minder allergie, maar ook geen antidotum.',
    afleiders: { ufh: 'UFH komt uit varkensdarm en kan net HIT geven.', lmwh: 'LMWH is van dierlijke oorsprong; protamine werkt gedeeltelijk.', dabigatran: 'Dabigatran is een orale trombineremmer met idarucizumab als antidotum.' },
  },
]

/** Vragen naar de omkering van een VKA (proefexamen: wat helpt niet onmiddellijk?). */
export const VKA_OMKEREN = {
  traag: 'vitamine K',
  snel: ['plasma', 'fibrinogeen', 'bloedplaatjes', 'stollingsfactorconcentraat'],
  sectie: VKA,
}

export const OVERZICHT_SECTIE = OVZ
