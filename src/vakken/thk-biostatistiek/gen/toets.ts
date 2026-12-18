// Toetskeuze (H7–H10, beslisboom van Z1 en H13): welke toets past bij deze vraag? Alleen de negen toetsen die de
// samenvatting behandelt. Het antwoord volgt uit drie assen (type uitkomst, groepen/predictor, gepaard of
// onafhankelijk) plus stratificatie, kleine verwachte aantallen en, bij gepaarde binaire gegevens, de nulhypothese.
import { generator, geheel, kies, neem, schud, vier, type Kandidaat, type Rng } from './basis'
import type { Generator } from '../types'

export const TOETSEN = ['chi2', 'chi2cc', 'fisher', 'chi2fisher', 'mcnemar', 'cmh', 'tongepaard', 'tgepaard', 'regressie', 'anova'] as const
export type Toets = (typeof TOETSEN)[number]
export const TOETS_NAAM: Record<Toets, string> = {
  chi2: 'Chi-kwadraattoets (χ²)',
  chi2cc: 'χ²-toets met continuïteitscorrectie',
  fisher: 'Fisher-exacte toets',
  chi2fisher: 'χ²-toets of Fisher-exacte toets',
  mcnemar: 'McNemar-toets',
  cmh: 'Cochran-Mantel-Haenszel-toets',
  tongepaard: 'Ongepaarde t-toets',
  tgepaard: 'Gepaarde t-toets',
  regressie: 'Lineaire regressie',
  anova: '1-weg-ANOVA',
}

export type Assen = {
  uitkomst: 'cat' | 'cont'
  /** twee groepen of twee metingen / meer dan twee groepen / continue predictor / twee categorische variabelen */
  opzet: 'twee' | 'meer' | 'continuX' | 'tweecat'
  gepaard: boolean
  strata?: boolean
  /** verwachte aantallen < 5 */
  klein?: boolean
  /** gepaarde binaire gegevens: gelijke kansen of onafhankelijkheid */
  h0?: 'gelijk' | 'onafh'
}

/** De beslisboom (Z1, H7-overzicht, H13). */
export function beslis(a: Assen): Toets {
  if (a.uitkomst === 'cont') {
    if (a.opzet === 'continuX') return 'regressie'
    if (a.opzet === 'meer') return 'anova'
    return a.gepaard ? 'tgepaard' : 'tongepaard'
  }
  if (a.gepaard) return a.h0 === 'onafh' ? 'chi2fisher' : 'mcnemar'
  if (a.strata) return 'cmh'
  if (a.klein) return 'fisher'
  return 'chi2'
}

const CAT: Toets[] = ['chi2', 'chi2cc', 'fisher', 'chi2fisher', 'mcnemar', 'cmh']

/** Waarom toets t niet past bij deze opzet (de eerste as die niet klopt). Leeg = niet als afleider gebruiken. */
export function waarom(t: Toets, a: Assen, juist: Toets): string {
  const naam = TOETS_NAAM[t]
  const cat = CAT.includes(t)
  if (cat && a.uitkomst === 'cont') return `${naam}: dat is een toets voor categorische gegevens (kruistabellen); hier is de uitkomst continu.`
  if (!cat && a.uitkomst === 'cat') return `${naam}: die werkt met een continue uitkomst (gemiddelden); hier is de uitkomst categorisch.`
  if (a.uitkomst === 'cont') {
    if (t === 'tongepaard') {
      if (a.opzet === 'meer') return 'De ongepaarde t-toets vergelijkt maar twee groepen. Alle paren apart toetsen is meervoudig toetsen: gebruik 1-weg-ANOVA.'
      if (a.opzet === 'continuX') return 'De t-toets vraagt twee gedefinieerde groepen; hier zijn beide variabelen continu.'
      return ''
    }
    if (t === 'tgepaard') {
      if (a.opzet === 'continuX') return 'Een gepaarde t-toets vraagt dezelfde grootheid onder twee omstandigheden; hier zijn het twee verschillende variabelen.'
      if (!a.gepaard) return 'Een gepaarde t-toets vraagt gepaarde metingen (dezelfde persoon of tand twee keer); hier gaat het om verschillende personen.'
      return ''
    }
    if (t === 'anova') {
      if (a.opzet === 'continuX') return 'ANOVA vraagt gedefinieerde groepen; hier heeft iedereen een andere waarde van de predictor.'
      if (a.gepaard) return '1-weg-ANOVA vergelijkt onafhankelijke groepen; hier zijn de metingen gepaard (dezelfde personen).'
      return ''
    }
    if (t === 'regressie') {
      if (a.opzet === 'twee' && !a.gepaard) return 'Lineaire regressie (met de groep als predictor) kan ook, maar als er "best" staat, kies je de eenvoudigste techniek: de ongepaarde t-toets.'
      return ''
    }
    return ''
  }
  // categorische uitkomst
  if (a.gepaard) {
    if (t === 'mcnemar') return 'McNemar toetst of de kansen gelijk zijn (enkel de discordante paren), niet of de twee uitslagen onafhankelijk zijn.'
    if (t === 'chi2fisher') return 'χ² en Fisher toetsen onafhankelijkheid (een verband), niet of de kans bij beide metingen gelijk is.'
    if (t === 'cmh') return 'Cochran-Mantel-Haenszel is voor meerdere gestratificeerde 2 × 2-tabellen, niet voor gepaarde metingen.'
    return ''
  }
  if (t === 'mcnemar') return 'McNemar is voor gepaarde binaire gegevens (dezelfde persoon twee keer); hier zijn de groepen onafhankelijk.'
  if (t === 'cmh') return a.strata ? '' : 'Cochran-Mantel-Haenszel is voor meerdere 2 × 2-tabellen (strata, centra); hier is er geen stratificatie.'
  if (a.strata) {
    if (t === 'chi2' || t === 'chi2cc') return 'De gewone χ² op de samengevoegde tabel houdt geen rekening met de stratificatie; CMH wel.'
    if (t === 'fisher') return 'De Fisher-exacte toets bekijkt één tabel; om rekening te houden met de strata gebruik je CMH.'
    return ''
  }
  if (a.klein) {
    if (t === 'chi2') return 'Bij verwachte aantallen kleiner dan 5 is de χ²-benadering onbetrouwbaar: gebruik de Fisher-exacte toets.'
    if (t === 'chi2cc') return 'Ook met continuïteitscorrectie blijft het de χ²-benadering; bij verwachte aantallen kleiner dan 5 neem je Fisher.'
    return ''
  }
  // grote onafhankelijke kruistabel: χ², gecorrigeerde χ² en Fisher zijn allemaal geldig → geen afleiders
  void juist
  return ''
}

// ---------------------------------------------------------------- scenario's
type Scenario = { id: string; assen: Assen; tekst: (rng: Rng) => string }
const S = (id: string, assen: Assen, tekst: (rng: Rng) => string): Scenario => ({ id, assen, tekst })
const cat = (x: Partial<Assen> = {}): Assen => ({ uitkomst: 'cat', opzet: 'tweecat', gepaard: false, ...x })
const cont = (opzet: Assen['opzet'], gepaard = false): Assen => ({ uitkomst: 'cont', opzet, gepaard })

export const SCENARIOS: Scenario[] = [
  S('fluoridelak', cat(), (r) => `In een studie bij ${geheel(10, 30, r) * 20} kinderen krijgt de helft een fluoridelak en de andere helft niet. Na twee jaar noteer je per kind of er nieuwe cariës is (ja/nee). Alle verwachte aantallen zijn groter dan 5. Is er een verband tussen fluoridelak en cariës?`),
  S('titanic-geslacht', cat(), () => 'Titanic: is er een verband tussen geslacht (man/vrouw) en overleven (ja/nee)? Alle verwachte aantallen zijn ruim groter dan 5.'),
  S('wzc-geslacht', cat(), () => 'Alzheimer-casus: is er bij 1103 patiënten een verband tussen geslacht en verblijf in een woonzorgcentrum (ja/nee)? Het kleinste verwachte aantal is 173,8.'),
  S('roken-paro', cat(), (r) => `Bij ${geheel(20, 50, r) * 10} volwassenen noteer je of ze roken (ja/nee) en of ze parodontitis hebben (ja/nee). Alle verwachte aantallen zijn groter dan 5. Is er een verband?`),
  S('angst-geslacht', cat(), (r) => `Tandartsangst (laag, matig, hoog) wordt bevraagd bij ${geheel(15, 40, r) * 10} mannen en vrouwen. Alle verwachte aantallen in de 2 × 3-tabel zijn groter dan 5. Hangt de angst samen met het geslacht?`),
  S('implantaat-piloot', cat({ klein: true }), (r) => `Pilootstudie: ${geheel(7, 10, r)} patiënten krijgen een nieuw implantaat en ${geheel(7, 10, r)} het standaardimplantaat. Na één jaar noteer je of het implantaat verloren ging (ja/nee). Twee cellen hebben een verwacht aantal kleiner dan 5.`),
  S('gevoelig-2x3', cat({ klein: true }), (r) => `Drie behandelingen voor gevoelige tandhalzen worden vergeleken bij ${geheel(12, 18, r)} patiënten (succes/faling). In de 2 × 3-tabel zijn alle aantallen klein, de meeste verwachte aantallen liggen onder 5.`),
  S('flunarizine', cat({ klein: true }), () => 'Proefdieren: hersenschade bij 15 van de 16 controledieren en bij 2 van de 8 dieren die flunarizine kregen. Drie van de vier verwachte aantallen zijn kleiner dan of nauwelijks groter dan 5.'),
  S('carcinoom-klein', cat({ klein: true }), () => 'Preklinische studie: carcinoom bij 1 van de 12 dieren met placebo en bij 4 van de 14 dieren met het actieve product. De verwachte aantallen in de cellen "carcinoom ja" zijn kleiner dan 5.'),
  S('sealant-praktijken', cat({ strata: true }), (r) => `Multicenterstudie in ${geheel(3, 6, r)} tandartspraktijken: een nieuwe sealant tegenover de standaard, uitkomst cariës (ja/nee). Je wil het verband tussen sealant en cariës toetsen, rekening houdend met de praktijk.`),
  S('titanic-klasse', cat({ strata: true }), () => 'Titanic: is er een verband tussen geslacht en overleven, gecontroleerd voor de passagiersklasse (1e, 2e, 3e klasse als laag)?'),
  S('placebo-geslacht', cat({ strata: true }), (r) => `${geheel(70, 100, r)} patiënten krijgen een actief middel of placebo; uitkomst: verbetering (ja/nee). De gegevens zijn gestratificeerd naar geslacht: één 2 × 2-tabel voor de vrouwen en één voor de mannen.`),
  S('knie', cat({ gepaard: true, h0: 'gelijk', opzet: 'twee' }), (r) => `Knie-studie: bij ${geheel(30, 80, r)} patiënten noteer je vóór en na de behandeling of ze een hoge pijnscore hebben (ja/nee). Verschilt het percentage hoge pijnscores vóór en na?`),
  S('cdrsb', cat({ gepaard: true, h0: 'gelijk', opzet: 'twee' }), () => 'Alzheimer-casus: verandert de proportie patiënten met een hoge CDR-SB-score (> 10) tussen baseline en jaar 6? Dezelfde 662 patiënten werden twee keer gemeten.'),
  S('allergie-kans', cat({ gepaard: true, h0: 'gelijk', opzet: 'twee' }), (r) => `Bij ${geheel(30, 60, r)} personen worden twee allergietesten gedaan, één op elke arm (reactie ja/nee). H₀: beide testen hebben dezelfde kans op een reactie.`),
  S('allergie-verband', cat({ gepaard: true, h0: 'onafh', opzet: 'twee' }), (r) => `Bij ${geheel(30, 60, r)} personen worden twee allergietesten gedaan, één op elke arm (reactie ja/nee). H₀: de uitslag op de linkerarm is onafhankelijk van de uitslag op de rechterarm.`),
  S('plaque-kans', cat({ gepaard: true, h0: 'gelijk', opzet: 'twee' }), (r) => `Bij ${geheel(40, 90, r)} kinderen noteer je vóór en na een poetsinstructie of er zichtbare plaque is (ja/nee). Is de proportie kinderen met plaque vóór en na gelijk?`),
  S('bloeding-verband', cat({ gepaard: true, h0: 'onafh', opzet: 'twee' }), (r) => `Bij ${geheel(40, 90, r)} patiënten noteer je vóór en na een scaling of er bloeding bij sonderen is (ja/nee). Hangt de uitslag na de behandeling samen met de uitslag ervoor (H₀: onafhankelijkheid)?`),
  S('bmi-geslacht', cont('twee'), () => 'Dieetstudie: is er een verschil in gemiddelde BMI tussen mannen en vrouwen? We gebruiken best:'),
  S('inkomen-geslacht', cont('twee'), () => 'Alzheimer-casus: is er een verschil in gemiddeld inkomen tussen mannen en vrouwen? We gebruiken best:'),
  S('borstel', cont('twee'), (r) => `${geheel(20, 40, r)} studenten poetsen met een elektrische tandenborstel, ${geheel(20, 40, r)} andere studenten met een manuele. Verschilt de gemiddelde plaque-index na vier weken? We gebruiken best:`),
  S('speeksel', cont('twee'), (r) => `Verschilt de gemiddelde speekselvloed (ml/min) tussen ${geheel(25, 50, r)} rokers en ${geheel(25, 50, r)} niet-rokers? We gebruiken best:`),
  S('captopril', cont('twee', true), () => 'Captopril: bij 15 patiënten met hypertensie wordt de systolische bloeddruk gemeten vóór en na de behandeling. Is er een verschil in gemiddelde bloeddruk?'),
  S('dieet-gewicht', cont('twee', true), (r) => `Bij ${geheel(20, 60, r)} deelnemers wordt het gewicht gemeten vóór en na een dieet. Verandert het gemiddelde gewicht?`),
  S('cdrsb-continu', cont('twee', true), () => 'Alzheimer-casus: is er een verschil tussen de CDR-SB-score op baseline (CDRSB0) en na zes jaar (CDRSB6) bij dezelfde patiënten?'),
  S('split-mouth', cont('twee', true), (r) => `Split-mouth-studie bij ${geheel(15, 30, r)} patiënten: per patiënt krijgt één premolaar een nieuwe sealant en de premolaar aan de andere kant de standaardsealant. Uitkomst: glazuurverlies in µm na één jaar.`),
  S('mondspoeling', cont('twee', true), (r) => `Bij ${geheel(20, 40, r)} studenten wordt de plaque-index gemeten vóór en na twee weken mondspoelmiddel. Daalt de gemiddelde plaque-index?`),
  S('inkomen-opleiding', cont('meer'), () => 'Alzheimer-casus: is er een verschil in gemiddeld inkomen tussen de vier opleidingsniveaus?'),
  S('adl-woon', cont('meer'), () => 'Delirium-studie: verschilt de gemiddelde ADL-score tussen drie woonsituaties (alleenstaand, met partner of familie, rusthuis)?'),
  S('tandpasta', cont('meer'), (r) => `Drie tandpasta's worden vergeleken bij ${geheel(15, 30, r) * 3} studenten (elke student één tandpasta). Uitkomst: gemiddelde plaque-index na een maand.`),
  S('opname-opleiding', cont('meer'), () => 'Delirium-studie: is er een verschil in gemiddelde opnameduur tussen de opleidingsniveaus (lager, secundair, hoger onderwijs)?'),
  S('lengte-gewicht', cont('continuX'), () => 'Dieetstudie: is er vóór het dieet een verband tussen lengte en gewicht?'),
  S('adl-opname', cont('continuX'), () => 'Delirium-studie: kan de ADLTOT1-score de opnameduur (in dagen) voorspellen?'),
  S('mmse-adl', cont('continuX'), () => 'Delirium-studie: hoe hangt de ADL-score samen met de MMSE-score (beide continu)?'),
  S('poetsen-plaque', cont('continuX'), (r) => `Bij ${geheel(40, 120, r)} jongeren meet je hoeveel minuten ze per dag poetsen en hun plaque-index. Neemt de plaque-index af naarmate men langer poetst?`),
  S('leeftijd-pocket', cont('continuX'), (r) => `Bij ${geheel(50, 150, r)} patiënten meet je de leeftijd (jaren) en de gemiddelde pocketdiepte (mm). Is er een lineair verband?`),
]

const SECTIE: Record<Toets, string> = {
  chi2: 'tbs7-overzicht-welke-toets-kruistabel',
  chi2cc: 'tbs7-continuiteitscorrectie',
  fisher: 'tbs7-toets-of-fisher',
  chi2fisher: 'tbs7-twee-verschillende-vragen-dezelfde',
  mcnemar: 'tbs7-twee-verschillende-vragen-dezelfde',
  cmh: 'tbs7-meerdere-2-2-tabellen',
  tongepaard: 'tbs10-welke-toets-welke-vraag',
  tgepaard: 'tbs8-ongepaard-of-gepaard',
  regressie: 'tbs10-welke-toets-welke-vraag',
  anova: 'tbs10-welke-toets-welke-vraag',
}
const CONCEPT: Record<Toets, string[]> = {
  chi2: ['chi2-onafhankelijkheid', 'toetskeuze-kruistabel'],
  chi2cc: ['continuiteitscorrectie'],
  fisher: ['fisher-exact', 'toetskeuze-kruistabel'],
  chi2fisher: ['mcnemar', 'chi2-onafhankelijkheid'],
  mcnemar: ['mcnemar', 'toetskeuze-kruistabel'],
  cmh: ['cmh', 'toetskeuze-kruistabel'],
  tongepaard: ['ongepaarde-t', 'toetskeuze'],
  tgepaard: ['gepaarde-t', 'toetskeuze'],
  regressie: ['regressie', 'toetskeuze'],
  anova: ['anova', 'toetskeuze'],
}
const UITLEG: Record<Toets, string> = {
  chi2: 'Twee categorische variabelen, onafhankelijke groepen, alle verwachte aantallen ≥ 5: χ²-toets (eventueel met continuïteitscorrectie; Fisher mag ook).',
  chi2cc: '',
  fisher: 'Kleine verwachte aantallen (< 5): de χ²-benadering is onbetrouwbaar, de Fisher-exacte toets is altijd betrouwbaar (ook voor R × C-tabellen).',
  chi2fisher: 'Gepaarde binaire gegevens, maar de vraag is of de twee uitslagen samenhangen (H₀: onafhankelijkheid): gewone χ² of Fisher. McNemar beantwoordt een andere vraag (gelijke kansen).',
  mcnemar: 'Gepaarde binaire gegevens (dezelfde personen twee keer) en H₀ = gelijke kansen: McNemar, die enkel naar de discordante paren kijkt.',
  cmh: 'Meerdere 2 × 2-tabellen (strata, centra) en je wil het verband toetsen rekening houdend met de stratificatie: Cochran-Mantel-Haenszel.',
  tongepaard: 'Continue uitkomst, twee onafhankelijke groepen (verschillende personen): ongepaarde t-toets. Regressie en ANOVA geven hetzelfde, maar "best" = de eenvoudigste techniek.',
  tgepaard: 'Continue uitkomst, twee metingen bij dezelfde personen (of tanden): gepaarde t-toets op de verschillen.',
  regressie: 'Twee continue variabelen (een continue predictor): lineaire regressie.',
  anova: 'Continue uitkomst, meer dan twee onafhankelijke groepen: 1-weg-ANOVA (één globale toets in plaats van alle paren apart).',
}
/** toetsen die nooit samen met het juiste antwoord als afleider mogen (ze zijn ook geldig of bijna dezelfde optie) */
const NOOIT: Partial<Record<Toets, Toets[]>> = {
  chi2: ['chi2cc', 'fisher', 'chi2fisher'],
  fisher: ['chi2fisher'],
  chi2fisher: ['chi2', 'chi2cc', 'fisher'],
  mcnemar: ['chi2', 'chi2cc', 'fisher'],
  cmh: ['chi2fisher'],
  tongepaard: ['anova'],
  tgepaard: ['tongepaard', 'regressie'],
  anova: ['regressie'],
}

/** Afleiders met hun waarom; geschud, alleen toetsen met een echte reden. */
export function afleiders(a: Assen, juist: Toets, rng: Rng): Kandidaat[] {
  const verboden = new Set([juist, ...(NOOIT[juist] ?? [])])
  const kand = TOETSEN.filter((t) => !verboden.has(t)).map((t) => ({ tekst: TOETS_NAAM[t], waarom: waarom(t, a, juist), sleutel: t }))
  return schud(kand.filter((k) => k.waarom), rng)
}

const meta = { hoofdstuk: 10, blok: 'molenberghs' as const, vaardigheid: 'herkennen' as const }

export const toetskeuze: Generator = generator(
  { ...meta, id: 'toetskeuze', naam: 'Toetskeuze: welke toets?', concepten: ['toetskeuze', 'toetskeuze-kruistabel'], sectie: 'tbs10-welke-toets-welke-vraag' },
  (rng) => {
    const s = kies(SCENARIOS, rng)
    const juist = beslis(s.assen)
    const fout = afleiders(s.assen, juist, rng)
    const stam = s.tekst(rng)
    const opties = vier({ tekst: TOETS_NAAM[juist], sleutel: juist }, fout)
    return {
      variant: `${s.id}/${opties.slice(1).map((o) => o.sleutel).sort().join(',')}/${stam.replace(/\D+/g, '.')}`,
      stam: /:$/.test(stam) ? stam : `${stam}\n\n**Welke toets gebruik je?**`,
      opties,
      uitleg: UITLEG[juist],
      sectie: SECTIE[juist],
      concepten: CONCEPT[juist],
      label: 'Toetskeuze',
    }
  },
)

// ---------------------------------------------------------------- zelfde gepaarde tabel, andere H₀
const PAREN: { id: string; wat: string; a: string; b: string; ja: string; nee: string }[] = [
  { id: 'allergie', wat: 'personen krijgen twee allergietesten, test A op de ene arm en test B op de andere', a: 'Test A', b: 'Test B', ja: 'reactie', nee: 'geen reactie' },
  { id: 'plaque', wat: 'kinderen worden vóór en na een poetsinstructie onderzocht op zichtbare plaque', a: 'Vóór', b: 'Na', ja: 'plaque', nee: 'geen plaque' },
  { id: 'bloeding', wat: 'patiënten worden vóór en na een scaling onderzocht op bloeding bij sonderen', a: 'Vóór', b: 'Na', ja: 'bloeding', nee: 'geen bloeding' },
  { id: 'pijn', wat: 'kniepatiënten worden vóór en na de behandeling gevraagd of hun pijnscore hoog is', a: 'Vóór', b: 'Na', ja: 'hoge pijn', nee: 'geen hoge pijn' },
  { id: 'gevoelig', wat: 'patiënten testen een tandpasta tegen gevoelige tanden op de linker- en de rechterkant van de mond (split-mouth)', a: 'Links', b: 'Rechts', ja: 'gevoelig', nee: 'niet gevoelig' },
]

export const toetsH0: Generator = generator(
  { ...meta, hoofdstuk: 7, id: 'toets-h0', naam: 'Zelfde tabel, andere H₀', concepten: ['mcnemar', 'chi2-onafhankelijkheid'], sectie: 'tbs7-twee-verschillende-vragen-dezelfde' },
  (rng) => {
    const p = kies(PAREN, rng)
    const [a, b, c, d] = [geheel(10, 35, rng), geheel(3, 15, rng), geheel(3, 15, rng), geheel(8, 30, rng)]
    const n = a + b + c + d
    const h0 = kies(['gelijk', 'onafh'] as const, rng)
    const as: Assen = { uitkomst: 'cat', opzet: 'twee', gepaard: true, h0 }
    const juist = beslis(as)
    const ander: Toets = juist === 'mcnemar' ? 'chi2fisher' : 'mcnemar'
    const rest = neem(['cmh', 'tgepaard', 'anova', 'tongepaard'] as Toets[], 2, rng)
    const fout = [ander, ...rest].map((t) => ({ tekst: TOETS_NAAM[t], sleutel: t, waarom: waarom(t, as, juist) }))
    const tabel = `| | ${p.b}: ${p.ja} | ${p.b}: ${p.nee} | Totaal |\n|---|---|---|---|\n| ${p.a}: ${p.ja} | ${a} | ${b} | ${a + b} |\n| ${p.a}: ${p.nee} | ${c} | ${d} | ${c + d} |\n| Totaal | ${a + c} | ${b + d} | ${n} |`
    const vraag = h0 === 'gelijk' ? `H₀: de kans op ${p.ja} is bij ${p.a.toLowerCase()} en ${p.b.toLowerCase()} **gelijk**.` : `H₀: de uitslag bij ${p.a.toLowerCase()} is **onafhankelijk** van de uitslag bij ${p.b.toLowerCase()}.`
    return {
      variant: `${p.id}/${h0}/${rest.sort().join(',')}/${a}.${b}.${c}.${d}`,
      stam: `${n} ${p.wat}.\n\n${tabel}\n\n${vraag} **Welke toets gebruik je?**`,
      opties: vier({ tekst: TOETS_NAAM[juist], sleutel: juist }, fout),
      uitleg: h0 === 'gelijk'
        ? `Gelijke kansen bij gepaarde metingen → McNemar. Hij gebruikt enkel de discordante paren (${b} en ${c}); de concordante (${a} en ${d}) zeggen niets over een verschil.`
        : 'Onafhankelijkheid (hangt de ene uitslag samen met de andere?) → gewone χ² of Fisher, ook al zijn de gegevens gepaard. Dezelfde tabel, een andere vraag.',
      sectie: 'tbs7-twee-verschillende-vragen-dezelfde',
      concepten: juist === 'mcnemar' ? ['mcnemar'] : ['chi2-onafhankelijkheid', 'mcnemar'],
      label: 'Toetskeuze: zelfde tabel, andere H₀',
    }
  },
)

// ---------------------------------------------------------------- welke toets is NIET geschikt?
type NietVraag = { id: string; tekst: string; geschikt: Toets[]; niet: Toets[]; assen: Assen; uitleg: string; sectie: string; concepten: string[] }
const NIET: NietVraag[] = [
  { id: 'bmi', tekst: 'We vergelijken de gemiddelde BMI van mannen en vrouwen.', geschikt: ['tongepaard', 'anova', 'regressie'], niet: ['tgepaard', 'chi2', 'mcnemar', 'cmh'], assen: cont('twee'), uitleg: 'Mannen en vrouwen zijn verschillende personen en BMI is continu. De ongepaarde t-toets, ANOVA met twee groepen en lineaire regressie met geslacht als predictor geven hetzelfde antwoord. Een gepaarde t-toets kan niet (geen paren) en χ² past niet (continue uitkomst).', sectie: 'tbs8-ongepaard-of-gepaard', concepten: ['toetsfamilie', 'ongepaarde-t'] },
  { id: 'bloeddruk', tekst: 'We vergelijken de gemiddelde bloeddruk van rokers en niet-rokers.', geschikt: ['tongepaard', 'anova', 'regressie'], niet: ['tgepaard', 'chi2', 'mcnemar', 'fisher'], assen: cont('twee'), uitleg: 'Twee onafhankelijke groepen en een continue uitkomst: ongepaarde t-toets, ANOVA met twee groepen of regressie met de groep als predictor (één familie). Een gepaarde t-toets of een toets voor kruistabellen past niet.', sectie: 'tbs9-t-toets-anova-regressie', concepten: ['toetsfamilie', 'ongepaarde-t'] },
  { id: 'kruis', tekst: 'Bij 400 kinderen (twee onafhankelijke groepen: wel of geen fluoridespoeling) noteer je cariës ja/nee. Alle verwachte aantallen zijn groter dan 5.', geschikt: ['chi2', 'chi2cc', 'fisher'], niet: ['mcnemar', 'tongepaard', 'anova', 'tgepaard'], assen: cat(), uitleg: 'Een 2 × 2-tabel met onafhankelijke groepen en verwachte aantallen ≥ 5: de χ²-toets (met of zonder continuïteitscorrectie) is geldig, en de Fisher-exacte toets is altijd betrouwbaar. McNemar is voor gepaarde gegevens; t-toetsen en ANOVA voor continue uitkomsten.', sectie: 'tbs7-toets-of-fisher', concepten: ['toetskeuze-kruistabel', 'fisher-exact'] },
]

export const toetsNiet: Generator = generator(
  { ...meta, hoofdstuk: 8, id: 'toets-niet', naam: 'Welke toets is NIET geschikt?', concepten: ['toetsfamilie', 'toetskeuze'], sectie: 'tbs8-ongepaard-of-gepaard' },
  (rng) => {
    const v = kies(NIET, rng)
    const niet = kies(v.niet, rng)
    return {
      variant: `${v.id}/${niet}`,
      stam: `${v.tekst} **Welke toets kunnen we NIET gebruiken?**`,
      opties: vier(
        { tekst: TOETS_NAAM[niet], sleutel: niet },
        v.geschikt.map((t) => ({ tekst: TOETS_NAAM[t], sleutel: t, waarom: `Deze toets is hier wel geschikt. ${t === 'chi2cc' || t === 'fisher' || t === 'chi2' ? 'Geldig bij een kruistabel met onafhankelijke groepen en voldoende verwachte aantallen.' : 'Twee onafhankelijke groepen met een continue uitkomst: t-toets, ANOVA en regressie zijn één familie.'}` })),
      ),
      uitleg: `${waarom(niet, v.assen, v.geschikt[0])} ${v.uitleg}`,
      sectie: v.sectie,
      concepten: v.concepten,
      label: 'Toetskeuze: welke NIET?',
    }
  },
)

export const TOETS_GENERATOREN = [toetskeuze, toetsH0, toetsNiet]
