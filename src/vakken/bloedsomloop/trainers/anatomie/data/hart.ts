// Kleppen, kamers, atria en het fibreus skelet (H12) als tabellen in code.

export const SEC = {
  ventrikels: 'bl12-de-ventrikels-en-hun-kleppen',
  rv: 'bl12-rechter-ventrikel-tricuspidalisklep-pulmonaliskl',
  lv: 'bl12-linker-ventrikel-mitralisklep-aortaklep',
  atria: 'bl12-de-atria',
  ra: 'bl12-rechter-atrium-en-septum-interatriale',
  la: 'bl12-linker-atrium',
  skelet: 'bl12-het-fibreus-skelet',
  geleiding: 'bl12-het-geleidingsweefsel',
  corVen: 'bl12-veneuze-drainage-van-het-hart',
} as const

export type KlepId = 'tricuspidalis' | 'mitralis' | 'pulmonalis' | 'aorta'
export const KLEPPEN: Record<KlepId, { naam: string; bladen: string[]; soort: 'AV-klep' | 'semilunaire klep'; kant: 'rechts' | 'links'; sectie: string }> = {
  tricuspidalis: { naam: 'tricuspidalisklep', bladen: ['septalis', 'anterior', 'posterior'], soort: 'AV-klep', kant: 'rechts', sectie: SEC.rv },
  mitralis: { naam: 'mitralisklep', bladen: ['anterior', 'posterior'], soort: 'AV-klep', kant: 'links', sectie: SEC.lv },
  pulmonalis: { naam: 'pulmonalisklep', bladen: ['anterior', 'dextra', 'sinistra'], soort: 'semilunaire klep', kant: 'rechts', sectie: SEC.rv },
  aorta: { naam: 'aortaklep', bladen: ['posterior', 'dextra', 'sinistra'], soort: 'semilunaire klep', kant: 'links', sectie: SEC.lv },
}
export const KLEP_IDS = Object.keys(KLEPPEN) as KlepId[]
export const ALLE_BLADEN = ['septalis', 'anterior', 'posterior', 'dextra', 'sinistra']

/** Aortaklep: welke cuspis hoort bij welk coronair ostium (klinische naam). */
export const AORTA_CUSPIS: { blad: string; klinisch: string; ostium: string }[] = [
  { blad: 'dextra', klinisch: 'rechtercoronaire cusp', ostium: 'het ostium van de rechter coronair' },
  { blad: 'sinistra', klinisch: 'linkercoronaire cusp', ostium: 'het ostium van de linker coronair' },
  { blad: 'posterior', klinisch: 'niet-coronaire cusp', ostium: 'geen coronair ostium' },
]

/** De tabel rechter tegenover linker ventrikel uit H12. */
export const KAMER_RIJEN: { kenmerk: string; rv: string; lv: string }[] = [
  { kenmerk: 'vorm op doorsnede', rv: 'een driehoekige doorsnede, schelpvormig over de andere ventrikel', lv: 'een ronde doorsnede' },
  { kenmerk: 'wand', rv: 'een dunne wand', lv: 'een dikke wand door de hogere druk' },
  { kenmerk: 'trabeculae carneae', rv: 'grove, overvloedige trabeculae carneae', lv: 'fijnere, minder prominente trabeculae carneae' },
  { kenmerk: 'papillairspieren', rv: 'drie papillairspieren (anterior, posterior, septalis)', lv: 'twee papillairspieren (anterior en posterior)' },
  { kenmerk: 'AV-klep', rv: 'een AV-klep met een cuspis septalis', lv: 'een AV-klep met twee klepbladen (deur en deurkader)' },
  { kenmerk: 'semilunaire klep', rv: 'een semilunaire klep met een anterior klepblad', lv: 'een semilunaire klep met een posterior klepblad' },
  { kenmerk: 'inflow en outflow', rv: 'inflow en outflow in een hoek van 60°, gescheiden door de crista supraventricularis', lv: 'inflow en outflow in een scherpe hoek, gescheiden door het voorste klepblad van de AV-klep' },
  { kenmerk: 'bundeltak', rv: 'een ronde bundeltak, via de trabecula septomarginalis', lv: 'een bandvormige bundeltak' },
]

export type Plaats = 'RA' | 'LA' | 'RV' | 'LV'
export const PLAATS_NAAM: Record<Plaats, string> = { RA: 'rechter atrium', LA: 'linker atrium', RV: 'rechter ventrikel', LV: 'linker ventrikel' }
/** Structuren binnenin het hart en waar ze liggen. */
export const STRUCTUREN: { naam: string; plaats: Plaats; sectie: string }[] = [
  { naam: 'crista terminalis', plaats: 'RA', sectie: SEC.ra },
  { naam: 'sinus venarum cavarum', plaats: 'RA', sectie: SEC.ra },
  { naam: 'fossa ovalis', plaats: 'RA', sectie: SEC.ra },
  { naam: 'limbus fossae ovalis', plaats: 'RA', sectie: SEC.ra },
  { naam: 'klep van Eustachius (valvula venae cavae inferioris)', plaats: 'RA', sectie: SEC.ra },
  { naam: 'klep van Thebesius (valvula sinus coronarii)', plaats: 'RA', sectie: SEC.ra },
  { naam: 'tuberculum intervenosum', plaats: 'RA', sectie: SEC.ra },
  { naam: 'driehoekige, gekartelde auricula', plaats: 'RA', sectie: SEC.ra },
  { naam: 'uitmonding van de sinus coronarius', plaats: 'RA', sectie: SEC.ra },
  { naam: 'falx septi (valvula foraminis ovalis)', plaats: 'LA', sectie: SEC.la },
  { naam: 'uitmonding van de 4 vv. pulmonales', plaats: 'LA', sectie: SEC.la },
  { naam: 'wormvormige auricula', plaats: 'LA', sectie: SEC.la },
  { naam: 'crista supraventricularis', plaats: 'RV', sectie: SEC.rv },
  { naam: 'trabecula septomarginalis (moderatorband)', plaats: 'RV', sectie: SEC.rv },
  { naam: 'conus arteriosus (infundibulum)', plaats: 'RV', sectie: SEC.rv },
  { naam: 'm. papillaris septalis', plaats: 'RV', sectie: SEC.rv },
  { naam: 'subaortic curtain', plaats: 'LV', sectie: SEC.lv },
]

/** Wat je aan de buitenkant van het hart ziet (bypassoperatie) tegenover binnenin. */
export const BUITEN = { naam: 'sinus coronarius', waarom: 'De sinus coronarius ligt achteraan in de sulcus coronarius, op het hart: je ziet hem bij een bypassoperatie.' }
export const BINNEN: { naam: string; waar: string }[] = [
  { naam: 'falx septi', waar: 'ligt binnenin, op het septum in het linker atrium' },
  { naam: 'crista terminalis', waar: 'ligt binnenin het rechter atrium (buiten zie je de sulcus terminalis)' },
  { naam: 'subaortic curtain', waar: 'zie je vanuit de linker ventrikel, binnenin' },
  { naam: 'crista supraventricularis', waar: 'is een spierkam binnenin de rechter ventrikel' },
]

/** Het fibreus skelet: wat hoort erbij en wat niet. */
export const SKELET_WEL = [
  'annulus van de aortaklep',
  'annulus van de mitralisklep',
  'subaortic curtain (aorto-mitrale continuïteit)',
  'trigonum fibrosum dextrum',
  'trigonum fibrosum sinistrum',
  'annulus van de tricuspidalisklep',
  'pars membranacea (membraneus septum)',
  'conusligament (lig. infundibulare)',
  'atrioventriculair septum',
]
export const SKELET_NIET: { naam: string; waarom: string }[] = [
  { naam: 'crista supraventricularis', waarom: 'een spierkam in de rechter ventrikel, tussen tricuspidalis- en pulmonalisklep, geen dens bindweefsel' },
  { naam: 'trabecula septomarginalis (moderatorband)', waarom: 'een spierbalk in de rechter ventrikel met een deel van de rechterbundeltak' },
  { naam: 'crista terminalis', waarom: 'een spierkam in het rechter atrium (grens tussen glad en ruw deel)' },
  { naam: 'm. papillaris anterior', waarom: 'een papillairspier: gespecialiseerde trabecula, geen bindweefsel' },
]
export const SKELET_FUNCTIES = [
  'elektrische isolatie tussen atria en ventrikels (enkel de bundel van His gaat erdoor)',
  'mechanische aanhechting van het atriale en ventriculaire myocard',
  'een stabiele positie van het hart in de thorax (via de omslagplooien van het pericard)',
  'een stabiele maar vervormbare basis voor de hartkleppen',
]
export const GEEN_SKELET_FUNCTIES: { tekst: string; waarom: string }[] = [
  { tekst: 'de impuls van de atria rechtstreeks naar de ventrikels geleiden over de hele AV-grens', waarom: 'Het fibreus skelet isoleert net; alleen de bundel van His doorboort het.' },
  { tekst: 'de hartslag opwekken', waarom: 'De sinusknoop is de impulsgenerator, niet het fibreus skelet.' },
  { tekst: 'het hart soepel in het pericard laten bewegen zonder aanhechting', waarom: 'Het fibreus skelet zorgt net voor een stabiele positie, via de omslagplooien van het pericard.' },
]
