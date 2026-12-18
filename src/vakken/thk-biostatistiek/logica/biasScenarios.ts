// Bias herkennen in diagnostische studies en bij screening: een vaste lijst korte scenario's, uitsluitend met wat
// H12 zegt (de voorbeelden PET-scan/biopsie, tuberculose, COVID-sneltest, patholoog, verkeersdrempels, borst- en
// prostaatkanker komen uit H12). Elke bias en elk scenario met zijn sectie. Getest in logica.test.ts.

export type BiasSleutel = 'spectrum' | 'partieel' | 'differentieel' | 'suboptimaal' | 'incorporation' | 'observer' | 'leadtime' | 'lengthtime' | 'overdiagnose'
export type Familie = 'diagnostisch' | 'screening'

export const BIAS: Record<BiasSleutel, { naam: string; familie: Familie; wat: string; sectie: string; aanvulling?: boolean }> = {
  spectrum: { naam: 'Spectrumbias', familie: 'diagnostisch', wat: 'de test wordt enkel uitgeprobeerd op zekere cases en gezonde controles; de grijze zone ontbreekt en je overschat de test', sectie: 'tbs12-1-spectrumbias' },
  partieel: { naam: 'Partial reference standard bias (partiële verificatie)', familie: 'diagnostisch', wat: 'alleen de positieven van de indextest krijgen de referentiestandaard; over de testnegatieven weet je niets', sectie: 'tbs12-2-bias-door-referentiestandaard' },
  differentieel: { naam: 'Differential reference standard bias', familie: 'diagnostisch', wat: 'afhankelijk van het resultaat van de indextest krijgen mensen een verschillende referentiestandaard', sectie: 'tbs12-2-bias-door-referentiestandaard' },
  suboptimaal: { naam: 'Suboptimale referentietest', familie: 'diagnostisch', wat: 'de referentie is zelf niet goed, dus kan je de indextest niet goed beoordelen', sectie: 'tbs12-2-bias-door-referentiestandaard' },
  incorporation: { naam: 'Incorporation bias', familie: 'diagnostisch', wat: 'de indextest maakt zelf deel uit van de referentiestandaard, zodat beide kunstmatig goed overeenkomen', sectie: 'tbs12-2-bias-door-referentiestandaard', aanvulling: true },
  observer: { naam: 'Observer bias (geen blindering)', familie: 'diagnostisch', wat: 'wie de ene test beoordeelt, kent het resultaat van de andere test', sectie: 'tbs12-3-observer-bias-blindering' },
  leadtime: { naam: 'Lead-time bias', familie: 'screening', wat: 'een vroegere diagnose lijkt een langere overleving te geven, maar het tijdstip van overlijden verandert niet', sectie: 'tbs12-bias-screening' },
  lengthtime: { naam: 'Length-time bias', familie: 'screening', wat: 'screening vindt vooral trage, minder agressieve ziekten; snel groeiende tumoren worden tussen twee screenings ontdekt', sectie: 'tbs12-bias-screening' },
  overdiagnose: { naam: 'Overdiagnose', familie: 'screening', wat: 'de diagnose van een ziekte die nooit schade zou hebben veroorzaakt', sectie: 'tbs12-overdiagnose' },
}

export type BiasScenario = { id: string; tekst: string; juist: BiasSleutel; uitleg: string; sectie: string }

export const BIAS_SCENARIOS: BiasScenario[] = [
  { id: 'spectrum-cases', tekst: 'Een nieuwe test wordt uitgeprobeerd bij patiënten bij wie de ziekte al zeker vastgesteld is en bij gezonde vrijwilligers. De test maakt bijna perfect het onderscheid.', juist: 'spectrum', uitleg: 'Het moeilijkste en interessantste deel van de populatie, de grijze zone, ontbreekt. Oplossing: consecutieve inclusie van het volledige spectrum, geen case-controldesign.', sectie: 'tbs12-1-spectrumbias' },
  { id: 'pet-biopsie', tekst: 'Alleen wie een positieve PET-scan heeft, krijgt een biopsie met microscopisch onderzoek. Wie een negatieve PET-scan heeft, krijgt geen biopsie.', juist: 'partieel', uitleg: 'Alleen de positieven van de indextest krijgen de referentiestandaard: partiële verificatie.', sectie: 'tbs12-2-bias-door-referentiestandaard' },
  { id: 'pet-opvolging', tekst: 'Bij een normale PET-scan is de referentie "opvolging van de patiënt", bij een afwijkende PET-scan histologie.', juist: 'differentieel', uitleg: 'Afhankelijk van het resultaat van de indextest krijgen mensen een verschillende referentiestandaard. Ook dat geeft een vertekend beeld.', sectie: 'tbs12-2-bias-door-referentiestandaard' },
  { id: 'covid-pcr', tekst: 'Een COVID-sneltest wordt vergeleken met één PCR, die zelf gevallen mist.', juist: 'suboptimaal', uitleg: 'Als de referentie zelf niet goed is, kan je de indextest niet goed beoordelen. Oplossing: een gecombineerde referentiestandaard, bij iedereen.', sectie: 'tbs12-2-bias-door-referentiestandaard' },
  { id: 'tbc-referentie', tekst: 'Voor tuberculose wordt een nieuwe test vergeleken met één referentie, terwijl cultuur, sputumuitstrijkje, huidtest, RX en CT elk hun beperkingen hebben.', juist: 'suboptimaal', uitleg: 'Elke referentie voor tuberculose heeft beperkingen: de referentietest is suboptimaal. Een gecombineerde referentiestandaard helpt, als hij bij iedereen toegepast wordt.', sectie: 'tbs12-2-bias-door-referentiestandaard' },
  { id: 'patholoog', tekst: 'De patholoog die de weggenomen appendix beoordeelt, weet dat de patiënt een hoge ontstekingswaarde en een typisch verhaal had.', juist: 'observer', uitleg: 'Wie de referentie beoordeelt, mag het resultaat van de andere test niet kennen: een twijfelachtige coupe wordt anders eerder als appendicitis beoordeeld.', sectie: 'tbs12-3-observer-bias-blindering' },
  { id: 'drempels', tekst: 'In de studie over pijn bij verkeersdrempels bestaat de histologie (de referentie) alleen voor wie geopereerd werd. Over wie niet geopereerd werd, is er geen referentie.', juist: 'partieel', uitleg: 'Niet iedereen krijgt de referentiestandaard. H12 stelt als oplossing een CT bij iedereen of een opvolgperiode voor.', sectie: 'tbs12-academisch-voorbeeld-pijn-over' },
  { id: 'incorporatie', tekst: 'Het resultaat van de indextest wordt meegeteld in de referentiestandaard waarmee je diezelfde indextest beoordeelt.', juist: 'incorporation', uitleg: 'De indextest maakt deel uit van de referentiestandaard: beide komen kunstmatig goed overeen. (Deze term staat in H12 als aanvulling.)', sectie: 'tbs12-2-bias-door-referentiestandaard' },
  { id: 'leadtime-overleving', tekst: 'Een gescreende patiënt hoort zijn diagnose drie jaar vroeger dan zonder screening. Zijn "overleving na diagnose" is drie jaar langer, maar hij overlijdt op hetzelfde moment.', juist: 'leadtime', uitleg: 'Je leeft gewoon langer met de diagnose. Daarom is sterfte een betere maat dan overleving.', sectie: 'tbs12-bias-screening' },
  { id: 'rapport-overleving', tekst: 'Een rapport over een screeningsprogramma meldt alleen dat de overleving na diagnose sterk gestegen is. Over de sterfte in de populatie staat niets.', juist: 'leadtime', uitleg: 'Overleving is een vertekende uitkomst, altijd beter met screening door lead-time bias (en overdiagnose). Sterfte is de correcte uitkomst.', sectie: 'tbs12-resultaten-juist-interpreteren-overleving' },
  { id: 'interval-tumoren', tekst: 'De tumoren die bij screening gevonden worden, hebben een betere prognose dan de tumoren die tussen twee screenings ontdekt worden omdat ze klachten gaven.', juist: 'lengthtime', uitleg: 'Snel groeiende tumoren worden vaak tussen twee screenings ontdekt; de gescreende gevallen lijken een betere prognose te hebben, ook zonder dat screening iets doet.', sectie: 'tbs12-bias-screening' },
  { id: 'incidentie-hoog', tekst: 'Na de start van een screeningsprogramma stijgt de incidentie en ze blijft hoog, terwijl de sterfte nauwelijks verandert.', juist: 'overdiagnose', uitleg: 'Is screening nuttig, dan daalt de incidentie na de start weer. Blijft ze hoog, dan wijst dat op overdiagnose (bv. borstkanker, prostaatkanker).', sectie: 'tbs12-overdiagnose' },
  { id: 'gevoelige-test', tekst: 'Een steeds gevoeligere scan vindt steeds kleinere afwijkingen. Er wordt meer "ziekte" gevonden, maar niet elke afwijking groeit of wordt gevaarlijk.', juist: 'overdiagnose', uitleg: 'Betere testen = meer detectie → meer overdiagnose.', sectie: 'tbs12-overdiagnose' },
]

/** Opties bij een scenario: de juiste bias en drie andere uit dezelfde familie (geen aanvullingen als afleider). */
export function optiesVoor(s: BiasScenario, rng: () => number): BiasSleutel[] {
  const fam = BIAS[s.juist].familie
  const rest = (Object.keys(BIAS) as BiasSleutel[]).filter((b) => b !== s.juist && BIAS[b].familie === fam && !BIAS[b].aanvulling)
  for (let i = rest.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1))
    ;[rest[i], rest[j]] = [rest[j], rest[i]]
  }
  const gekozen = [s.juist, ...rest.slice(0, 3)]
  for (let i = gekozen.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1))
    ;[gekozen[i], gekozen[j]] = [gekozen[j], gekozen[i]]
  }
  return gekozen
}
