// De concepttags uit vragen/FORMAAT.md. FSRS plant per concept (één kaart = één vaardigheid met eindeloze varianten).
// `kop` is de kop (### of ####) in de samenvatting waar het concept uitgelegd wordt.

type Info = { label: string; hoofdstuk: number; kop: string }
const C = <T extends string>(x: Record<T, Info>) => x

export const CONCEPTEN = C({
  'definitie-epi': { label: 'Wat is epidemiologie?', hoofdstuk: 1, kop: 'Waarom bestaat dit vak?' },
  'geschiedenis-snow-farr': { label: 'Snow, Farr en de geschiedenis', hoofdstuk: 1, kop: 'De cholera in Londen: Farr versus Snow' },
  'populaties-vast-dynamisch': { label: 'Vaste en dynamische populaties', hoofdstuk: 1, kop: 'Populatie' },
  determinanten: { label: 'Determinanten', hoofdstuk: 1, kop: 'Determinanten' },
  'endemie-epidemie-pandemie': { label: 'Endemie, epidemie, pandemie', hoofdstuk: 1, kop: 'Ziekte in een populatie: endemie, epidemie, pandemie' },
  preventieniveaus: { label: 'Preventie en screening', hoofdstuk: 1, kop: 'Preventie versus screening' },
  'outcome-exposure-oriented': { label: 'Outcome- of exposure-oriented', hoofdstuk: 1, kop: 'Subdomeinen van de epidemiologie' },
  'life-course': { label: 'Life-course-epidemiologie', hoofdstuk: 1, kop: 'Subdomeinen van de epidemiologie' },
  'ratio-proportie-rate': { label: 'Ratio, proportie en rate', hoofdstuk: 2, kop: 'Ratio, proportie en rate' },
  prevalentie: { label: 'Prevalentie', hoofdstuk: 2, kop: 'Prevalentie: hoeveel zieken zijn er nu?' },
  'cumulatieve-incidentie': { label: 'Cumulatieve incidentie', hoofdstuk: 2, kop: 'Cumulatieve incidentie: een risico' },
  'incidentierate-persoonsjaren': { label: 'Incidentie rate en persoonsjaren', hoofdstuk: 2, kop: 'Incidentie rate: met persoonsjaren in de noemer' },
  'prevalentie-incidentie-duur': { label: 'P ≈ I × D (kraan en bad)', hoofdstuk: 2, kop: 'De kraan en het bad' },
  rr: { label: 'Relatief risico (RR)', hoofdstuk: 2, kop: 'Relatief risico (RR)' },
  or: { label: 'Odds en odds ratio (OR)', hoofdstuk: 2, kop: 'Odds en odds ratio (OR)' },
  '2x2-opbouw': { label: 'De 2×2-tabel lezen', hoofdstuk: 2, kop: 'Groepen vergelijken: de 2×2-tabel' },
  'significantie-bi': { label: 'Significantie en BI', hoofdstuk: 2, kop: 'Wanneer is een resultaat significant?' },
  'associatie-vs-oorzaak': { label: 'Associatie of oorzaak', hoofdstuk: 3, kop: 'Risicofactor versus oorzaak' },
  'hill-sterkte': { label: 'Hill: sterkte', hoofdstuk: 3, kop: '1. Sterkte van de associatie' },
  'hill-consistentie': { label: 'Hill: consistentie', hoofdstuk: 3, kop: '2. Consistentie (reproduceerbaarheid)' },
  'hill-specificiteit': { label: 'Hill: specificiteit', hoofdstuk: 3, kop: '3. Specificiteit' },
  'hill-temporaliteit': { label: 'Hill: temporele relatie', hoofdstuk: 3, kop: '4. Temporele relatie' },
  'hill-gradient': { label: 'Hill: dosis-respons', hoofdstuk: 3, kop: '5. Dosis-responsrelatie (biologische gradiënt)' },
  'hill-plausibiliteit': { label: 'Hill: plausibiliteit', hoofdstuk: 3, kop: '6. Biologische verklaarbaarheid (plausibiliteit)' },
  'hill-coherentie': { label: 'Hill: coherentie', hoofdstuk: 3, kop: '7. Coherentie' },
  'hill-experiment': { label: 'Hill: experiment', hoofdstuk: 3, kop: '8. Experiment of interventie' },
  'hill-analogie': { label: 'Hill: analogie', hoofdstuk: 3, kop: '9. Analogie' },
  'rothman-taartmodel': { label: 'Rothman: taartmodel', hoofdstuk: 3, kop: 'Voldoende oorzaken en componentoorzaken (het taartmodel)' },
  'community-trial': { label: 'Community trial', hoofdstuk: 4, kop: 'De RCT: het experiment' },
  'design-indeling': { label: 'Indeling van designs', hoofdstuk: 4, kop: '1. Experimenteel of observationeel: randomisatie' },
  'rothman-kritiek': { label: 'Rothman: kritiek op criteria', hoofdstuk: 3, kop: 'Bewijs is onmogelijk; criteria zijn hulpmiddelen' },
  ecologisch: { label: 'Ecologische studie', hoofdstuk: 4, kop: 'De ecologische studie' },
  'cross-sectioneel': { label: 'Cross-sectionele studie', hoofdstuk: 4, kop: 'De cross-sectionele studie' },
  'prospectief-cohort': { label: 'Prospectieve cohort', hoofdstuk: 4, kop: 'De cohortstudie' },
  'retrospectief-cohort': { label: 'Retrospectieve cohort', hoofdstuk: 4, kop: 'De retrospectieve cohort' },
  'case-controle': { label: 'Case-controlestudie', hoofdstuk: 4, kop: 'De case-controlestudie' },
  'nested-case-controle': { label: 'Nested case-controle en andere vormen', hoofdstuk: 4, kop: 'Andere vormen' },
  rct: { label: 'RCT', hoofdstuk: 4, kop: 'De RCT: het experiment' },
  'open-gesloten-cohort': { label: 'Open of gesloten cohort', hoofdstuk: 4, kop: 'Gesloten versus open cohort' },
  'design-keuze': { label: 'Welk design kies je?', hoofdstuk: 4, kop: 'Hoe deel je studies in?' },
  'grote-studies': { label: 'Grote studies', hoofdstuk: 4, kop: 'Grote cohorten die je moet kennen' },
  selectiebias: { label: 'Selectiebias', hoofdstuk: 5, kop: 'Selectiebias' },
  'healthy-worker': { label: 'Healthy worker effect', hoofdstuk: 5, kop: 'Vormen van selectiebias' },
  informatiebias: { label: 'Informatiebias', hoofdstuk: 5, kop: 'Informatiebias (observatiebias)' },
  'recall-bias': { label: 'Recall bias', hoofdstuk: 5, kop: 'Informatiebias (observatiebias)' },
  'misclassificatie-nondiff': { label: 'Non-differentiële misclassificatie', hoofdstuk: 5, kop: 'Misclassificatie' },
  'misclassificatie-diff': { label: 'Differentiële misclassificatie', hoofdstuk: 5, kop: 'Misclassificatie' },
  confounding: { label: 'Confounding', hoofdstuk: 5, kop: 'De drie voorwaarden' },
  effectmodificatie: { label: 'Effectmodificatie', hoofdstuk: 5, kop: 'Effectmodificatie' },
  'intermediaire-factor': { label: 'Intermediaire factor', hoofdstuk: 5, kop: 'De drie voorwaarden' },
  'bias-algemeen': { label: 'Bias: een systematische fout', hoofdstuk: 5, kop: 'Bias: een systematische fout' },
  'bias-precisie': { label: 'Bias versus (on)precisie', hoofdstuk: 5, kop: 'Bias is niet hetzelfde als (on)precisie' },
  'bias-richting': { label: 'Richting van de bias', hoofdstuk: 5, kop: 'De richting van de bias' },
  'controle-confounding': { label: 'Confounding controleren', hoofdstuk: 5, kop: 'Hoe controleer je voor confounding?' },
  'artikel-design': { label: 'Artikel: design', hoofdstuk: 6, kop: 'De leesstrategie in tien stappen' },
  'artikel-maat': { label: 'Artikel: juiste maat', hoofdstuk: 6, kop: 'Artikelvragen zoals op het examen' },
  'artikel-bias': { label: 'Artikel: bias', hoofdstuk: 6, kop: 'Bias' },
  'artikel-beperking': { label: 'Artikel: beperking', hoofdstuk: 6, kop: 'Interne en externe validiteit' },
  'artikel-generaliseerbaarheid': { label: 'Artikel: generaliseerbaarheid', hoofdstuk: 6, kop: 'Interne en externe validiteit' },
  'artikel-leesstrategie': { label: 'Artikel: de leesstrategie', hoofdstuk: 6, kop: 'De leesstrategie in tien stappen' },
  'artikel-structuur': { label: 'Artikel: waar vind je wat?', hoofdstuk: 6, kop: 'Waar vind je wat in een artikel?' },
  'artikel-table1': { label: 'Artikel: Table 1', hoofdstuk: 6, kop: 'Table 1: zoek naar patronen' },
  'artikel-validiteit': { label: 'Interne en externe validiteit', hoofdstuk: 6, kop: 'Interne en externe validiteit' },
  'artikel-titel': { label: 'Artikel: passende titel', hoofdstuk: 6, kop: 'Artikelvragen zoals op het examen' },
  ongelijkheden: { label: 'Ongelijkheden', hoofdstuk: 7, kop: 'Ongelijkheden in de wereld' },
  rosling: { label: 'Hans Rosling', hoofdstuk: 7, kop: 'Wereldgezondheid: Hans Rosling' },
  'parc-ngra': { label: 'PARC en NGRA', hoofdstuk: 7, kop: 'PARC: Partnership for the Assessment of Risks from Chemicals' },
  'exposure-assessment': { label: 'Exposure assessment', hoofdstuk: 7, kop: 'Van blootstelling naar dosis: exposure assessment' },
  'wetenschap-beleid': { label: 'Wetenschap en beleid', hoofdstuk: 7, kop: 'De vertaalkloof tussen wetenschap en beleid' },
  'aop-moa-nam': { label: 'MoA, AOP en NAM', hoofdstuk: 7, kop: 'Adverse outcome pathways (AOPs)' },
  databanken: { label: 'Databanken', hoofdstuk: 8, kop: 'Nationale en internationale databanken' },
  'wilson-jungner': { label: 'Wilson en Jungner', hoofdstuk: 8, kop: 'De tien principes van Wilson en Jungner' },
  'se-sp': { label: 'Sensitiviteit en specificiteit', hoofdstuk: 8, kop: 'Sensitiviteit, specificiteit en voorspellende waarden' },
  'ppv-npv-prevalentie': { label: 'PPV, NPV en prevalentie', hoofdstuk: 8, kop: 'De impact van de prevalentie' },
  'lead-time': { label: 'Lead time bias', hoofdstuk: 8, kop: 'Lead time' },
  'length-time': { label: 'Length time bias', hoofdstuk: 8, kop: 'Drie vormen van bias bij de evaluatie' },
  'volunteer-bias': { label: 'Volunteer bias', hoofdstuk: 8, kop: 'Drie vormen van bias bij de evaluatie' },
  'screening-evaluatie': { label: 'Succes van screening meten', hoofdstuk: 8, kop: 'Hoe meet je dan het succes?' },
  'screening-programma-ethiek': { label: 'Screeningsprogramma en ethiek', hoofdstuk: 8, kop: 'Een programma, geen test' },
  'overdiagnose': { label: 'Overdiagnose', hoofdstuk: 8, kop: 'Het voorbeeld van prostaatkanker' },
  'vlaamse-screening': { label: 'Screening in Vlaanderen', hoofdstuk: 8, kop: 'Bevolkingsonderzoek in Vlaanderen' },
})

export type Tag = keyof typeof CONCEPTEN
export const TAGS = Object.keys(CONCEPTEN) as [Tag, ...Tag[]]
export const isTag = (t: string): t is Tag => t in CONCEPTEN
export const tagLabel = (t: string) => CONCEPTEN[t as Tag]?.label ?? t

export const VAARDIGHEDEN = ['design', 'bias', 'hill', 'rekenen', 'grafiek', 'artikel', 'begrip'] as const
export type Vaardigheid = (typeof VAARDIGHEDEN)[number]
export const VAARDIGHEID_LABEL: Record<Vaardigheid, string> = {
  design: 'Design herkennen',
  bias: 'Bias, confounding, effectmodificatie',
  hill: 'Hill en Rothman',
  rekenen: 'Rekenen en maten',
  grafiek: 'Grafiek lezen',
  artikel: 'Artikel ontleden',
  begrip: 'Begrippen en stellingen',
}
/** aandeel op het examen volgens OPDRACHT_OEFENEN.md: bepaalt de volgorde van nieuwe concepten */
export const VAARDIGHEID_GEWICHT: Record<Vaardigheid, number> = { design: 25, bias: 20, rekenen: 15, hill: 13, artikel: 10, grafiek: 7, begrip: 10 }

/** De vaardigheid die bij een concept hoort, als een vraag er zelf geen heeft. */
export function vaardigheidVanTag(t: Tag): Vaardigheid {
  const h = CONCEPTEN[t].hoofdstuk
  if (h === 2 || t === 'se-sp' || t === 'ppv-npv-prevalentie') return 'rekenen'
  if (h === 3) return 'hill'
  if (h === 4 && t !== 'grote-studies') return 'design'
  if (h === 5) return 'bias'
  if (h === 6) return 'artikel'
  if (t === 'lead-time' || t === 'length-time' || t === 'volunteer-bias' || t === 'overdiagnose') return 'bias'
  return 'begrip'
}
