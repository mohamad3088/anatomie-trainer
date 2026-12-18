// SPSS-uitvoer (H13 + H7–H10): nagemaakte SPSS-tabellen met willekeurige maar onderling kloppende getallen. Alles
// wordt hier zelf uitgerekend (χ², Fisher via de hypergeometrische verdeling, OR met log-BI, t-toets pooled en Welch,
// regressie, ANOVA met Bonferroni, McNemar binomiaal). Elke uitspraak heeft een regel (`regel`); spss.test.ts leidt
// de waarheid van elke regel opnieuw af uit de AFGEDRUKTE tabellen.
import { dec, generator, geheel, helder, kans, kies, pct, rond, schud, sig, tot, tussen, type Rng } from './basis'
import { binomTwee, fisher, pChi, pF, pT, tKritiek } from './verdeling'
import type { Blok, Generator, OpgaveOptie } from '../types'

export type Kop = { tekst: string; span: number }
export type SpssTabel = { titel: string; boven?: Kop[][]; kop: string[]; rijen: string[][]; voet?: string[] }
export type Uit = { regel: string; t: string; w: boolean; waarom: string; groep?: string }
export type Uitvoer<D> = {
  data: (rng: Rng) => D
  context: (d: D) => string
  tabellen: (d: D) => SpssTabel[]
  uitspraken: (d: D) => Uit[]
  /** stam per vraaggroep */
  groepen: Record<string, string>
  sleutel: (d: D) => string
}
const u = (regel: string, w: boolean, t: string, waar: string, onwaar = waar, groep?: string): Uit => ({ regel, w, t, waarom: w ? waar : onwaar, groep })
const g = (groep: string) => (regel: string, w: boolean, t: string, waar: string, onwaar = waar) => u(regel, w, t, waar, onwaar, groep)
/** "p = 0,123" of "p < 0,001" */
const pis = (p: number) => (p < 0.0005 ? 'p < 0,001' : `p = ${sig(p)}`)
const spanRij = (...x: [string, number][]): Kop[] => x.map(([tekst, span]) => ({ tekst, span }))

// ======================================================================= kruistabel (χ², Fisher, OR)

type KruisContext = { id: string; rij: string; rijen: [string, string]; kol: string; kolommen: [string, string]; klein: boolean; tekst: string }
const KRUIS: KruisContext[] = [
  { id: 'titanic', rij: 'sex', rijen: ['female', 'male'], kol: 'survived', kolommen: ['no', 'yes'], klein: false, tekst: 'Titanic (werkzitting 1): is er een verband tussen geslacht en overleven?' },
  { id: 'wzc', rij: 'SEX', rijen: ['man', 'vrouw'], kol: 'WZC', kolommen: ['wel in WZC', 'niet in WZC'], klein: false, tekst: 'Alzheimer-casus: is er een verband tussen geslacht en verblijf in een woonzorgcentrum (WZC)?' },
  { id: 'fluoride', rij: 'fluoridelak', rijen: ['ja', 'nee'], kol: 'cariës', kolommen: ['nieuwe cariës', 'geen cariës'], klein: false, tekst: 'Kinderen kregen wel of geen fluoridelak; na twee jaar werd nieuwe cariës genoteerd.' },
  { id: 'roken', rij: 'roker', rijen: ['ja', 'nee'], kol: 'parodontitis', kolommen: ['parodontitis', 'geen parodontitis'], klein: false, tekst: 'Is er bij volwassenen een verband tussen roken en parodontitis?' },
  { id: 'implantaat', rij: 'implantaat', rijen: ['nieuw', 'standaard'], kol: 'verlies', kolommen: ['verloren', 'behouden'], klein: true, tekst: 'Pilootstudie: verlies van een nieuw of standaardimplantaat na één jaar.' },
  { id: 'profylaxe', rij: 'antibiotica', rijen: ['profylaxe', 'geen'], kol: 'infectie', kolommen: ['infectie', 'geen infectie'], klein: true, tekst: 'Kleine studie: infectie na een extractie met of zonder antibioticaprofylaxe.' },
]

/** strik = kleine verwachte aantallen waarbij Pearson en Fisher een andere conclusie geven (valstrik) */
export type Kruis = { c: KruisContext; o: [number, number, number, number]; risk: boolean; strik?: boolean }

export function kruisCijfers(o: [number, number, number, number]) {
  const [a, b, c, d] = o
  const n = a + b + c + d
  const r = [a + b, c + d]
  const k = [a + c, b + d]
  const e = [(r[0] * k[0]) / n, (r[0] * k[1]) / n, (r[1] * k[0]) / n, (r[1] * k[1]) / n]
  const x2 = o.reduce((s, x, i) => s + (x - e[i]) ** 2 / e[i], 0)
  const ad = Math.abs(a * d - b * c)
  const cc = ad <= n / 2 ? 0 : (n * (ad - n / 2) ** 2) / (r[0] * r[1] * k[0] * k[1])
  const lr = 2 * o.reduce((s, x, i) => s + (x > 0 ? x * Math.log(x / e[i]) : 0), 0)
  const ll = (x2 * (n - 1)) / n
  const f = fisher(a, b, c, d)
  const or = (a * d) / (b * c)
  const se = Math.sqrt(1 / a + 1 / b + 1 / c + 1 / d)
  const minE = Math.min(...e)
  return { n, r, k, e, x2, px2: pChi(x2, 1), cc, pcc: pChi(cc, 1), lr, plr: pChi(lr, 1), ll, pll: pChi(ll, 1), f, or, lo: Math.exp(Math.log(or) - 1.96 * se), hi: Math.exp(Math.log(or) + 1.96 * se), minE, klein: e.filter((x) => x < 5).length }
}

export const kruistabel: Uitvoer<Kruis> = {
  data: (rng) =>
    tot(
      () => {
        const c = kies(KRUIS, rng)
        // Titanic en de Alzheimer-casus zijn grote datasets: daar nooit kleine aantallen
        const klein = c.klein || (!['titanic', 'wzc'].includes(c.id) && kans(0.2, rng))
        const strik = klein && kans(0.35, rng)
        const r1 = klein ? geheel(6, strik ? 22 : 14, rng) : geheel(40, 400, rng)
        const r2 = klein ? geheel(6, strik ? 22 : 14, rng) : geheel(40, 400, rng)
        const p1 = tussen(0.15, 0.7, rng)
        const p2 = Math.min(0.92, Math.max(0.05, p1 + (kans(0.5, rng) ? tussen(-0.08, 0.08, rng) : (kans(0.5, rng) ? 1 : -1) * tussen(0.15, 0.4, rng))))
        const a = Math.round(r1 * p1)
        const cc = Math.round(r2 * p2)
        return { c, o: [a, r1 - a, cc, r2 - cc] as [number, number, number, number], risk: !strik && kans(0.65, rng), strik }
      },
      (d) => {
        if (d.o.some((x) => x < 1)) return false
        const k = kruisCijfers(d.o)
        if (d.strik) return k.minE < 4.7 && k.px2 < 0.045 && k.f.twee > 0.055 && Math.abs(Math.log(k.or)) > 0.1
        const p = k.minE >= 5 ? k.px2 : k.f.twee
        if (!helder(p) || Math.abs(k.minE - 5) < 0.3) return false
        if (k.minE >= 5 && (!helder(k.f.twee) || k.f.twee < 0.05 !== k.px2 < 0.05)) return false
        if (d.risk && (k.lo < 1 && k.hi > 1) === p < 0.05) return false
        if (d.risk && (Math.abs(k.lo - 1) < 0.03 || Math.abs(k.hi - 1) < 0.03)) return false
        return Math.abs(Math.log(k.or)) > 0.1
      },
    ),
  context: (d) => d.c.tekst,
  sleutel: (d) => `${d.c.id}:${d.o.join('.')}:${d.risk ? 'r' : ''}${d.strik ? 's' : ''}`,
  tabellen: (d) => {
    const k = kruisCijfers(d.o)
    const [a, b, c, dd] = d.o
    const e1 = (x: number) => dec(x, 1)
    const kruis: SpssTabel = {
      titel: `${d.c.rij} * ${d.c.kol} Crosstabulation`,
      boven: [spanRij(['', 2], [d.c.kol, 2], ['', 1])],
      kop: ['', '', d.c.kolommen[0], d.c.kolommen[1], 'Total'],
      rijen: [
        [d.c.rijen[0], 'Count', String(a), String(b), String(k.r[0])],
        ['', 'Expected Count', e1(k.e[0]), e1(k.e[1]), e1(k.r[0])],
        [d.c.rijen[1], 'Count', String(c), String(dd), String(k.r[1])],
        ['', 'Expected Count', e1(k.e[2]), e1(k.e[3]), e1(k.r[1])],
        ['Total', 'Count', String(k.k[0]), String(k.k[1]), String(k.n)],
        ['', 'Expected Count', e1(k.k[0]), e1(k.k[1]), e1(k.n)],
      ],
    }
    const chi: SpssTabel = {
      titel: 'Chi-Square Tests',
      kop: ['', 'Value', 'df', 'Asymptotic Significance (2-sided)', 'Exact Sig. (2-sided)', 'Exact Sig. (1-sided)'],
      rijen: [
        ['Pearson Chi-Square', `${dec(k.x2)}ᵃ`, '1', sig(k.px2), '', ''],
        ['Continuity Correctionᵇ', dec(k.cc), '1', sig(k.pcc), '', ''],
        ['Likelihood Ratio', dec(k.lr), '1', sig(k.plr), '', ''],
        ["Fisher's Exact Test", '', '', '', sig(k.f.twee), sig(k.f.een)],
        ['Linear-by-Linear Association', dec(k.ll), '1', sig(k.pll), '', ''],
        ['N of Valid Cases', String(k.n), '', '', '', ''],
      ],
      voet: [`a. ${k.klein} cells (${dec((k.klein / 4) * 100, 1)}%) have expected count less than 5. The minimum expected count is ${dec(k.minE, 2)}.`, 'b. Computed only for a 2x2 table'],
    }
    const risk: SpssTabel = {
      titel: 'Risk Estimate',
      boven: [spanRij(['', 1], ['', 1], ['95% Confidence Interval', 2])],
      kop: ['', 'Value', 'Lower', 'Upper'],
      rijen: [[`Odds Ratio for ${d.c.rij} (${d.c.rijen[0]} / ${d.c.rijen[1]})`, dec(k.or), dec(k.lo), dec(k.hi)], ['N of Valid Cases', String(k.n), '', '']],
    }
    return d.risk ? [kruis, chi, risk] : [kruis, chi]
  },
  groepen: {
    toets: 'Naar welke rij van de Chi-Square Tests kijk je voor de conclusie?',
    sig: 'Wat besluit je over het verband (α = 0,05)?',
    or: 'Welke uitspraak over de odds ratio is juist?',
    bi: 'Wat is het 95%-betrouwbaarheidsinterval van de odds ratio?',
  },
  uitspraken: (d) => {
    const k = kruisCijfers(d.o)
    const ok = k.minE >= 5
    const p = ok ? k.px2 : k.f.twee
    const rij = ok ? 'Pearson Chi-Square' : "Fisher's Exact Test"
    const [r1, r2] = d.c.rijen
    const ev = d.c.kolommen[0]
    const minObs = Math.min(...d.o)
    const t = g('toets')
    const s = g('sig')
    const uit: Uit[] = [
      t('toets-pearson', ok, 'Pearson Chi-Square, want alle verwachte aantallen zijn minstens 5.', `De voetnoot: het kleinste verwachte aantal is ${dec(k.minE, 2)}.`, `Er zijn verwachte aantallen kleiner dan 5 (minimum ${dec(k.minE, 2)}): dan is de χ²-benadering niet geldig.`),
      t('toets-fisher', !ok, "Fisher's Exact Test, want er zijn verwachte aantallen kleiner dan 5.", `${k.klein} cellen hebben een verwacht aantal < 5: de Fisher-exacte toets.`, `Alle verwachte aantallen zijn ≥ 5 (minimum ${dec(k.minE, 2)}): de gewone Pearson χ² mag.`),
      t('toets-lr', false, 'Likelihood Ratio, want die is het nauwkeurigst.', 'De likelihood-ratiotoets werd in de theorie niet gezien; je leest Pearson (verwacht ≥ 5) of Fisher (verwacht < 5).'),
      t('toets-lin', false, 'Linear-by-Linear Association, want het is een 2 × 2-tabel.', 'Die rij is een toets voor een ordinale trend (niet gezien); voor een 2 × 2-tabel lees je Pearson of Fisher.'),
      s('sig-ja', p < 0.05, `Er is een significant verband: ${pis(p)} (${rij}).`, `${rij}: ${pis(p)} < 0,05.`, `${rij}: ${pis(p)} ≥ 0,05, dus niet significant.`),
      s('sig-nee', p >= 0.05, `Er is geen significant verband: ${pis(p)} (${rij}).`, `${rij}: ${pis(p)} ≥ 0,05.`, `${rij}: ${pis(p)} < 0,05: wel significant.`),
      s('sig-waarde', false, `Er is een significant verband, want de Pearson Chi-Square-waarde (${dec(k.x2)}) is groter dan 0,05.`, 'Je vergelijkt de p-waarde (Sig.) met α, niet de waarde van de toetsstatistiek.'),
      s('sig-bewijs', false, 'Hiermee is bewezen dat er in de populatie geen verband is.', 'Met statistiek bewijs je nooit iets; niet significant = geen evidentie voor een verband.'),
      s('sig-levene', false, 'Je kan pas besluiten als ook de Levene-toets niet significant is.', 'Levene (gelijke varianties) hoort bij de t-toets en ANOVA, niet bij een kruistabel.'),
      u('df1', true, 'De χ²-toets heeft hier (2 − 1)(2 − 1) = 1 vrijheidsgraad.', 'df = (R − 1)(C − 1) = 1 (kolom df).'),
      u('df3', false, 'De χ²-toets heeft hier 2 × 2 − 1 = 3 vrijheidsgraden.', 'df = (R − 1)(C − 1) = 1.'),
      u('waargenomen', false, 'De vuistregel "minstens 5" slaat op de geobserveerde aantallen (Count).', 'De regel gaat over de verwachte aantallen (Expected Count).'),
      u('min', true, `Het kleinste verwachte aantal is ${dec(k.minE, 2)}.`, 'Dat staat in voetnoot a (en in de rijen Expected Count).'),
      u('correctie', true, 'De continuïteitscorrectie maakt de χ²-toets conservatiever: een kleinere waarde en een grotere p.', `Continuity Correction ${dec(k.cc)} tegenover Pearson ${dec(k.x2)}.`),
      u('fisher-altijd', true, 'De Fisher-exacte toets is ook bij grote verwachte aantallen betrouwbaar.', 'Fisher is altijd betrouwbaar; bij grote aantallen is hij enkel rekenintensief.'),
      u('omdraaien', false, 'Draai je rijen en kolommen om, dan verandert de p-waarde.', 'Rijen en kolommen omdraaien verandert de p-waarde niet.'),
      u('mcnemar', false, 'Omdat het een 2 × 2-tabel is, moet je McNemar gebruiken.', 'McNemar is voor gepaarde gegevens (dezelfde personen twee keer); hier zijn de groepen onafhankelijk.'),
      u('pct-rij', true, `In de groep "${r1}" heeft ${pct(d.o[0] / k.r[0], 1)} "${ev}".`, `${d.o[0]} van ${k.r[0]}.`),
    ]
    if (!ok) {
      uit.push(t('toets-cc', false, 'Continuity Correction, want die corrigeert voor kleine verwachte aantallen.', 'Ook de gecorrigeerde χ² blijft een benadering; bij verwachte aantallen < 5 lees je Fisher.'))
      if (minObs >= 5) uit.push(t('toets-geobs', false, 'Pearson Chi-Square, want alle geobserveerde aantallen zijn minstens 5.', 'De vuistregel gaat over de verwachte aantallen, en daarvan is er minstens één < 5.'))
      if ((k.px2 < 0.05) !== (p < 0.05)) uit.push(s('sig-pearson', false, `Er is ${k.px2 < 0.05 ? 'een' : 'geen'} significant verband: ${pis(k.px2)} (Pearson Chi-Square).`, `Bij verwachte aantallen < 5 lees je Fisher (${pis(k.f.twee)}), niet Pearson.`))
    }
    const pTotaal = d.o[0] / k.n
    if (pct(pTotaal, 1) !== pct(d.o[0] / k.r[0], 1)) uit.push(u('pct-totaal', false, `In de groep "${r1}" heeft ${pct(pTotaal, 1)} "${ev}".`, `Je deelde door het totaal (${k.n}) in plaats van door het rijtotaal (${k.r[0]}).`))
    if (d.risk) {
      const o = g('or')
      const bevat = k.lo < 1 && k.hi > 1
      uit.push(
        o('or-juist', true, `De odds op "${ev}" is bij "${r1}" ${dec(k.or)} keer zo groot als bij "${r2}".`, `OR = (${d.o[0]} × ${d.o[3]}) / (${d.o[1]} × ${d.o[2]}) = ${dec(k.or)}.`),
        o('or-omgekeerd', false, `De odds op "${ev}" is bij "${r2}" ${dec(k.or)} keer zo groot als bij "${r1}".`, `Omgekeerd: de OR vergelijkt "${r1}" met "${r2}" (zie de naam van de rij).`),
        o('or-bi-sig', !bevat, 'Het 95%-BI van de odds ratio bevat 1 niet: het verband is significant.', `BI [${dec(k.lo)}; ${dec(k.hi)}].`),
        o('or-bi-nsig', bevat, 'Het 95%-BI van de odds ratio bevat 1: het verband is niet significant.', `BI [${dec(k.lo)}; ${dec(k.hi)}].`),
        o('or-h0', false, 'Onder H₀ (geen verband) is de odds ratio 0.', 'Onder H₀ is de odds ratio 1, niet 0.'),
        o('or-nul', false, 'Het 95%-BI van de odds ratio bevat 0 niet, en daaruit volgt de significantie.', 'Bij een odds ratio is de nulwaarde 1: je kijkt of 1 in het interval ligt.'),
      )
    } else {
      const b = g('bi')
      uit.push(
        b('bi-niet', true, 'Dat staat niet in deze uitvoer (vink Statistics → Risk aan).', 'Zonder de tabel Risk Estimate geeft SPSS geen odds ratio en geen BI.'),
        b('bi-x2', false, `[${dec(Math.max(0, k.x2 - 1.96))}; ${dec(k.x2 + 1.96)}]: de Pearson Chi-Square ± 1,96.`, 'De χ²-waarde is een toetsstatistiek, geen schatting van de odds ratio.'),
        b('bi-p', false, `[${sig(k.px2)}; ${sig(k.f.twee)}]: tussen de p-waarden van Pearson en Fisher.`, 'Dat zijn p-waarden, geen grenzen van een interval.'),
        b('bi-01', false, '[0; 1]: een odds ratio ligt altijd tussen 0 en 1.', 'Een odds ratio kan elke positieve waarde hebben; 1 = geen verband.'),
      )
    }
    return uit
  },
}

// ======================================================================= ongepaarde t-toets (Levene, pooled en Welch)

type TContext = { id: string; y: string; groep: string; groepen: [string, string]; m: number; s: number; d: number; tekst: string }
const TCONTEXT: TContext[] = [
  { id: 'bmi', y: 'BMI', groep: 'geslacht', groepen: ['man', 'vrouw'], m: 25, s: 3.5, d: 2, tekst: 'Dieetstudie (werkzitting 2): verschilt de gemiddelde BMI tussen mannen en vrouwen?' },
  { id: 'inkomen', y: 'INKOMEN', groep: 'SEX', groepen: ['man', 'vrouw'], m: 2200, s: 600, d: 1, tekst: 'Alzheimer-casus: verschilt het gemiddeld inkomen (euro per maand) tussen mannen en vrouwen?' },
  { id: 'plaque', y: 'plaque-index', groep: 'groep', groepen: ['fluoride', 'placebo'], m: 1.6, s: 0.45, d: 3, tekst: 'Verschilt de gemiddelde plaque-index tussen de fluoride- en de placebogroep?' },
  { id: 'speeksel', y: 'speekselvloed (ml/min)', groep: 'roker', groepen: ['ja', 'nee'], m: 1.2, s: 0.35, d: 3, tekst: 'Verschilt de gemiddelde speekselvloed tussen rokers en niet-rokers?' },
  { id: 'adl', y: 'ADL', groep: 'delier', groepen: ['ja', 'nee'], m: 14, s: 4, d: 2, tekst: 'Delirium-studie: verschilt de gemiddelde ADL-score tussen patiënten met en zonder delier?' },
]
export type TTest = { c: TContext; n: [number, number]; m: [number, number]; s: [number, number]; levF: number }

export function tCijfers(d: TTest) {
  const [n1, n2] = d.n
  const [s1, s2] = d.s
  const md = d.m[0] - d.m[1]
  const df = n1 + n2 - 2
  const sp = Math.sqrt(((n1 - 1) * s1 * s1 + (n2 - 1) * s2 * s2) / df)
  const v1 = (s1 * s1) / n1
  const v2 = (s2 * s2) / n2
  const dfW = (v1 + v2) ** 2 / (v1 ** 2 / (n1 - 1) + v2 ** 2 / (n2 - 1))
  const rij = (se: number, df: number) => {
    const t = md / se
    const k = tKritiek(df)
    return { t, df, se, p: pT(t, df), lo: md - k * se, hi: md + k * se }
  }
  return { md, sp, lev: pF(d.levF, 1, df), gelijk: rij(sp * Math.sqrt(1 / n1 + 1 / n2), df), welch: rij(Math.sqrt(v1 + v2), dfW) }
}

export const tOngepaard: Uitvoer<TTest> = {
  data: (rng) =>
    tot(
      () => {
        const c = kies(TCONTEXT, rng)
        const ongelijk = kans(0.35, rng)
        const s1 = c.s * tussen(0.8, 1.2, rng)
        const s2 = ongelijk ? s1 * tussen(1.9, 2.8, rng) : s1 * tussen(0.85, 1.15, rng)
        const n1 = kans(0.3, rng) ? geheel(12, 25, rng) : geheel(30, 150, rng)
        const n2 = kans(0.3, rng) ? geheel(12, 25, rng) : geheel(30, 150, rng)
        const se = Math.sqrt((s1 * s1) / n1 + (s2 * s2) / n2)
        const z = kans(0.5, rng) ? tussen(2.8, 5, rng) : tussen(0.1, 1.4, rng)
        const m2 = c.m * tussen(0.9, 1.1, rng)
        const m1 = m2 + (kans(0.5, rng) ? 1 : -1) * z * se
        return { c, n: [n1, n2] as [number, number], m: [rond(m1, c.d), rond(m2, c.d)] as [number, number], s: [rond(s1, c.d), rond(s2, c.d)] as [number, number], levF: rond(ongelijk ? tussen(7, 25, rng) : tussen(0.01, 1.6, rng), 3) }
      },
      (d) => {
        const k = tCijfers(d)
        return helder(k.lev) && helder(k.gelijk.p) && helder(k.welch.p) && d.m[0] !== d.m[1] && sig(k.gelijk.p) !== sig(k.welch.p)
      },
    ),
  context: (d) => `${d.c.tekst} De normaliteit is in orde.`,
  sleutel: (d) => `${d.c.id}:${d.n.join('.')}:${d.m.join('.')}:${d.s.join('.')}:${d.levF}`,
  tabellen: (d) => {
    const k = tCijfers(d)
    const dd = d.c.d
    const rij = (naam: string, r: typeof k.gelijk, lev: boolean, dfd: number) => [naam, lev ? dec(d.levF) : '', lev ? sig(k.lev) : '', dec(r.t), dec(r.df, dfd), sig(r.p), dec(k.md, dd), dec(r.se, dd + 1), dec(r.lo, dd + 1), dec(r.hi, dd + 1)]
    return [
      { titel: 'Group Statistics', kop: [d.c.groep, 'N', 'Mean', 'Std. Deviation', 'Std. Error Mean'], rijen: d.c.groepen.map((x, i) => [x, String(d.n[i]), dec(d.m[i], dd), dec(d.s[i], dd), dec(d.s[i] / Math.sqrt(d.n[i]), dd + 1)]) },
      {
        titel: 'Independent Samples Test',
        boven: [spanRij(['', 1], ["Levene's Test for Equality of Variances", 2], ['t-test for Equality of Means', 7]), spanRij(['', 8], ['95% Confidence Interval of the Difference', 2])],
        kop: [d.c.y, 'F', 'Sig.', 't', 'df', 'Sig. (2-tailed)', 'Mean Difference', 'Std. Error Difference', 'Lower', 'Upper'],
        rijen: [rij('Equal variances assumed', k.gelijk, true, 0), rij('Equal variances not assumed', k.welch, false, 3)],
      },
    ]
  },
  groepen: {
    rij: 'Welke rij van de Independent Samples Test lees je, en waarom?',
    p: 'Welke p-waarde is het resultaat van de t-toets (het verschil in gemiddelden)?',
    bi: 'Wat is het 95%-betrouwbaarheidsinterval voor het verschil in gemiddelden?',
    sig: 'Wat besluit je (α = 0,05)?',
  },
  uitspraken: (d) => {
    const k = tCijfers(d)
    const gelijk = k.lev >= 0.05
    const r = gelijk ? k.gelijk : k.welch
    const ander = gelijk ? k.welch : k.gelijk
    const naam = gelijk ? 'Equal variances assumed' : 'Equal variances not assumed'
    const andereNaam = gelijk ? 'Equal variances not assumed' : 'Equal variances assumed'
    const dd = d.c.d + 1
    const bi = (lo: number, hi: number) => `[${dec(lo, dd)}; ${dec(hi, dd)}]`
    const [g1, g2] = d.c.groepen
    const R = g('rij')
    const P = g('p')
    const B = g('bi')
    const S = g('sig')
    const uit: Uit[] = [
      R('rij-gelijk', gelijk, 'Equal variances assumed: de Levene-toets is niet significant.', `Levene ${pis(k.lev)} ≥ 0,05.`, `Levene ${pis(k.lev)} < 0,05: de varianties verschillen, lees "Equal variances not assumed".`),
      R('rij-ongelijk', !gelijk, 'Equal variances not assumed: de Levene-toets is significant.', `Levene ${pis(k.lev)} < 0,05.`, `Levene ${pis(k.lev)} ≥ 0,05: lees "Equal variances assumed".`),
      R('rij-kleinste', false, `${andereNaam}: je kiest de rij met de kleinste p-waarde.`, 'De keuze van de rij hangt enkel af van Levene, nooit van welke p-waarde het mooist uitkomt.'),
      R('rij-beide', false, 'Beide rijen: je neemt het gemiddelde van de twee p-waarden.', 'Je leest één rij, gekozen met de Levene-toets.'),
      R('rij-sw', false, `${andereNaam}: dat hangt af van de Shapiro-Wilk-toets.`, 'Shapiro-Wilk gaat over normaliteit; de rij kies je met Levene (gelijke varianties).'),
      P('p-juist', true, `${sig(r.p)}: Sig. (2-tailed) in de rij "${naam}".`, `Levene ${pis(k.lev)}: rij "${naam}".`),
      P('p-ander', false, `${sig(ander.p)}: Sig. (2-tailed) in de rij "${andereNaam}".`, `Levene ${pis(k.lev)}: je moet de rij "${naam}" lezen.`),
      P('p-levene', false, `${sig(k.lev)}: de Sig. van de Levene-toets.`, 'Dat is de p-waarde van Levene (gelijke varianties), niet die van het verschil in gemiddelden.'),
      P('p-t', false, `${dec(Math.abs(r.t))}: de t-waarde.`, 't is de toetsstatistiek, geen p-waarde.'),
      B('bi-juist', true, bi(r.lo, r.hi), `De kolommen Lower en Upper in de rij "${naam}".`),
      B('bi-sd', false, bi(k.md - 1.96 * k.sp, k.md + 1.96 * k.sp), 'Je gebruikte de (gepoolde) standaardafwijking in plaats van de standaardfout van het verschil.'),
      B('bi-se', false, bi(k.md - r.se, k.md + r.se), 'Dat is ± 1 standaardfout; voor 95 % is het ongeveer ± 2 standaardfouten (en SPSS geeft het interval zelf).'),
      B('bi-niet', false, 'Dat kan je niet berekenen uit deze uitvoer.', 'Het staat er gewoon: de kolommen Lower en Upper (95% Confidence Interval of the Difference).'),
      S('sig-ja', r.p < 0.05, `De gemiddelden verschillen significant (${pis(r.p)}).`, `Rij "${naam}": ${pis(r.p)} < 0,05.`, `Rij "${naam}": ${pis(r.p)} ≥ 0,05.`),
      S('sig-nee', r.p >= 0.05, `Er is geen significant verschil in gemiddelden (${pis(r.p)}).`, `Rij "${naam}": ${pis(r.p)} ≥ 0,05.`, `Rij "${naam}": ${pis(r.p)} < 0,05.`),
      S('sig-levene', false, 'De gemiddelden verschillen significant, want de Levene-toets is significant.', 'Levene vergelijkt de varianties, niet de gemiddelden.'),
      S('sig-bewijs', false, 'De twee populatiegemiddelden zijn hiermee bewezen gelijk.', 'Niet verwerpen is nooit een bewijs van gelijkheid (daarvoor bestaat een equivalentietoets).'),
      u('df', true, `Bij gelijke varianties is df = n₁ + n₂ − 2 = ${d.n[0] + d.n[1] - 2}.`, 'df = N − 2.'),
      u('levene-h0', true, 'De nulhypothese van de Levene-toets is dat de varianties in beide groepen gelijk zijn.', 'H₀: σ²_a = σ²_b.'),
      u('levene-gem', false, 'De Levene-toets vergelijkt de twee gemiddelden.', 'Levene vergelijkt de varianties.'),
      u('hoger', d.m[0] > d.m[1], `In de steekproef is het gemiddelde bij "${g1}" hoger dan bij "${g2}".`, `${dec(d.m[0], d.c.d)} tegenover ${dec(d.m[1], d.c.d)}.`),
      u('md', true, `De Mean Difference is het gemiddelde bij "${g1}" min het gemiddelde bij "${g2}".`, `${dec(d.m[0], d.c.d)} − ${dec(d.m[1], d.c.d)} = ${dec(k.md, d.c.d)}.`),
      u('bi99', true, 'Een 99%-BI voor het verschil zou breder zijn dan het 95%-BI.', 'Een hoger betrouwbaarheidsniveau geeft een breder interval.'),
      u('t-sd', false, 't is het verschil in gemiddelden gedeeld door de standaardafwijking van de metingen.', 't = verschil / standaardfout van het verschil (signaal / ruis).'),
    ]
    if (bi(ander.lo, ander.hi) !== bi(r.lo, r.hi)) uit.push(B('bi-ander', false, bi(ander.lo, ander.hi), `Dat is het interval uit de rij "${andereNaam}"; Levene ${pis(k.lev)} wijst naar "${naam}".`))
    return uit
  },
}

// ======================================================================= gepaarde t-toets

type PContext = { id: string; y: string; a: string; b: string; m: number; s: number; verschil: number; d: number; tekst: string }
const PCONTEXT: PContext[] = [
  { id: 'captopril', y: 'systolische bloeddruk', a: 'sbp_voor', b: 'sbp_na', m: 176, s: 20, verschil: 15, d: 2, tekst: 'Captopril (werkzitting 2): de systolische bloeddruk werd vóór en na de behandeling gemeten bij dezelfde patiënten.' },
  { id: 'dieet', y: 'gewicht (kg)', a: 'gewicht_voor', b: 'gewicht_na', m: 84, s: 12, verschil: 3, d: 2, tekst: 'Dieetstudie: het gewicht werd vóór en na het dieet gemeten bij dezelfde deelnemers.' },
  { id: 'plaque', y: 'plaque-index', a: 'plaque_voor', b: 'plaque_na', m: 1.8, s: 0.5, verschil: 0.3, d: 3, tekst: 'Plaque-index vóór en na twee weken mondspoelmiddel bij dezelfde studenten.' },
  { id: 'cdrsb', y: 'CDR-SB', a: 'CDRSB0', b: 'CDRSB6', m: 7, s: 3, verschil: -3, d: 2, tekst: 'Alzheimer-casus: de CDR-SB-score op baseline (CDRSB0) en na zes jaar (CDRSB6) bij dezelfde patiënten.' },
  { id: 'pijn', y: 'pijnscore (VAS)', a: 'pijn_voor', b: 'pijn_na', m: 6, s: 1.8, verschil: 1.5, d: 2, tekst: 'Pijnscore (VAS 0–10) vóór en na een wortelkanaalbehandeling bij dezelfde patiënten.' },
]
export type Paar = { c: PContext; n: number; m1: number; s: [number, number]; r: number; md: number; sw: number | null }

export function paarCijfers(d: Paar) {
  const sd = Math.sqrt(d.s[0] ** 2 + d.s[1] ** 2 - 2 * d.r * d.s[0] * d.s[1])
  const se = sd / Math.sqrt(d.n)
  const t = d.md / se
  const k = tKritiek(d.n - 1)
  const tr = d.r * Math.sqrt((d.n - 2) / (1 - d.r * d.r))
  return { sd, se, t, p: pT(t, d.n - 1), lo: d.md - k * se, hi: d.md + k * se, pr: pT(tr, d.n - 2) }
}

export const tGepaard: Uitvoer<Paar> = {
  data: (rng) =>
    tot(
      () => {
        const c = kies(PCONTEXT, rng)
        const r = rond(kans(0.85, rng) ? tussen(0.35, 0.9, rng) : tussen(-0.4, 0.15, rng), 3)
        const s1 = rond(c.s * tussen(0.8, 1.2, rng), c.d)
        const s2 = rond(s1 * tussen(0.85, 1.15, rng), c.d)
        const n = kans(0.4, rng) ? geheel(12, 25, rng) : geheel(35, 120, rng)
        const sd = Math.sqrt(s1 * s1 + s2 * s2 - 2 * r * s1 * s2)
        const z = kans(0.6, rng) ? tussen(2.8, 6, rng) : tussen(0.1, 1.4, rng)
        const md = rond(Math.sign(c.verschil) * (kans(0.85, rng) ? 1 : -1) * z * (sd / Math.sqrt(n)), c.d)
        return { c, n, m1: rond(c.m * tussen(0.9, 1.1, rng), c.d), s: [s1, s2] as [number, number], r, md, sw: kans(0.5, rng) ? rond(kans(0.6, rng) ? tussen(0.12, 0.9, rng) : tussen(0.001, 0.02, rng), 3) : null }
      },
      (d) => helder(paarCijfers(d).p) && d.md !== 0 && Math.abs(d.r) > 0.05,
    ),
  context: (d) => d.c.tekst,
  sleutel: (d) => `${d.c.id}:${d.n}:${d.md}:${d.r}:${d.s.join('.')}:${d.sw ?? ''}`,
  tabellen: (d) => {
    const k = paarCijfers(d)
    const dd = d.c.d
    const paar = `${d.c.a} - ${d.c.b}`
    const uit: SpssTabel[] = [
      { titel: 'Paired Samples Statistics', kop: ['Pair 1', 'Mean', 'N', 'Std. Deviation', 'Std. Error Mean'], rijen: [[d.c.a, dec(d.m1, dd), String(d.n), dec(d.s[0], dd), dec(d.s[0] / Math.sqrt(d.n), dd + 1)], [d.c.b, dec(d.m1 - d.md, dd), String(d.n), dec(d.s[1], dd), dec(d.s[1] / Math.sqrt(d.n), dd + 1)]] },
      { titel: 'Paired Samples Correlations', kop: ['Pair 1', 'N', 'Correlation', 'Sig.'], rijen: [[`${d.c.a} & ${d.c.b}`, String(d.n), dec(d.r), sig(k.pr)]] },
      {
        titel: 'Paired Samples Test',
        boven: [spanRij(['', 1], ['Paired Differences', 5], ['', 3]), spanRij(['', 4], ['95% Confidence Interval of the Difference', 2], ['', 3])],
        kop: ['Pair 1', 'Mean', 'Std. Deviation', 'Std. Error Mean', 'Lower', 'Upper', 't', 'df', 'Sig. (2-tailed)'],
        rijen: [[paar, dec(d.md, dd), dec(k.sd, dd + 1), dec(k.se, dd + 1), dec(k.lo, dd + 1), dec(k.hi, dd + 1), dec(k.t), String(d.n - 1), sig(k.p)]],
      },
    ]
    if (d.sw !== null)
      uit.unshift({ titel: 'Tests of Normality', boven: [spanRij(['', 1], ['Shapiro-Wilk', 3])], kop: ['', 'Statistic', 'df', 'Sig.'], rijen: [[`verschil (${paar})`, dec(d.sw >= 0.05 ? 0.95 + d.sw * 0.04 : 0.83 + d.sw * 3, 3), String(d.n), sig(d.sw)]] })
    return uit
  },
  groepen: {
    sig: 'Wat besluit je over het gemiddelde verschil (α = 0,05)?',
    bi: 'Wat is het 95%-betrouwbaarheidsinterval voor het gemiddelde verschil?',
  },
  uitspraken: (d) => {
    const k = paarCijfers(d)
    const dd = d.c.d + 1
    const bi = (lo: number, hi: number) => `[${dec(lo, dd)}; ${dec(hi, dd)}]`
    const S = g('sig')
    const B = g('bi')
    const pos = d.r > 0
    const uit: Uit[] = [
      S('sig-ja', k.p < 0.05, `Het gemiddelde verschil is significant verschillend van 0 (${pis(k.p)}).`, `Sig. (2-tailed) = ${sig(k.p)} < 0,05.`, `Sig. (2-tailed) = ${sig(k.p)} ≥ 0,05.`),
      S('sig-nee', k.p >= 0.05, `Er is geen significant verschil tussen ${d.c.a} en ${d.c.b} (${pis(k.p)}).`, `Sig. (2-tailed) = ${sig(k.p)} ≥ 0,05.`, `Sig. (2-tailed) = ${sig(k.p)} < 0,05.`),
      S('sig-corr', false, `Het verschil is ${k.pr < 0.05 ? '' : 'niet '}significant, want dat zegt de Sig. van de Paired Samples Correlations (${sig(k.pr)}).`, 'De correlatie zegt hoe sterk beide metingen samenhangen; het verschil toets je in de Paired Samples Test.'),
      S('sig-levene', false, 'Je kan pas besluiten nadat de Levene-toets gelijke varianties van beide metingen bevestigt.', 'Een gepaarde t-toets werkt met één reeks verschillen: Levene hoort er niet bij.'),
      B('bi-juist', true, bi(k.lo, k.hi), 'De kolommen Lower en Upper van de Paired Samples Test.'),
      B('bi-se', false, bi(d.md - k.se, d.md + k.se), 'Dat is ± 1 standaardfout, geen 95 %-interval.'),
      B('bi-sd', false, bi(d.md - 1.96 * k.sd, d.md + 1.96 * k.sd), 'Je gebruikte de standaardafwijking van de verschillen in plaats van de standaardfout.'),
      B('bi-niet', false, 'Dat kan je niet berekenen uit deze uitvoer.', 'Het staat er: Lower en Upper in de Paired Samples Test.'),
      u('df', true, `Het aantal vrijheidsgraden is het aantal paren min 1: ${d.n - 1}.`, 'df = N − 1 (N = aantal paren).'),
      u('df-fout', false, `Het aantal vrijheidsgraden is ${2 * d.n - 2}, want er zijn ${2 * d.n} metingen.`, 'Je toetst de verschillen per persoon: df = aantal paren − 1.'),
      u('preciezer', pos, 'Door de correlatie tussen beide metingen is het verschil preciezer geschat dan bij twee onafhankelijke groepen.', pos ? 'Positieve correlatie: de variantie van het verschil wordt kleiner (− 2σ₁₂).' : 'De correlatie is negatief: dan wordt de variantie van het verschil juist groter.'),
      u('daling', d.md > 0, `In de steekproef ligt het gemiddelde van ${d.c.b} lager dan dat van ${d.c.a}.`, `Mean (${d.c.a} − ${d.c.b}) = ${dec(d.md, d.c.d)}.`),
      u('levene', false, 'Voor deze toets moet je eerst met Levene gelijke varianties van beide metingen nagaan.', 'Bij een gepaarde t-toets is er maar één reeks getallen (de verschillen).'),
      u('sw-verschil', true, 'De normaliteit controleer je op het verschil, met één Shapiro-Wilk-toets.', 'Assumptie van de gepaarde t-toets: normaliteit van het verschil.'),
      u('corr-effect', false, 'De correlatie in de tweede tabel toont of de behandeling een effect heeft.', 'De correlatie zegt hoe sterk beide metingen samenhangen; het effect staat in de Paired Samples Test.'),
    ]
    if (d.sw !== null) {
      const groot = d.n > 30
      uit.push(
        u('sw-ok', d.sw >= 0.05, 'De Shapiro-Wilk-toets op het verschil is niet significant: de normaliteit wordt niet verworpen.', `Sig. = ${sig(d.sw)}.`),
        u('mag', d.sw >= 0.05 || groot, 'Je mag deze gepaarde t-toets interpreteren.', d.sw >= 0.05 ? 'Normaliteit van het verschil wordt niet verworpen.' : `Niet normaal, maar ${d.n} paren (> 30): de centrale limietstelling helpt.`, `Niet normaal en maar ${d.n} paren: de centrale limietstelling helpt niet.`),
      )
    }
    return uit
  },
}

// ======================================================================= assumpties: Shapiro-Wilk en Levene

export type Aannames = { c: TContext; gepaard: boolean; n: [number, number]; sw: number[]; ks: number[]; levF: number }
const stat = (p: number) => (p >= 0.05 ? 0.95 + Math.min(p, 0.99) * 0.04 : 0.82 + p * 2.5)

export const aannames: Uitvoer<Aannames> = {
  data: (rng) =>
    tot(
      () => {
        const c = kies(TCONTEXT, rng)
        const gepaard = kans(0.3, rng)
        const klein = kans(0.5, rng)
        const nn = () => (klein ? geheel(10, 25, rng) : geheel(35, 300, rng))
        const n: [number, number] = [nn(), nn()]
        const p = () => rond(kans(0.55, rng) ? tussen(0.12, 0.95, rng) : kans(0.5, rng) ? tussen(0.0001, 0.0004, rng) : tussen(0.002, 0.02, rng), 4)
        const sw = gepaard ? [p()] : [p(), p()]
        return { c, gepaard, n, sw, ks: sw.map((x) => rond(Math.min(0.2, x * tussen(0.8, 1.6, rng)), 3)), levF: rond(kans(0.6, rng) ? tussen(0.02, 1.4, rng) : tussen(7, 22, rng), 3) }
      },
      (d) => helder(pF(d.levF, 1, d.n[0] + d.n[1] - 2)),
    ),
  context: (d) => (d.gepaard ? `Je wil met een gepaarde t-toets nagaan of de ${d.c.y} vóór en na een behandeling verschilt (${d.n[0]} patiënten). Je controleert eerst de assumpties.` : `${d.c.tekst} Vóór de ongepaarde t-toets controleer je de assumpties.`),
  sleutel: (d) => `${d.c.id}:${d.gepaard ? 'p' : 'o'}:${d.n.join('.')}:${d.sw.join('.')}:${d.levF}`,
  tabellen: (d) => {
    const rijen = d.gepaard ? [['verschil (na − voor)', 0]] : d.c.groepen.map((x, i) => [`${d.c.y}: ${x}`, i])
    const normaal: SpssTabel = {
      titel: 'Tests of Normality',
      boven: [spanRij(['', 1], ['Kolmogorov-Smirnovᵃ', 3], ['Shapiro-Wilk', 3])],
      kop: ['', 'Statistic', 'df', 'Sig.', 'Statistic', 'df', 'Sig.'],
      rijen: rijen.map(([naam, i]) => {
        const j = i as number
        return [naam as string, dec(0.05 + (1 - stat(d.ks[j])) * 1.3, 3), String(d.n[j]), d.ks[j] >= 0.2 ? '0,200*' : sig(d.ks[j]), dec(stat(d.sw[j]), 3), String(d.n[j]), sig(d.sw[j])]
      }),
      voet: ['*. This is a lower bound of the true significance.', 'a. Lilliefors Significance Correction'],
    }
    if (d.gepaard) return [normaal]
    const df2 = d.n[0] + d.n[1] - 2
    return [normaal, { titel: 'Test of Homogeneity of Variance', kop: ['', 'Levene Statistic', 'df1', 'df2', 'Sig.'], rijen: [[`${d.c.y}: Based on Mean`, dec(d.levF), '1', String(df2), sig(pF(d.levF, 1, df2))]] }]
  },
  groepen: {
    normaal: 'Is aan de normaliteitsassumptie voldaan?',
    mag: 'Mag je de t-toets hier gebruiken?',
    levene: 'Wat besluit je uit de Levene-toets?',
  },
  uitspraken: (d) => {
    const normaal = d.sw.every((p) => p >= 0.05)
    const groot = d.gepaard ? d.n[0] > 30 : d.n[0] > 30 && d.n[1] > 30
    const waar = d.gepaard ? 'op het verschil' : 'in elke groep'
    const grootte = d.gepaard ? `${d.n[0]} paren` : `${d.n[0]} en ${d.n[1]} per groep`
    const N = g('normaal')
    const M = g('mag')
    const swTekst = d.sw.map(sig).join(' en ')
    const uit: Uit[] = [
      N('norm-ja', normaal, `Ja: Shapiro-Wilk is ${waar} niet significant (p ≥ 0,05).`, `Shapiro-Wilk: ${swTekst}.`),
      N('norm-nee', !normaal, `Nee: Shapiro-Wilk is ${d.gepaard ? 'op het verschil' : 'in minstens één groep'} significant (p < 0,05).`, `Shapiro-Wilk: ${swTekst}.`),
      N('norm-klein', false, 'Ja, want kleine p-waarden bij Shapiro-Wilk zijn evidentie voor normaliteit.', 'Een kleine p is evidentie tegen H₀ "normaal verdeeld".'),
      N('norm-h0', false, 'Dat volgt uit de H₀ van Shapiro-Wilk: "de gegevens zijn niet normaal verdeeld".', 'H₀ van Shapiro-Wilk is net dat de variabele wél normaal verdeeld is.'),
      N('norm-levene', false, 'Dat kan je pas zeggen na de Levene-toets.', 'Normaliteit controleer je met Shapiro-Wilk; Levene gaat over gelijke varianties.'),
      M('mag-norm', normaal, 'Ja: de normaliteit wordt niet verworpen.', `Shapiro-Wilk: ${swTekst}.`),
      M('mag-clt', !normaal && groot, 'Ja: Shapiro-Wilk is significant, maar met meer dan 30 per groep geldt de centrale limietstelling.', `${grootte}: de gemiddelden zijn bij benadering normaal verdeeld.`, normaal ? 'De normaliteit wordt niet eens verworpen.' : `Met ${grootte} mag je niet op de centrale limietstelling rekenen (vuistregel: meer dan 30).`),
      M('mag-nee', !normaal && !groot, 'Nee: niet normaal en te kleine groepen; zoek een alternatief (transformatie of niet-parametrische toets).', `Shapiro-Wilk significant en maar ${grootte}.`, normaal ? 'De normaliteit wordt niet verworpen.' : `Met ${grootte} redt de centrale limietstelling het.`),
      M('mag-nooit', false, 'Nee: zodra Shapiro-Wilk significant is, mag een t-toets nooit.', 'Bij een grote steekproef (> 30 per groep) mag het wel, dankzij de centrale limietstelling.'),
      u('sw-h0', true, 'De nulhypothese van Shapiro-Wilk is dat de variabele normaal verdeeld is.', 'H₀: normaal verdeeld (in die groep).'),
      u('sw-h0-omgekeerd', false, 'De nulhypothese van Shapiro-Wilk is dat de variabele niet normaal verdeeld is.', 'H₀ is net "normaal verdeeld".'),
      u('hopen', true, 'Bij een toets op een assumptie hoop je op een niet-significant resultaat.', 'H₀ is daar "de assumptie klopt".'),
      u('ks', false, 'Voor de normaliteit lees je in de werkzitting de kolommen Kolmogorov-Smirnov.', 'In de werkzitting lees je Shapiro-Wilk.'),
      d.gepaard
        ? u('aantal', true, 'Bij de gepaarde t-toets doe je één Shapiro-Wilk-toets, op het verschil.', 'Assumptie: normaliteit van het verschil.')
        : u('aantal', true, 'Bij de ongepaarde t-toets doe je twee Shapiro-Wilk-toetsen, één per groep.', 'Assumptie: normaliteit in beide groepen.'),
      d.gepaard
        ? u('aantal-fout', false, 'Bij de gepaarde t-toets doe je twee Shapiro-Wilk-toetsen: één op de voormeting en één op de nameting.', 'Je controleert enkel het verschil.')
        : u('aantal-fout', false, 'Bij de ongepaarde t-toets doe je één Shapiro-Wilk-toets op alle gegevens samen.', 'De normaliteit moet in elke groep apart gelden.'),
    ]
    if (!d.gepaard) {
      const lev = pF(d.levF, 1, d.n[0] + d.n[1] - 2)
      const L = g('levene')
      uit.push(
        L('lev-gelijk', lev >= 0.05, 'Geen evidentie tegen gelijke varianties: lees in de t-toets de rij "Equal variances assumed".', `Levene ${pis(lev)} ≥ 0,05.`, `Levene ${pis(lev)} < 0,05.`),
        L('lev-ongelijk', lev < 0.05, 'De varianties verschillen: lees in de t-toets de rij "Equal variances not assumed".', `Levene ${pis(lev)} < 0,05.`, `Levene ${pis(lev)} ≥ 0,05.`),
        L('lev-gem', false, 'De gemiddelden van beide groepen verschillen significant.', 'Levene gaat over de varianties, niet over de gemiddelden.'),
        L('lev-norm', false, 'De gegevens zijn in beide groepen normaal verdeeld.', 'Normaliteit lees je af in Shapiro-Wilk, niet in Levene.'),
        M('mag-levene', false, 'Ja, want de Levene-toets is niet significant.', 'Levene zegt niets over normaliteit.'),
      )
    }
    return uit
  },
}

// ======================================================================= lineaire regressie

type RContext = { id: string; x: string; y: string; eenheid: string; yEenheid: string; mx: number; sx: number; my: number; se: number; teken: 1 | -1; d: number; tekst: string }
const RCONTEXT: RContext[] = [
  { id: 'adl-opname', x: 'ADLTOT1', y: 'OPNDUUR', eenheid: 'punt ADLTOT1', yEenheid: 'dagen opnameduur', mx: 12, sx: 5, my: 14, se: 5, teken: 1, d: 3, tekst: 'Delirium-studie (werkzitting 3): kan de ADLTOT1-score de opnameduur (dagen) voorspellen?' },
  { id: 'mmse-adl', x: 'MMSE', y: 'ADL', eenheid: 'punt MMSE', yEenheid: 'punten ADL', mx: 20, sx: 6, my: 17, se: 2.5, teken: -1, d: 3, tekst: 'Delirium-studie: lineaire regressie van de ADL-score op de MMSE-score.' },
  { id: 'lengte', x: 'lengte (cm)', y: 'gewicht (kg)', eenheid: 'cm lengte', yEenheid: 'kg', mx: 172, sx: 9, my: 74, se: 8, teken: 1, d: 3, tekst: 'Dieetstudie: is er vóór het dieet een verband tussen lengte en gewicht?' },
  { id: 'leeftijd-cdr', x: 'LEEFTD', y: 'CDRSB0', eenheid: 'jaar leeftijd', yEenheid: 'punten CDR-SB', mx: 76, sx: 7, my: 6, se: 2.5, teken: 1, d: 3, tekst: 'Alzheimer-casus: hangt de CDR-SB-score op baseline samen met de leeftijd?' },
  { id: 'poetsen', x: 'poetsminuten per dag', y: 'plaque-index', eenheid: 'minuut poetsen per dag', yEenheid: 'punten plaque-index', mx: 2.5, sx: 1, my: 1.5, se: 0.4, teken: -1, d: 3, tekst: 'Neemt de plaque-index af naarmate jongeren langer poetsen?' },
  { id: 'pocket', x: 'leeftijd (jaar)', y: 'pocketdiepte (mm)', eenheid: 'jaar leeftijd', yEenheid: 'mm pocketdiepte', mx: 50, sx: 12, my: 3.2, se: 0.8, teken: 1, d: 4, tekst: 'Is er bij volwassen patiënten een lineair verband tussen leeftijd en pocketdiepte?' },
]
export type Reg = { c: RContext; n: number; xm: number; sx: number; ym: number; b1: number; se: number; ci: boolean }

export function regCijfers(d: Reg) {
  const sxx = (d.n - 1) * d.sx * d.sx
  const ssr = d.b1 * d.b1 * sxx
  const sse = (d.n - 2) * d.se * d.se
  const r2 = ssr / (ssr + sse)
  const se1 = d.se / Math.sqrt(sxx)
  const b0 = d.ym - d.b1 * d.xm
  const se0 = d.se * Math.sqrt(1 / d.n + (d.xm * d.xm) / sxx)
  const df = d.n - 2
  const k = tKritiek(df)
  const t1 = d.b1 / se1
  const t0 = b0 / se0
  return { sxx, ssr, sse, r2, r: Math.sqrt(r2), adj: 1 - ((1 - r2) * (d.n - 1)) / df, se1, b0, se0, df, t1, t0, p1: pT(t1, df), p0: pT(t0, df), f: (ssr / 1) / (sse / df), lo1: d.b1 - k * se1, hi1: d.b1 + k * se1, lo0: b0 - k * se0, hi0: b0 + k * se0 }
}

export const regressie: Uitvoer<Reg> = {
  data: (rng) =>
    tot(
      () => {
        const c = kies(RCONTEXT, rng)
        const n = geheel(4, 40, rng) * 5
        const sx = c.sx * tussen(0.8, 1.2, rng)
        const se = c.se * tussen(0.8, 1.2, rng)
        const z = kans(0.6, rng) ? tussen(3, 9, rng) : tussen(0.1, 1.4, rng)
        const se1 = se / (sx * Math.sqrt(n - 1))
        return { c, n, xm: rond(c.mx * tussen(0.95, 1.05, rng), 2), sx: rond(sx, 3), ym: rond(c.my * tussen(0.9, 1.1, rng), 2), b1: rond(c.teken * z * se1, c.d), se: rond(se, 3), ci: kans(0.5, rng) }
      },
      (d) => {
        const k = regCijfers(d)
        return helder(k.p1) && d.b1 !== 0 && dec(k.r2, 3) !== '0,000' && Math.abs(k.b0) > 0.01
      },
    ),
  context: (d) => `${d.c.tekst} (n = ${d.n})`,
  sleutel: (d) => `${d.c.id}:${d.n}:${d.b1}:${d.se}:${d.sx}:${d.ci ? 'ci' : ''}`,
  tabellen: (d) => {
    const k = regCijfers(d)
    const dd = d.c.d
    const coef: SpssTabel = {
      titel: 'Coefficientsᵃ',
      boven: [d.ci ? spanRij(['', 1], ['Unstandardized Coefficients', 2], ['Standardized Coefficients', 1], ['', 2], ['95,0% Confidence Interval for B', 2]) : spanRij(['', 1], ['Unstandardized Coefficients', 2], ['Standardized Coefficients', 1], ['', 2])],
      kop: ['Model', 'B', 'Std. Error', 'Beta', 't', 'Sig.', ...(d.ci ? ['Lower Bound', 'Upper Bound'] : [])],
      rijen: [
        ['(Constant)', dec(k.b0, dd), dec(k.se0, dd), '', dec(k.t0), sig(k.p0), ...(d.ci ? [dec(k.lo0, dd), dec(k.hi0, dd)] : [])],
        [d.c.x, dec(d.b1, dd), dec(k.se1, dd), dec(Math.sign(d.b1) * k.r), dec(k.t1), sig(k.p1), ...(d.ci ? [dec(k.lo1, dd), dec(k.hi1, dd)] : [])],
      ],
      voet: [`a. Dependent Variable: ${d.c.y}`],
    }
    return [
      { titel: 'Model Summary', kop: ['Model', 'R', 'R Square', 'Adjusted R Square', 'Std. Error of the Estimate'], rijen: [['1', `${dec(k.r)}ᵃ`, dec(k.r2), dec(k.adj), dec(d.se, 3)]], voet: [`a. Predictors: (Constant), ${d.c.x}`] },
      {
        titel: 'ANOVAᵃ',
        kop: ['Model', 'Sum of Squares', 'df', 'Mean Square', 'F', 'Sig.'],
        rijen: [['Regression', dec(k.ssr), '1', dec(k.ssr), dec(k.f), `${sig(k.p1)}ᵇ`], ['Residual', dec(k.sse), String(k.df), dec(k.sse / k.df), '', ''], ['Total', dec(k.ssr + k.sse), String(d.n - 1), '', '', '']],
        voet: [`a. Dependent Variable: ${d.c.y}`, `b. Predictors: (Constant), ${d.c.x}`],
      },
      coef,
    ]
  },
  groepen: {
    helling: 'Hoe interpreteer je de coëfficiënt B van de predictor?',
    sig: 'Is er een significant lineair verband (α = 0,05)?',
    r2: 'Wat betekent de R Square?',
    bi: 'Wat is het 95%-betrouwbaarheidsinterval voor de helling?',
  },
  uitspraken: (d) => {
    const k = regCijfers(d)
    const dd = d.c.d
    const b = dec(d.b1, dd)
    const H = g('helling')
    const S = g('sig')
    const R = g('r2')
    const B = g('bi')
    const bi = (lo: number, hi: number) => `[${dec(lo, dd)}; ${dec(hi, dd)}]`
    const uit: Uit[] = [
      H('hel-juist', true, `Twee personen die 1 ${d.c.eenheid} verschillen, verschillen naar verwachting ${b} ${d.c.yEenheid}.`, 'B is het verwachte verschil in Y tussen twee personen die 1 eenheid in X verschillen.'),
      H('hel-binnen', false, `Als de ${d.c.x} van één patiënt met 1 eenheid stijgt, verandert zijn ${d.c.y} met ${b}.`, 'Je mag geen longitudinale conclusie trekken uit een cross-sectionele regressie: het gaat over een verschil tussen personen.'),
      H('hel-een', false, `Twee personen die 1 ${d.c.eenheid} verschillen, verschillen naar verwachting 1 eenheid in ${d.c.y}.`, `Het verwachte verschil is B = ${b}, niet 1.`),
      H('hel-cst', false, `Twee personen die 1 ${d.c.eenheid} verschillen, verschillen naar verwachting ${dec(k.b0, dd)} ${d.c.yEenheid}.`, 'Dat is de constante (intercept), niet de helling.'),
      S('sig-ja', k.p1 < 0.05, `Ja: de Sig. van ${d.c.x} in Coefficients is ${sig(k.p1)}.`, `${pis(k.p1)} < 0,05: H₀ β₁ = 0 verworpen.`, `${pis(k.p1)} ≥ 0,05: niet significant.`),
      S('sig-nee', k.p1 >= 0.05, `Nee: de Sig. van ${d.c.x} in Coefficients is ${sig(k.p1)}.`, `${pis(k.p1)} ≥ 0,05.`, `${pis(k.p1)} < 0,05: wel significant.`),
      S('sig-cst', false, `Dat lees je af in de rij (Constant): ${pis(k.p0)}.`, 'De constante toetst β₀ = 0; het verband zit in de helling β₁ (de rij van de predictor).'),
      S('sig-klein', false, `Nee, want B = ${b} is te klein om significant te zijn.`, 'De grootte van een coëfficiënt zegt niets over significantie (hangt ook af van de eenheden); kijk naar SE, t of Sig.'),
      R('r2-juist', true, `${d.c.x} verklaart ${pct(k.r2, 1)} van de variabiliteit in ${d.c.y}.`, `R² = SSR/SSTO = ${dec(k.r2)}.`),
      R('r2-sig', false, 'R² zegt of het verband significant is.', 'R² is een maat voor de relevantie; de p-waarde voor de significantie.'),
      R('r2-n', false, 'R² wordt vanzelf groter als je de steekproef groter maakt.', 'De steekproefgrootte beïnvloedt de significantie, niet zozeer R².'),
      R('r2-kans', false, `De kans dat het verband toeval is, is ${pct(1 - k.r2, 1)}.`, 'R² is geen kans; de p-waarde vind je bij Sig.'),
      u('f-t', true, `In enkelvoudige regressie is F gelijk aan t² van ${d.c.x}.`, `${dec(k.t1)}² ≈ ${dec(k.f)}.`),
      u('p-gelijk', true, `De Sig. van de F-toets in de ANOVA-tabel is dezelfde als die van ${d.c.x} in Coefficients.`, 'Met één predictor toetsen beide H₀: β₁ = 0.'),
      u('df-res', true, `De residuele vrijheidsgraden zijn n − 2 = ${k.df}.`, 'df Residual = N − 2 bij één predictor.'),
      u('positief', false, 'Lineaire regressie veronderstelt dat alle waarden positief zijn.', 'De assumpties zijn lineariteit, (normaliteit), constante variantie en onafhankelijkheid; positief hoort er niet bij.'),
      u('corr', true, `De correlatie tussen ${d.c.x} en ${d.c.y} is ${dec(Math.sign(d.b1) * k.r)}.`, 'In enkelvoudige regressie is R² = r²; het teken volgt de helling (Beta).'),
      u('corr-fout', false, `De correlatie tussen ${d.c.x} en ${d.c.y} is ${dec(-Math.sign(d.b1) * k.r)}.`, 'Het teken van de correlatie volgt de helling.'),
      u('laag-r2', true, 'Een zeer significante helling kan samengaan met een lage R².', 'Met een grote steekproef wordt alles significant, maar daarmee nog niet relevant.'),
    ]
    if (pct(k.r, 1) !== pct(k.r2, 1)) uit.push(R('r2-r', false, `${d.c.x} verklaart ${pct(k.r, 1)} van de variabiliteit in ${d.c.y}.`, 'Dat is R, niet R²: de verklaarde fractie is R Square.'))
    if (d.ci) {
      uit.push(
        B('bi-juist', true, bi(k.lo1, k.hi1), `Lower en Upper Bound in de rij ${d.c.x}.`),
        B('bi-cst', false, bi(k.lo0, k.hi0), 'Dat is het interval van de constante, niet van de helling.'),
        B('bi-se', false, bi(d.b1 - k.se1, d.b1 + k.se1), 'Dat is B ± 1 standaardfout, geen 95 %-interval.'),
        B('bi-niet', false, 'Dat kan je niet berekenen uit deze uitvoer.', 'Het staat in de kolommen 95,0% Confidence Interval for B.'),
      )
    } else {
      uit.push(
        B('bi-2se', true, `Ongeveer ${bi(d.b1 - 2 * k.se1, d.b1 + 2 * k.se1)}: B ± 2 × Std. Error.`, 'Schatting ± 2 × standaardfout (de vuistregel uit H5).'),
        B('bi-se', false, bi(d.b1 - k.se1, d.b1 + k.se1), 'Dat is B ± 1 standaardfout, geen 95 %-interval.'),
        B('bi-est', false, `${bi(d.b1 - 2 * d.se, d.b1 + 2 * d.se)}: B ± 2 × Std. Error of the Estimate.`, 'De Std. Error of the Estimate is de spreiding van de residuen, niet de standaardfout van B.'),
        B('bi-niet2', false, 'Dat kan je niet berekenen uit deze uitvoer.', 'Je kan het benaderen: B ± 2 × de standaardfout van B.'),
      )
    }
    return uit
  },
}

// ======================================================================= 1-weg-ANOVA met Bonferroni

type AContext = { id: string; y: string; factor: string; namen: string[]; m: number; s: number; d: number; tekst: string }
const ACONTEXT: AContext[] = [
  { id: 'inkomen', y: 'INKOMEN', factor: 'EDU', namen: ['lager', 'secundair', 'hoger kort', 'universitair'], m: 2200, s: 500, d: 1, tekst: 'Alzheimer-casus (werkzitting 3): verschilt het gemiddeld inkomen tussen de opleidingsniveaus?' },
  { id: 'opname', y: 'OPNDUUR', factor: 'OPLEID', namen: ['lager', 'secundair', 'hoger'], m: 14, s: 5, d: 2, tekst: 'Delirium-studie: verschilt de gemiddelde opnameduur tussen de opleidingsniveaus?' },
  { id: 'adl', y: 'ADL', factor: 'WOON', namen: ['alleenstaand', 'partner/familie', 'RH/RCH'], m: 15, s: 3.5, d: 2, tekst: 'Delirium-studie: verschilt de gemiddelde ADL-score tussen de woonsituaties?' },
  { id: 'tandpasta', y: 'plaque', factor: 'tandpasta', namen: ['A', 'B', 'C'], m: 1.5, s: 0.4, d: 3, tekst: "Drie tandpasta's: verschilt de gemiddelde plaque-index na een maand?" },
]
export type Anova = { c: AContext; n: number[]; m: number[]; s: number[]; levF: number }

export function anovaCijfers(d: Anova) {
  const k = d.m.length
  const N = d.n.reduce((a, b) => a + b, 0)
  const M = d.m.reduce((s, m, i) => s + m * d.n[i], 0) / N
  const ssb = d.m.reduce((s, m, i) => s + d.n[i] * (m - M) ** 2, 0)
  const ssw = d.s.reduce((s, x, i) => s + (d.n[i] - 1) * x * x, 0)
  const df1 = k - 1
  const df2 = N - k
  const msw = ssw / df2
  const f = ssb / df1 / msw
  const paren = k * (k - 1) / 2
  const tk = tKritiek(df2, 0.05 / paren)
  const vgl: { i: number; j: number; md: number; se: number; p: number; lo: number; hi: number }[] = []
  for (let i = 0; i < k; i++)
    for (let j = 0; j < k; j++) {
      if (i === j) continue
      const se = Math.sqrt(msw * (1 / d.n[i] + 1 / d.n[j]))
      const md = d.m[i] - d.m[j]
      vgl.push({ i, j, md, se, p: Math.min(1, pT(md / se, df2) * paren), lo: md - tk * se, hi: md + tk * se })
    }
  return { k, N, ssb, ssw, df1, df2, msb: ssb / df1, msw, f, p: pF(f, df1, df2), lev: pF(d.levF, df1, df2), vgl }
}

export const anova: Uitvoer<Anova> = {
  data: (rng) =>
    tot(
      () => {
        const c = kies(ACONTEXT, rng)
        const k = c.namen.length
        const gelijkN = kans(0.5, rng)
        const n0 = geheel(8, 40, rng)
        const n = c.namen.map(() => (gelijkN ? n0 : geheel(8, 40, rng)))
        const effect = kans(0.65, rng) ? tussen(0.6, 1.3, rng) : tussen(0, 0.25, rng)
        const volg = schud(c.namen.map((_, i) => i), rng)
        const m = volg.map((i) => rond(c.m + (i - (k - 1) / 2) * effect * c.s * (kans(0.5, rng) ? 1 : 0.4) + tussen(-0.05, 0.05, rng) * c.s, c.d))
        const s = c.namen.map(() => rond(c.s * tussen(0.8, 1.25, rng), c.d))
        return { c, n, m, s, levF: rond(kans(0.7, rng) ? tussen(0.05, 1.5, rng) : tussen(4, 12, rng), 3) }
      },
      (d) => {
        const a = anovaCijfers(d)
        return helder(a.p) && helder(a.lev) && a.vgl.every((v) => helder(v.p)) && new Set(d.m).size === d.m.length
      },
    ),
  context: (d) => d.c.tekst,
  sleutel: (d) => `${d.c.id}:${d.n.join('.')}:${d.m.join('.')}:${d.s.join('.')}`,
  tabellen: (d) => {
    const a = anovaCijfers(d)
    const dd = d.c.d
    return [
      { titel: 'Descriptives', kop: [d.c.y, 'N', 'Mean', 'Std. Deviation', 'Std. Error'], rijen: [...d.c.namen.map((x, i) => [x, String(d.n[i]), dec(d.m[i], dd), dec(d.s[i], dd), dec(d.s[i] / Math.sqrt(d.n[i]), dd + 1)]), ['Total', String(a.N), dec(d.m.reduce((s, m, i) => s + m * d.n[i], 0) / a.N, dd), '', '']] },
      { titel: 'Test of Homogeneity of Variances', kop: [d.c.y, 'Levene Statistic', 'df1', 'df2', 'Sig.'], rijen: [['Based on Mean', dec(d.levF), String(a.df1), String(a.df2), sig(a.lev)]] },
      { titel: 'ANOVA', kop: [d.c.y, 'Sum of Squares', 'df', 'Mean Square', 'F', 'Sig.'], rijen: [['Between Groups', dec(a.ssb), String(a.df1), dec(a.msb), dec(a.f), sig(a.p)], ['Within Groups', dec(a.ssw), String(a.df2), dec(a.msw), '', ''], ['Total', dec(a.ssb + a.ssw), String(a.N - 1), '', '', '']] },
      {
        titel: `Multiple Comparisons (Dependent Variable: ${d.c.y}, Bonferroni)`,
        boven: [spanRij(['', 5], ['95% Confidence Interval', 2])],
        kop: [`(I) ${d.c.factor}`, `(J) ${d.c.factor}`, 'Mean Difference (I-J)', 'Std. Error', 'Sig.', 'Lower Bound', 'Upper Bound'],
        rijen: a.vgl.map((v) => [d.c.namen[v.i], d.c.namen[v.j], `${dec(v.md, dd + 1)}${v.p < 0.05 ? '*' : ''}`, dec(v.se, dd + 1), sig(v.p), dec(v.lo, dd + 1), dec(v.hi, dd + 1)]),
        voet: ['*. The mean difference is significant at the 0,05 level.'],
      },
    ]
  },
  groepen: {
    f: 'Wat besluit je uit de ANOVA-tabel (α = 0,05)?',
    paren: 'Welke groepen verschillen significant volgens de Multiple Comparisons (Bonferroni)?',
    df: 'Hoeveel vrijheidsgraden heeft de F-toets (tussen en binnen de groepen)?',
  },
  uitspraken: (d) => {
    const a = anovaCijfers(d)
    const F = g('f')
    const P = g('paren')
    const D = g('df')
    const paar = (i: number, j: number) => `${d.c.namen[Math.min(i, j)]} en ${d.c.namen[Math.max(i, j)]}`
    const alle: [number, number][] = []
    for (let i = 0; i < a.k; i++) for (let j = i + 1; j < a.k; j++) alle.push([i, j])
    const pv = (i: number, j: number) => a.vgl.find((v) => v.i === i && v.j === j)!.p
    const juist = alle.filter(([i, j]) => pv(i, j) < 0.05)
    const setTekst = (s: [number, number][]) => (s.length === 0 ? 'Geen enkel paar groepen.' : s.length === alle.length ? 'Alle paren groepen.' : `Enkel: ${s.map(([i, j]) => paar(i, j)).join('; ')}.`)
    const uit: Uit[] = [
      F('f-ja', a.p < 0.05, `Minstens twee groepsgemiddelden verschillen significant (F = ${dec(a.f)}, ${pis(a.p)}).`, `Sig. = ${sig(a.p)} < 0,05.`, `Sig. = ${sig(a.p)} ≥ 0,05.`),
      F('f-nee', a.p >= 0.05, `Er is geen evidentie dat de groepsgemiddelden verschillen (${pis(a.p)}).`, `Sig. = ${sig(a.p)} ≥ 0,05.`, `Sig. = ${sig(a.p)} < 0,05.`),
      F('f-alle', false, 'Alle groepsgemiddelden verschillen onderling.', 'Een significante F zegt enkel dat minstens twee groepen verschillen, niet welke.'),
      F('f-welke', false, 'De F-toets toont welke groepen van elkaar verschillen.', 'Daarvoor kijk je naar de paarsgewijze vergelijkingen met correctie (Multiple Comparisons).'),
      P('paren-juist', true, setTekst(juist), `In Multiple Comparisons hebben enkel deze paren Sig. < 0,05 (met een sterretje).`),
      D('df-juist', true, `${a.df1} en ${a.df2}`, `Tussen: r − 1 = ${a.k} − 1; binnen: N − r = ${a.N} − ${a.k}.`),
      D('df-rN', false, `${a.k} en ${a.N}`, 'Je vergat de vrijheidsgraden te verminderen: r − 1 en N − r.'),
      D('df-totaal', false, `${a.df1} en ${a.N - 1}`, `${a.N - 1} = N − 1 is de totale df; binnen de groepen is het N − r = ${a.df2}.`),
      D('df-N', false, `${a.df1} en ${a.N}`, `Binnen de groepen is het N − r = ${a.N} − ${a.k}, niet N.`),
      u('f-def', true, 'F is de Mean Square tussen de groepen gedeeld door de Mean Square binnen de groepen.', `${dec(a.msb)} / ${dec(a.msw)} = ${dec(a.f)}.`),
      u('f-ss', false, 'F is de Sum of Squares tussen de groepen gedeeld door de Sum of Squares binnen de groepen.', 'Je deelt de Mean Squares (SS / df), niet de SS.'),
      u('h0', true, 'H₀ van de F-toets: alle populatiegemiddelden zijn gelijk.', 'H₀: μ₁ = μ₂ = … = μ_r.'),
      u('levene', a.lev < 0.05, 'De Levene-toets verwerpt de gelijkheid van de varianties (α = 0,05).', `Levene Sig. = ${sig(a.lev)}.`),
      u('ttoetsen', true, 'Alle paren apart met gewone t-toetsen vergelijken zou de kans op minstens één type I-fout verhogen.', 'Meervoudig toetsen; daarom ANOVA en een correctie (Bonferroni).'),
      u('r2', true, `De groepen verklaren ${pct(a.ssb / (a.ssb + a.ssw), 1)} van de variabiliteit (SS between / SS total).`, `${dec(a.ssb)} / ${dec(a.ssb + a.ssw)}.`),
    ]
    // foute verzamelingen: één paar meer of minder, enkel het grootste verschil, alles, niets
    const sleutel = (s: [number, number][]) => s.map(([i, j]) => `${i}${j}`).sort().join(',')
    const gezien = new Set([sleutel(juist)])
    const kand: [number, number][][] = []
    for (const p of alle) {
      const zit = juist.some(([i, j]) => i === p[0] && j === p[1])
      kand.push(zit ? juist.filter(([i, j]) => !(i === p[0] && j === p[1])) : [...juist, p])
    }
    kand.push([], alle)
    const grootste = [...alle].sort((x, y) => Math.abs(d.m[y[0]] - d.m[y[1]]) - Math.abs(d.m[x[0]] - d.m[x[1]]))[0]
    kand.push([grootste])
    let nr = 0
    for (const s of kand) {
      const k = sleutel(s)
      if (gezien.has(k)) continue
      gezien.add(k)
      uit.push({ ...P(`paren-fout${nr++}`, false, setTekst(s), 'Vergelijk met Multiple Comparisons: enkel de paren met Sig. < 0,05 (sterretje) verschillen significant.'), regel: 'paren-fout' })
    }
    return uit
  },
}

// ======================================================================= McNemar in SPSS

type MContext = { id: string; voor: string; na: string; ja: string; nee: string; tekst: string }
const MCONTEXT: MContext[] = [
  { id: 'knie', voor: 'pijn_voor', na: 'pijn_na', ja: 'hoog', nee: 'niet hoog', tekst: 'Knie (werkzitting 1): verandert het percentage patiënten met een hoge pijnscore tussen vóór en na de behandeling?' },
  { id: 'cdrsb', voor: 'CDRSB0', na: 'CDRSB6', ja: '> 10', nee: '≤ 10', tekst: 'Alzheimer-casus: verandert de proportie patiënten met een hoge CDR-SB-score (> 10) tussen baseline en jaar 6?' },
  { id: 'plaque', voor: 'plaque_voor', na: 'plaque_na', ja: 'plaque', nee: 'geen plaque', tekst: 'Verandert het percentage kinderen met zichtbare plaque na een poetsinstructie?' },
  { id: 'bloeding', voor: 'bop_voor', na: 'bop_na', ja: 'bloeding', nee: 'geen bloeding', tekst: 'Verandert het percentage patiënten met bloeding bij sonderen na een scaling?' },
]
export type Mc = { c: MContext; o: [number, number, number, number] }

export const mcnemar: Uitvoer<Mc> = {
  data: (rng) =>
    tot(
      () => {
        const c = kies(MCONTEXT, rng)
        const b = geheel(2, 60, rng)
        const cc = kans(0.5, rng) ? Math.max(1, b + geheel(-4, 4, rng)) : geheel(2, 60, rng)
        return { c, o: [geheel(10, 120, rng), b, cc, geheel(10, 120, rng)] as [number, number, number, number] }
      },
      (d) => helder(binomTwee(d.o[1], d.o[1] + d.o[2])) && d.o[1] !== d.o[2],
    ),
  context: (d) => d.c.tekst,
  sleutel: (d) => `${d.c.id}:${d.o.join('.')}`,
  tabellen: (d) => {
    const [a, b, c, dd] = d.o
    const n = a + b + c + dd
    return [
      {
        titel: `${d.c.voor} * ${d.c.na} Crosstabulation (Count)`,
        boven: [spanRij(['', 1], [d.c.na, 2], ['', 1])],
        kop: [d.c.voor, d.c.ja, d.c.nee, 'Total'],
        rijen: [[d.c.ja, String(a), String(b), String(a + b)], [d.c.nee, String(c), String(dd), String(c + dd)], ['Total', String(a + c), String(b + dd), String(n)]],
      },
      { titel: 'Chi-Square Tests', kop: ['', 'Value', 'Exact Sig. (2-sided)'], rijen: [['McNemar Test', '', `${sig(binomTwee(b, b + c))}ᵃ`], ['N of Valid Cases', String(n), '']], voet: ['a. Binomial distribution used.'] },
    ]
  },
  groepen: {
    sig: 'Wat besluit je (α = 0,05)?',
    cellen: 'Welke cellen gebruikt de McNemar-toets?',
    prop: `Hoe evolueert het percentage in de categorie van de eerste rij en kolom?`,
  },
  uitspraken: (d) => {
    const [a, b, c, dd] = d.o
    const n = a + b + c + dd
    const p = binomTwee(b, b + c)
    const S = g('sig')
    const C = g('cellen')
    const P = g('prop')
    const v = (a + b) / n
    const w = (a + c) / n
    const uit: Uit[] = [
      S('sig-ja', p < 0.05, `Het percentage "${d.c.ja}" verandert significant (${pis(p)}).`, `Exact Sig. = ${sig(p)} < 0,05.`, `Exact Sig. = ${sig(p)} ≥ 0,05.`),
      S('sig-nee', p >= 0.05, `Er is geen significante verandering in het percentage "${d.c.ja}" (${pis(p)}).`, `Exact Sig. = ${sig(p)} ≥ 0,05.`, `Exact Sig. = ${sig(p)} < 0,05.`),
      S('sig-conc', false, `Het verschil is significant, want de concordante cellen (${a} en ${dd}) zijn groot.`, 'De concordante paren zeggen niets over een verandering; McNemar kijkt enkel naar de discordante.'),
      S('sig-bewijs', false, 'Hiermee is bewezen dat de behandeling bij iedere patiënt werkt.', 'Een toets bewijst niets en gaat over de populatie, niet over elke patiënt.'),
      C('cel-juist', true, `De discordante cellen: ${b} en ${c}.`, 'Enkel wie van categorie veranderde, zegt iets over een verschil.'),
      C('cel-conc', false, `De concordante cellen: ${a} en ${dd}.`, 'De concordante paren zeggen niets over een verschil tussen vóór en na.'),
      C('cel-alle', false, 'Alle vier de cellen, net als de gewone χ²-toets.', 'McNemar gebruikt enkel de discordante paren: t = (b − c)² / (b + c).'),
      C('cel-tot', false, `Enkel de totalen ${a + b} en ${a + c}.`, 'De toets steunt op de discordante cellen, niet op de randtotalen.'),
      u('gepaard', true, 'Dezelfde personen werden twee keer gemeten: het zijn gepaarde gegevens.', 'Daarom McNemar.'),
      u('chi', false, 'Een gewone χ²-toets op deze tabel beantwoordt dezelfde vraag.', 'De gewone χ² toetst onafhankelijkheid (verband), niet een verandering in proportie.'),
      u('h0', true, `H₀: de proportie "${d.c.ja}" is vóór en na gelijk.`, 'McNemar toetst gelijke kansen.'),
      u('h0-fout', false, `H₀: ${d.c.voor} en ${d.c.na} zijn onafhankelijk.`, 'Dat is de H₀ van de gewone χ²; McNemar toetst gelijke kansen.'),
      P('prop-juist', true, `Van ${pct(v, 1)} naar ${pct(w, 1)}.`, `Vóór: ${a + b}/${n}; na: ${a + c}/${n}.`),
      P('prop-omgekeerd', false, `Van ${pct(w, 1)} naar ${pct(v, 1)}.`, `Omgekeerd: vóór is het rijtotaal (${a + b}), na het kolomtotaal (${a + c}).`),
      P('prop-cel', false, `Van ${pct(a / n, 1)} naar ${pct(dd / n, 1)}.`, 'Dat zijn de concordante cellen, niet de proporties vóór en na.'),
      P('prop-disc', false, `Van ${pct(b / n, 1)} naar ${pct(c / n, 1)}.`, 'Dat zijn de discordante cellen; de proportie vóór is (a + b)/N, na (a + c)/N.'),
    ]
    return uit
  },
}

// ======================================================================= opgaven

/** Uitspraken met dezelfde tekst maar een tweede keer: weg. */
const uniek = (u: Uit[]) => u.filter((x, i) => u.findIndex((y) => y.t === x.t) === i)

/** Een vraaggroep met eigen stam (1 juiste + 3 foute uit de groep) of een algemene "welke klopt / klopt NIET". */
export function uitvoerOpgave<D>(def: Uitvoer<D>, rng: Rng, d: D = def.data(rng)) {
  const alle = def.uitspraken(d)
  type Vorm = { stam: string; juist: Uit; rest: Uit[]; sleutel: string }
  const vormen: (() => Vorm)[] = []
  for (const [groep, stam] of Object.entries(def.groepen)) {
    const lid = alle.filter((x) => x.groep === groep)
    const waar = lid.filter((x) => x.w)
    const vals = uniek(lid.filter((x) => !x.w))
    if (waar.length >= 1 && vals.length >= 3)
      vormen.push(() => {
        const j = kies(waar, rng)
        const r = schud(vals, rng).slice(0, 3)
        return { stam, juist: j, rest: r, sleutel: groep }
      })
  }
  const los = alle.filter((x) => !x.groep)
  const waar = uniek(los.filter((x) => x.w))
  const vals = uniek(los.filter((x) => !x.w))
  if (waar.length >= 1 && vals.length >= 3) vormen.push(() => ({ stam: 'Welke uitspraak is juist?', juist: kies(waar, rng), rest: schud(vals, rng).slice(0, 3), sleutel: 'klopt' }))
  if (waar.length >= 3 && vals.length >= 1) vormen.push(() => ({ stam: 'Welke uitspraak is NIET juist?', juist: kies(vals, rng), rest: schud(waar, rng).slice(0, 3), sleutel: 'niet' }))
  const v = kies(vormen, rng)()
  const opties: OpgaveOptie[] = [v.juist, ...v.rest].map((x) => ({ tekst: x.t.charAt(0).toUpperCase() + x.t.slice(1), juist: x === v.juist, waarom: x === v.juist ? undefined : v.sleutel === 'niet' ? `Deze uitspraak klopt: ${x.waarom}` : x.waarom, sleutel: x.regel }))
  return {
    stam: `${def.context(d)}\n\n**${v.stam}**`,
    opties,
    uitleg: v.sleutel === 'niet' ? `Deze uitspraak klopt niet: ${v.juist.waarom}` : v.juist.waarom,
    visual: { soort: 'spss', data: def.tabellen(d) },
    variant: `${v.sleutel}:${v.juist.regel}/${v.rest.map((x) => x.regel).sort().join(',')}/${def.sleutel(d)}`,
    regels: [v.juist, ...v.rest],
  }
}

const meta = (id: string, naam: string, hoofdstuk: number, blok: Blok, concepten: string[], sectie: string) => ({ id, naam, hoofdstuk, blok, vaardigheid: 'aflezen' as const, concepten, sectie })
const maak = <D,>(m: ReturnType<typeof meta>, def: Uitvoer<D>): Generator =>
  generator(m, (rng) => {
    const o = uitvoerOpgave(def, rng)
    return { variant: o.variant, stam: o.stam, opties: o.opties, uitleg: o.uitleg, visual: o.visual, label: `SPSS-uitvoer: ${m.naam}` }
  })

export const UITVOER = { kruistabel, tOngepaard, tGepaard, aannames, regressie, anova, mcnemar }

export const SPSS_GENERATOREN: Generator[] = [
  maak(meta('spss-kruistabel', 'kruistabel (χ², Fisher, OR)', 13, 'werkzitting', ['spss-chi2', 'fisher-exact'], 'tbs13-spss-output-chi-kwadraattoets'), kruistabel),
  maak(meta('spss-ttoets', 'ongepaarde t-toets', 13, 'werkzitting', ['spss-ongepaarde-t', 'levene'], 'tbs13-output-ongepaarde-t-toets'), tOngepaard),
  maak(meta('spss-gepaard', 'gepaarde t-toets', 13, 'werkzitting', ['gepaarde-t', 'correlatie-gepaard'], 'tbs13-gepaarde-t-toets'), tGepaard),
  maak(meta('spss-aannames', 'Shapiro-Wilk en Levene', 13, 'werkzitting', ['shapiro-wilk', 'levene'], 'tbs13-assumpties-nagaan'), aannames),
  maak(meta('spss-regressie', 'lineaire regressie', 13, 'werkzitting', ['spss-regressie', 'r-kwadraat'], 'tbs13-enkelvoudige-lineaire-regressie'), regressie),
  maak(meta('spss-anova', '1-weg-ANOVA', 13, 'werkzitting', ['spss-anova', 'f-toets'], 'tbs13-1-weg-anova'), anova),
  maak(meta('spss-mcnemar', 'McNemar', 13, 'werkzitting', ['mcnemar', 'spss-chi2'], 'tbs13-kruistabellen-spss'), mcnemar),
]
