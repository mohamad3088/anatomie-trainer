// De kaart van het examen (uit H0 "Het examen" van de samenvatting): 40 meerkeuzevragen in vier blokken.
// Puur gegevens; de pagina's Grote lijn en Examenkaart tonen ze.

export type ExamenBlok = {
  id: 'theorie' | 'werkzitting' | 'verbakel' | 'tandheelkundig'
  naam: string
  docent: string
  vragen: number
  /** hoofdstukken van de samenvatting (nummers) */
  hoofdstukken: number[]
  hoofdstukTekst: string
  toetst: string
}

export const EXAMEN_TOTAAL = 40

export const EXAMEN_BLOKKEN: ExamenBlok[] = [
  {
    id: 'theorie', naam: 'Theorie biostatistiek', docent: 'prof. Molenberghs', vragen: 18, hoofdstukken: [5, 6, 7, 8, 9, 10], hoofdstukTekst: 'H5–H10',
    toetst: 'De grote principes: steekproef en schatting, betrouwbaarheidsinterval, p-waarde, significant tegenover relevant, kruistabellen, t-toets en lineaire regressie. ANOVA (H10) komt als theorievraag pas in de master, wel bij de oefeningen.',
  },
  {
    id: 'werkzitting', naam: 'Werkzittingen (SPSS)', docent: 'werkzittingen biostatistiek', vragen: 9, hoofdstukken: [13], hoofdstukTekst: 'H13 (met H5–H10)',
    toetst: 'Screenshots van SPSS-tabellen lezen: is iets significant, welke techniek hoort erbij, en waar staan schatting, standaardfout, vrijheidsgraden, p-waarde en BI.',
  },
  {
    id: 'verbakel', naam: 'Klinisch-epidemiologisch deel', docent: 'prof. Verbakel (lessen door dr. Bos)', vragen: 7, hoofdstukken: [11, 12], hoofdstukTekst: 'H11–H12',
    toetst: 'RCT, systematische review en meta-analyse (forest plot), diagnostische studies (sensitiviteit, specificiteit, PPV, NPV) en screening. Meestal "duid de foute stelling aan".',
  },
  {
    id: 'tandheelkundig', naam: 'Tandheelkundig deel', docent: 'prof. Vandamme + prof. Verbeke', vragen: 6, hoofdstukken: [1, 2, 3, 4], hoofdstukTekst: 'H1–H3 + H4',
    toetst: 'Evidence-based tandheelkunde, PICO en PIRT, het juiste design en de piramide van evidentie, bias, impactfactor, en de homeopathietest (wat maakt een experiment betrouwbaar).',
  },
]

export const EXAMEN_REGELS: string[] = [
  '40 meerkeuzevragen met elk 4 opties, waarvan één juist.',
  'Juist +1, blanco 0, fout −1/3 (giscorrectie): kun je één of twee opties zeker schrappen, dan loont antwoorden.',
  'Geen rekenmachine: rekenwerk is hoofdrekenen (bv. een impactfactor of vrijheidsgraden).',
  'Het examen telt voor 90 % van het eindcijfer, het werkje van de bibliotheek voor 10 %.',
  'Software-uitvoer kan deel zijn van een vraag: lezen en interpreteren, niet programmeren.',
]

export const procent = (n: number) => Math.round((1000 * n) / EXAMEN_TOTAAL) / 10
