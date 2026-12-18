// Binaire fasediagrammen (H3) als polylijnen en gebieden (polygonen), met helpers om af te lezen:
// welk gebied bij (x, T), de samenstelling van de fasen via de verbindingslijn (tie line) en de fracties met de hefboomregel.
// Bron: bronnen/chemie/vragen/DATA_fasediagrammen.json (punten letterlijk; de lijnvormen zijn op de dia's en het
// monitoraatdiagram afgelezen, ± 5–15 °C). Keuzes (gelijkgetrokken punten, γ-breedte Ag–Hg …) staan in gen/struct/KEUZES.md.

export type P = [number, number] // [x (massa-%), T (°C)]

export type Lijn = { naam: string; punten: P[]; soort: 'liquidus' | 'solidus' | 'solvus' | 'horizontaal' | 'grens' }

export type Gebied = {
  id: string
  /** label zoals op de dia: "α + L" */
  label: string
  /** één fase, of twee fasen: [fase aan de linkerkant van de verbindingslijn, fase aan de rechterkant] */
  fasen: string[]
  poly: P[]
  /** plaats van het label in de tekening */
  pos: P
}

export type Voorbeeld = {
  naam: string
  x: number
  T: number
  gebied: string
  /** samenstelling (massa-% van de rechtercomponent) per fase */
  C: Record<string, number>
  /** massafractie per fase */
  W?: Record<string, number>
  bron: string
}

export type Diagram = {
  id: string
  naam: string
  type: 'isomorf' | 'eutectisch' | 'intermetallisch'
  links: string
  rechts: string
  /** "massa-% Ni" */
  xLabel: string
  TMin: number
  TMax: number
  /** naam per fasesymbool */
  fasen: Record<string, string>
  lijnen: Lijn[]
  gebieden: Gebied[]
  eutecticum?: { x: number; T: number; links: string; rechts: string; Clinks: number; Crechts: number }
  peritectica?: { T: number; vorm: string }[]
  punten: { naam: string; x: number; T: number }[]
  voorbeelden: Voorbeeld[]
  bron: string
  sectie: string
  /** kort zinnetje over het type, voor stellingen */
  kenmerk: string
}

const L = 'L'

/** Sluit een polygoon uit stukken polylijn; dubbele opeenvolgende punten vallen weg. */
function poly(...stukken: P[][]): P[] {
  const uit: P[] = []
  for (const s of stukken) for (const p of s) if (!uit.length || uit[uit.length - 1][0] !== p[0] || uit[uit.length - 1][1] !== p[1]) uit.push(p)
  if (uit.length > 1 && uit[0][0] === uit[uit.length - 1][0] && uit[0][1] === uit[uit.length - 1][1]) uit.pop()
  return uit
}
const om = (a: P[]): P[] => [...a].reverse()

// ---------------- Cu–Ni (isomorf) ----------------
const CUNI_LQ: P[] = [[0, 1085], [10, 1145], [20, 1200], [24, 1220], [30, 1243], [31.5, 1250], [35, 1265], [40, 1285], [44, 1300], [50, 1320], [60, 1380], [70, 1410], [80, 1435], [90, 1447], [100, 1453]]
const CUNI_SO: P[] = [[0, 1085], [10, 1120], [20, 1160], [30, 1200], [35, 1220], [40, 1237], [42.5, 1250], [46, 1265], [50, 1280], [55, 1300], [60, 1320], [70, 1360], [75, 1380], [80, 1400], [90, 1430], [100, 1453]]
const CUNI: Diagram = {
  id: 'cu-ni',
  naam: 'Cu–Ni',
  type: 'isomorf',
  links: 'Cu',
  rechts: 'Ni',
  xLabel: 'massa-% Ni',
  TMin: 1000,
  TMax: 1600,
  fasen: { L: 'vloeistof (smelt)', α: 'vaste oplossing van Cu en Ni (FCC)' },
  lijnen: [
    { naam: 'liquidus', soort: 'liquidus', punten: CUNI_LQ },
    { naam: 'solidus', soort: 'solidus', punten: CUNI_SO },
  ],
  gebieden: [
    { id: 'L', label: 'L', fasen: [L], poly: poly(CUNI_LQ, [[100, 1600], [0, 1600]]), pos: [30, 1450] },
    { id: 'aL', label: 'α + L', fasen: [L, 'α'], poly: poly(CUNI_LQ, om(CUNI_SO)), pos: [45, 1290] },
    { id: 'a', label: 'α', fasen: ['α'], poly: poly(CUNI_SO, [[100, 1000], [0, 1000]]), pos: [60, 1150] },
  ],
  punten: [
    { naam: 'smeltpunt Cu', x: 0, T: 1085 },
    { naam: 'smeltpunt Ni', x: 100, T: 1453 },
  ],
  voorbeelden: [
    { naam: 'punt B (dia 31)', x: 35, T: 1250, gebied: 'aL', C: { L: 31.5, α: 42.5 }, W: { L: 0.68, α: 0.32 }, bron: 'H3 › 3.5 Legeringen en fasediagrammen · dia H3_s31' },
    { naam: 'monitoraat oef 1', x: 70, T: 1380, gebied: 'aL', C: { L: 60, α: 75 }, W: { L: 0.333, α: 0.667 }, bron: 'monitoraat hefboomregel en fasediagrammen oef 1' },
  ],
  bron: 'Samenvatting H3, 3.5 Legeringen en fasediagrammen, "Een binair fasediagram lezen: Cu–Ni" (dia H3_s29–s31; monitoraat oef 1)',
  sectie: 'ch3-3-5-legeringen-fasediagrammen',
  kenmerk: 'Cu en Ni lossen in vaste toestand volledig in elkaar op (Hume-Rothery: stralen 0,128/0,125 nm, χ 1,91/1,9, beide FCC): één vaste fase α, geen eutecticum.',
}

/** Spiegel een diagram (x → 100 − x): dezelfde lijnen met de andere component op de as. */
function spiegel(d: Diagram, extra: Partial<Diagram>): Diagram {
  const s = (p: P): P => [Math.round((100 - p[0]) * 1000) / 1000, p[1]]
  return {
    ...d,
    links: d.rechts,
    rechts: d.links,
    lijnen: d.lijnen.map((l) => ({ ...l, punten: l.punten.map(s) })),
    gebieden: d.gebieden.map((g) => ({ ...g, fasen: [...g.fasen].reverse(), poly: g.poly.map(s), pos: s(g.pos) })),
    punten: d.punten.map((p) => ({ ...p, x: 100 - p.x })),
    voorbeelden: [],
    ...extra,
  }
}

// ---------------- Ni–Cu (monitoraat): dezelfde lijnen, massa-% Cu op de as ----------------
const NICU = spiegel(CUNI, {
  id: 'ni-cu',
  naam: 'Ni–Cu',
  xLabel: 'massa-% Cu',
  voorbeelden: [
    { naam: 'monitoraat oef 1 (gespiegeld: 30 % Cu)', x: 30, T: 1380, gebied: 'aL', C: { L: 40, α: 25 }, W: { L: 0.333, α: 0.667 }, bron: 'monitoraat hefboomregel en fasediagrammen oef 1' },
  ],
  bron: 'Monitoraat hefboomregel en fasediagrammen oef 1 (afb. 01–06); zelfde lijnen als Cu–Ni (Samenvatting H3, 3.5)',
})

// ---------------- Pb–Sn (eutectisch) ----------------
const PBSN_LQA: P[] = [[0, 327], [10, 304], [20, 280], [30, 257], [40, 234], [50, 210], [54, 200], [61.9, 183]]
const PBSN_LQB: P[] = [[61.9, 183], [70, 193], [80, 206], [90, 219], [100, 232]]
const PBSN_SOA: P[] = [[0, 327], [5, 290], [10, 250], [15, 212], [17, 200], [18.3, 183]]
const PBSN_SOB: P[] = [[97.8, 183], [99, 210], [100, 232]]
const PBSN_SVA: P[] = [[18.3, 183], [13, 150], [5, 100], [2, 50], [1, 0]]
const PBSN_SVB: P[] = [[97.8, 183], [98, 100], [99, 0]]
const PBSN: Diagram = {
  id: 'pb-sn',
  naam: 'Pb–Sn',
  type: 'eutectisch',
  links: 'Pb',
  rechts: 'Sn',
  xLabel: 'massa-% Sn',
  TMin: 0,
  TMax: 350,
  fasen: { L: 'vloeistof', α: 'Pb-rijke vaste fase (Pb met wat Sn opgelost)', β: 'Sn-rijke vaste fase' },
  lijnen: [
    { naam: 'liquidus', soort: 'liquidus', punten: poly(PBSN_LQA, PBSN_LQB) },
    { naam: 'solidus α', soort: 'solidus', punten: PBSN_SOA },
    { naam: 'solidus β', soort: 'solidus', punten: PBSN_SOB },
    { naam: 'eutectische horizontale', soort: 'horizontaal', punten: [[18.3, 183], [97.8, 183]] },
    { naam: 'solvus α', soort: 'solvus', punten: PBSN_SVA },
    { naam: 'solvus β', soort: 'solvus', punten: PBSN_SVB },
  ],
  gebieden: [
    { id: 'L', label: 'L', fasen: [L], poly: poly(PBSN_LQA, PBSN_LQB.slice(1), [[100, 350], [0, 350]]), pos: [50, 300] },
    { id: 'aL', label: 'α + L', fasen: ['α', L], poly: poly(PBSN_LQA, [[18.3, 183]], om(PBSN_SOA)), pos: [28, 225] },
    { id: 'bL', label: 'β + L', fasen: [L, 'β'], poly: poly(PBSN_LQB, om(PBSN_SOB)), pos: [86, 196] },
    { id: 'a', label: 'α', fasen: ['α'], poly: poly(PBSN_SOA, PBSN_SVA, [[0, 0]]), pos: [5, 200] },
    { id: 'b', label: 'β', fasen: ['β'], poly: poly(PBSN_SOB, [[100, 0]], om(PBSN_SVB)), pos: [99.2, 120] },
    { id: 'ab', label: 'α + β', fasen: ['α', 'β'], poly: poly([[18.3, 183], [97.8, 183]], PBSN_SVB.slice(1), [[1, 0]], om(PBSN_SVA).slice(1)), pos: [50, 90] },
  ],
  eutecticum: { x: 61.9, T: 183, links: 'α', rechts: 'β', Clinks: 18.3, Crechts: 97.8 },
  punten: [
    { naam: 'smeltpunt Pb', x: 0, T: 327 },
    { naam: 'smeltpunt Sn', x: 100, T: 232 },
    { naam: 'eutectisch punt', x: 61.9, T: 183 },
  ],
  voorbeelden: [
    { naam: '50/50 bij 200 °C', x: 50, T: 200, gebied: 'aL', C: { α: 17, L: 54 }, W: { L: 0.89, α: 0.11 }, bron: 'H3 › Rekenvoorbeeld met de hefboomregel (50 wt% Pb / 50 wt% Sn)' },
    { naam: '50/50 bij 100 °C', x: 50, T: 100, gebied: 'ab', C: { α: 5, β: 98 }, W: { α: 0.52, β: 0.48 }, bron: 'H3 › Rekenvoorbeeld met de hefboomregel (50 wt% Pb / 50 wt% Sn)' },
  ],
  bron: 'Samenvatting H3, 3.5 Legeringen en fasediagrammen, "Fasescheiding: het eutectisch fasediagram (Pb–Sn)" (dia H3_s34–s40)',
  sectie: 'ch3-3-5-legeringen-fasediagrammen',
  kenmerk: 'Pb en Sn mengen in vaste toestand maar beperkt (Sn tetragonaal, Pb kubisch): twee vaste fasen α en β, met een eutecticum bij 61,9 % Sn en 183 °C (laagste smeltpunt: soldeer).',
}

// ---------------- Ag–Cu (eutectisch; massa-% Ag, Cu links) ----------------
const AGCU_LQA: P[] = [[0, 1085], [10, 1045], [20, 1000], [30, 955], [40, 915], [50, 870], [55, 850], [60, 830], [71.9, 779]]
const AGCU_LQB: P[] = [[71.9, 779], [80, 830], [90, 895], [100, 962]]
const AGCU_SOA: P[] = [[0, 1085], [3, 980], [6, 880], [7.5, 850], [8, 779]]
const AGCU_SOB: P[] = [[91.2, 779], [95, 860], [100, 962]]
const AGCU_SVA: P[] = [[8, 779], [6, 600], [3, 400], [0, 300]]
const AGCU_SVB: P[] = [[91.2, 779], [94, 600], [98, 400], [100, 300]]
const AGCU: Diagram = {
  id: 'ag-cu',
  naam: 'Ag–Cu',
  type: 'eutectisch',
  links: 'Cu',
  rechts: 'Ag',
  xLabel: 'massa-% Ag',
  TMin: 200,
  TMax: 1200,
  fasen: { L: 'vloeistof', α: 'Cu-rijke vaste fase', β: 'Ag-rijke vaste fase' },
  lijnen: [
    { naam: 'liquidus', soort: 'liquidus', punten: poly(AGCU_LQA, AGCU_LQB) },
    { naam: 'solidus α', soort: 'solidus', punten: AGCU_SOA },
    { naam: 'solidus β', soort: 'solidus', punten: AGCU_SOB },
    { naam: 'eutectische horizontale', soort: 'horizontaal', punten: [[8, 779], [91.2, 779]] },
    { naam: 'solvus α', soort: 'solvus', punten: AGCU_SVA },
    { naam: 'solvus β', soort: 'solvus', punten: AGCU_SVB },
  ],
  gebieden: [
    { id: 'L', label: 'L', fasen: [L], poly: poly(AGCU_LQA, AGCU_LQB.slice(1), [[100, 1200], [0, 1200]]), pos: [50, 1080] },
    { id: 'aL', label: 'α + L', fasen: ['α', L], poly: poly(AGCU_LQA, [[8, 779]], om(AGCU_SOA)), pos: [30, 860] },
    { id: 'bL', label: 'β + L', fasen: [L, 'β'], poly: poly(AGCU_LQB, om(AGCU_SOB)), pos: [86, 815] },
    { id: 'a', label: 'α', fasen: ['α'], poly: poly(AGCU_SOA, AGCU_SVA.slice(1)), pos: [3, 700] },
    { id: 'b', label: 'β', fasen: ['β'], poly: poly(AGCU_SOB, om(AGCU_SVB).slice(0, -1)), pos: [97, 700] },
    { id: 'ab', label: 'α + β', fasen: ['α', 'β'], poly: poly([[8, 779], [91.2, 779]], AGCU_SVB.slice(1), [[100, 200], [0, 200]], om(AGCU_SVA).slice(0, -1)), pos: [50, 500] },
  ],
  eutecticum: { x: 71.9, T: 779, links: 'α', rechts: 'β', Clinks: 8, Crechts: 91.2 },
  punten: [
    { naam: 'smeltpunt Cu', x: 0, T: 1085 },
    { naam: 'smeltpunt Ag', x: 100, T: 962 },
    { naam: 'eutectisch punt', x: 71.9, T: 779 },
  ],
  voorbeelden: [
    { naam: 'monitoraat oef 3: 40 % Ag bij 850 °C', x: 40, T: 850, gebied: 'aL', C: { α: 7.5, L: 55 }, W: { α: 0.316, L: 0.684 }, bron: 'monitoraat hefboomregel en fasediagrammen oef 3' },
  ],
  bron: 'Monitoraat hefboomregel en fasediagrammen oef 3 en 5 (afb. 10–15, 19–22); Samenvatting H3, 3.5 (eutectisch diagram)',
  sectie: 'ch3-3-5-legeringen-fasediagrammen',
  kenmerk: 'Ag en Cu mengen in vaste toestand maar beperkt: twee vaste fasen α (Cu-rijk) en β (Ag-rijk), met een eutecticum bij 71,9 % Ag en 779 °C.',
}

// ---------------- Si–Ge (isomorf; massa-% Si, Ge links) ----------------
const SIGE_LQ: P[] = [[0, 945], [5, 1030], [8, 1100], [10, 1140], [15, 1180], [20, 1205], [30, 1245], [40, 1285], [50, 1315], [60, 1355], [70, 1380], [80, 1395], [90, 1405], [100, 1414]]
const SIGE_SO: P[] = [[0, 945], [10, 1005], [20, 1064], [26, 1100], [30, 1120], [40, 1170], [50, 1210], [60, 1255], [70, 1300], [80, 1340], [90, 1380], [100, 1414]]
const SIGE: Diagram = {
  id: 'si-ge',
  naam: 'Si–Ge',
  type: 'isomorf',
  links: 'Ge',
  rechts: 'Si',
  xLabel: 'massa-% Si',
  TMin: 900,
  TMax: 1450,
  fasen: { L: 'vloeistof', α: 'vaste oplossing van Si en Ge' },
  lijnen: [
    { naam: 'liquidus', soort: 'liquidus', punten: SIGE_LQ },
    { naam: 'solidus', soort: 'solidus', punten: SIGE_SO },
  ],
  gebieden: [
    { id: 'L', label: 'L', fasen: [L], poly: poly(SIGE_LQ, [[100, 1450], [0, 1450]]), pos: [25, 1350] },
    { id: 'aL', label: 'L + α', fasen: [L, 'α'], poly: poly(SIGE_LQ, om(SIGE_SO)), pos: [45, 1250] },
    { id: 'a', label: 'α', fasen: ['α'], poly: poly(SIGE_SO, [[100, 900], [0, 900]]), pos: [65, 1050] },
  ],
  punten: [
    { naam: 'smeltpunt Ge', x: 0, T: 945 },
    { naam: 'smeltpunt Si', x: 100, T: 1414 },
  ],
  voorbeelden: [
    { naam: 'monitoraat oef 2: 20 % Si, 66 % gestold', x: 20, T: 1100, gebied: 'aL', C: { L: 8, α: 26 }, W: { α: 0.66, L: 0.33 }, bron: 'monitoraat hefboomregel en fasediagrammen oef 2' },
  ],
  bron: 'Monitoraat hefboomregel en fasediagrammen oef 2 (afb. 07–09)',
  sectie: 'ch3-3-5-legeringen-fasediagrammen',
  kenmerk: 'Si en Ge vormen in vaste toestand één vaste oplossing α (zoals Cu–Ni): geen eutecticum.',
}

// ---------------- Ag–Hg (intermetallische verbindingen, peritectica; massa-% Hg) ----------------
const HGB = -38.9 // smeltpunt Hg: onderkant van het diagram
const AGHG_LQ: P[] = [[0, 960.5], [10, 900], [20, 840], [30, 770], [40, 700], [50, 630], [60, 580], [65, 560], [70, 520], [80, 470], [90, 420], [95, 380], [98, 330], [99, 280], [100, 150]]
const AGHG_SO: P[] = [[0, 960.5], [10, 880], [20, 800], [30, 700], [40, 560], [45, 450], [50, 330], [52, 280]]
const AGHG_SV: P[] = [[52, 280], [51, 150], [50, 0], [50, HGB]]
const AGHG: Diagram = {
  id: 'ag-hg',
  naam: 'Ag–Hg',
  type: 'intermetallisch',
  links: 'Ag',
  rechts: 'Hg',
  xLabel: 'massa-% Hg',
  TMin: HGB,
  TMax: 1000,
  fasen: { L: 'vloeistof (bij lage T nagenoeg zuiver vloeibaar Hg)', α: 'Ag-rijke vaste oplossing', β: 'Ag₅Hg₄ (β₁ in amalgaam)', γ: 'Ag₄Hg₅ (γ₁ in amalgaam)' },
  lijnen: [
    { naam: 'liquidus', soort: 'liquidus', punten: [...AGHG_LQ, [100, HGB]] },
    { naam: 'solidus α', soort: 'solidus', punten: AGHG_SO },
    { naam: 'solvus α', soort: 'solvus', punten: AGHG_SV },
    { naam: 'peritectische horizontale 280 °C', soort: 'horizontaal', punten: [[52, 280], [99, 280]] },
    { naam: 'β linkergrens', soort: 'grens', punten: [[58, 280], [58, HGB]] },
    { naam: 'β rechtergrens', soort: 'grens', punten: [[61, 280], [61, HGB]] },
    { naam: 'peritectische horizontale ± 150 °C', soort: 'horizontaal', punten: [[61, 150], [100, 150]] },
    { naam: 'γ linkergrens', soort: 'grens', punten: [[69, 150], [69, HGB]] },
    { naam: 'γ rechtergrens', soort: 'grens', punten: [[70, 150], [70, HGB]] },
  ],
  gebieden: [
    { id: 'L', label: 'L', fasen: [L], poly: poly(AGHG_LQ, [[100, 1000], [0, 1000]]), pos: [60, 820] },
    { id: 'aL', label: 'α + L', fasen: ['α', L], poly: poly(AGHG_LQ.slice(0, -1), [[52, 280]], om(AGHG_SO)), pos: [55, 450] },
    { id: 'a', label: 'α', fasen: ['α'], poly: poly(AGHG_SO, AGHG_SV.slice(1), [[0, HGB]]), pos: [18, 300] },
    { id: 'ab', label: 'α + β', fasen: ['α', 'β'], poly: poly([[52, 280], [58, 280], [58, HGB]], om(AGHG_SV).slice(0, -1)), pos: [54.5, 60] },
    { id: 'b', label: 'β', fasen: ['β'], poly: [[58, 280], [61, 280], [61, HGB], [58, HGB]], pos: [59.5, 200] },
    { id: 'bL', label: 'β + L', fasen: ['β', L], poly: [[61, 280], [99, 280], [100, 150], [61, 150]], pos: [80, 215] },
    { id: 'bg', label: 'β + γ', fasen: ['β', 'γ'], poly: [[61, 150], [69, 150], [69, HGB], [61, HGB]], pos: [65, 60] },
    { id: 'g', label: 'γ', fasen: ['γ'], poly: [[69, 150], [70, 150], [70, HGB], [69, HGB]], pos: [69.5, 100] },
    { id: 'gL', label: 'γ + L', fasen: ['γ', L], poly: [[70, 150], [100, 150], [100, HGB], [70, HGB]], pos: [85, 60] },
  ],
  peritectica: [
    { T: 280, vorm: 'α + L → β' },
    { T: 150, vorm: 'β + L → γ' },
  ],
  punten: [
    { naam: 'smeltpunt Ag', x: 0, T: 960.5 },
    { naam: 'smeltpunt Hg', x: 100, T: HGB },
  ],
  voorbeelden: [
    { naam: 'dia 42: Ag/Hg 20/80 bij 0 °C', x: 80, T: 0, gebied: 'gL', C: { γ: 70, L: 100 }, W: { γ: 0.67, L: 0.33 }, bron: 'H3 › Intermetallische verbindingen: het Ag–Hg-diagram · dia H3_s42' },
    { naam: 'monitoraat oef 4: 65 % Hg bij 25 °C (β ± helft)', x: 65, T: 25, gebied: 'bg', C: { β: 61, γ: 69 }, W: { β: 0.5, γ: 0.5 }, bron: 'monitoraat hefboomregel en fasediagrammen oef 4' },
  ],
  bron: 'Samenvatting H3, 3.5 "Intermetallische verbindingen: het Ag–Hg-diagram" (dia H3_s41–s42, H3_s46); monitoraat oef 4',
  sectie: 'ch3-3-5-legeringen-fasediagrammen',
  kenmerk: 'Ag en Hg vormen intermetallische verbindingen β (Ag₅Hg₄, 60 massa-% Hg) en γ (Ag₄Hg₅, 70 massa-% Hg) via peritectische horizontalen: er is geen eutecticum.',
}

// ---------------- Ag–Sn (peritectica, Ag₃Sn, eutecticum aan de tinkant; massa-% Sn) ----------------
const AGSN_LQ: P[] = [[0, 960.5], [5, 920], [10, 860], [15, 790], [20, 724], [25, 640], [30, 560], [35, 500], [40, 490], [50, 480], [60, 450], [70, 420], [80, 380], [88, 330], [93, 290], [96.2, 221], [98, 226], [100, 232]]
const AGSN_SOA: P[] = [[0, 960.5], [5, 880], [9, 790], [11, 724]]
const AGSN_SVA: P[] = [[11, 724], [10, 400], [9, 0]]
const AGSN_BL: P[] = [[13, 724], [12, 400], [12, 0]]
const AGSN_BSO: P[] = [[13, 724], [18, 600], [23, 480]]
const AGSN_BR: P[] = [[23, 480], [22, 200], [21, 0]]
const AGSN: Diagram = {
  id: 'ag-sn',
  naam: 'Ag–Sn',
  type: 'intermetallisch',
  links: 'Ag',
  rechts: 'Sn',
  xLabel: 'massa-% Sn',
  TMin: 0,
  TMax: 1000,
  fasen: { L: 'vloeistof', α: 'Ag-rijke vaste oplossing', β: 'zilverrijke fase met samenstellingsbreedte (geen intermetallische verbinding)', γ: 'Ag₃Sn, intermetallische verbinding (27 massa-% Sn)', Sn: '(nagenoeg) zuiver Sn' },
  lijnen: [
    { naam: 'liquidus', soort: 'liquidus', punten: AGSN_LQ },
    { naam: 'solidus α', soort: 'solidus', punten: AGSN_SOA },
    { naam: 'peritectische horizontale 724 °C', soort: 'horizontaal', punten: [[11, 724], [20, 724]] },
    { naam: 'solvus α', soort: 'solvus', punten: AGSN_SVA },
    { naam: 'β linkergrens', soort: 'grens', punten: AGSN_BL },
    { naam: 'β solidus', soort: 'solidus', punten: AGSN_BSO },
    { naam: 'peritectische horizontale 480 °C', soort: 'horizontaal', punten: [[23, 480], [50, 480]] },
    { naam: 'β rechtergrens', soort: 'grens', punten: AGSN_BR },
    { naam: 'γ = Ag₃Sn', soort: 'grens', punten: [[27, 480], [27, 0]] },
    { naam: 'eutectische horizontale 221 °C', soort: 'horizontaal', punten: [[27, 221], [100, 221]] },
  ],
  gebieden: [
    { id: 'L', label: 'L', fasen: [L], poly: poly(AGSN_LQ, [[100, 1000], [0, 1000]]), pos: [55, 750] },
    { id: 'aL', label: 'α + L', fasen: ['α', L], poly: poly(AGSN_LQ.slice(0, 5), [[11, 724]], om(AGSN_SOA)), pos: [10, 800] },
    { id: 'a', label: 'α', fasen: ['α'], poly: poly(AGSN_SOA, AGSN_SVA.slice(1), [[0, 0]]), pos: [4, 500] },
    { id: 'ab', label: 'α + β', fasen: ['α', 'β'], poly: poly([[11, 724]], AGSN_BL, om(AGSN_SVA).slice(0, -1)), pos: [11, 300] },
    { id: 'b', label: 'β', fasen: ['β'], poly: poly(AGSN_BSO, AGSN_BR.slice(1), om(AGSN_BL).slice(0, -1)), pos: [17, 400] },
    { id: 'bL', label: 'β + L', fasen: ['β', L], poly: poly(AGSN_LQ.slice(4, 10), om(AGSN_BSO)), pos: [26, 560] },
    { id: 'bg', label: 'β + γ', fasen: ['β', 'γ'], poly: poly([[23, 480], [27, 480], [27, 0]], om(AGSN_BR).slice(0, -1)), pos: [24.5, 250] },
    { id: 'gL', label: 'γ + L', fasen: ['γ', L], poly: poly([[27, 480]], AGSN_LQ.slice(9, 16), [[27, 221]]), pos: [55, 330] },
    { id: 'gSn', label: 'γ + Sn', fasen: ['γ', 'Sn'], poly: [[27, 221], [100, 221], [100, 0], [27, 0]], pos: [62, 110] },
    { id: 'SnL', label: 'Sn + L', fasen: [L, 'Sn'], poly: poly(AGSN_LQ.slice(15), [[100, 221]]), pos: [98.5, 245] },
  ],
  eutecticum: { x: 96.2, T: 221, links: 'γ', rechts: 'Sn', Clinks: 27, Crechts: 100 },
  peritectica: [
    { T: 724, vorm: 'α + L → β' },
    { T: 480, vorm: 'β + L → γ (Ag₃Sn)' },
  ],
  punten: [
    { naam: 'smeltpunt Ag', x: 0, T: 960.5 },
    { naam: 'smeltpunt Sn', x: 100, T: 232 },
    { naam: 'eutectisch punt', x: 96.2, T: 221 },
  ],
  voorbeelden: [
    { naam: '50/50 massa-% bij 25 °C', x: 50, T: 25, gebied: 'gSn', C: { γ: 27, Sn: 100 }, W: { γ: 0.68, Sn: 0.32 }, bron: 'monitoraat hefboomregel en fasediagrammen oef 6' },
  ],
  bron: 'Samenvatting H3, 3.6 "Wat leren de binaire diagrammen?" (dia H3_s45); monitoraat oef 6',
  sectie: 'ch3-3-6-chemie-dentaal',
  kenmerk: 'Ag en Sn vormen via twee peritectica (724 °C en 480 °C) de intermetallische verbinding γ = Ag₃Sn (27 massa-% Sn), met een eutecticum dicht bij zuiver Sn (96,2 %, 221 °C).',
}

export const DIAGRAMMEN: Diagram[] = [CUNI, NICU, PBSN, AGCU, SIGE, AGHG, AGSN]
export const DIAGRAM: Record<string, Diagram> = Object.fromEntries(DIAGRAMMEN.map((d) => [d.id, d]))

// ---------------- helpers ----------------

/** Punt in polygoon (ray casting). */
export function inPoly(x: number, T: number, p: P[]): boolean {
  let binnen = false
  for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
    const [xi, yi] = p[i]
    const [xj, yj] = p[j]
    if (yi > T !== yj > T && x < ((xj - xi) * (T - yi)) / (yj - yi) + xi) binnen = !binnen
  }
  return binnen
}

export function gebiedBij(d: Diagram, x: number, T: number): Gebied | null {
  return d.gebieden.find((g) => inPoly(x, T, g.poly)) ?? null
}

/** x-waarden waar de rand van het polygoon de horizontale T snijdt. */
function snijX(p: P[], T: number): number[] {
  const uit: number[] = []
  for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
    const [xi, yi] = p[i]
    const [xj, yj] = p[j]
    if (yi > T !== yj > T) uit.push(xi + ((xj - xi) * (T - yi)) / (yj - yi))
  }
  return uit.sort((a, b) => a - b)
}

export type Verbindingslijn = { gebied: Gebied; links: { fase: string; C: number }; rechts: { fase: string; C: number } }

/** De verbindingslijn door (x, T) in een tweefasengebied; null in een eenfasegebied. */
export function verbindingslijn(d: Diagram, x: number, T: number): Verbindingslijn | null {
  const g = gebiedBij(d, x, T)
  if (!g || g.fasen.length !== 2) return null
  const xs = snijX(g.poly, T)
  const a = Math.max(...xs.filter((v) => v <= x))
  const b = Math.min(...xs.filter((v) => v >= x))
  return { gebied: g, links: { fase: g.fasen[0], C: a }, rechts: { fase: g.fasen[1], C: b } }
}

/** Hefboomregel: fractie van de linker- en rechterfase. W_links = (C_rechts − x)/(C_rechts − C_links). */
export function hefboom(x: number, cLinks: number, cRechts: number): { links: number; rechts: number } {
  const w = (cRechts - x) / (cRechts - cLinks)
  return { links: w, rechts: 1 - w }
}

/** Massafractie per fase bij (x, T). */
export function fracties(d: Diagram, x: number, T: number): Record<string, number> {
  const v = verbindingslijn(d, x, T)
  if (v) {
    const h = hefboom(x, v.links.C, v.rechts.C)
    return { [v.links.fase]: h.links, [v.rechts.fase]: h.rechts }
  }
  const g = gebiedBij(d, x, T)
  return g ? { [g.fasen[0]]: 1 } : {}
}

/** Lineaire interpolatie van T op een polylijn bij x (null buiten het bereik). */
export function lijnT(l: Lijn, x: number): number | null {
  const p = l.punten
  for (let i = 1; i < p.length; i++) {
    const [x0, t0] = p[i - 1]
    const [x1, t1] = p[i]
    if ((x - x0) * (x - x1) <= 0 && x0 !== x1) return t0 + ((t1 - t0) * (x - x0)) / (x1 - x0)
  }
  return null
}

/** De reeks gebieden die je doorloopt als je bij samenstelling x traag afkoelt van TMax tot TMin. */
export function afkoelpad(d: Diagram, x: number, stap = (d.TMax - d.TMin) / 600): { gebied: Gebied; Tvan: number }[] {
  const uit: { gebied: Gebied; Tvan: number }[] = []
  for (let T = d.TMax - 0.5; T > d.TMin + 0.5; T -= stap) {
    const g = gebiedBij(d, x, T)
    if (g && (!uit.length || uit[uit.length - 1].gebied.id !== g.id)) uit.push({ gebied: g, Tvan: T })
  }
  return uit
}

/** Een punt ligt "duidelijk" in een gebied als het ook na een kleine verschuiving in hetzelfde gebied ligt. */
export function duidelijkIn(d: Diagram, x: number, T: number, dx = 2.5, dT?: number): boolean {
  const g = gebiedBij(d, x, T)
  if (!g) return false
  const t = dT ?? (d.TMax - d.TMin) * 0.03
  return [[dx, 0], [-dx, 0], [0, t], [0, -t], [dx, t], [-dx, -t], [dx, -t], [-dx, t]].every(([a, b]) => gebiedBij(d, x + a, T + b)?.id === g.id)
}

/** Linker- en rechterrand van gebied g op de horizontale door (x, T). */
export function randen(g: Gebied, x: number, T: number): [number, number] {
  const xs = snijX(g.poly, T)
  return [Math.max(...xs.filter((v) => v <= x)), Math.min(...xs.filter((v) => v >= x))]
}

/** Het label van een fase zoals in de tekst: "L" → "de vloeistof (L)". */
export function faseTekst(d: Diagram, f: string): string {
  if (f === 'L') return 'de vloeistof (L)'
  if (f === 'Sn') return 'zuiver tin (Sn)'
  return `de ${f}-fase`
}
