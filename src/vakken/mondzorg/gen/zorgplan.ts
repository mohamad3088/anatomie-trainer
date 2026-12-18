// De zorgplan-bouwer: patiëntgenerator (`maakPatient`, alleen rng), het juiste plan uit de regels (`stelPlanOp`)
// en de drie meerkeuzevormen (beste advies, welk onderdeel is fout, wat verandert er als …).
// De waarheid komt uit data/regels.ts; zorgplan.test.ts controleert de dossiers uit H10, randgevallen per regel,
// geloofwaardige patiënten en precies één fout onderdeel. Kaart-id's `pm:zp:<vorm>` nooit hernoemen.
import { shuffle, type Rng } from '../../../lib/questions'
import { EXTRAS, HOEVEELHEID_TEKST, INTERDENTAAL_TEKST, KLEUR_TEKST, PPM_TEKST, RECALL_TEKST, SOORT_TEKST, extraTekst, regel } from '../data/regels'
import type { ExtraId, Hoeveelheid, Interdentaal, Kleur, Onderdeel, PastaSoort, Patient, Plan, Ppm, RecallId, Reden, Status } from '../types'
import { int, kans, metHerkansing, pick, vijf, type GenOptie, type Generator, type Opgave } from './basis'

// ---------- de patiënt ----------
const NAMEN_M = ['Arne', 'Bram', 'Daan', 'Elias', 'Finn', 'Jonas', 'Lars', 'Mats', 'Milan', 'Rayan', 'Senne', 'Stan', 'Tuur', 'Wout', 'Youssef', 'Karel', 'Marc', 'Luc', 'Hugo', 'Omar', 'Pieter', 'Ward']
const NAMEN_V = ['Amira', 'An', 'Chloé', 'Elise', 'Emma', 'Fien', 'Hanne', 'Ines', 'Julie', 'Lotte', 'Lina', 'Marie', 'Nina', 'Sara', 'Zoë', 'Rita', 'Monique', 'Fatima', 'Leen', 'Kato', 'Mila', 'Greet']

/** De fluoridenorm van de tandpasta voor deze leeftijd (H7, EAPD 2019). */
export const normPpm = (leeftijd: number): Ppm => (leeftijd < 6 ? 1000 : 1450)

function gewichtVoor(leeftijd: number, rng: Rng): number {
  if (leeftijd < 13) return Math.max(8, 2 * leeftijd + 8 + int(-2, 2, rng))
  if (leeftijd < 18) return int(40, 70, rng)
  return int(52, 95, rng)
}

function basis(naam: string, geslacht: 'm' | 'v', leeftijd: number, gewicht: number): Patient {
  return {
    naam, geslacht, leeftijd, gewicht,
    actieveLaesies: 0, caviteitOpen: false, approximaal: false, occlusaal: 'geen', wortelcaries: false, witteVlekkenBeugel: false,
    doorbrekendeMolaren: false, nietBehoudbaar: false, erosie: false, plaque: 'weinig', gingivitis: false,
    suikermomenten: 3, nachtfles: false, suikerdrank: false, zureDranken: false, poetsen: 2, tandpastaPpm: normPpm(leeftijd),
    drogeMond: 'nee', beugel: false, sigaretten: 0, contactsport: false, zorgafhankelijk: false, beperkteHanden: false,
    melkeiwitallergie: false, ruimte: 'smal', therapietrouw: 'goed',
  }
}

/** De veranderbare risicofactoren voor cariës die je in de anamnese vindt (H10: denk als een detective). */
export function veranderbareFactoren(p: Patient): string[] {
  const f: string[] = []
  if (p.plaque === 'veel') f.push('veel plaque')
  if (p.suikermomenten >= 6) f.push(`${p.suikermomenten} suikermomenten per dag`)
  if (p.nachtfles) f.push('suikerhoudende drank in de fles \'s nachts')
  if (p.suikerdrank) f.push('suikerhoudende dranken tussendoor')
  if (p.poetsen < 2) f.push('poetst minder dan 2× per dag')
  if (p.tandpastaPpm < normPpm(p.leeftijd)) f.push('de tandpasta haalt de fluoridenorm niet')
  if (p.beugel) f.push('plaqueretentie rond de beugel')
  return f
}

type Archetype = 'ecc' | 'schoolkind' | 'beugel' | 'jong' | 'erosie' | 'gezond' | 'droog' | 'rusthuis' | 'radiotherapie' | 'onbekend' | 'ontrouw'
const ARCHETYPES: [Archetype, number][] = [['ecc', 3], ['schoolkind', 2], ['beugel', 2], ['jong', 3], ['erosie', 1], ['gezond', 2], ['droog', 2], ['rusthuis', 1], ['radiotherapie', 1], ['onbekend', 1], ['ontrouw', 1]]

function kiesArchetype(rng: Rng): Archetype {
  const totaal = ARCHETYPES.reduce((s, [, w]) => s + w, 0)
  let r = rng() * totaal
  for (const [a, w] of ARCHETYPES) if ((r -= w) < 0) return a
  return 'jong'
}

/** Zorgt dat een cariësactieve patiënt minstens één aanwijsbare, veranderbare factor heeft (dan is hij geel). */
function metFactor(p: Patient, rng: Rng): Patient {
  if (veranderbareFactoren(p).length) return p
  const k = pick(['plaque', 'suiker', 'drank'] as const, rng)
  return k === 'plaque' ? { ...p, plaque: 'veel' } : k === 'suiker' ? { ...p, suikermomenten: int(6, 8, rng) } : { ...p, suikerdrank: true }
}

/** Een willekeurige, klinisch geloofwaardige patiënt. Gebruikt alleen `rng`. */
export function maakPatient(rng: Rng): Patient {
  const a = kiesArchetype(rng)
  const geslacht = kans(0.5, rng) ? 'm' : 'v'
  const naam = pick(geslacht === 'm' ? NAMEN_M : NAMEN_V, rng)
  const nieuw = (leeftijd: number) => basis(naam, geslacht, leeftijd, gewichtVoor(leeftijd, rng))
  const sigaretten = () => (kans(0.25, rng) ? pick([5, 10, 15, 20], rng) : 0)
  switch (a) {
    case 'ecc': {
      const l = int(1, 5, rng)
      const p = nieuw(l)
      return metFactor({
        ...p, actieveLaesies: int(1, 6, rng), caviteitOpen: kans(0.5, rng), approximaal: l >= 3 && kans(0.3, rng),
        nachtfles: kans(0.6, rng), suikermomenten: pick([3, 4, 6, 7, 8], rng), poetsen: pick([0, 1, 2] as const, rng),
        tandpastaPpm: pick([0, 500, 1000] as const, rng), plaque: kans(0.6, rng) ? 'veel' : 'weinig',
      }, rng)
    }
    case 'schoolkind': {
      const l = pick([6, 7, 11, 12], rng)
      const p = { ...nieuw(l), doorbrekendeMolaren: true, contactsport: l >= 8 && kans(0.25, rng) }
      if (kans(0.5, rng)) return { ...p, suikermomenten: pick([3, 4], rng) }
      return metFactor({ ...p, actieveLaesies: int(1, 3, rng), occlusaal: pick(['actief', 'actief-ondanks-instructie'] as const, rng), plaque: kans(0.5, rng) ? 'veel' : 'weinig', suikerdrank: kans(0.4, rng) }, rng)
    }
    case 'beugel': {
      const l = int(13, 17, rng)
      const p = { ...nieuw(l), beugel: true, gingivitis: kans(0.6, rng), contactsport: kans(0.2, rng), sigaretten: l >= 16 ? sigaretten() : 0 }
      if (kans(0.3, rng)) return p
      return { ...p, actieveLaesies: int(2, 6, rng), witteVlekkenBeugel: true, plaque: 'veel', suikerdrank: kans(0.6, rng), poetsen: pick([1, 2] as const, rng) }
    }
    case 'jong': {
      const l = int(16, 30, rng)
      return metFactor({
        ...nieuw(l), actieveLaesies: int(1, 4, rng), approximaal: kans(0.6, rng), suikerdrank: kans(0.5, rng), suikermomenten: pick([3, 4, 6, 7, 8], rng),
        plaque: kans(0.5, rng) ? 'veel' : 'weinig', ruimte: kans(0.5, rng) ? 'open' : 'smal', sigaretten: sigaretten(), contactsport: kans(0.2, rng),
        melkeiwitallergie: kans(0.15, rng), poetsen: pick([1, 2, 2] as const, rng),
      }, rng)
    }
    case 'erosie': {
      const l = int(16, 35, rng)
      return { ...nieuw(l), erosie: true, zureDranken: true, suikermomenten: pick([3, 4], rng), contactsport: l <= 40 && kans(0.2, rng) }
    }
    case 'gezond': {
      const l = int(20, 65, rng)
      return { ...nieuw(l), ruimte: l >= 40 && kans(0.5, rng) ? 'open' : 'smal', sigaretten: sigaretten(), contactsport: l <= 40 && kans(0.3, rng), suikermomenten: pick([3, 4], rng) }
    }
    case 'droog': {
      const l = int(45, 85, rng)
      const wortel = kans(0.7, rng)
      return {
        ...nieuw(l), drogeMond: l <= 70 && kans(0.3, rng) ? 'sjogren' : 'medicatie', actieveLaesies: int(1, 4, rng), wortelcaries: wortel, ruimte: 'open',
        beperkteHanden: l >= 60 && kans(0.4, rng), suikermomenten: pick([3, 4, 6, 8, 10], rng), plaque: kans(0.5, rng) ? 'veel' : 'weinig', sigaretten: kans(0.15, rng) ? 10 : 0,
      }
    }
    case 'rusthuis': {
      const l = int(75, 95, rng)
      return { ...nieuw(l), zorgafhankelijk: true, drogeMond: 'medicatie', actieveLaesies: int(1, 5, rng), wortelcaries: true, beperkteHanden: kans(0.6, rng), ruimte: 'open', plaque: 'veel', suikermomenten: pick([4, 6, 8], rng) }
    }
    case 'radiotherapie': {
      const l = int(45, 75, rng)
      const gepland = kans(0.6, rng)
      return {
        ...nieuw(l), drogeMond: gepland ? 'radiotherapie-gepland' : 'na-radiotherapie', actieveLaesies: int(1, 3, rng), nietBehoudbaar: gepland && kans(0.6, rng),
        sigaretten: kans(0.5, rng) ? pick([10, 15, 20, 25], rng) : 0, ruimte: 'open', gingivitis: kans(0.5, rng),
      }
    }
    case 'onbekend': {
      const l = int(18, 60, rng)
      return { ...nieuw(l), actieveLaesies: int(2, 4, rng), approximaal: kans(0.4, rng), ruimte: kans(0.5, rng) ? 'open' : 'smal', suikermomenten: pick([3, 4], rng) }
    }
    case 'ontrouw': {
      const l = int(18, 60, rng)
      return metFactor({ ...nieuw(l), actieveLaesies: int(1, 5, rng), caviteitOpen: kans(0.4, rng), therapietrouw: 'onvoldoende', plaque: kans(0.6, rng) ? 'veel' : 'weinig', sigaretten: sigaretten(), suikermomenten: pick([3, 4, 6, 7], rng) }, rng)
    }
  }
}

/** Klinisch onmogelijke of dubbelzinnige combinaties. Leeg = in orde. */
export function onmogelijk(p: Patient): string[] {
  const f: string[] = []
  const actief = p.actieveLaesies > 0
  if (p.leeftijd < 1 || p.leeftijd > 100) f.push('leeftijd')
  if (p.gewicht < 7 || p.gewicht > 150) f.push('gewicht')
  if (p.leeftijd < 13 && Math.abs(p.gewicht - (2 * p.leeftijd + 8)) > 4) f.push('gewicht past niet bij de leeftijd')
  if (p.beugel && p.leeftijd < 9) f.push('beugel bij een jong kind')
  if (p.nachtfles && p.leeftijd > 5) f.push('nachtfles na 5 jaar')
  if (p.sigaretten > 0 && p.leeftijd < 16) f.push('roken onder 16')
  if (p.contactsport && p.leeftijd < 8) f.push('contactsport onder 8')
  if (p.drogeMond !== 'nee' && p.leeftijd < 18) f.push('droge mond bij een kind')
  if (p.drogeMond !== 'nee' && !actief) f.push('droge mond zonder actieve laesies (kleur dubbelzinnig)')
  if (p.wortelcaries && p.leeftijd < 40) f.push('wortelcariës onder 40')
  if (p.wortelcaries && p.ruimte !== 'open') f.push('wortelcariës zonder open ruimte')
  if (p.doorbrekendeMolaren && (p.leeftijd < 6 || p.leeftijd > 13)) f.push('doorbrekende molaren buiten 6–13 jaar')
  if (p.witteVlekkenBeugel && !p.beugel) f.push('witte vlekken rond brackets zonder beugel')
  if (!actief && (p.caviteitOpen || p.approximaal || p.occlusaal !== 'geen' || p.wortelcaries || p.witteVlekkenBeugel)) f.push('actieve laesie zonder actieve laesies')
  if (p.nietBehoudbaar && p.drogeMond !== 'radiotherapie-gepland') f.push('niet-behoudbare tand buiten de radiotherapiecasus')
  if (p.therapietrouw === 'onvoldoende' && (p.drogeMond !== 'nee' || p.leeftijd < 18 || !actief)) f.push('onvoldoende therapietrouw in een dubbelzinnige combinatie')
  if (p.melkeiwitallergie && (p.drogeMond !== 'nee' || p.erosie || p.beugel || p.leeftijd < 16)) f.push('melkeiwitallergie in een dubbelzinnige combinatie')
  if (p.erosie && (p.drogeMond !== 'nee' || p.beugel)) f.push('erosie in een dubbelzinnige combinatie')
  if (p.zorgafhankelijk && p.leeftijd < 75) f.push('zorgafhankelijk onder 75')
  if (p.beperkteHanden && p.leeftijd < 60) f.push('stijve handen onder 60')
  if (p.leeftijd < 6 && (p.erosie || p.occlusaal !== 'geen' || p.doorbrekendeMolaren || p.ruimte !== 'smal')) f.push('kleuter met iets van een ouder gebit')
  if (p.leeftijd >= 6 && p.tandpastaPpm !== 0 && p.tandpastaPpm !== 1450) f.push('tandpasta past niet bij een ouder kind of volwassene')
  if (p.leeftijd < 6 && p.tandpastaPpm > 1000) f.push('kleuter met volwassenentandpasta')
  if (p.suikermomenten === 5) f.push('5 suikermomenten: dubbelzinnige grens')
  if (p.drogeMond === 'nee' && actief && p.therapietrouw === 'goed' && !veranderbareFactoren(p).length && (p.leeftijd < 18 || p.erosie)) f.push('onbekende oorzaak in een dubbelzinnige combinatie')
  return f
}

const hij = (p: Patient) => (p.geslacht === 'm' ? 'hij' : 'ze')
const SPORT = ['hockey', 'rugby', 'judo', 'handbal', 'basketbal']

/** De casus in woorden (voor de vraag en de bouwer). */
export function beschrijf(p: Patient): string {
  const z: string[] = []
  const actief = p.actieveLaesies > 0
  if (p.drogeMond === 'medicatie') z.push(`${p.zorgafhankelijk ? 'Neemt veel geneesmiddelen (polyfarmacie)' : 'Neemt medicatie die ' + hij(p) + ' moet blijven nemen'}; de mond is daardoor blijvend droog.`)
  if (p.drogeMond === 'sjogren') z.push('Droge mond door het syndroom van Sjögren.')
  if (p.drogeMond === 'radiotherapie-gepland') z.push('Krijgt over enkele weken radiotherapie van hoofd en hals (beide halszijden); de speekselvloed is nu nog normaal.')
  if (p.drogeMond === 'na-radiotherapie') z.push('Droge mond na radiotherapie van hoofd en hals.')
  if (p.zorgafhankelijk) z.push('Woont in een woonzorgcentrum en is voor de mondhygiëne afhankelijk van het personeel.')
  if (p.beugel) z.push(`Heeft een vaste beugel${p.gingivitis ? ' en bloedend tandvlees' : ''}.`)
  else if (p.gingivitis) z.push('Bloedend tandvlees, pockets van 5–6 mm.')
  if (p.therapietrouw === 'onvoldoende') z.push('Komt alleen met pijn, wisselde al vaak van tandarts en komt afspraken slecht na.')
  if (!actief) z.push(p.erosie ? 'Geen actieve cariës; wel gladde, glanzende, holle slijtage (erosie) en gevoelige tandhalzen.' : 'Geen actieve cariëslaesies; alleen enkele oude, harde en glanzende restletsels.')
  else {
    const delen: string[] = []
    if (p.witteVlekkenBeugel) delen.push('krijtwitte vlekken met plaque rond de brackets')
    if (p.wortelcaries) delen.push('zachte wortelcariës met plaque')
    if (p.approximaal) delen.push('een niet-gecaviteerde approximale laesie tot in het buitenste derde van het dentine')
    if (p.occlusaal === 'actief') delen.push('een actieve, niet-gecaviteerde fissuurlaesie op een doorbrekende molaar')
    if (p.occlusaal === 'actief-ondanks-instructie') delen.push('een fissuurlaesie op een molaar die ondanks goede instructie actief blijft')
    if (p.caviteitOpen) delen.push('een open, niet-reinigbare caviteit')
    if (p.nietBehoudbaar) delen.push('een diepe laesie in een tand die niet te behouden is')
    z.push(`${p.actieveLaesies} actieve cariëslaesie${p.actieveLaesies > 1 ? 's' : ''} (krijtwit, mat of zacht)${delen.length ? ', waaronder ' + delen.join(', ') : ''}.`)
  }
  if (p.doorbrekendeMolaren) z.push('De blijvende molaren breken door.')
  const voeding: string[] = []
  voeding.push(`${p.suikermomenten} suiker- of zuurmomenten per dag`)
  if (p.nachtfles) voeding.push('valt in slaap met sap in de fles')
  if (p.suikerdrank) voeding.push(p.leeftijd < 13 ? 'drinkt tussendoor fruitsap' : 'drinkt tussendoor frisdrank of energiedrank')
  if (p.zureDranken) voeding.push('drinkt dagelijks citroenwater en sportdrank')
  z.push(`${voeding.join('; ')}.`.replace(/^./, (c) => c.toUpperCase()))
  const poets = p.poetsen === 0 ? 'Poetst niet dagelijks' : p.poetsen === 1 ? 'Poetst 1× per dag' : 'Poetst 2× per dag'
  z.push(`${poets}${p.leeftijd < 8 ? ' (zelf, niemand poetst na)' : ''}, met ${p.tandpastaPpm === 0 ? 'een fluoridevrije tandpasta' : `een tandpasta van ${p.tandpastaPpm} ppm`}; ${p.plaque === 'veel' ? 'veel plaque' : 'weinig plaque'}.`)
  if (p.leeftijd >= 6) z.push(p.ruimte === 'open' ? 'Open interdentale ruimtes (recessie).' : 'Nauwe contactpunten: de papillen vullen de ruimtes.')
  if (p.beperkteHanden) z.push('Stijve handen door artrose.')
  if (p.melkeiwitallergie) z.push('Allergie voor koemelkeiwit.')
  if (p.sigaretten > 0) z.push(`Rookt ${p.sigaretten} sigaretten per dag.`)
  if (p.contactsport) z.push(`Speelt ${SPORT[p.leeftijd % SPORT.length]} in competitie.`)
  if (p.extraTekst) z.push(p.extraTekst)
  return `${p.naam}, ${p.leeftijd} jaar${p.leeftijd < 13 ? ` (${p.gewicht} kg)` : ''}. ${z.join(' ')}`
}

// ---------- het plan ----------
/** Welke regel maakt een extra "nodig" (de indicatie); gebruikt in de uitleg bij een overbodige keuze. */
export const INDICATIE: Record<ExtraId, string> = {
  lak: 'x-lak-actief', gel: 'x-gel-droog', mallen: 'x-mallen', spoeling: 'x-spoeling-beugel', cppacp: 'x-cppacp', sealing: 'x-sealing', infiltratie: 'x-infiltratie',
  ptc: 'x-ptc-rood', speeksel: 'x-speeksel', 'chx-kort': 'x-chx-kort', 'chx-lang': 'x-chx-lang', afsluiten: 'x-afsluiten', sanering: 'x-sanering', rookstop: 'x-rookstop',
  mondbeschermer: 'x-mondbeschermer', dagboek: 'x-dagboek', elektrisch: 'x-elektrisch', huisarts: 'x-huisarts', orthodontist: 'x-orthodontist', 'water-nacht': 'x-water-nacht',
  'ouder-poetst': 'x-ouder-poetst', 'wacht-zuur': 'x-wacht-zuur', 'suiker-maaltijd': 'x-suiker-maaltijd', naspoelen: 'tp-spuwen',
}

export function kleurRegel(p: Patient): string {
  if (p.actieveLaesies === 0) return 'kleur-groen'
  if (p.drogeMond !== 'nee') return 'kleur-rood-blijvend'
  if (p.therapietrouw === 'onvoldoende') return 'kleur-rood-trouw'
  if (!veranderbareFactoren(p).length) return 'kleur-rood-onbekend'
  return 'kleur-geel'
}
const KLEUR_VAN: Record<string, Kleur> = { 'kleur-groen': 'groen', 'kleur-geel': 'geel', 'kleur-rood-blijvend': 'rood', 'kleur-rood-onbekend': 'rood', 'kleur-rood-trouw': 'rood' }

const DROGE_MOND_TEKST = { medicatie: 'de droge mond door medicatie die moet blijven', sjogren: 'de droge mond door Sjögren', 'radiotherapie-gepland': 'de speekselvloed zal na de bestraling blijvend verminderd zijn', 'na-radiotherapie': 'de droge mond na radiotherapie', nee: '' }

/** Het juiste zorgplan volgens de regels, met per onderdeel de reden en de regels (bronnen). */
export function stelPlanOp(p: Patient): Plan {
  const actief = p.actieveLaesies > 0
  const kind6 = p.leeftijd < 6
  const rt = p.drogeMond === 'radiotherapie-gepland' || p.drogeMond === 'na-radiotherapie'
  const droog = p.drogeMond !== 'nee'
  const kr = kleurRegel(p)
  const kleur = KLEUR_VAN[kr]
  const factoren = veranderbareFactoren(p)

  const kleurReden: Reden = {
    'kleur-groen': { tekst: p.erosie ? 'Geen actieve cariëslaesies: groen voor cariës. De erosie vraagt een eigen plan (het verkeerslicht is een cariësmodel).' : 'Geen actieve cariëslaesies: groen. Onderhoud en opvolging volstaan.', regels: ['kleur-groen'] },
    'kleur-geel': { tekst: `Actieve laesies, en de oorzaken zijn aan te pakken (${factoren.join(', ')})${p.leeftijd < 8 ? ', via de ouders' : ''}: geel.`, regels: ['kleur-geel', ...(p.suikermomenten >= 6 ? ['kleur-suikerfrequentie'] : [])] },
    'kleur-rood-blijvend': { tekst: `Actieve laesies, en ${DROGE_MOND_TEKST[p.drogeMond]}: die factor is niet te veranderen, dus rood.`, regels: ['kleur-rood-blijvend'] },
    'kleur-rood-trouw': { tekst: 'Actieve laesies en onvoldoende therapietrouw: rood.', regels: ['kleur-rood-trouw'] },
    'kleur-rood-onbekend': { tekst: 'Actieve laesies zonder aanwijsbare oorzaak: rood, niet geel. Verder zoeken (medicatie, verborgen suikers) met het maximale niet-operatieve pakket.', regels: ['kleur-rood-onbekend'] },
  }[kr]!

  // tandpasta
  let ppm: Ppm, hoeveelheid: Hoeveelheid, ppmOok: Ppm[] = []
  let ppmReden: Reden
  if (p.leeftijd < 2) {
    ppm = 1000; hoeveelheid = 'rijstkorrel'
    ppmReden = { tekst: 'Tot 2 jaar: 1000 ppm, een rijstkorrel, 2× per dag.', regels: ['tp-tot-2'] }
  } else if (kind6) {
    ppm = 1000; hoeveelheid = 'erwt'
    if (actief) ppmOok = [1450]
    ppmReden = { tekst: `2 tot 6 jaar: 1000 ppm, een erwt, 2× per dag${actief ? ' (bij hoog risico mag ook 1450 ppm, met dezelfde erwt)' : ''}.${p.tandpastaPpm === 500 ? ' 500 ppm haalt de norm niet.' : p.tandpastaPpm === 0 ? ' Fluoridevrij beschermt niet even goed.' : ''}`, regels: ['tp-2-6', ...(actief ? ['tp-2-6-risico'] : []), ...(p.tandpastaPpm === 500 ? ['tp-500'] : p.tandpastaPpm === 0 ? ['tp-fluoridevrij'] : [])] }
  } else {
    ppm = 1450; hoeveelheid = 'borstel'
    if (droog || p.wortelcaries) ppmOok = [5000]
    ppmReden = { tekst: `Vanaf 6 jaar: 1450 ppm, 0,5–1 g (1–2 cm), 2× per dag${droog || p.wortelcaries ? '; extra fluoride komt van gel en lak (5000 ppm-tandpasta is volgens H10 in België niet op de markt)' : ''}.${p.tandpastaPpm === 0 ? ' Fluoridevrij beschermt niet even goed.' : ''}`, regels: ['tp-vanaf-6', ...(droog || p.wortelcaries ? ['tp-5000'] : []), ...(p.tandpastaPpm === 0 ? ['tp-fluoridevrij'] : [])] }
  }
  let soort: PastaSoort = 'gewoon', soortOok: PastaSoort[] = ['tinfluoride', 'sls-vrij', 'zonder-melkeiwit']
  let soortReden: Reden = { tekst: 'Een gewone fluoridetandpasta volstaat; whitening of houtskool heeft geen zin.', regels: ['soort-gewoon'] }
  if (!kind6) {
    if (droog) { soort = 'sls-vrij'; soortOok = []; soortReden = { tekst: 'Droge mond: een milde tandpasta zonder SLS (SLS irriteert de droge mucosa).', regels: ['soort-droog'] } }
    else if (p.melkeiwitallergie) { soort = 'zonder-melkeiwit'; soortOok = []; soortReden = { tekst: 'Allergie voor koemelkeiwit: een tandpasta zonder melkeiwit (caseïne is een melkeiwit).', regels: ['soort-melkeiwit'] } }
    else if (p.erosie) { soort = 'tinfluoride'; soortOok = []; soortReden = { tekst: 'Erosie: een tinhoudende tandpasta (SnF₂), weinig schurend, geen houtskool of whitening.', regels: ['soort-erosie'] } }
    else if (p.beugel) { soort = 'tinfluoride'; soortOok = ['gewoon']; soortReden = { tekst: 'Vaste beugel: bij voorkeur gestabiliseerd tinfluoride (SnF₂), ook tegen gingivitis.', regels: ['soort-beugel'] } }
  }

  // interdentaal
  let interdentaal: Interdentaal, idReden: Reden
  if (p.beugel) { interdentaal = 'beugel'; idReden = { tekst: 'Vaste beugel: beugelragers en een eenbundelborstel rond de brackets.', regels: ['id-beugel'] } }
  else if (kind6) {
    interdentaal = p.approximaal ? 'floss-melkmolaren' : 'geen'
    idReden = p.approximaal ? { tekst: 'Cariës tussen de melkmolaren: floss, 3 à 4 keer per week vóór het poetsen.', regels: ['id-melkmolaren'] } : { tekst: 'Normale ruimtes tussen de melktanden: interdentaal reinigen is meestal niet nodig.', regels: ['id-melkgebit'] }
  } else if (p.ruimte === 'open' || p.wortelcaries) { interdentaal = 'ragers'; idReden = { tekst: `Open ruimtes${p.wortelcaries ? ' en wortelcariës' : ''}: interdentale borsteltjes, de grootste die zonder forceren past${p.beperkteHanden ? ' (met een lang handvat)' : ''}.`, regels: ['id-open'] } }
  else { interdentaal = 'floss'; idReden = { tekst: 'Smalle contacten, de papil vult de ruimte: tandzijde of tape.', regels: ['id-smal'] } }

  // extra's
  const extras = {} as Record<ExtraId, Status>
  const extraRegel = {} as Record<ExtraId, string>
  const zet = (id: ExtraId, s: Status, r: string) => { extras[id] = s; extraRegel[id] = r }
  if (!actief) zet('lak', 'overbodig', 'x-lak-groen')
  else if (rt) zet('lak', 'mag', 'x-mallen')
  else zet('lak', 'nodig', 'x-lak-actief')
  if (kind6) zet('gel', 'fout', 'x-gel-kleuter')
  else if (droog && !rt) zet('gel', 'nodig', 'x-gel-droog')
  else if (rt) zet('gel', 'mag', 'x-mallen')
  else if (actief) zet('gel', 'mag', 'x-lak-actief')
  else zet('gel', 'overbodig', 'x-geen-nood')
  if (kind6) zet('mallen', 'fout', 'x-gel-kleuter')
  else if (rt) zet('mallen', 'nodig', 'x-mallen')
  else if (droog) zet('mallen', 'mag', 'x-mallen')
  else zet('mallen', 'overbodig', 'x-geen-nood')
  if (kind6) zet('spoeling', 'fout', 'x-gel-kleuter')
  else if (p.beugel && actief) zet('spoeling', 'nodig', 'x-spoeling-beugel')
  else if (actief || p.beugel) zet('spoeling', 'mag', 'x-lak-actief')
  else zet('spoeling', 'overbodig', 'x-geen-nood')
  if (p.melkeiwitallergie) zet('cppacp', 'fout', 'x-cppacp-allergie')
  else if (actief) zet('cppacp', 'mag', 'x-cppacp')
  else zet('cppacp', 'overbodig', 'x-geen-nood')
  if (p.occlusaal === 'actief-ondanks-instructie') zet('sealing', 'nodig', 'x-sealing')
  else if (p.occlusaal === 'actief') zet('sealing', 'mag', 'x-sealing-eerst')
  else zet('sealing', 'overbodig', 'x-geen-nood')
  zet('infiltratie', p.approximaal && !kind6 ? 'mag' : 'overbodig', p.approximaal && !kind6 ? 'x-infiltratie' : 'x-geen-nood')
  if (kleur === 'rood' || (p.beugel && actief)) zet('ptc', 'nodig', 'x-ptc-rood')
  else if (kleur === 'geel') zet('ptc', 'mag', 'x-ptc-rood')
  else zet('ptc', 'overbodig', 'x-ptc-groen')
  if (droog) zet('speeksel', 'nodig', 'x-speeksel')
  else if (kind6) zet('speeksel', 'overbodig', 'x-geen-nood')
  else zet('speeksel', 'mag', 'x-speeksel')
  zet('chx-kort', p.gingivitis || rt ? 'mag' : 'overbodig', p.gingivitis || rt ? 'x-chx-kort' : 'x-geen-nood')
  zet('chx-lang', 'fout', 'x-chx-lang')
  zet('afsluiten', p.caviteitOpen ? 'nodig' : 'overbodig', p.caviteitOpen ? 'x-afsluiten' : 'x-geen-nood')
  zet('sanering', p.drogeMond === 'radiotherapie-gepland' && p.nietBehoudbaar ? 'nodig' : 'overbodig', p.drogeMond === 'radiotherapie-gepland' && p.nietBehoudbaar ? 'x-sanering' : 'x-geen-nood')
  zet('rookstop', p.sigaretten > 0 ? 'nodig' : 'overbodig', p.sigaretten > 0 ? 'x-rookstop' : 'x-geen-nood')
  zet('mondbeschermer', p.contactsport ? 'nodig' : 'overbodig', p.contactsport ? 'x-mondbeschermer' : 'x-geen-nood')
  if (kleur === 'geel' && p.actieveLaesies >= 2) zet('dagboek', 'nodig', 'x-dagboek')
  else if (actief) zet('dagboek', 'mag', 'x-dagboek')
  else zet('dagboek', 'overbodig', 'x-geen-nood')
  zet('elektrisch', p.beperkteHanden ? 'nodig' : 'mag', 'x-elektrisch')
  zet('huisarts', p.drogeMond === 'medicatie' ? 'nodig' : 'overbodig', p.drogeMond === 'medicatie' ? 'x-huisarts' : 'x-geen-nood')
  zet('orthodontist', p.beugel && actief ? 'nodig' : 'overbodig', p.beugel && actief ? 'x-orthodontist' : 'x-geen-nood')
  zet('water-nacht', p.nachtfles ? 'nodig' : 'overbodig', p.nachtfles ? 'x-water-nacht' : 'x-geen-nood')
  zet('ouder-poetst', p.leeftijd < 8 ? 'nodig' : 'overbodig', p.leeftijd < 8 ? 'x-ouder-poetst' : 'x-geen-nood')
  if (p.erosie) zet('wacht-zuur', 'nodig', 'x-wacht-zuur')
  else zet('wacht-zuur', p.zureDranken ? 'mag' : 'overbodig', p.zureDranken ? 'x-wacht-zuur' : 'x-geen-nood')
  const suiker = p.suikermomenten >= 6 || p.suikerdrank || p.nachtfles
  zet('suiker-maaltijd', suiker ? 'nodig' : 'mag', 'x-suiker-maaltijd')
  zet('naspoelen', 'fout', 'tp-spuwen')

  const nodig = EXTRAS.filter((e) => extras[e.id] === 'nodig')
  const extrasReden: Reden = {
    tekst: nodig.length ? `Nodig: ${nodig.map((e) => e.tekst.toLowerCase()).join('; ')}.` : 'Geen extra maatregelen nodig: basiszorg (2× per dag fluoridetandpasta, interdentaal, voeding) en opvolging.',
    regels: [...new Set(nodig.map((e) => extraRegel[e.id]))].concat(nodig.length ? [] : ['x-geen-nood']),
  }

  let recall: RecallId, recallReden: Reden
  if (p.drogeMond === 'radiotherapie-gepland') { recall = 'radiotherapie'; recallReden = { tekst: 'Radiotherapie: elke 2–3 weken tijdens de bestraling, daarna om de 6–8 weken.', regels: ['rc-radiotherapie'] } }
  else if (kleur === 'rood') { recall = 'rood'; recallReden = { tekst: 'Rood: correctieve fase 2–6 weken (PTC om de 2–3 weken), herevaluatie na 3–6 maanden en daarna blijvend korte intervallen.', regels: ['rc-rood'] } }
  else if (kleur === 'geel') { recall = 'geel'; recallReden = { tekst: 'Geel: correctieve fase 2–6 weken, herevaluatie na 6–9 maanden.', regels: ['rc-geel'] } }
  else if (p.doorbrekendeMolaren) { recall = 'molaren'; recallReden = { tekst: 'Groen, maar de molaren breken door: 2–3× per jaar.', regels: ['rc-molaren'] } }
  else { recall = 'groen'; recallReden = { tekst: `Groen: controle om de 12–24 maanden${p.erosie ? '; de erosie volg je apart op (foto\'s of BEWE)' : ''}.`, regels: ['rc-groen'] } }
  recallReden.regels.push('rc-kalender')

  return {
    kleur, ppm, ppmOok, hoeveelheid, soort, soortOok, interdentaal, extras, extraRegel, recall,
    redenen: { kleur: kleurReden, ppm: ppmReden, hoeveelheid: ppmReden, soort: soortReden, interdentaal: idReden, extras: extrasReden, recall: recallReden },
  }
}

// ---------- nakijken (bouwer) ----------
export type Keuze = { kleur: Kleur | ''; ppm: Ppm | ''; hoeveelheid: Hoeveelheid | ''; soort: PastaSoort | ''; interdentaal: Interdentaal | ''; extras: ExtraId[]; recall: RecallId | '' }
export type Oordeel = { onderdeel: Onderdeel; goed: boolean; opmerking?: string }

/** Per onderdeel: juist of fout (de extra's zijn juist als alles wat nodig is gekozen is en niets wat fout is). */
export function kijkNa(plan: Plan, k: Keuze): Oordeel[] {
  const nodig = EXTRAS.filter((e) => plan.extras[e.id] === 'nodig').map((e) => e.id)
  const fout = k.extras.filter((e) => plan.extras[e] === 'fout')
  const mist = nodig.filter((e) => !k.extras.includes(e))
  const overbodig = k.extras.filter((e) => plan.extras[e] === 'overbodig')
  const lijst = (l: ExtraId[]) => l.map((e) => extraTekst(e).toLowerCase()).join('; ')
  return [
    { onderdeel: 'kleur', goed: k.kleur === plan.kleur },
    { onderdeel: 'ppm', goed: k.ppm !== '' && (k.ppm === plan.ppm || plan.ppmOok.includes(k.ppm)), opmerking: k.ppm !== '' && k.ppm !== plan.ppm && plan.ppmOok.includes(k.ppm) ? `Ook verdedigbaar; het modelantwoord is ${PPM_TEKST[plan.ppm]}.` : undefined },
    { onderdeel: 'hoeveelheid', goed: k.hoeveelheid === plan.hoeveelheid },
    { onderdeel: 'soort', goed: k.soort !== '' && (k.soort === plan.soort || plan.soortOok.includes(k.soort)), opmerking: k.soort !== '' && k.soort !== plan.soort && plan.soortOok.includes(k.soort) ? `Kan ook; het modelantwoord is: ${SOORT_TEKST[plan.soort]}.` : undefined },
    { onderdeel: 'interdentaal', goed: k.interdentaal === plan.interdentaal },
    {
      onderdeel: 'extras', goed: !fout.length && !mist.length,
      opmerking: [fout.length ? `Hoort er niet in: ${lijst(fout)}.` : '', mist.length ? `Ontbreekt: ${lijst(mist)}.` : '', overbodig.length ? `Niet nodig voor deze patiënt: ${lijst(overbodig)}.` : ''].filter(Boolean).join(' ') || undefined,
    },
    { onderdeel: 'recall', goed: k.recall === plan.recall },
  ]
}

// ---------- meerkeuze ----------
export const ONDERDEEL_NAAM: Record<Onderdeel, string> = { kleur: 'Kleur', ppm: 'Tandpasta (ppm)', hoeveelheid: 'Hoeveelheid', soort: 'Soort tandpasta', interdentaal: 'Interdentaal', extras: 'Extra maatregelen', recall: 'Recall' }
const bronVan = (regels: string[]) => [...new Set(regels.map((r) => regel(r).bron))].join('; ')
const sectieVan = (regels: string[]) => regel(regels[0]).sectie

const EXTRA_CONCEPT: Record<ExtraId, string> = {
  lak: 'fluoride-hoog', gel: 'fluoride-hoog', mallen: 'radiotherapie', spoeling: 'fluoride-hoog', cppacp: 'cpp-acp-caseine',
  sealing: 'sealing-infiltratie', infiltratie: 'sealing-infiltratie', ptc: 'ptc', speeksel: 'speciale-monden', 'chx-kort': 'chloorhexidine', 'chx-lang': 'chloorhexidine',
  afsluiten: 'cariesmanagement', sanering: 'radiotherapie', rookstop: 'tabak', mondbeschermer: 'mondbeschermer', dagboek: 'voedingsadvies', elektrisch: 'tandenborstel',
  huisarts: 'speciale-monden', orthodontist: 'orthodontie-preventie', 'water-nacht': 'jong-kind', 'ouder-poetst': 'jong-kind', 'wacht-zuur': 'erosie', 'suiker-maaltijd': 'voedingsadvies', naspoelen: 'fluoride-tandpasta',
}
const SOORT_CONCEPT: Record<PastaSoort, string> = { gewoon: 'fluoride-tandpasta', 'sls-vrij': 'speciale-monden', tinfluoride: 'tandpasta-additieven', 'zonder-melkeiwit': 'cpp-acp-caseine', whitening: 'tandpasta-additieven' }

type Uitspraak = { tekst: string; waar: boolean; kleur: Kleur; waarom: string }
function kleurUitspraken(p: Patient, plan: Plan): Uitspraak[] {
  const kr = kleurRegel(p)
  // de reden van de juiste kleur staat al in de uitleg: hier alleen waarom deze uitspraak niet past
  const ander = (k: Kleur) => `Dat beschrijft een ${k === 'groen' ? 'groene' : k === 'geel' ? 'gele' : 'rode'} patiënt; deze patiënt is ${plan.kleur}.`
  return [
    { kleur: 'groen', tekst: 'Groen: er zijn geen actieve cariëslaesies', waar: kr === 'kleur-groen', waarom: `Er zijn wel actieve laesies.` },
    { kleur: 'groen', tekst: 'Groen: de laesies zijn nog niet gecaviteerd', waar: false, waarom: `Niet de caviteit maar de activiteit beslist: ook niet-gecaviteerde actieve laesies maken een patiënt geel of rood.` },
    { kleur: 'geel', tekst: 'Geel: actieve laesies, en de oorzaken zijn aan te pakken', waar: kr === 'kleur-geel', waarom: ander('geel') },
    { kleur: 'geel', tekst: 'Geel: actieve laesies, al is de oorzaak niet duidelijk', waar: false, waarom: `Actieve laesies zonder aanwijsbare oorzaak zijn rood, niet geel.` },
    { kleur: 'geel', tekst: 'Geel: de erosie telt mee als actieve ziekte', waar: false, waarom: `Het verkeerslicht is een cariësmodel: erosie bepaalt de kleur niet.` },
    { kleur: 'rood', tekst: 'Rood: actieve laesies, en een hoofdoorzaak is niet te veranderen', waar: kr === 'kleur-rood-blijvend', waarom: ander('rood') },
    { kleur: 'rood', tekst: 'Rood: actieve laesies zonder aanwijsbare oorzaak', waar: kr === 'kleur-rood-onbekend', waarom: ander('rood') },
    { kleur: 'rood', tekst: 'Rood: actieve laesies en onvoldoende therapietrouw', waar: kr === 'kleur-rood-trouw', waarom: ander('rood') },
    { kleur: 'rood', tekst: 'Rood: er zijn meerdere actieve laesies tegelijk', waar: false, waarom: `Het aantal laesies beslist niet tussen geel en rood; wel of de risicofactoren te veranderen zijn.` },
  ]
}

type Combo = { ppm: Ppm; h: Hoeveelheid }
const COMBOS: Combo[] = [
  { ppm: 1000, h: 'rijstkorrel' }, { ppm: 1000, h: 'erwt' }, { ppm: 1450, h: 'borstel' }, { ppm: 1450, h: 'erwt' }, { ppm: 1000, h: 'borstel' },
  { ppm: 500, h: 'erwt' }, { ppm: 0, h: 'erwt' }, { ppm: 5000, h: 'borstel' }, { ppm: 1450, h: 'rijstkorrel' }, { ppm: 500, h: 'rijstkorrel' }, { ppm: 0, h: 'borstel' },
]
const comboTekst = (c: Combo) => `${PPM_TEKST[c.ppm]}, ${HOEVEELHEID_TEKST[c.h]}`
const leeftijdsgroep = (l: number) => (l < 2 ? 'tot 2 jaar' : l < 6 ? '2 tot 6 jaar' : 'vanaf 6 jaar')

function comboWaarom(c: Combo, p: Patient, plan: Plan): string {
  const juist = `${leeftijdsgroep(p.leeftijd)}: ${comboTekst({ ppm: plan.ppm, h: plan.hoeveelheid })}.`
  if (c.ppm === 0) return `Fluoridevrije tandpasta beschermt niet even goed (Hoge Gezondheidsraad). Juist is ${juist}`
  if (c.ppm === 500) return `500 ppm haalt de norm van 1000 ppm niet; dat oude advies is veranderd. Juist is ${juist}`
  if (c.ppm === 5000 && p.leeftijd < 18) return `5000 ppm is een tandpasta op voorschrift voor volwassenen met een hoog risico. Juist is ${juist}`
  if (c.ppm === 5000) return `5000 ppm is volgens H10 in België niet op de markt en hier ook niet nodig. Juist is ${juist}`
  if (c.h !== plan.hoeveelheid) return `De hoeveelheid hoort bij de leeftijd (${leeftijdsgroep(p.leeftijd)}: ${HOEVEELHEID_TEKST[plan.hoeveelheid]}). Juist is ${juist}`
  return `De concentratie past niet bij de leeftijd. Juist is ${juist}`
}

/** MC "Wat is het beste advies voor onderdeel X?" */
export function adviesVraag(p: Patient, rng: Rng): Opgave {
  const plan = stelPlanOp(p)
  const nodigExtras = EXTRAS.filter((e) => plan.extras[e.id] === 'nodig').map((e) => e.id)
  const keuzes: string[] = ['kleur', 'tandpasta', 'interdentaal', 'recall']
  if (plan.soort !== 'gewoon') keuzes.push('soort')
  if (nodigExtras.length) keuzes.push('extra', 'extra')
  const welk = pick(keuzes, rng)
  const stam = beschrijf(p)
  if (welk === 'kleur') {
    const u = kleurUitspraken(p, plan)
    const juist = u.find((x) => x.waar)!
    const fout = shuffle(u.filter((x) => !x.waar && x.kleur !== plan.kleur), rng)
    return {
      vraag: `${stam}\n\nIn welke kleur van het dental traffic light hoort deze patiënt, en waarom?`,
      uitleg: plan.redenen.kleur.tekst, opties: vijf({ tekst: juist.tekst }, fout.map((x) => ({ tekst: x.tekst, waarom: x.waarom })), rng),
      concepten: ['traffic-light'], sectie: 'pm10-drie-rijstroken', bron: bronVan(plan.redenen.kleur.regels), meta: { onderdeel: 'kleur' },
    }
  }
  if (welk === 'tandpasta') {
    const goed = { ppm: plan.ppm, h: plan.hoeveelheid }
    const kandidaten = COMBOS.filter((c) => comboTekst(c) !== comboTekst(goed) && !(plan.ppmOok.includes(c.ppm) && c.h === plan.hoeveelheid) && !(c.ppm === 5000 && plan.ppmOok.includes(5000)))
    const r = plan.redenen.ppm
    return {
      vraag: `${stam}\n\nWelke tandpasta raad je aan, en hoeveel per poetsbeurt (2× per dag)?`,
      uitleg: r.tekst, opties: vijf({ tekst: comboTekst(goed) }, shuffle(kandidaten, rng).map((c) => ({ tekst: comboTekst(c), waarom: comboWaarom(c, p, plan) })), rng),
      concepten: ['fluoride-tandpasta'], sectie: sectieVan(r.regels), bron: bronVan(r.regels), meta: { onderdeel: 'tandpasta' },
      teControleren: plan.ppmOok.includes(5000) ? regel('tp-5000').teControleren : undefined,
    }
  }
  if (welk === 'soort') {
    const r = plan.redenen.soort
    const SOORT_WAAROM: Record<PastaSoort, string> = {
      gewoon: 'Een gewone fluoridetandpasta houdt geen rekening met de bijzondere situatie van deze patiënt.',
      'sls-vrij': 'SLS-vrij is vooral nodig bij een droge mond (of aften).',
      tinfluoride: 'Tinfluoride helpt bij erosie en gingivitis, maar dat is hier niet het belangrijkste.',
      'zonder-melkeiwit': 'Zonder melkeiwit is alleen nodig bij een allergie voor koemelkeiwit.',
      whitening: 'Whitening of houtskool werkt alleen op extrinsieke verkleuring en schuurt: nooit de oplossing.',
    }
    const fout = (Object.keys(SOORT_TEKST) as PastaSoort[]).filter((s) => s !== plan.soort && !plan.soortOok.includes(s))
    const opties = fout.map((s) => ({ tekst: SOORT_TEKST[s], waarom: `${SOORT_WAAROM[s]} ${r.tekst}` }))
    // te weinig afleiders (bv. bij een beugel mag ook "gewoon"): vul aan met een minder passende formulering
    if (opties.length < 4) opties.push({ tekst: 'gewone tandpasta zonder fluoride', waarom: `Zonder fluoride beschermt een tandpasta niet even goed. ${r.tekst}` })
    return {
      vraag: `${stam}\n\nWelke soort tandpasta past het best bij deze patiënt?`,
      uitleg: r.tekst, opties: vijf({ tekst: SOORT_TEKST[plan.soort] }, opties, rng),
      concepten: [SOORT_CONCEPT[plan.soort]], sectie: sectieVan(r.regels), bron: bronVan(r.regels), meta: { onderdeel: 'soort' },
    }
  }
  if (welk === 'interdentaal') {
    const r = plan.redenen.interdentaal
    const UITLEG: Record<Interdentaal, string> = {
      geen: 'Niet reinigen kan alleen bij een jong kind met normale ruimtes tussen de melktanden.',
      'floss-melkmolaren': 'Floss tussen de melkmolaren is voor een jong kind met cariës tussen de melkmolaren.',
      floss: 'Tandzijde past bij smalle contacten met een papil die de ruimte vult (type I).',
      ragers: 'Interdentale borsteltjes zijn voor open ruimtes, recessie en wortelvlakken (type II–III).',
      beugel: 'Beugelragers en een eenbundelborstel zijn voor een vaste beugel.',
    }
    const fout = (Object.keys(INTERDENTAAL_TEKST) as Interdentaal[]).filter((x) => x !== plan.interdentaal)
    return {
      vraag: `${stam}\n\nWelke interdentale reiniging raad je aan?`,
      uitleg: r.tekst, opties: vijf({ tekst: INTERDENTAAL_TEKST[plan.interdentaal] }, fout.map((x) => ({ tekst: INTERDENTAAL_TEKST[x], waarom: `${UITLEG[x]} ${r.tekst}` })), rng),
      concepten: ['interdentaal'], sectie: sectieVan(r.regels), bron: bronVan(r.regels), meta: { onderdeel: 'interdentaal' },
    }
  }
  if (welk === 'extra') {
    const id = pick(nodigExtras, rng)
    const r = regel(plan.extraRegel[id])
    const fout = shuffle(EXTRAS.filter((e) => plan.extras[e.id] === 'fout' || plan.extras[e.id] === 'overbodig'), rng)
    // eerst de valkuilen (fout), dan wat niet nodig is
    fout.sort((a, b) => (plan.extras[a.id] === 'fout' ? 0 : 1) - (plan.extras[b.id] === 'fout' ? 0 : 1))
    const waarom = (e: ExtraId) => plan.extras[e] === 'fout' ? `Hoort hier niet: ${regel(plan.extraRegel[e]).dan}.` : `Niet nodig voor deze patiënt: dat is voor ${regel(INDICATIE[e]).als}.`
    const gekozen = [...fout.filter((e) => plan.extras[e.id] === 'fout').slice(0, 2), ...fout.filter((e) => plan.extras[e.id] === 'overbodig')]
    return {
      vraag: `${stam}\n\nWelke maatregel hoort zeker in het zorgplan van deze patiënt?`,
      uitleg: `${r.als}: ${r.dan}.`, opties: vijf({ tekst: extraTekst(id) }, gekozen.map((e) => ({ tekst: e.tekst, waarom: waarom(e.id) })), rng),
      concepten: [EXTRA_CONCEPT[id]], sectie: r.sectie, bron: r.bron, meta: { onderdeel: 'extras', extra: id },
    }
  }
  const r = plan.redenen.recall
  const fout = shuffle((Object.keys(RECALL_TEKST) as RecallId[]).filter((x) => x !== plan.recall && x !== 'zes-maanden'), rng).slice(0, 3)
  const RECALL_REGEL: Record<RecallId, string> = { groen: 'rc-groen', geel: 'rc-geel', rood: 'rc-rood', radiotherapie: 'rc-radiotherapie', molaren: 'rc-molaren', 'zes-maanden': 'rc-kalender' }
  return {
    vraag: `${stam}\n\nWelk recall-interval stel je voor?`,
    uitleg: r.tekst,
    opties: vijf({ tekst: RECALL_TEKST[plan.recall] }, [...fout, 'zes-maanden' as RecallId].map((x) => ({ tekst: RECALL_TEKST[x], waarom: x === 'zes-maanden' ? `${regel('rc-kalender').dan}. ${r.tekst}` : `Dat interval hoort bij: ${regel(RECALL_REGEL[x]).als}. ${r.tekst}` })), rng),
    concepten: ['recall'], sectie: 'pm10-wanneer-zie-je-patient', bron: bronVan(r.regels), meta: { onderdeel: 'recall' },
  }
}

// ----- welk onderdeel is fout? -----
export type PlanRegels = { kleur: Kleur; ppm: Ppm; hoeveelheid: Hoeveelheid; soort: PastaSoort; interdentaal: Interdentaal; extras: ExtraId[]; recall: RecallId }
type Lijn = 'kleur' | 'tandpasta' | 'interdentaal' | 'extras' | 'recall'
export const LIJNEN: Lijn[] = ['kleur', 'tandpasta', 'interdentaal', 'extras', 'recall']

export const modelPlan = (plan: Plan): PlanRegels => ({
  kleur: plan.kleur, ppm: plan.ppm, hoeveelheid: plan.hoeveelheid, soort: plan.soort, interdentaal: plan.interdentaal,
  extras: EXTRAS.filter((e) => plan.extras[e.id] === 'nodig').map((e) => e.id), recall: plan.recall,
})
export function lijnTekst(l: Lijn, r: PlanRegels): string {
  if (l === 'kleur') return `Kleur: ${KLEUR_TEKST[r.kleur]}`
  if (l === 'tandpasta') return `Tandpasta: ${PPM_TEKST[r.ppm]}, ${HOEVEELHEID_TEKST[r.hoeveelheid]}, ${SOORT_TEKST[r.soort]}`
  if (l === 'interdentaal') return `Interdentaal: ${INTERDENTAAL_TEKST[r.interdentaal]}`
  if (l === 'extras') return `Extra: ${r.extras.length ? r.extras.map((e) => extraTekst(e).toLowerCase()).join('; ') : 'geen bijzondere maatregelen'}`
  return `Recall: ${RECALL_TEKST[r.recall]}`
}
/** Klopt deze lijn van een plan met het juiste plan? (Ook gebruikt door de test: precies één fout onderdeel.) */
export function lijnKlopt(l: Lijn, r: PlanRegels, plan: Plan): boolean {
  if (l === 'kleur') return r.kleur === plan.kleur
  if (l === 'tandpasta') return (r.ppm === plan.ppm || plan.ppmOok.includes(r.ppm)) && r.hoeveelheid === plan.hoeveelheid && (r.soort === plan.soort || plan.soortOok.includes(r.soort))
  if (l === 'interdentaal') return r.interdentaal === plan.interdentaal
  if (l === 'extras') return r.extras.every((e) => plan.extras[e] !== 'fout') && EXTRAS.every((e) => plan.extras[e.id] !== 'nodig' || r.extras.includes(e.id))
  return r.recall === plan.recall
}

type Valkuil = { lijn: Lijn; regels: PlanRegels; waarom: string; concept: string; sectie: string; bron: string }
function valkuilen(p: Patient, plan: Plan): Valkuil[] {
  const m = modelPlan(plan)
  const uit: Valkuil[] = []
  const kr = plan.redenen.kleur.regels
  for (const k of ['groen', 'geel', 'rood'] as Kleur[]) if (k !== plan.kleur) uit.push({ lijn: 'kleur', regels: { ...m, kleur: k }, waarom: `De kleur is ${plan.kleur}, niet ${k}. ${plan.redenen.kleur.tekst}`, concept: 'traffic-light', sectie: 'pm10-drie-rijstroken', bron: bronVan(kr) })
  const tp = plan.redenen.ppm
  const tpVar: { r: PlanRegels; w: string }[] = [
    { r: { ...m, soort: 'whitening' }, w: 'Whitening of houtskool schuurt en werkt alleen op extrinsieke verkleuring; ze maskeert witte vlekken niet.' },
    { r: { ...m, ppm: 0 }, w: 'Fluoridevrije tandpasta beschermt niet even goed (Hoge Gezondheidsraad).' },
  ]
  if (p.leeftijd < 6) tpVar.push({ r: { ...m, ppm: 500 }, w: '500 ppm haalt de norm van 1000 ppm niet.' }, { r: { ...m, ppm: 1450, hoeveelheid: 'borstel' }, w: 'Een volle borstel volwassenentandpasta is te veel voor een kleuter: het fluorosevenster.' })
  else tpVar.push({ r: { ...m, hoeveelheid: 'rijstkorrel' }, w: 'Een rijstkorrel is de hoeveelheid tot 2 jaar; vanaf 6 jaar is het 0,5–1 g.' })
  if (plan.soort !== 'gewoon' && !plan.soortOok.includes('gewoon')) tpVar.push({ r: { ...m, soort: 'gewoon' }, w: `Een gewone tandpasta past hier niet. ${plan.redenen.soort.tekst}` })
  for (const v of tpVar) uit.push({ lijn: 'tandpasta', regels: v.r, waarom: `${v.w} Juist: ${tp.tekst}${plan.soort !== 'gewoon' ? ' ' + plan.redenen.soort.tekst : ''}`, concept: 'fluoride-tandpasta', sectie: sectieVan(tp.regels), bron: bronVan(tp.regels) })
  const id = plan.redenen.interdentaal
  const idVar: Interdentaal[] = plan.interdentaal === 'beugel' ? ['floss', 'geen'] : plan.interdentaal === 'ragers' ? ['floss', 'geen'] : plan.interdentaal === 'floss' ? ['geen'] : plan.interdentaal === 'floss-melkmolaren' ? ['geen'] : []
  for (const x of idVar) uit.push({ lijn: 'interdentaal', regels: { ...m, interdentaal: x }, waarom: `${x === 'geen' ? 'Interdentaal reinigen hoort hier wel bij.' : 'Gewone tandzijde past hier niet.'} ${id.tekst}`, concept: 'interdentaal', sectie: sectieVan(id.regels), bron: bronVan(id.regels) })
  for (const e of EXTRAS) if (plan.extras[e.id] === 'fout') {
    const r = regel(plan.extraRegel[e.id])
    uit.push({ lijn: 'extras', regels: { ...m, extras: [...m.extras, e.id] }, waarom: `${e.tekst} hoort hier niet: ${r.dan}.`, concept: EXTRA_CONCEPT[e.id], sectie: r.sectie, bron: r.bron })
  }
  const rc = plan.redenen.recall
  for (const x of Object.keys(RECALL_TEKST) as RecallId[]) if (x !== plan.recall && (x === 'zes-maanden' || x === 'groen' || x === 'geel' || x === 'rood'))
    uit.push({ lijn: 'recall', regels: { ...m, recall: x }, waarom: `${x === 'zes-maanden' ? 'Het interval volgt de activiteit, niet de kalender.' : 'Dat interval hoort bij een andere situatie.'} ${rc.tekst}`, concept: 'recall', sectie: 'pm10-wanneer-zie-je-patient', bron: bronVan(rc.regels) })
  return uit
}

/** MC "Welk onderdeel van dit zorgplan is fout?": het plan klopt op één onderdeel na (een bekende valkuil). */
export function foutVraag(p: Patient, rng: Rng): Opgave {
  const plan = stelPlanOp(p)
  const m = modelPlan(plan)
  const lijst = valkuilen(p, plan).filter((v) => !lijnKlopt(v.lijn, v.regels, plan))
  const perLijn = LIJNEN.filter((l) => lijst.some((v) => v.lijn === l))
  const lijn = pick(perLijn, rng)
  const v = pick(lijst.filter((x) => x.lijn === lijn), rng)
  const opties: GenOptie[] = LIJNEN.map((l) => l === lijn
    ? { tekst: lijnTekst(l, v.regels), juist: true }
    : { tekst: lijnTekst(l, m), juist: false, waarom: `Dit onderdeel klopt. ${l === 'tandpasta' ? plan.redenen.ppm.tekst : plan.redenen[l as Onderdeel].tekst}` })
  return {
    vraag: `${beschrijf(p)}\n\nEen collega stelde dit zorgplan op. Welk onderdeel is fout?`,
    uitleg: v.waarom, opties, concepten: [v.concept], sectie: v.sectie, bron: v.bron, meta: { lijn, getoond: v.regels },
  }
}

// ----- wat verandert er als …? -----
export type Wijziging = { id: string; tekst: (p: Patient) => string; kan: (p: Patient) => boolean; pas: (p: Patient) => Patient; concept: string }
export const WIJZIGINGEN: Wijziging[] = [
  { id: 'beugel', concept: 'orthodontie-preventie', tekst: (p) => `${p.naam} krijgt een vaste beugel.`, kan: (p) => p.leeftijd >= 13 && p.leeftijd <= 17 && !p.beugel && !p.erosie && !p.melkeiwitallergie, pas: (p) => ({ ...p, beugel: true, doorbrekendeMolaren: false }) },
  { id: 'medicijn', concept: 'speciale-monden', tekst: (p) => `${p.naam} start met een geneesmiddel dat de mond blijvend droog maakt en dat ${hij(p)} moet blijven nemen.`, kan: (p) => p.leeftijd >= 18 && p.actieveLaesies > 0 && p.drogeMond === 'nee' && p.therapietrouw === 'goed' && !p.melkeiwitallergie && !p.erosie, pas: (p) => ({ ...p, drogeMond: 'medicatie' }) },
  { id: 'eetmomenten', concept: 'voedingsadvies', tekst: (p) => `${p.naam} gaat de hele dag door snoepen: 6 suikermomenten per dag in plaats van ${p.suikermomenten}.`, kan: (p) => p.suikermomenten <= 4 && !p.nachtfles, pas: (p) => ({ ...p, suikermomenten: 6 }) },
  { id: 'inactief', concept: 'recall', tekst: () => 'Bij de herevaluatie zijn alle laesies inactief geworden: hard en glanzend, zonder plaque.', kan: (p) => p.actieveLaesies > 0 && p.drogeMond === 'nee' && !p.nietBehoudbaar, pas: (p) => ({ ...p, actieveLaesies: 0, caviteitOpen: false, approximaal: false, occlusaal: 'geen', wortelcaries: false, witteVlekkenBeugel: false, therapietrouw: 'goed' }) },
  { id: 'roken', concept: 'tabak', tekst: (p) => `${p.naam} is beginnen roken (15 sigaretten per dag).`, kan: (p) => p.leeftijd >= 16 && p.sigaretten === 0, pas: (p) => ({ ...p, sigaretten: 15 }) },
  { id: 'sport', concept: 'mondbeschermer', tekst: (p) => `${p.naam} begint met hockey in competitie.`, kan: (p) => p.leeftijd >= 8 && p.leeftijd <= 40 && !p.contactsport, pas: (p) => ({ ...p, contactsport: true }) },
  { id: 'allergie', concept: 'cpp-acp-caseine', tekst: (p) => `Bij navraag blijkt ${p.naam} allergisch voor koemelkeiwit.`, kan: (p) => p.leeftijd >= 16 && p.drogeMond === 'nee' && !p.erosie && !p.beugel && !p.melkeiwitallergie, pas: (p) => ({ ...p, melkeiwitallergie: true }) },
  { id: 'radiotherapie', concept: 'radiotherapie', tekst: (p) => `${p.naam} krijgt binnen enkele weken radiotherapie van hoofd en hals.`, kan: (p) => p.leeftijd >= 30 && p.actieveLaesies > 0 && p.drogeMond === 'nee' && p.therapietrouw === 'goed' && !p.melkeiwitallergie && !p.erosie && !p.beugel, pas: (p) => ({ ...p, drogeMond: 'radiotherapie-gepland' }) },
  { id: 'actief', concept: 'traffic-light', tekst: () => 'Bij de controle zijn er twee nieuwe actieve laesies, met veel plaque erop.', kan: (p) => p.actieveLaesies === 0 && !p.erosie && p.leeftijd >= 6 && p.drogeMond === 'nee', pas: (p) => ({ ...p, actieveLaesies: 2, plaque: 'veel' }) },
]

type Bewering = { tekst: string; waar: boolean; /** de eindtoestand die de bewering claimt, klopt in het nieuwe plan */ eindKlopt: boolean; soort: string }
export function beweringen(oud: Plan, nieuw: Plan): Bewering[] {
  const b: Bewering[] = []
  for (const k of ['groen', 'geel', 'rood'] as Kleur[]) b.push({ soort: 'kleur', tekst: `De kleur wordt ${k}`, waar: nieuw.kleur === k && oud.kleur !== k, eindKlopt: nieuw.kleur === k })
  b.push({ soort: 'kleur', tekst: `De kleur blijft ${oud.kleur}`, waar: nieuw.kleur === oud.kleur, eindKlopt: nieuw.kleur === oud.kleur })
  for (const r of Object.keys(RECALL_TEKST) as RecallId[]) if (r !== 'zes-maanden') b.push({ soort: 'recall', tekst: `Recall wordt: ${RECALL_TEKST[r]}`, waar: nieuw.recall === r && oud.recall !== r, eindKlopt: nieuw.recall === r })
  for (const i of Object.keys(INTERDENTAAL_TEKST) as Interdentaal[]) b.push({ soort: 'interdentaal', tekst: `Interdentaal wordt: ${INTERDENTAAL_TEKST[i]}`, waar: nieuw.interdentaal === i && oud.interdentaal !== i, eindKlopt: nieuw.interdentaal === i })
  for (const s of ['gewoon', 'sls-vrij', 'tinfluoride', 'zonder-melkeiwit'] as PastaSoort[]) b.push({ soort: 'soort', tekst: `De tandpasta wordt: ${SOORT_TEKST[s]}`, waar: nieuw.soort === s && oud.soort !== s, eindKlopt: nieuw.soort === s || nieuw.soortOok.includes(s) })
  for (const e of EXTRAS) {
    if (e.id === 'naspoelen' || e.id === 'chx-lang') continue
    b.push({ soort: 'extra', tekst: `Nieuw nodig: ${e.tekst.toLowerCase()}`, waar: nieuw.extras[e.id] === 'nodig' && oud.extras[e.id] !== 'nodig', eindKlopt: nieuw.extras[e.id] === 'nodig' || nieuw.extras[e.id] === 'mag' })
    b.push({ soort: 'verbod', tekst: `Mag niet meer: ${e.tekst.toLowerCase()}`, waar: nieuw.extras[e.id] === 'fout' && oud.extras[e.id] !== 'fout', eindKlopt: nieuw.extras[e.id] === 'fout' || nieuw.extras[e.id] === 'overbodig' })
  }
  return b
}

/** MC "Wat verandert er als …?": dezelfde patiënt plus één wijziging. Precies één bewering is waar. */
export function wijzigVraag(p: Patient, rng: Rng, gekozen?: Wijziging): Opgave {
  const kan = WIJZIGINGEN.filter((w) => w.kan(p))
  if (!kan.length) throw new Error('geen wijziging mogelijk')
  const w = gekozen ?? pick(kan, rng)
  const q = w.pas(p)
  if (onmogelijk(q).length) throw new Error('wijziging geeft een onmogelijke patiënt')
  const oud = stelPlanOp(p)
  const nieuw = stelPlanOp(q)
  const alle = beweringen(oud, nieuw)
  const waar = alle.filter((x) => x.waar && !x.tekst.startsWith('De kleur blijft'))
  const blijft = alle.find((x) => x.tekst.startsWith('De kleur blijft') && x.waar)
  // liefst een echte verandering; anders "de kleur blijft"
  const voorkeur = waar.filter((x) => x.soort === 'kleur' || x.soort === 'recall' || x.soort === 'verbod' || x.soort === 'soort')
  const juist = voorkeur.length ? pick(voorkeur, rng) : waar.length ? pick(waar, rng) : blijft
  if (!juist) throw new Error('geen verandering')
  // afleiders: beweringen waarvan de geclaimde eindtoestand niet klopt (dus niet "dat stond er al")
  const fout = shuffle(alle.filter((x) => !x.waar && !x.eindKlopt), rng)
  const soorten = ['kleur', 'recall', 'extra', 'soort', 'interdentaal', 'verbod']
  const gemengd: Bewering[] = []
  for (const s of shuffle(soorten, rng)) { const f = fout.find((x) => x.soort === s && !gemengd.includes(x)); if (f) gemengd.push(f) }
  const afleiders = [...gemengd, ...fout.filter((x) => !gemengd.includes(x))]
  const waarom = (x: Bewering) => `Klopt niet: ${x.soort === 'kleur' ? `de kleur wordt ${nieuw.kleur}. ${nieuw.redenen.kleur.tekst}` : x.soort === 'recall' ? nieuw.redenen.recall.tekst : x.soort === 'soort' ? nieuw.redenen.soort.tekst : x.soort === 'interdentaal' ? nieuw.redenen.interdentaal.tekst : 'deze maatregel verandert niet door deze wijziging.'}`
  const verschil = describeVerschil(oud, nieuw)
  return {
    vraag: `${beschrijf(p)}\n\nHet huidige plan: kleur ${oud.kleur}, recall ${RECALL_TEKST[oud.recall]}.\n\nNieuw: ${w.tekst(p)} Wat verandert er in het zorgplan?`,
    uitleg: `Na de wijziging: ${verschil}`, opties: vijf({ tekst: juist.tekst }, afleiders.map((x) => ({ tekst: x.tekst, waarom: waarom(x) })), rng),
    concepten: [w.concept], sectie: sectieVanWijziging(w.id), bron: bronVanWijziging(w.id), meta: { wijziging: w.id },
  }
}

function describeVerschil(oud: Plan, nieuw: Plan): string {
  const d: string[] = []
  if (oud.kleur !== nieuw.kleur) d.push(`kleur ${oud.kleur} → ${nieuw.kleur}`)
  if (oud.recall !== nieuw.recall) d.push(`recall → ${RECALL_TEKST[nieuw.recall]}`)
  if (oud.soort !== nieuw.soort) d.push(`tandpasta → ${SOORT_TEKST[nieuw.soort]}`)
  if (oud.interdentaal !== nieuw.interdentaal) d.push(`interdentaal → ${INTERDENTAAL_TEKST[nieuw.interdentaal]}`)
  const bij = EXTRAS.filter((e) => nieuw.extras[e.id] === 'nodig' && oud.extras[e.id] !== 'nodig').map((e) => e.tekst.toLowerCase())
  const weg = EXTRAS.filter((e) => nieuw.extras[e.id] === 'fout' && oud.extras[e.id] !== 'fout').map((e) => e.tekst.toLowerCase())
  if (bij.length) d.push(`nieuw nodig: ${bij.join('; ')}`)
  if (weg.length) d.push(`niet meer toegelaten: ${weg.join('; ')}`)
  if (oud.kleur === nieuw.kleur) d.push(`de kleur blijft ${nieuw.kleur} (${nieuw.redenen.kleur.tekst})`)
  return d.join('; ') + '.'
}
const WIJZIG_REGEL: Record<string, string> = { beugel: 'x-spoeling-beugel', medicijn: 'kleur-rood-blijvend', eetmomenten: 'kleur-suikerfrequentie', inactief: 'rc-groen', roken: 'x-rookstop', sport: 'x-mondbeschermer', allergie: 'x-cppacp-allergie', radiotherapie: 'x-mallen', actief: 'kleur-geel' }
const sectieVanWijziging = (id: string) => regel(WIJZIG_REGEL[id]).sectie
const bronVanWijziging = (id: string) => regel(WIJZIG_REGEL[id]).bron

/** Een patiënt waarvoor een vraagvorm kan (anders een nieuwe patiënt). */
function metPatient(maak: (p: Patient, rng: Rng) => Opgave): (rng: Rng) => Opgave {
  return (rng) => maak(maakPatient(rng), rng)
}

export const ZORGPLAN_GENERATOREN: Generator[] = [
  { id: 'pm:zp:advies', titel: 'Beste advies voor één onderdeel', hoofdstuk: 10, sectie: 'pm10-zes-casussen', concepten: ['traffic-light', 'fluoride-tandpasta', 'interdentaal', 'recall'], maak: metPatient(adviesVraag) },
  { id: 'pm:zp:fout', titel: 'Welk onderdeel van het plan is fout?', hoofdstuk: 10, sectie: 'pm10-zes-casussen', concepten: ['traffic-light', 'recall', 'fluoride-tandpasta'], maak: metPatient(foutVraag) },
  { id: 'pm:zp:wijzig', titel: 'Wat verandert er als …?', hoofdstuk: 10, sectie: 'pm10-plan-binnen-elke-kleur', concepten: ['traffic-light', 'recall'], maak: metPatient((p, rng) => wijzigVraag(p, rng)) },
].map(metHerkansing)

/** De bouwer (pagina /pmz/zorgplan) logt onder deze kaart. */
export const BOUWER_ID = 'pm:zp:bouw'
