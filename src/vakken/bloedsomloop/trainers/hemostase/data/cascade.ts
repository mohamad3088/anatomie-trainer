// De hemostase als netwerk in code (H16): primaire hemostase, extrinsieke, intrinsieke en gemeenschappelijke
// pathway, natuurlijke antistolling en fibrinolyse. Elke knoop is een aanklikbare zone in ui/Cascade.tsx en
// draagt zijn rol (voor de benoemde fout) en de sectie waar hij in de samenvatting staat.

export type Groep = 'primair' | 'intrinsiek' | 'extrinsiek' | 'gemeenschappelijk' | 'antistolling' | 'fibrinolyse'

export const GROEPEN: { id: Groep; titel: string; sectie: string }[] = [
  { id: 'primair', titel: 'Primaire hemostase', sectie: 'bl16-primaire-hemostase-de-bloedplaatjesaggregatie' },
  { id: 'intrinsiek', titel: 'Intrinsiek', sectie: 'bl16-de-intrinsieke-pathway' },
  { id: 'gemeenschappelijk', titel: 'Gemeenschappelijk', sectie: 'bl16-de-gemeenschappelijke-pathway-common-pathway' },
  { id: 'extrinsiek', titel: 'Extrinsiek', sectie: 'bl16-de-extrinsieke-pathway' },
  { id: 'antistolling', titel: 'Natuurlijke antistolling', sectie: 'bl16-de-natuurlijke-antistolling' },
  { id: 'fibrinolyse', titel: 'Fibrinolyse', sectie: 'bl16-fibrinolyse' },
]

export type Knoop = {
  id: string
  /** korte naam in de tekening (uniek) */
  label: string
  /** tweede regel in de tekening */
  sub: string
  groep: Groep
  /** wat deze speler doet, voor de uitleg en de benoemde fout */
  rol: string
  sectie: string
  x: number
  y: number
  w: number
  h: number
}

const S = {
  plaatjes: 'bl16-primaire-hemostase-de-bloedplaatjesaggregatie',
  adhesie: 'bl16-2-adhesie-von-willebrandfactor',
  activatie: 'bl16-3-activatie',
  aggregatie: 'bl16-4-aggregatie-gpiib-iiia-en-fibrinogeen',
  common: 'bl16-de-gemeenschappelijke-pathway-common-pathway',
  extr: 'bl16-de-extrinsieke-pathway',
  intr: 'bl16-de-intrinsieke-pathway',
  ampl: 'bl16-amplificatie',
  xiii: 'bl16-factor-xiii-crosslinking',
  principe: 'bl16-het-principe',
  vka: 'bl16-vitamine-k-antagonisten-vka-coumarines',
  anti: 'bl16-de-natuurlijke-antistolling',
  fibr: 'bl16-fibrinolyse',
} as const

/** De knopen. Coördinaten in het viewBox 0 0 440 572 van ui/Cascade.tsx. */
export const KNOPEN: Knoop[] = [
  // primaire hemostase
  { id: 'plaatjes', label: 'Bloedplaatjes', sub: '150 000–400 000/µl', groep: 'primair', rol: 'het aantal bloedplaatjes (de grondstof van de plaatjesplug)', sectie: S.plaatjes, x: 8, y: 30, w: 100, h: 40 },
  { id: 'vwf', label: 'vWF ↔ GPIb', sub: 'adhesie aan collageen', groep: 'primair', rol: 'de von Willebrandfactor: kleeft het plaatje (GPIb-V-IX) aan het subendotheel (adhesie)', sectie: S.adhesie, x: 8, y: 78, w: 100, h: 40 },
  { id: 'cox', label: 'COX → TXA₂', sub: 'activatie', groep: 'primair', rol: 'cyclo-oxygenase in het plaatje, dat tromboxaan A₂ maakt (activatie)', sectie: S.activatie, x: 118, y: 30, w: 100, h: 40 },
  { id: 'p2y12', label: 'ADP → P2Y12', sub: 'activatie', groep: 'primair', rol: 'de ADP-receptor P2Y12 op het plaatje (activatie)', sectie: S.activatie, x: 118, y: 78, w: 100, h: 40 },
  { id: 'gp2b3a', label: 'GPIIb/IIIa', sub: 'fibrinogeenreceptor', groep: 'primair', rol: 'de fibrinogeenreceptor GPIIb/IIIa: fibrinogeen slaat bruggen tussen de plaatjes (aggregatie)', sectie: S.aggregatie, x: 228, y: 30, w: 100, h: 40 },
  { id: 'plug', label: 'Plaatjesplug', sub: 'aggregatie', groep: 'primair', rol: 'de plaatjesplug, het eindpunt van de primaire hemostase', sectie: S.aggregatie, x: 228, y: 78, w: 100, h: 40 },
  // intrinsiek
  { id: 'xii', label: 'XII → XIIa', sub: 'contactactivatie', groep: 'intrinsiek', rol: 'factor XII, geactiveerd door contact met vreemde materialen (start van de intrinsieke pathway, activator in de aPTT)', sectie: S.intr, x: 8, y: 178, w: 100, h: 40 },
  { id: 'xi', label: 'XI → XIa', sub: 'intrinsiek', groep: 'intrinsiek', rol: 'factor XI in de intrinsieke pathway', sectie: S.intr, x: 8, y: 228, w: 100, h: 40 },
  { id: 'ix', label: 'IX → IXa', sub: 'intrinsiek', groep: 'intrinsiek', rol: 'factor IX, die met cofactor VIII factor X activeert', sectie: S.intr, x: 8, y: 278, w: 100, h: 40 },
  { id: 'viii', label: 'VIIIa', sub: 'cofactor van IXa', groep: 'intrinsiek', rol: 'factor VIII, de cofactor van IXa', sectie: S.intr, x: 8, y: 328, w: 100, h: 40 },
  // extrinsiek
  { id: 'tf', label: 'TF + VIIa', sub: 'weefselschade', groep: 'extrinsiek', rol: 'tissue factor met factor VIIa: de start van de extrinsieke pathway (activator in de PT)', sectie: S.extr, x: 332, y: 178, w: 100, h: 40 },
  { id: 'vitk', label: 'Vitamine K', sub: 'VKOR: II, VII, IX, X', groep: 'extrinsiek', rol: 'de vitamine K-cyclus (VKOR) die de GLA-domeinen van II, VII, IX en X (en proteïne C en S) γ-carboxyleert', sectie: S.vka, x: 332, y: 236, w: 100, h: 40 },
  // gemeenschappelijk
  { id: 'x', label: 'X → Xa', sub: 'gemeenschappelijk', groep: 'gemeenschappelijk', rol: 'factor Xa, die protrombine omzet in trombine', sectie: S.common, x: 170, y: 178, w: 100, h: 40 },
  { id: 'va', label: 'Va', sub: 'cofactor', groep: 'gemeenschappelijk', rol: 'factor V, de cofactor van Xa', sectie: S.ampl, x: 276, y: 290, w: 52, h: 34 },
  { id: 'ii', label: 'II → IIa', sub: 'trombine', groep: 'gemeenschappelijk', rol: 'protrombine (II) → trombine (IIa): het sleutelenzym en de krachtigste plaatjesactivator', sectie: S.common, x: 170, y: 236, w: 100, h: 40 },
  { id: 'fibrine', label: 'I → fibrine', sub: 'fibrinogeen', groep: 'gemeenschappelijk', rol: 'fibrinogeen (I), dat door trombine omgezet wordt in fibrinedraden', sectie: S.common, x: 170, y: 294, w: 100, h: 40 },
  { id: 'xiii', label: 'XIIIa', sub: 'crosslinking', groep: 'gemeenschappelijk', rol: 'factor XIII, die de fibrinedraden verknoopt', sectie: S.xiii, x: 170, y: 352, w: 100, h: 40 },
  // natuurlijke antistolling
  { id: 'tfpi', label: 'TFPI', sub: 'remt TF/VIIa/Xa', groep: 'antistolling', rol: 'tissue factor pathway inhibitor, die het complex TF/VIIa/Xa neutraliseert', sectie: S.anti, x: 8, y: 436, w: 130, h: 40 },
  { id: 'at', label: 'Antitrombine', sub: 'remt Xa en IIa', groep: 'antistolling', rol: 'antitrombine, die vooral Xa en trombine neutraliseert (actief op glycosaminoglycanen)', sectie: S.anti, x: 146, y: 436, w: 140, h: 40 },
  { id: 'pc', label: 'Proteïne C + S', sub: 'remt Va en VIIIa', groep: 'antistolling', rol: 'het proteïne C-systeem: trombine op trombomoduline activeert proteïne C, dat met proteïne S Va en VIIIa inactiveert', sectie: S.anti, x: 294, y: 436, w: 138, h: 40 },
  // fibrinolyse
  { id: 'tpa', label: 't-PA (u-PA)', sub: 'plasminogeenactivator', groep: 'fibrinolyse', rol: 'de plasminogeenactivator t-PA (of u-PA), die plasminogeen activeert', sectie: S.fibr, x: 8, y: 518, w: 130, h: 40 },
  { id: 'plasmine', label: 'Plasmine', sub: 'uit plasminogeen', groep: 'fibrinolyse', rol: 'plasmine, dat fibrine in stukken knipt', sectie: S.fibr, x: 146, y: 518, w: 140, h: 40 },
  { id: 'ddimeer', label: 'D-dimeren', sub: 'fibrinefragmenten', groep: 'fibrinolyse', rol: 'de D-dimeren: fragmenten van gecrosslinkt fibrine (een teken van stollingsactivatie)', sectie: S.fibr, x: 294, y: 518, w: 138, h: 40 },
]

export const KNOOP: Record<string, Knoop> = Object.fromEntries(KNOPEN.map((k) => [k.id, k]))

export type Pijl = { van: string; naar: string; soort: 'activeert' | 'cofactor' | 'remt' | 'versterkt' }

/** Pijlen van de tekening (activeert = volle lijn, cofactor/versterkt = stippellijn, remt = rood met dwarsstreep). */
export const PIJLEN: Pijl[] = [
  { van: 'plaatjes', naar: 'vwf', soort: 'activeert' },
  { van: 'vwf', naar: 'cox', soort: 'activeert' },
  { van: 'vwf', naar: 'p2y12', soort: 'activeert' },
  { van: 'cox', naar: 'gp2b3a', soort: 'activeert' },
  { van: 'p2y12', naar: 'gp2b3a', soort: 'activeert' },
  { van: 'gp2b3a', naar: 'plug', soort: 'activeert' },
  { van: 'xii', naar: 'xi', soort: 'activeert' },
  { van: 'xi', naar: 'ix', soort: 'activeert' },
  { van: 'ix', naar: 'x', soort: 'activeert' },
  { van: 'viii', naar: 'ix', soort: 'cofactor' },
  { van: 'tf', naar: 'x', soort: 'activeert' },
  { van: 'va', naar: 'x', soort: 'cofactor' },
  { van: 'x', naar: 'ii', soort: 'activeert' },
  { van: 'ii', naar: 'fibrine', soort: 'activeert' },
  { van: 'fibrine', naar: 'xiii', soort: 'activeert' },
  { van: 'ii', naar: 'plug', soort: 'versterkt' },
  { van: 'vitk', naar: 'ii', soort: 'cofactor' },
  { van: 'tfpi', naar: 'tf', soort: 'remt' },
  { van: 'at', naar: 'x', soort: 'remt' },
  { van: 'pc', naar: 'va', soort: 'remt' },
  { van: 'tpa', naar: 'plasmine', soort: 'activeert' },
  { van: 'plasmine', naar: 'ddimeer', soort: 'activeert' },
]

/** Welke stollingsfactoren elke labotest meet (tabel "De belangrijkste labotesten", bl16-de-stolling-meten). */
export const TEST_MEET = {
  PT: ['tf', 'x', 'va', 'ii', 'fibrine'],
  aPTT: ['xii', 'xi', 'ix', 'viii', 'x', 'va', 'ii', 'fibrine'],
} as const
