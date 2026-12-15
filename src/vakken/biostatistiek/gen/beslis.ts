// Beslisboom-trainer: welke techniek bij welke situatie. De keuzeboom komt uit "De grote lijn" (Z1) en de
// valstrikken uit de oefenvragen (Z2): BMI versus obesitas, "dieet" als afleider, McNemar versus χ² naargelang H₀.
// Elk scenario draagt zijn drie assen (type uitkomst, groepen/predictoren, gepaard of niet); daaruit volgt de uitleg.
import { shuffle, type Rng } from '../../../lib/questions'
import { geheel, kies, neem } from '../../celbiologie/basis'
import type { Concept } from '../concepten'
import type { AsRij, Generator, Opgave, Optie } from '../types'

export type Uitkomst = 'continu' | 'binair' | 'tijd' | 'telling'
export type Opzet = 'twee' | 'meer' | 'continu' | 'meerdere'
export type Afh = 'onafhankelijk' | 'gepaard' | 'herhaald'

export const UITKOMST: Record<Uitkomst, string> = {
  continu: 'continu',
  binair: 'binair of categorisch',
  tijd: 'tijd tot een gebeurtenis (met censurering)',
  telling: 'een telling (aantal gebeurtenissen)',
}
export const OPZET: Record<Opzet, string> = {
  twee: '2 groepen of 2 metingen (eventueel gestratificeerd)',
  meer: 'meer dan 2 groepen of meetmomenten',
  continu: '1 continue verklarende variabele',
  meerdere: 'meerdere verklarende variabelen',
}
export const AFH: Record<Afh, string> = {
  onafhankelijk: 'onafhankelijk',
  gepaard: 'gepaard (telkens twee bij elkaar)',
  herhaald: 'herhaald of geclusterd (meer dan 2 per eenheid)',
}

export type Tech =
  | 'tOngepaard' | 'tGepaard' | 'anova' | 'reg1' | 'regM' | 'lmm' | 'chi2' | 'fisher' | 'mcnemar' | 'cmh' | 'logistisch' | 'gee' | 'km' | 'cox' | 'poisson'

/** naam, type uitkomst, en de voorwaarde waaraan de techniek moet voldoen */
export const TECHNIEK: Record<Tech, { naam: string; uitkomst: Uitkomst; afh: Afh[]; voorwaarde: string }> = {
  tOngepaard: { naam: 'Ongepaarde t-toets', uitkomst: 'continu', afh: ['onafhankelijk'], voorwaarde: 'vergelijkt de gemiddelden van precies 2 onafhankelijke groepen' },
  tGepaard: { naam: 'Gepaarde t-toets', uitkomst: 'continu', afh: ['gepaard'], voorwaarde: 'toetst het gemiddelde verschil binnen paren (2 gekoppelde metingen)' },
  anova: { naam: 'Variantieanalyse (ANOVA)', uitkomst: 'continu', afh: ['onafhankelijk'], voorwaarde: 'vergelijkt gemiddelden van onafhankelijke groepen, zonder continue predictor' },
  reg1: { naam: 'Enkelvoudige lineaire regressie', uitkomst: 'continu', afh: ['onafhankelijk'], voorwaarde: 'beschrijft een continue Y met 1 verklarende variabele bij onafhankelijke waarnemingen' },
  regM: { naam: 'Meervoudige lineaire regressie', uitkomst: 'continu', afh: ['onafhankelijk'], voorwaarde: 'beschrijft een continue Y met meerdere verklarende variabelen bij onafhankelijke waarnemingen' },
  lmm: { naam: 'Lineair gemengd model (LMM)', uitkomst: 'continu', afh: ['gepaard', 'herhaald'], voorwaarde: 'is bedoeld voor een continue Y met gecorreleerde (herhaalde of geclusterde) metingen' },
  chi2: { naam: 'χ²-toets', uitkomst: 'binair', afh: ['onafhankelijk'], voorwaarde: 'toetst de onafhankelijkheid van twee categorische variabelen in een kruistabel' },
  fisher: { naam: 'Exacte toets van Fisher', uitkomst: 'binair', afh: ['onafhankelijk'], voorwaarde: 'toetst de associatie in een kruistabel, ook bij kleine verwachte aantallen' },
  mcnemar: { naam: 'McNemar-toets', uitkomst: 'binair', afh: ['gepaard'], voorwaarde: 'toetst gelijke marginale kansen bij gepaarde binaire metingen' },
  cmh: { naam: 'Cochran-Mantel-Haenszel-toets', uitkomst: 'binair', afh: ['onafhankelijk'], voorwaarde: 'toetst het verband in 2 × 2-tabellen per stratum (correctie voor één categorische confounder)' },
  logistisch: { naam: 'Logistische regressie', uitkomst: 'binair', afh: ['onafhankelijk'], voorwaarde: 'modelleert een binaire uitkomst met predictoren bij onafhankelijke waarnemingen' },
  gee: { naam: 'GEE of GLMM', uitkomst: 'binair', afh: ['gepaard', 'herhaald'], voorwaarde: 'is bedoeld voor gecorreleerde niet-continue uitkomsten (binair of telling)' },
  km: { naam: 'Kaplan-Meier met logrank-toets', uitkomst: 'tijd', afh: ['onafhankelijk'], voorwaarde: 'schat en vergelijkt overlevingscurven, zonder correctie voor continue covariaten' },
  cox: { naam: 'Cox-regressie', uitkomst: 'tijd', afh: ['onafhankelijk'], voorwaarde: 'modelleert de tijd tot een gebeurtenis met meerdere predictoren, met censurering' },
  poisson: { naam: 'Poisson-regressie met offset', uitkomst: 'telling', afh: ['onafhankelijk'], voorwaarde: 'modelleert onafhankelijke tellingen, met de offset voor de opvolgduur' },
}

export type Scenario = {
  tekst: string
  uitkomst: Uitkomst
  opzet: Opzet
  afh: Afh
  juist: Tech
  /** ook verdedigbaar: komt dus niet als afleider voor */
  ook: Tech[]
  /** de meest verleidelijke afleiders, eerst */
  lokken: Tech[]
  /** waarom een specifieke afleider hier niet past (anders afgeleid uit de assen) */
  waarom?: Partial<Record<Tech, string>>
  valstrik?: string
  les: [number, string]
}

// ---------- variabelen en domeinen ----------
const CONTINU = [
  'de BMI (kg/m²)', 'de systolische bloeddruk', 'het LDL-cholesterol', 'de HbA1c-waarde', 'de rusthartslag', 'de FEV1',
  'de pijnscore op een schaal van 0 tot 100', 'de slaapduur in uren', 'de serumcreatinine', 'de reactietijd in milliseconden',
]
const TWEE = [
  'mannen en vrouwen', 'een behandelde groep en een placebogroep', 'patiënten van een universitair en van een algemeen ziekenhuis',
  'inwoners van de stad en van het platteland', 'studenten geneeskunde en studenten rechten', 'geopereerde en niet-geopereerde patiënten',
]
const MEER = [
  'drie verschillende diëten', 'vier ziekenhuizen', 'drie leeftijdsklassen', 'drie doses van een geneesmiddel', 'vier opleidingsniveaus', 'drie revalidatieprogramma’s',
]
const BINAIR = [
  { wat: 'obesitas (BMI > 30: ja/nee)', trap: 'Let op: "obesitas ja/nee" is binair, "BMI" is continu. Dat ene woord bepaalt de techniek.' },
  { wat: 'hypertensie (ja/nee)', trap: 'De uitkomst is ja/nee: je vergelijkt proporties, geen gemiddelden.' },
  { wat: 'een slaapstoornis (ja/nee)', trap: 'De uitkomst is ja/nee: je vergelijkt proporties, geen gemiddelden.' },
  { wat: 'een verhoogd cholesterol (ja/nee)', trap: '"Verhoogd ja/nee" is binair, ook al is cholesterol zelf continu.' },
  { wat: 'een postoperatieve infectie (ja/nee)', trap: 'De uitkomst is ja/nee: je vergelijkt proporties, geen gemiddelden.' },
]

const PATIENT = ['patiënten', 'proefpersonen', 'deelnemers']
const n = (rng: Rng, min: number, max: number) => geheel(min / 5, max / 5, rng) * 5

type Maak = (rng: Rng) => Scenario

const H_CHI2: [number, string] = [2, 'De chi-kwadraattoets']
const H_MCNEMAR: [number, string] = [2, 'Gepaarde binaire data: de toets van McNemar']
const H_TOETS: [number, string] = [3, 'De ongepaarde t-toets (twee onafhankelijke groepen)']
const H_GEPAARD: [number, string] = [3, 'De gepaarde t-toets']
const H_REG: [number, string] = [4, 'Het model en de kleinste kwadraten']
const H_ANOVA: [number, string] = [5, 'Wanneer welke techniek? (voorbeeldvragen uit de slides)']
const H_LOG: [number, string] = [6, 'Waarom niet gewoon lineaire regressie?']
const H_LMM: [number, string] = [9, 'Samenvattend: wanneer welke methode?']
const H_SURV: [number, string] = [11, 'Regressie voor overlevingsdata: het Cox-model']
const H_KM: [number, string] = [11, 'Overlevingscurves vergelijken']
const H_TEL: [number, string] = [12, 'Poisson-regressie met offset']

export const SCENARIOS: Record<string, Maak> = {
  // ---------- continue uitkomst ----------
  'continu-twee': (rng) => {
    const y = kies(CONTINU, rng)
    return {
      tekst: `Je wil nagaan of ${y} gemiddeld verschilt tussen ${kies(TWEE, rng)}.`,
      uitkomst: 'continu', opzet: 'twee', afh: 'onafhankelijk', juist: 'tOngepaard', ook: ['anova', 'reg1', 'regM'],
      lokken: ['tGepaard', 'chi2', 'logistisch', 'mcnemar'],
      waarom: { chi2: 'χ² is voor categorische uitkomsten. Je zou de meting in klassen moeten knippen en informatie weggooien.' },
      valstrik: y.includes('BMI') ? '"BMI" is continu. Vroeg men naar "obesitas (ja/nee)", dan werd het χ²/Fisher of logistische regressie.' : 'Twee verschillende groepen mensen: niets koppelt een waarneming uit de ene groep aan een uit de andere.',
      les: H_TOETS,
    }
  },
  'continu-voor-na': (rng) => ({
    tekst: `Bij ${n(rng, 15, 60)} ${kies(PATIENT, rng)} meet je ${kies(CONTINU, rng)} voor en na ${kies([4, 8, 12], rng)} weken behandeling. Is de gemiddelde waarde veranderd?`,
    uitkomst: 'continu', opzet: 'twee', afh: 'gepaard', juist: 'tGepaard', ook: ['lmm'],
    lokken: ['tOngepaard', 'anova', 'mcnemar', 'chi2', 'reg1'],
    waarom: { mcnemar: 'McNemar is wel voor gepaarde data, maar voor een binaire uitkomst.' },
    valstrik: 'Dezelfde persoon twee keer gemeten: analyseer de verschillen.', les: H_GEPAARD,
  }),
  'continu-crossover': (rng) => ({
    tekst: `In een cross-over studie krijgt elke proefpersoon in willekeurige volgorde middel A en middel B, met een wash-out ertussen. Na elke periode meet je ${kies(CONTINU, rng)}. Verschillen de middelen?`,
    uitkomst: 'continu', opzet: 'twee', afh: 'gepaard', juist: 'tGepaard', ook: ['lmm'],
    lokken: ['tOngepaard', 'anova', 'chi2', 'mcnemar'],
    waarom: { tOngepaard: 'Er zijn twee behandelingen maar geen twee onafhankelijke groepen: elke persoon levert beide metingen.' },
    valstrik: 'Twee behandelingen betekent niet twee onafhankelijke groepen: bij cross-over is alles gepaard.', les: [8, 'Cross-over studies'],
  }),
  'continu-links-rechts': (rng) => ({
    tekst: `Bij ${n(rng, 20, 80)} ${kies(PATIENT, rng)} meet je ${kies(['de zenuwgeleidingssnelheid', 'de knijpkracht', 'de oogdruk', 'de huiddikte'], rng)} zowel links als rechts. Is er gemiddeld een verschil tussen beide kanten?`,
    uitkomst: 'continu', opzet: 'twee', afh: 'gepaard', juist: 'tGepaard', ook: ['lmm'],
    lokken: ['tOngepaard', 'anova', 'mcnemar', 'reg1'],
    valstrik: '"Links en rechts" van dezelfde persoon zijn gekoppeld.', les: H_GEPAARD,
  }),
  'continu-meer': (rng) => ({
    tekst: `Je vergelijkt ${kies(CONTINU, rng)} tussen ${kies(MEER, rng)}; in elke groep zitten andere ${kies(PATIENT, rng)}.`,
    uitkomst: 'continu', opzet: 'meer', afh: 'onafhankelijk', juist: 'anova', ook: ['reg1', 'regM'],
    lokken: ['tOngepaard', 'chi2', 'tGepaard', 'logistisch', 'lmm'],
    waarom: {
      tOngepaard: 'Een t-toets vergelijkt 2 groepen. Alle paren apart toetsen verhoogt de kans op een type I-fout.',
      lmm: 'Een gemengd model is pas nodig bij gecorreleerde metingen; hier is elke persoon één onafhankelijke waarneming.',
    },
    valstrik: 'Meer dan 2 groepen: één globale F-toets in plaats van meerdere t-toetsen.', les: H_ANOVA,
  }),
  'continu-meervoudig': (rng) => ({
    tekst: `Je wil ${kies(CONTINU, rng)} verklaren uit ${kies(['leeftijd (in jaren), geslacht en rookstatus', 'lichaamsgewicht, leeftijd (in jaren) en aantal uren sport', 'leeftijd (in jaren), BMI-klasse en behandelgroep'], rng)} samen, bij ${n(rng, 100, 400)} ${kies(PATIENT, rng)}.`,
    uitkomst: 'continu', opzet: 'meerdere', afh: 'onafhankelijk', juist: 'regM', ook: ['lmm'],
    lokken: ['anova', 'tOngepaard', 'logistisch', 'chi2', 'cox'],
    waarom: { anova: 'ANOVA vergelijkt groepen; met continue predictoren zoals leeftijd heb je regressie nodig.' },
    valstrik: 'Meerdere predictoren, waarvan minstens één continu, en een continue Y.', les: [4, 'Meervoudige lineaire regressie'],
  }),
  // ---------- verband tussen twee continue variabelen ----------
  'verband-continu': (rng) => {
    const [x, y] = kies([
      ['lengte', 'gewicht'], ['leeftijd', 'systolische bloeddruk'], ['BMI', 'nuchtere glycemie'],
      ['aantal uren sport per week', 'rusthartslag'], ['dagelijkse zoutinname', 'bloeddruk'], ['ADL-score', 'MMSE-score'],
    ], rng)
    const dieet = kies(['', 'Na een dieet van 12 weken ', 'Na een rookstopprogramma ', 'Na een opname in het ziekenhuis '], rng)
    const zin = `je het verband onderzoeken tussen ${x} en ${y} bij ${n(rng, 50, 500)} volwassenen (één meting per persoon).`
    return {
      tekst: dieet ? `${dieet}wil ${zin}` : `Je wil het verband onderzoeken tussen ${x} en ${y} bij ${n(rng, 50, 500)} volwassenen (één meting per persoon).`,
      uitkomst: 'continu', opzet: 'continu', afh: 'onafhankelijk', juist: 'reg1', ook: ['regM'],
      lokken: ['anova', 'tGepaard', 'tOngepaard', 'chi2', 'logistisch'],
      waarom: { tGepaard: `${x} en ${y} zijn twee verschillende grootheden: hun verschil heeft geen betekenis.`, anova: 'ANOVA heeft groepen nodig; hier is de verklarende variabele continu.' },
      valstrik: dieet ? `"${dieet.trim()}" is een afleider: er wordt niets vergeleken tussen voor en na. De vraag is het verband tussen twee continue variabelen.` : 'Twee continue variabelen en de vraag naar een verband: regressie.',
      les: H_REG,
    }
  },
  // ---------- binaire uitkomst, onafhankelijk ----------
  'binair-twee': (rng) => {
    const y = kies(BINAIR, rng)
    return {
      tekst: `Je wil nagaan of het percentage ${kies(PATIENT, rng)} met ${y.wat} verschilt tussen ${kies(TWEE, rng)}.`,
      uitkomst: 'binair', opzet: 'twee', afh: 'onafhankelijk', juist: 'chi2', ook: ['fisher', 'logistisch'],
      lokken: ['tOngepaard', 'mcnemar', 'tGepaard', 'anova', 'reg1'],
      waarom: { mcnemar: 'McNemar is voor gepaarde metingen; dit zijn twee onafhankelijke groepen.' },
      valstrik: y.trap, les: H_CHI2,
    }
  },
  'binair-continu': (rng) => {
    const [y, x] = kies([
      ['hypertensie (ja/nee)', 'de leeftijd in jaren'], ['een hartinfarct (ja/nee)', 'het LDL-cholesterol'], ['diabetes (ja/nee)', 'de BMI'],
      ['een val in het ziekenhuis (ja/nee)', 'de MMSE-score'], ['herstel na 6 weken (ja/nee)', 'de dosis in mg'],
    ], rng)
    return {
      tekst: `Je wil nagaan hoe de kans op ${y} samenhangt met ${x}.`,
      uitkomst: 'binair', opzet: 'continu', afh: 'onafhankelijk', juist: 'logistisch', ook: [],
      lokken: ['reg1', 'tOngepaard', 'chi2', 'anova', 'cox'],
      waarom: {
        reg1: 'Lineaire regressie vraagt een continue Y; een kans moet tussen 0 en 1 blijven.',
        tOngepaard: 'Een t-toets draait de rollen om (ze vergelijkt de predictor tussen ja en nee) en modelleert de kans niet.',
        chi2: 'χ² vraagt categorieën; je zou de continue predictor moeten opdelen.',
      },
      valstrik: 'Kijk naar Y (ja/nee), niet naar X (continu).', les: H_LOG,
    }
  },
  'binair-meervoudig': (rng) => ({
    tekst: kies([
      `Je onderzoekt welke factoren (leeftijd, geslacht, BMI en rookstatus) samenhangen met het al dan niet optreden van een ${kies(['complicatie na een operatie', 'heropname binnen 30 dagen', 'wondinfectie'], rng)}.`,
      `In een patiënt-controle-onderzoek (retrospectief) wil je het verband tussen ${kies(['tabaksgebruik', 'alcoholgebruik', 'asbestblootstelling'], rng)} en ${kies(['slokdarmkanker', 'longkanker', 'blaaskanker'], rng)} schatten, gecorrigeerd voor leeftijd (in jaren) en geslacht.`,
    ], rng),
    uitkomst: 'binair', opzet: 'meerdere', afh: 'onafhankelijk', juist: 'logistisch', ook: [],
    lokken: ['regM', 'cmh', 'chi2', 'mcnemar', 'anova'],
    waarom: { cmh: 'CMH corrigeert voor categorische strata en geeft geen effect per factor; met een continue of meerdere covariaten neem je logistische regressie.' },
    valstrik: 'Logistische regressie werkt ook retrospectief: de odds ratio blijft geldig.', les: [6, 'Prospectief of retrospectief'],
  }),
  'binair-strata': (rng) => ({
    tekst: `Je vergelijkt het genezingspercentage (ja/nee) tussen behandeling en placebo en wil corrigeren voor ${kies(['het centrum (5 ziekenhuizen)', 'de leeftijdsklasse (3 klassen)', 'de ernst bij aanvang (licht, matig, ernstig)'], rng)}.`,
    uitkomst: 'binair', opzet: 'twee', afh: 'onafhankelijk', juist: 'cmh', ook: ['logistisch'],
    lokken: ['chi2', 'mcnemar', 'tOngepaard', 'anova', 'tGepaard'],
    waarom: { chi2: 'Eén χ²-toets op de samengevoegde tabel negeert de confounder.', mcnemar: 'McNemar is voor gepaarde metingen, niet voor strata.' },
    valstrik: '"Gecorrigeerd voor" een categorische variabele: CMH (of logistische regressie).', les: [2, 'Gestratificeerde analyse: Cochran-Mantel-Haenszel'],
  }),
  // ---------- binaire uitkomst, gepaard: H0 bepaalt de toets ----------
  'binair-gepaard-gelijk': (rng) => {
    const [a, b, wat] = kies([
      ['allergeen A op de linkerarm', 'allergeen B op de rechterarm', 'een huidreactie'],
      ['sneltest A', 'sneltest B', 'een positieve uitslag'],
      ['de beoordeling door radioloog A', 'de beoordeling door radioloog B', 'de diagnose "afwijkend"'],
      ['oogdruppel A in het linkeroog', 'oogdruppel B in het rechteroog', 'irritatie'],
    ], rng)
    return {
      tekst: `Bij elke proefpersoon noteer je ${a} en ${b}: telkens ${wat}, ja of nee. H₀: de kans op ${wat} is voor beide gelijk.`,
      uitkomst: 'binair', opzet: 'twee', afh: 'gepaard', juist: 'mcnemar', ook: ['gee'],
      lokken: ['chi2', 'tGepaard', 'logistisch', 'tOngepaard', 'fisher'],
      waarom: {
        chi2: 'De gewone χ²-toets toetst onafhankelijkheid tussen de twee uitslagen, niet of beide kansen even groot zijn.',
        fisher: 'Fisher toetst onafhankelijkheid, niet of beide (gepaarde) kansen even groot zijn.',
      },
      valstrik: 'H₀ zegt "gelijke kans" bij gepaarde data: McNemar. Stond er "onafhankelijk", dan was het χ²/Fisher.', les: H_MCNEMAR,
    }
  },
  'binair-gepaard-onafhankelijk': (rng) => {
    const [a, b] = kies([
      ['de reactie op de linkerarm', 'de reactie op de rechterarm'], ['de uitslag van sneltest A', 'de uitslag van sneltest B'],
      ['het oordeel van radioloog A', 'het oordeel van radioloog B'],
    ], rng)
    return {
      tekst: `Bij elke proefpersoon noteer je ${a} en ${b} (telkens ja of nee). H₀: beide uitslagen zijn onafhankelijk van elkaar.`,
      uitkomst: 'binair', opzet: 'twee', afh: 'gepaard', juist: 'chi2', ook: ['fisher'],
      lokken: ['mcnemar', 'tGepaard', 'anova', 'tOngepaard', 'reg1'],
      waarom: { mcnemar: 'McNemar toetst of beide marginale kansen gelijk zijn, niet of de uitslagen onafhankelijk zijn.' },
      valstrik: 'De metingen zijn gepaard, maar de nulhypothese gaat over onafhankelijkheid: de gewone χ²/Fisher op de 2 × 2-tabel.', les: H_MCNEMAR,
    }
  },
  'binair-voor-na': (rng) => ({
    tekst: `Bij dezelfde ${n(rng, 40, 200)} ${kies(PATIENT, rng)} noteer je voor en na de behandeling of ze ${kies(['klachten hebben', 'pijnmedicatie nodig hebben', 'slecht slapen'], rng)} (ja/nee). Is het percentage veranderd?`,
    uitkomst: 'binair', opzet: 'twee', afh: 'gepaard', juist: 'mcnemar', ook: ['gee'],
    lokken: ['chi2', 'tGepaard', 'fisher', 'logistisch', 'tOngepaard'],
    waarom: { chi2: 'Een gewone χ² behandelt voor en na als onafhankelijke groepen (of toetst enkel de samenhang tussen beide).', fisher: 'Fisher veronderstelt onafhankelijke groepen.' },
    valstrik: 'Voor/na met ja/nee: gepaarde binaire data.', les: H_MCNEMAR,
  }),
  // ---------- herhaald of geclusterd ----------
  'continu-herhaald': (rng) => ({
    tekst: `In twee behandelgroepen meet je ${kies(CONTINU, rng)} bij elke patiënt op ${kies(['0, 1, 3, 6 en 12 maanden', 'week 0, 2, 4, 8 en 16', 'dag 1, 3, 5 en 7'], rng)}. Je wil weten of het verloop verschilt.`,
    uitkomst: 'continu', opzet: 'meer', afh: 'herhaald', juist: 'lmm', ook: ['gee'],
    lokken: ['anova', 'tGepaard', 'regM', 'tOngepaard', 'chi2'],
    waarom: {
      anova: 'Een gewone ANOVA veronderstelt onafhankelijke waarnemingen; metingen van dezelfde patiënt zijn gecorreleerd.',
      regM: 'Gewone regressie veronderstelt onafhankelijke residuen; dat klopt niet bij herhaalde metingen.',
      tGepaard: 'Een gepaarde t-toets kan maar 2 meetmomenten aan.',
    },
    valstrik: 'Meer dan 2 metingen per persoon: gemengd model.', les: H_LMM,
  }),
  'continu-geclusterd': (rng) => {
    const [wat, groep, eenheid] = kies([
      ['de BMI', '20 scholen', 'leerlingen'], ['de tevredenheidsscore', '15 ziekenhuisafdelingen', 'patiënten'], ['de systolische bloeddruk', '300 gezinnen', 'gezinsleden'],
    ], rng)
    return {
      tekst: `Je meet ${wat} bij meerdere ${eenheid} in elk van ${groep} en onderzoekt het verband met het aantal uren sport.`,
      uitkomst: 'continu', opzet: 'continu', afh: 'herhaald', juist: 'lmm', ook: ['gee'],
      lokken: ['reg1', 'anova', 'tOngepaard', 'tGepaard', 'chi2'],
      waarom: { reg1: 'Gewone regressie negeert dat eenheden uit dezelfde cluster op elkaar lijken: de standaardfouten kloppen niet.' },
      valstrik: 'Geclusterde eenheden zijn niet onafhankelijk, ook al is elke persoon maar één keer gemeten.', les: [9, 'Wat zijn herhaalde metingen?'],
    }
  },
  'binair-herhaald': (rng) => ({
    tekst: `Elke patiënt wordt ${kies(['elke maand gedurende een half jaar', 'op 4 controlebezoeken', 'elke week gedurende 12 weken'], rng)} bevraagd: ${kies(['hoofdpijn ja/nee', 'misselijkheid ja/nee', 'rookvrij ja/nee'], rng)}. Je vergelijkt twee behandelingen.`,
    uitkomst: 'binair', opzet: 'meer', afh: 'herhaald', juist: 'gee', ook: [],
    lokken: ['logistisch', 'mcnemar', 'lmm', 'chi2', 'anova'],
    waarom: {
      logistisch: 'Gewone logistische regressie veronderstelt onafhankelijke waarnemingen.',
      mcnemar: 'McNemar kan maar 2 gekoppelde metingen aan.',
      lmm: 'Een lineair gemengd model is voor een continue uitkomst.',
    },
    valstrik: 'Herhaald en binair: GEE (marginaal) of GLMM (subjectspecifiek).', les: [9, 'Binaire respons: GEE en GLMM'],
  }),
  // ---------- tijd tot gebeurtenis ----------
  'tijd-curven': (rng) => ({
    tekst: `Je volgt patiënten tot ${kies(['overlijden', 'herval', 'ontslag uit het ziekenhuis'], rng)}; bij een deel is dat op het einde van de studie nog niet gebeurd. Je wil de twee behandelgroepen vergelijken.`,
    uitkomst: 'tijd', opzet: 'twee', afh: 'onafhankelijk', juist: 'km', ook: ['cox'],
    lokken: ['tOngepaard', 'chi2', 'logistisch', 'poisson', 'reg1'],
    waarom: {
      tOngepaard: 'Een t-toets op de opvolgtijden behandelt gecensureerde tijden als echte gebeurtenissen.',
      chi2: 'Ja/nee op het einde negeert wanneer de gebeurtenis viel en hoe lang iemand gevolgd werd.',
      logistisch: 'Logistische regressie negeert de tijd en de censurering.',
    },
    valstrik: 'Zodra er censurering is: overlevingsanalyse.', les: H_KM,
  }),
  'tijd-covariaten': (rng) => ({
    tekst: `Je onderzoekt de tijd tot ${kies(['overlijden', 'herval', 'een eerste hartinfarct'], rng)} (met censurering) en wil het behandeleffect corrigeren voor leeftijd (in jaren) en ${kies(['tumorstadium', 'geslacht en rookstatus', 'de performance-score'], rng)}.`,
    uitkomst: 'tijd', opzet: 'meerdere', afh: 'onafhankelijk', juist: 'cox', ook: [],
    lokken: ['km', 'logistisch', 'regM', 'poisson', 'anova'],
    waarom: { km: 'Kaplan-Meier en logrank kunnen niet corrigeren voor een continue covariaat zoals leeftijd.' },
    valstrik: 'Censurering én covariaten: Cox.', les: H_SURV,
  }),
  // ---------- tellingen ----------
  'telling': (rng) => ({
    tekst: `Per patiënt tel je het aantal ${kies(['epileptische aanvallen', 'astma-exacerbaties', 'valincidenten'], rng)}; de opvolgduur verschilt van patiënt tot patiënt. Je vergelijkt behandeling met placebo.`,
    uitkomst: 'telling', opzet: 'twee', afh: 'onafhankelijk', juist: 'poisson', ook: [],
    lokken: ['reg1', 'tOngepaard', 'logistisch', 'cox', 'chi2'],
    waarom: { tOngepaard: 'Een t-toets negeert dat de opvolgduur verschilt en dat tellingen niet normaal verdeeld zijn.' },
    valstrik: 'Een telling met ongelijke blootstellingstijd: Poisson met offset ln(tijd).', les: H_TEL,
  }),
  'telling-herhaald': (rng) => ({
    tekst: `Elke patiënt noteert gedurende ${kies([8, 12, 16], rng)} weken elke week het aantal ${kies(['aanvallen', 'migrainedagen', 'nachtelijke hoestbuien'], rng)}. Je analyseert de wekelijkse tellingen.`,
    uitkomst: 'telling', opzet: 'meer', afh: 'herhaald', juist: 'gee', ook: [],
    lokken: ['poisson', 'lmm', 'anova', 'cox', 'tGepaard'],
    waarom: { poisson: 'Gewone Poisson-regressie veronderstelt onafhankelijke tellingen; de weken van één patiënt zijn gecorreleerd.' },
    valstrik: 'Herhaalde tellingen: GEE of GLMM met een Poisson-verdeling.', les: [12, 'Herhaalde tellingen: GEE en GLMM'],
  }),
}

const VRAAGVORM = ['Welke techniek kies je?', 'Welke analyse is hier het meest aangewezen?', 'Welke toets of welk model gebruik je?']

export function waaromNiet(t: Tech, s: Scenario): string {
  const eigen = s.waarom?.[t]
  if (eigen) return eigen
  const m = TECHNIEK[t]
  // GEE/GLMM dient ook voor tellingen
  const uitkomstPast = m.uitkomst === s.uitkomst || (t === 'gee' && s.uitkomst === 'telling')
  if (!uitkomstPast) return `${m.naam} ${m.voorwaarde}; hier is de uitkomst ${UITKOMST[s.uitkomst]}.`
  if (!m.afh.includes(s.afh)) return `${m.naam} ${m.voorwaarde}; hier zijn de metingen ${AFH[s.afh]}.`
  return `${m.naam} ${m.voorwaarde}: dat past niet bij deze vraag (${OPZET[s.opzet]}).`
}

/** De drie assen plus de techniek, als tabelvraag. Bij de techniek staan het juiste antwoord en drie afleiders. */
export function assenVan(s: Scenario, keuzes: Tech[]): AsRij[] {
  const t = TECHNIEK[s.juist]
  return [
    { as: 'uitkomst', label: 'Type uitkomst', opties: Object.values(UITKOMST), juist: UITKOMST[s.uitkomst], uitleg: `De uitkomst is ${UITKOMST[s.uitkomst]}.` },
    { as: 'opzet', label: 'Groepen of predictoren', opties: Object.values(OPZET), juist: OPZET[s.opzet], uitleg: `Je hebt ${OPZET[s.opzet]}.` },
    { as: 'afhankelijkheid', label: 'Samenhang tussen de metingen', opties: Object.values(AFH), juist: AFH[s.afh], uitleg: `De metingen zijn ${AFH[s.afh]}.` },
    { as: 'techniek', label: 'Techniek', opties: keuzes.map((k) => TECHNIEK[k].naam), juist: t.naam, uitleg: `${t.naam} ${t.voorwaarde}.` },
  ]
}

export function scenarioOpgave(s: Scenario, rng: Rng): Opgave {
  const mag = (t: Tech) => t !== s.juist && !s.ook.includes(t)
  const lok = s.lokken.filter(mag)
  // de eerste twee lokkers zijn de klassieke vergissingen, de derde wisselt
  const eerste = neem(lok.slice(0, 3), 2, rng)
  const rest = neem(lok.filter((t) => !eerste.includes(t)), 1, rng)
  const fout = [...eerste, ...rest]
  const opties: Optie[] = [
    { tekst: TECHNIEK[s.juist].naam, juist: true },
    ...fout.map((t) => ({ tekst: TECHNIEK[t].naam, waarom: waaromNiet(t, s) })),
  ]
  const keuzes = shuffle([s.juist, ...fout], rng)
  return {
    vraag: `${s.tekst}\n${kies(VRAAGVORM, rng)}`,
    opties,
    uitleg: [
      `Uitkomst: ${UITKOMST[s.uitkomst]}. ${OPZET[s.opzet]}. Metingen: ${AFH[s.afh]}. Dus: ${TECHNIEK[s.juist].naam}.`,
      ...(s.valstrik ? [s.valstrik] : []),
    ],
    assen: assenVan(s, keuzes),
    les: s.les,
  }
}

// ---------- "welke toets mag NIET?" ----------
type Fout = { naam: string; waarom: string }

export function magNiet(rng: Rng): Opgave {
  const twee = kies(TWEE, rng)
  const binair = rng() < 0.45
  const y = binair ? kies(BINAIR, rng).wat : kies(CONTINU, rng)
  const goed: string[] = binair
    ? [TECHNIEK.chi2.naam, TECHNIEK.fisher.naam, TECHNIEK.logistisch.naam]
    : [TECHNIEK.tOngepaard.naam, TECHNIEK.anova.naam, TECHNIEK.reg1.naam]
  const fouten: Fout[] = binair
    ? [
        { naam: TECHNIEK.reg1.naam, waarom: 'Lineaire regressie vraagt een continue uitkomst; hier is ze ja/nee.' },
        { naam: TECHNIEK.tOngepaard.naam, waarom: 'De t-toets vergelijkt gemiddelden van een continue uitkomst.' },
        { naam: TECHNIEK.mcnemar.naam, waarom: 'McNemar is voor gepaarde metingen; de twee groepen zijn onafhankelijk.' },
      ]
    : [
        { naam: TECHNIEK.chi2.naam, waarom: 'χ² is voor categorische uitkomsten; deze uitkomst is continu.' },
        { naam: TECHNIEK.tGepaard.naam, waarom: 'De groepen zijn niet gekoppeld: gepaard kan niet.' },
        { naam: TECHNIEK.mcnemar.naam, waarom: 'McNemar is voor gepaarde binaire data.' },
      ]
  const fout = kies(fouten, rng)
  return {
    vraag: binair
      ? `Je vergelijkt het voorkomen van ${y} tussen ${twee}. Welke techniek mag je hier NIET gebruiken?`
      : `Je vergelijkt ${y} tussen ${twee}. Welke techniek mag je hier NIET gebruiken?`,
    opties: [
      { tekst: fout.naam, juist: true },
      ...goed.map((g) => ({ tekst: g, waarom: `${g} mag hier wel: ${binair ? 'binaire uitkomst, twee onafhankelijke groepen' : 'continue uitkomst, twee onafhankelijke groepen'}.` })),
    ],
    uitleg: [fout.waarom, binair ? 'Uitkomst binair, groepen onafhankelijk: χ², Fisher of logistische regressie.' : 'Uitkomst continu, 2 onafhankelijke groepen: t-toets; ANOVA en lineaire regressie zijn algemener en mogen dus ook (t ⊆ ANOVA ⊆ regressie).'],
    les: binair ? H_CHI2 : H_ANOVA,
  }
}

const groep = (id: string, titel: string, hoofdstuk: number, sectie: string, concept: [Concept, ...Concept[]], namen: string[]): Generator => ({
  id: `bs:gen:${id}`,
  titel,
  groep: 'beslis',
  hoofdstuk,
  sectie,
  concept,
  maak: (rng) => scenarioOpgave(SCENARIOS[kies(namen, rng)](rng), rng),
})

export const BESLIS_GENERATOREN: Generator[] = [
  groep('beslis-continu', 'Continue uitkomst: groepen vergelijken', 5, H_ANOVA[1], ['techniekkeuze'], ['continu-twee', 'continu-meer', 'continu-meervoudig', 'verband-continu']),
  groep('beslis-gepaard', 'Gepaard of onafhankelijk (continu)', 3, H_GEPAARD[1], ['gepaard-correlatie', 'techniekkeuze'], ['continu-voor-na', 'continu-crossover', 'continu-links-rechts', 'continu-twee']),
  groep('beslis-binair', 'Binaire uitkomst', 6, H_LOG[1], ['techniekkeuze'], ['binair-twee', 'binair-continu', 'binair-meervoudig']),
  groep('beslis-strata', 'Binaire uitkomst met een confounder', 2, 'Gestratificeerde analyse: Cochran-Mantel-Haenszel', ['cmh', 'techniekkeuze'], ['binair-strata']),
  groep('beslis-mcnemar', 'McNemar of χ²: kijk naar H₀', 2, H_MCNEMAR[1], ['mcnemar', 'techniekkeuze'], ['binair-gepaard-gelijk', 'binair-gepaard-onafhankelijk', 'binair-voor-na']),
  groep('beslis-herhaald', 'Herhaalde en geclusterde data', 9, H_LMM[1], ['herhaalde-metingen', 'techniekkeuze'], ['continu-herhaald', 'continu-geclusterd', 'binair-herhaald', 'telling-herhaald']),
  groep('beslis-overleving', 'Tijd tot gebeurtenis', 11, H_SURV[1], ['cox', 'techniekkeuze'], ['tijd-curven', 'tijd-covariaten']),
  groep('beslis-telling', 'Tellingen', 12, H_TEL[1], ['poisson', 'techniekkeuze'], ['telling', 'telling-herhaald']),
  { id: 'bs:gen:beslis-mag-niet', titel: 'Welke techniek mag NIET?', groep: 'beslis', hoofdstuk: 5, sectie: H_ANOVA[1], concept: ['techniekkeuze'], maak: magNiet },
]

/** Een willekeurig scenario voor de beslisboom-trainer. */
export function willekeurigScenario(rng: Rng, vermijd?: string): { naam: string; opgave: Opgave } {
  const namen = Object.keys(SCENARIOS).filter((x) => x !== vermijd)
  const naam = kies(namen, rng)
  return { naam, opgave: scenarioOpgave(SCENARIOS[naam](rng), rng) }
}
