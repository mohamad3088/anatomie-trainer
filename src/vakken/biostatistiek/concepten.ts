// De concepttags uit het plan. FSRS plant per concept; het rapport telt per concept.
// `sectie` is de kopnaam (### of ####) in de samenvatting waar het concept uitgelegd wordt.

type Info = { label: string; hoofdstuk: number; sectie: string }

const C = <T extends string>(x: Record<T, Info>) => x

export const CONCEPTEN = C({
  'se-steekproefgrootte': { label: 'Standaardfout en steekproefgrootte', hoofdstuk: 1, sectie: 'Onder de motorkap: standaardfout, 1,96 en de z-statistiek' },
  'bi-formule': { label: 'Formule van het betrouwbaarheidsinterval', hoofdstuk: 1, sectie: 'Onder de motorkap: standaardfout, 1,96 en de z-statistiek' },
  'bi-p-waarde': { label: 'BI en p-waarde samen', hoofdstuk: 1, sectie: 'Hypothesen toetsen' },
  'p-interpretatie': { label: 'De p-waarde interpreteren', hoofdstuk: 1, sectie: 'Hypothesen toetsen' },
  clt: { label: 'Centrale limietstelling', hoofdstuk: 1, sectie: 'Onder de motorkap: standaardfout, 1,96 en de z-statistiek' },
  'type-fouten-power': { label: 'Type I- en II-fout, power', hoofdstuk: 1, sectie: 'Fouten bij beslissingen: type I, type II en power' },
  'meervoudig-toetsen': { label: 'Meervoudig toetsen', hoofdstuk: 1, sectie: 'Meervoudig toetsen' },
  equivalentie: { label: 'Equivalentie en non-inferioriteit', hoofdstuk: 1, sectie: 'Equivalentie en non-inferioriteit' },
  'significant-relevant': { label: 'Significant versus relevant', hoofdstuk: 1, sectie: 'Significantie versus relevantie' },
  techniekkeuze: { label: 'Welke techniek bij welke situatie', hoofdstuk: 5, sectie: 'Wanneer welke techniek? (voorbeeldvragen uit de slides)' },
  'df-kruistabel': { label: 'Vrijheidsgraden van een tabel', hoofdstuk: 2, sectie: 'Vrijheidsgraden: waarom 1?' },
  'chi2-fisher': { label: 'χ² of Fisher', hoofdstuk: 2, sectie: 'χ² of Fisher?' },
  mcnemar: { label: 'McNemar (gepaarde binaire data)', hoofdstuk: 2, sectie: 'Gepaarde binaire data: de toets van McNemar' },
  cmh: { label: 'Cochran-Mantel-Haenszel', hoofdstuk: 2, sectie: 'Gestratificeerde analyse: Cochran-Mantel-Haenszel' },
  'gepaard-correlatie': { label: 'Gepaard: correlatie en precisie', hoofdstuk: 3, sectie: 'Gepaard of ongepaard: waarom gepaard beter is' },
  'levene-shapiro': { label: 'Aannames: Levene en Shapiro-Wilk', hoofdstuk: 3, sectie: 'De ongepaarde t-toets (twee onafhankelijke groepen)' },
  't-toets-uitvoer': { label: 't-toets: SPSS-uitvoer lezen', hoofdstuk: 3, sectie: 'In SPSS (werkzitting 2)' },
  'regressie-interpretatie': { label: 'Regressiecoëfficiënt interpreteren', hoofdstuk: 4, sectie: 'Interpretatie: het ADL–MMSE-voorbeeld' },
  'r2-f': { label: 'R², kwadraatsommen en F', hoofdstuk: 4, sectie: 'Variantie-opdeling: SSTO, SSR, SSE en R²' },
  'regressie-aannames': { label: 'Aannames van regressie', hoofdstuk: 4, sectie: 'Modelaannames en diagnostiek' },
  invloedrijk: { label: 'Invloedrijke waarnemingen', hoofdstuk: 4, sectie: 'Invloedrijke waarnemingen' },
  'regressie-bi': { label: 'BI en toets voor een helling', hoofdstuk: 4, sectie: 'Statistische inferentie' },
  anova: { label: 'ANOVA', hoofdstuk: 5, sectie: '1-weg ANOVA: signaal tegenover ruis' },
  'logistisch-or': { label: 'Logistische regressie en odds ratio', hoofdstuk: 6, sectie: 'Odds ratio en relatief risico' },
  'kans-odds': { label: 'Kans versus odds', hoofdstuk: 6, sectie: 'Odds ratio en relatief risico' },
  'or-nulhypothese': { label: 'Nulhypothese van de odds ratio', hoofdstuk: 6, sectie: 'Voorbeeld: vroege uitval in de analgesic-trial' },
  'lr-toets': { label: 'Likelihood ratio-toets', hoofdstuk: 6, sectie: 'De likelihood ratio-toets: modellen vergelijken' },
  confounding: { label: 'Confounding en correctie', hoofdstuk: 6, sectie: 'Confounding en correctie' },
  'prospectief-retrospectief': { label: 'Prospectief versus retrospectief', hoofdstuk: 6, sectie: 'Prospectief of retrospectief' },
  'clustering-strata': { label: 'Stratificatie en clustering', hoofdstuk: 7, sectie: 'Het ontwerp: stratificatie en meertrapsbemonstering' },
  weging: { label: 'Weging', hoofdstuk: 7, sectie: 'Weging: ongelijke selectiekansen rechtzetten' },
  'survey-ontwerp': { label: 'Ontwerp van een enquête', hoofdstuk: 7, sectie: 'Waarom is een goed opgezette steekproef zo belangrijk?' },
  'ethiek-placebo': { label: 'Ethiek en placebo', hoofdstuk: 8, sectie: 'Ethische aspecten' },
  randomisatie: { label: 'Randomisatie', hoofdstuk: 8, sectie: 'Randomisatie' },
  blindering: { label: 'Blindering', hoofdstuk: 8, sectie: 'Blindering' },
  itt: { label: 'Intention-to-treat', hoofdstuk: 8, sectie: 'Intention-to-treat (ITT)' },
  'cross-over': { label: 'Cross-over studies', hoofdstuk: 8, sectie: 'Cross-over studies' },
  surrogaat: { label: 'Surrogaateindpunten', hoofdstuk: 8, sectie: 'Surrogaateindpunten' },
  'herhaalde-metingen': { label: 'Herhaalde metingen en correlatie', hoofdstuk: 9, sectie: 'Het hagedissenvoorbeeld: waarom correlatie ertoe doet' },
  'lmm-effecten': { label: 'Gemengd model: vaste en random effecten', hoofdstuk: 9, sectie: 'Het lineaire gemengde model (LMM)' },
  icc: { label: 'Intraclass-correlatie (ICC)', hoofdstuk: 9, sectie: 'Random intercept' },
  'gee-glmm': { label: 'GEE versus GLMM', hoofdstuk: 9, sectie: 'Binaire respons: GEE en GLMM' },
  'mar-mcar-mnar': { label: 'MCAR, MAR, MNAR', hoofdstuk: 10, sectie: 'De drie mechanismen: MCAR, MAR, MNAR' },
  'missing-methoden': { label: 'Methoden voor ontbrekende data', hoofdstuk: 10, sectie: 'Geldige methoden onder MAR' },
  censurering: { label: 'Censurering', hoofdstuk: 11, sectie: 'Censurering' },
  'kaplan-meier': { label: 'Kaplan-Meier', hoofdstuk: 11, sectie: 'Kaplan-Meier-schatting' },
  'logrank-wilcoxon': { label: 'Logrank en Wilcoxon', hoofdstuk: 11, sectie: 'Overlevingscurves vergelijken' },
  cox: { label: 'Cox-model', hoofdstuk: 11, sectie: 'Regressie voor overlevingsdata: het Cox-model' },
  poisson: { label: 'Poisson-regressie', hoofdstuk: 12, sectie: 'Poisson-regressie met offset' },
  steekproefgrootte: { label: 'Steekproefgrootte berekenen', hoofdstuk: 13, sectie: 'Steekproefgrootte berekenen' },
})

export type Concept = keyof typeof CONCEPTEN
export const CONCEPT_TAGS = Object.keys(CONCEPTEN) as [Concept, ...Concept[]]
export const conceptLabel = (c: string) => CONCEPTEN[c as Concept]?.label ?? c
