// Grafieklezer: eigen SVG-grafieken met verzonnen getallen en vier uitspraken. De valkuilen komen uit de samenvatting:
// proportie ↔ aantal, rate ↔ aantal, ecologisch ↔ individueel, associatie ↔ oorzaak (H2, H3 › Temporele relatie,
// H4 › De ecologische studie, H8 › Drie vormen van bias bij de evaluatie / Hoe meet je dan het succes?).
// Per grafiek een pool af te leiden en niet af te leiden uitspraken; de vraag is "wat kun je afleiden?" of "wat kun je NIET afleiden?"
// (niet "welke klopt?": een niet af te leiden uitspraak kan inhoudelijk toch waar zijn).
import type { Rng } from '../../../lib/questions'
import type { Generator, Grafiek, Opgave, Optie } from '../types'
import { eis, geheel, kies, metHerkansing, neem, nl } from './basis'

type Uitspraak = { tekst: string; waarom: string }
type Pool = { juist: Uitspraak[]; fout: Uitspraak[] }

function opties(pool: Pool, rng: Rng): { vraag: string; opties: Optie[] } {
  const niet = rng() < 0.5
  eis(pool.juist.length >= 3 && pool.fout.length >= 3)
  if (niet) {
    const f = kies(pool.fout, rng)
    return {
      vraag: 'Welke uitspraak kun je **niet** uit deze grafiek afleiden?',
      opties: [{ tekst: f.tekst, juist: true, waarom: `Juist, dit kan niet: ${f.waarom}` }, ...neem(pool.juist, 3, rng).map((j) => ({ tekst: j.tekst, waarom: `Dit kan wel: ${j.waarom}` }))],
    }
  }
  const j = kies(pool.juist, rng)
  return {
    vraag: 'Welke uitspraak kun je uit deze grafiek afleiden?',
    opties: [{ tekst: j.tekst, juist: true, waarom: `Juist: ${j.waarom}` }, ...neem(pool.fout, 3, rng).map((f) => ({ tekst: f.tekst, waarom: `Niet af te leiden uit de grafiek: ${f.waarom}` }))],
  }
}

// ---------------------------------------------------------------- ecologische spreiding per land
const ECO = [
  { x: 'Vleesconsumptie (kg per inwoner per jaar)', y: 'Incidentie rate colonkanker bij vrouwen (per 100.000)', bl: 'vlees eet', ziekte: 'colonkanker', wie: 'een vrouw', zijn: 'haar', minX: 20, maxX: 120, minY: 10, maxY: 40, derde: 'welvaart' },
  { x: 'Chocoladeconsumptie (kg per inwoner per jaar)', y: 'Nobelprijswinnaars (per 10 miljoen inwoners)', bl: 'chocolade eet', ziekte: 'een Nobelprijs', wie: 'iemand', zijn: 'zijn of haar', minX: 1, maxX: 12, minY: 1, maxY: 30, derde: 'welvaart' },
  { x: 'Zoutinname (g per inwoner per dag)', y: 'Sterfte aan beroerte (per 100.000)', bl: 'zout eet', ziekte: 'een beroerte', wie: 'iemand', zijn: 'zijn of haar', minX: 5, maxX: 15, minY: 30, maxY: 150, derde: 'de leeftijdsopbouw' },
]
function ecologisch(rng: Rng): Opgave {
  const e = kies(ECO, rng)
  const n = geheel(8, 12, rng)
  const punten = Array.from({ length: n }, (_, i) => {
    const t = rng()
    const x = e.minX + t * (e.maxX - e.minX)
    const y = e.minY + (0.15 + 0.7 * t + 0.25 * (rng() - 0.5)) * (e.maxY - e.minY)
    return { x: Math.round(x), y: Math.round(y), label: String.fromCharCode(65 + i) }
  })
  const grafiek: Grafiek = { soort: 'spreiding', titel: 'Elk punt is een land (verzonnen gegevens)', x: e.x, y: e.y, punten }
  const pool: Pool = {
    juist: [
      { tekst: 'Landen met een hogere consumptie hebben gemiddeld een hogere waarde op de y-as.', waarom: 'dat is precies de associatie op landniveau.' },
      { tekst: 'Dit is een ecologische vergelijking: de eenheden zijn landen, geen personen.', waarom: 'elk punt is een land met geaggregeerde gegevens.' },
      { tekst: `Een derde factor, zoals ${e.derde}, kan dit verband (deels) verklaren.`, waarom: 'bij ecologische studies is er vaak een confounder.' },
      { tekst: 'De grafiek toont een associatie, geen bewijs van oorzaak en gevolg.', waarom: 'een correlatie tussen landen bewijst geen oorzakelijk verband.' },
    ],
    fout: [
      { tekst: `Hoe meer ${e.wie} ${e.bl}, hoe groter ${e.zijn} kans op ${e.ziekte}.`, waarom: 'dat is een uitspraak over individuen: de ecologische fallacy.' },
      { tekst: 'In het land met de hoogste consumptie wonen de meeste mensen met de aandoening.', waarom: 'de y-as is een rate per inwoners, geen aantal; het hangt ook af van de bevolkingsgrootte.' },
      { tekst: `De consumptie veroorzaakt ${e.ziekte}.`, waarom: 'een associatie op landniveau bewijst geen oorzaak.' },
      { tekst: 'Wie in een land met lage consumptie woont, loopt zelf weinig risico.', waarom: 'geaggregeerde gegevens kun je niet doortrekken naar het individu.' },
    ],
  }
  const o = opties(pool, rng)
  return {
    vraag: o.vraag,
    opties: o.opties,
    visual: { grafiek },
    uitleg: 'Lees elk woord: rate of aantal? Land of individu? Associatie of oorzaak? Een grafiek per land is een ecologische studie; je kunt niet besluiten voor de individuele persoon (ecological fallacy).',
    hoofdstuk: 4,
    kop: 'De ecologische studie',
    bron: 'H4 › De ecologische studie (proefexamen 2026, chocolade en Nobelprijzen)',
    tags: ['ecologisch'],
    vaardigheid: 'grafiek',
    letop: 'EP4-LO4',
  }
}

// ---------------------------------------------------------------- proportie door de tijd
function proportieTijd(rng: Rng): Opgave {
  const jaren = [1990, 2000, 2010, 2020]
  const start = geheel(35, 50, rng)
  const daling = geheel(3, 7, rng)
  const kolommen = jaren.map((j, i) => {
    const a = start - i * daling
    const b = geheel(20, 30, rng)
    return { label: String(j), waarden: [a, b, 100 - a - b] }
  })
  const grafiek: Grafiek = { soort: 'gestapeld', titel: 'Aandeel van elke doodsoorzaak in alle sterfgevallen (%), verzonnen', x: 'Jaar', y: '% van alle sterfgevallen', delen: ['Hart- en vaatziekten', 'Kanker', 'Andere'], kolommen }
  const pool: Pool = {
    juist: [
      { tekst: 'Het aandeel van hart- en vaatziekten in alle sterfgevallen daalde.', waarom: 'de grafiek toont proporties door de tijd.' },
      { tekst: 'De grafiek toont proporties (delen van het geheel), geen aantallen.', waarom: 'elke kolom telt op tot 100 %.' },
      { tekst: 'Een dalend aandeel kan samengaan met een stijgend aantal als het totale aantal sterfgevallen stijgt.', waarom: 'een proportie zegt niets over het absolute aantal.' },
    ],
    fout: [
      { tekst: 'Het aantal sterfgevallen door hart- en vaatziekten daalde.', waarom: 'een proportie is geen aantal: als het totaal stijgt, kan het aantal gelijk blijven of stijgen.' },
      { tekst: 'Het risico om aan een hart- en vaatziekte te sterven daalde voor elke persoon.', waarom: 'een aandeel in de sterfgevallen is geen risico (geen rate per bevolking) en zegt niets over het individu.' },
      { tekst: 'De sterfte aan kanker steeg sterk in absolute aantallen.', waarom: 'er staan geen aantallen in de grafiek.' },
      { tekst: 'De mortaliteitsrate (per 100.000 inwoners) van hart- en vaatziekten halveerde.', waarom: 'zonder bevolking en tijd ken je geen rate.' },
    ],
  }
  const o = opties(pool, rng)
  return {
    vraag: o.vraag,
    opties: o.opties,
    visual: { grafiek },
    uitleg: 'Een proportie is een deel van het geheel. Daaruit kun je geen aantal en geen rate afleiden: daarvoor heb je de grootte van de populatie en de tijd nodig.',
    hoofdstuk: 2,
    kop: 'Ratio, proportie en rate',
    bron: 'H2 › Ratio, proportie en rate; H2 › Drie gegevens die je altijd nodig hebt',
    tags: ['ratio-proportie-rate'],
    vaardigheid: 'grafiek',
  }
}

// ---------------------------------------------------------------- incidentie per leeftijd
function incidentieLeeftijd(rng: Rng): Opgave {
  const groepen = ['0–19', '20–39', '40–59', '60–79', '80+']
  let w = geheel(2, 8, rng)
  const staven = groepen.map((label) => {
    w = Math.round(w * (1.8 + rng()))
    return { label, waarde: w }
  })
  eis(staven[4].waarde < 2000)
  const grafiek: Grafiek = { soort: 'staven', titel: 'Incidentie rate van een kanker per leeftijdsgroep (verzonnen)', x: 'Leeftijd (jaar)', y: 'Nieuwe gevallen per 100.000 persoonsjaren', staven }
  const pool: Pool = {
    juist: [
      { tekst: 'De incidentie rate stijgt met de leeftijd.', waarom: 'elke oudere groep heeft een hogere staaf.' },
      { tekst: 'Per persoonsjaar is het risico op een nieuw geval het hoogst in de oudste groep.', waarom: 'een rate is een snelheid per persoonstijd.' },
      { tekst: 'Zonder de bevolkingsgrootte per groep ken je het aantal nieuwe gevallen niet.', waarom: 'aantal = rate × persoonsjaren.' },
    ],
    fout: [
      { tekst: 'In de groep van 80+ komen de meeste nieuwe gevallen voor.', waarom: 'een hoge rate in een kleine groep kan minder gevallen geven dan een lagere rate in een grote groep.' },
      { tekst: 'De prevalentie is het hoogst bij de 80-plussers.', waarom: 'de grafiek toont incidentie; de prevalentie hangt ook af van de ziekteduur (P ≈ I × D).' },
      { tekst: 'Ouder worden is de oorzaak van deze kanker.', waarom: 'een associatie met leeftijd zegt nog niets over oorzaak.' },
      { tekst: `In de groep van 60–79 krijgt ${nl(staven[3].waarde / 1000, 2)} % van de mensen elk jaar de ziekte, dus in totaal ${staven[3].waarde} mensen.`, waarom: 'een rate per 100.000 is geen aantal: zonder de bevolking ken je het aantal niet.' },
    ],
  }
  const o = opties(pool, rng)
  return {
    vraag: o.vraag,
    opties: o.opties,
    visual: { grafiek },
    uitleg: 'Een rate per 100.000 persoonsjaren is geen aantal. Om het aantal te kennen, heb je de persoonsjaren per groep nodig. Incidentie is ook geen prevalentie.',
    hoofdstuk: 2,
    kop: 'Incidentie rate: met persoonsjaren in de noemer',
    bron: 'H2 › Incidentie rate: met persoonsjaren in de noemer; H2 › De kraan en het bad',
    tags: ['incidentierate-persoonsjaren', 'prevalentie-incidentie-duur'],
    vaardigheid: 'grafiek',
  }
}

// ---------------------------------------------------------------- vertraagde trend (roken en longkanker)
function vertraagdeTrend(rng: Rng): Opgave {
  const vertraging = kies([20, 25, 30], rng)
  const piek = kies([1955, 1960, 1965], rng)
  const max = geheel(35, 45, rng) * 100
  const sig: [number, number][] = []
  const kanker: [number, number][] = []
  for (let j = 1900; j <= 2000; j += 5) {
    const s = Math.max(0, max * Math.exp(-(((j - piek) / 22) ** 2)))
    const k = Math.max(0, 80 * Math.exp(-(((j - piek - vertraging) / 22) ** 2)))
    sig.push([j, Math.round(s)])
    kanker.push([j, Math.round(k)])
  }
  const grafiek: Grafiek = {
    soort: 'lijnen',
    titel: 'Mannen, 20e eeuw (verzonnen getallen in de vorm van het lesvoorbeeld)',
    x: 'Jaar',
    y: 'Sigaretten per persoon per jaar',
    y2: 'Longkankersterfte per 100.000',
    reeksen: [
      { naam: 'Sigaretten per persoon per jaar', punten: sig },
      { naam: 'Longkankersterfte per 100.000', punten: kanker, rechts: true, streep: true },
    ],
  }
  const pool: Pool = {
    juist: [
      { tekst: `De sterfte volgt het roken met een vertraging van ongeveer ${vertraging} jaar.`, waarom: `de piek van de sterfte ligt ongeveer ${vertraging} jaar na die van het roken.` },
      { tekst: 'De grafiek illustreert vooral het criterium van de temporele relatie.', waarom: 'eerst de blootstelling, dan (met de nodige tijd) de ziekte.' },
      { tekst: 'Een verband dat in de tijd klopt, is op zich nog geen bewijs van oorzaak bij elk individu.', waarom: 'het gaat om populatiegegevens; temporaliteit is noodzakelijk maar niet voldoende.' },
    ],
    fout: [
      { tekst: 'Omdat de twee pieken niet in hetzelfde jaar liggen, is er geen verband.', waarom: 'longkanker ontstaat pas na jaren: men krijgt geen longkanker een week na de eerste sigaret.' },
      { tekst: 'De grafiek illustreert vooral de specificiteit van de associatie.', waarom: 'specificiteit is één blootstelling → één ziekte; de grafiek gaat over de volgorde in de tijd.' },
      { tekst: 'De grafiek toont dat elke roker longkanker krijgt.', waarom: 'populatiecijfers zeggen niets over elke roker; roken is geen voldoende oorzaak.' },
      { tekst: `De sterfte loopt ongeveer ${vertraging} jaar vóór op het roken.`, waarom: 'de sterfte volgt het roken, ze loopt niet voor.' },
    ],
  }
  const o = opties(pool, rng)
  return {
    vraag: o.vraag,
    opties: o.opties,
    visual: { grafiek },
    uitleg: 'Het klassieke voorbeeld van een vertraagde correlatie: de longkankersterfte volgde het roken met ±20 à 30 jaar vertraging. Op het examen: dit is de temporele relatie.',
    hoofdstuk: 3,
    kop: '4. Temporele relatie',
    bron: 'H3 › 4. Temporele relatie (proefexamen 2026)',
    tags: ['hill-temporaliteit'],
    vaardigheid: 'grafiek',
    letop: 'EP3-LO5',
  }
}

// ---------------------------------------------------------------- screening: incidentie stijgt, mortaliteit niet (overdiagnose)
function overdiagnose(rng: Rng): Opgave {
  const startScreening = kies([2000, 2002, 2004], rng)
  const inc: [number, number][] = []
  const mort: [number, number][] = []
  const basis = geheel(6, 10, rng)
  const m = geheel(1, 2, rng) / 2
  for (let j = 1996; j <= 2012; j += 2) {
    const na = Math.max(0, j - startScreening)
    inc.push([j, Math.round(basis + na * geheel(10, 16, rng) / 10)])
    mort.push([j, m])
  }
  const grafiek: Grafiek = { soort: 'lijnen', titel: `Na de start van opportunistische screening in ${startScreening} (verzonnen)`, x: 'Jaar', y: 'Per 100.000', reeksen: [{ naam: 'Incidentie', punten: inc }, { naam: 'Mortaliteit', punten: mort, streep: true }] }
  const pool: Pool = {
    juist: [
      { tekst: 'Een stijgende incidentie bij een gelijke mortaliteit wijst op overdiagnose.', waarom: 'er worden meer gevallen gevonden zonder dat er minder mensen sterven.' },
      { tekst: 'Alleen meer gevonden gevallen bewijzen niet dat de screening werkt.', waarom: 'dat kan overdiagnose zijn.' },
      { tekst: 'Om effectiviteit aan te tonen, zou de mortaliteit moeten dalen.', waarom: 'alleen een toename in opsporing samen met een daling van de mortaliteit toont effectiviteit aan.' },
    ],
    fout: [
      { tekst: 'De screening heeft de sterfte aan deze kanker verlaagd.', waarom: 'de mortaliteit blijft vlak.' },
      { tekst: 'De stijgende incidentie bewijst dat het programma effectief is.', waarom: 'meer opsporing zonder minder sterfte bewijst niets: denk aan overdiagnose.' },
      { tekst: 'De ziekte is echt veel vaker beginnen voorkomen door een nieuwe oorzaak.', waarom: 'de stijging begint precies bij de start van de screening: eerst aan opsporing denken.' },
      { tekst: 'De overleving na diagnose zal dalen.', waarom: 'door lead time en length time bias lijkt de overleving na diagnose eerder te stijgen.' },
    ],
  }
  const o = opties(pool, rng)
  return {
    vraag: o.vraag,
    opties: o.opties,
    visual: { grafiek },
    uitleg: 'Zoals de schildklierkanker in Italië: meer opsporing deed de incidentie stijgen, de mortaliteit bleef gelijk. De meest waarschijnlijke verklaring is overdiagnose.',
    hoofdstuk: 8,
    kop: 'Drie vormen van bias bij de evaluatie',
    bron: 'H8 › Drie vormen van bias bij de evaluatie; H8 › Hoe meet je dan het succes?',
    tags: ['length-time', 'lead-time'],
    vaardigheid: 'grafiek',
  }
}

// ---------------------------------------------------------------- screening: tumordiameter bij diagnose (geen referentiegroep)
// Naar de concept check (proefexamen 2022): in UZ Leuven daalde de gemiddelde diameter van borstkanker bij de eerste
// diagnose van 3 naar 2 cm sinds de mammografiescreening (2001). De getallen hier zijn verzonnen, met dat verloop.
function tumordiameter(rng: Rng): Opgave {
  const start = kies([2000, 2001, 2002], rng)
  const voor = kies([2.9, 3, 3.1], rng)
  const na = kies([1.9, 2, 2.1], rng)
  const punten: [number, number][] = []
  for (let j = 1994; j <= 2014; j += 2) {
    const t = Math.min(1, Math.max(0, (j - start) / 6))
    punten.push([j, Math.round((voor - t * (voor - na) + (rng() - 0.5) * 0.1) * 10) / 10])
  }
  const grafiek: Grafiek = { soort: 'lijnen', titel: `Gemiddelde diameter van borstkanker bij de eerste diagnose; screening sinds ${start} (verzonnen)`, x: 'Jaar van diagnose', y: 'Diameter (cm)', reeksen: [{ naam: 'Gemiddelde diameter bij diagnose', punten }] }
  const pool: Pool = {
    juist: [
      { tekst: 'Sinds de start van de screening wordt borstkanker gemiddeld bij een kleinere diameter ontdekt.', waarom: `de gemiddelde diameter daalt van ongeveer ${nl(voor)} naar ${nl(na)} cm.` },
      { tekst: 'De grafiek zegt niets over de sterfte aan borstkanker.', waarom: 'er staat alleen de diameter bij diagnose op; voor het succes van een programma moet je naar de mortaliteit kijken.' },
      { tekst: 'Zonder groep niet-gescreende vrouwen in dezelfde jaren zie je niet hoe de diameter zonder screening zou zijn geëvolueerd.', waarom: 'er is geen vergelijkingsgroep: alleen een verloop in de tijd.' },
      { tekst: 'Elk punt is een gemiddelde over alle vrouwen die dat jaar de diagnose kregen.', waarom: 'de y-as is een gemiddelde diameter per jaar, geen meting van één vrouw.' },
    ],
    fout: [
      { tekst: 'De sterfte aan borstkanker is sinds de screening gedaald.', waarom: 'de grafiek toont geen mortaliteit; een kleinere tumor bij diagnose is nog geen lagere sterfte.' },
      { tekst: 'Vrouwen die niet gescreend werden, hadden in dezelfde jaren grotere tumoren bij diagnose.', waarom: 'er is geen groep niet-gescreende vrouwen in de grafiek: er is geen referentiegroep.' },
      { tekst: 'Elke vrouw met borstkanker heeft nu een tumor kleiner dan 2,5 cm bij de diagnose.', waarom: 'een gemiddelde zegt niets over elke vrouw afzonderlijk.' },
      { tekst: 'Er zijn nu minder vrouwen met borstkanker dan vóór de screening.', waarom: 'de grafiek toont geen aantallen of incidentie, alleen de diameter.' },
    ],
  }
  const o = opties(pool, rng)
  return {
    vraag: o.vraag,
    opties: o.opties,
    visual: { grafiek },
    uitleg: 'Een kleinere tumor bij diagnose toont dat kanker vroeger opgespoord wordt (de officiële sleutel van het proefexamen 2022 noemde dat de effectiviteit van de screening). Voor echt bewijs kijk je naar de mortaliteit, en zonder vergelijkingsgroep kun je de daling niet aan de screening alleen toeschrijven.',
    hoofdstuk: 8,
    kop: 'Hoe meet je dan het succes?',
    bron: 'H8 › Hoe meet je dan het succes? (concept check, proefexamen 2022); H3 › Niet-causale verbanden (concept check: geen vergelijkingsgroep)',
    tags: ['screening-evaluatie'],
    vaardigheid: 'grafiek',
  }
}

const g = (id: string, titel: string, hoofdstuk: number, kop: string, tags: Generator['tags'], maak: (rng: Rng) => Opgave): Generator => ({
  id: `ep:gen:${id}`,
  titel,
  groep: 'grafiek',
  hoofdstuk,
  kop,
  tags,
  vaardigheid: 'grafiek',
  maak: (rng) => metHerkansing(() => maak(rng)),
})

export const GRAFIEK_GENERATOREN: Generator[] = [
  g('grafiek-ecologisch', 'Spreiding per land (ecologisch)', 4, 'De ecologische studie', ['ecologisch'], ecologisch),
  g('grafiek-proportie', 'Proportie door de tijd', 2, 'Ratio, proportie en rate', ['ratio-proportie-rate'], proportieTijd),
  g('grafiek-leeftijd', 'Incidentie rate per leeftijd', 2, 'Incidentie rate: met persoonsjaren in de noemer', ['incidentierate-persoonsjaren'], incidentieLeeftijd),
  g('grafiek-vertraagd', 'Vertraagde trend (roken en longkanker)', 3, '4. Temporele relatie', ['hill-temporaliteit'], vertraagdeTrend),
  g('grafiek-overdiagnose', 'Incidentie en mortaliteit na screening', 8, 'Drie vormen van bias bij de evaluatie', ['length-time'], overdiagnose),
  g('grafiek-tumordiameter', 'Tumordiameter bij diagnose na screening', 8, 'Hoe meet je dan het succes?', ['screening-evaluatie'], tumordiameter),
]
