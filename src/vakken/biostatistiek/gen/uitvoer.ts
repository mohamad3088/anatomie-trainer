// Output-lezer: SPSS-achtige tabellen met willekeurige maar onderling consistente getallen.
// Elke uitspraak heeft een regel die haar waarheid uit de getallen afleidt; de opgave kiest er vier uit.
// De tests rekenen die regels na op de afgedrukte tabellen.
import { shuffle, type Rng } from '../../../lib/questions'
import { geheel, kies, kans, neem } from '../../celbiologie/basis'
import type { Concept } from '../concepten'
import type { Generator, Opgave, Tabel } from '../types'
import { dec, fisher, pChi, pF, pT, sig, tKritiek } from './kansen'

export type Uit = { regel: string; t: string; w: boolean; waarom: string }
export type Uitvoer<D> = { data: (rng: Rng) => D; context: (d: D) => string; tabellen: (d: D) => Tabel[]; uitspraken: (d: D) => Uit[] }

const tussen = (min: number, max: number, rng: Rng) => min + rng() * (max - min)
const rond = (x: number, d = 2) => Math.round(x * 10 ** d) / 10 ** d
/** p-waarden vlak bij 0,05 geven onduidelijke vragen (afronding, "net wel of niet"). */
export const helder = (p: number) => p < 0.025 || p > 0.1
const tot = <D,>(maak: () => D, ok: (d: D) => boolean): D => {
  for (let i = 0; i < 500; i++) {
    const d = maak()
    if (ok(d)) return d
  }
  throw new Error('geen geldige variant gevonden')
}
const u = (regel: string, w: boolean, t: string, waar: string, onwaar = waar): Uit => ({ regel, w, t, waarom: w ? waar : onwaar })

// ======================================================================= normaliteit en Levene

type Aannames = { wat: string; groepen: [string, string]; gepaard: boolean; n: number; w: [number, number]; sw: [number, number]; levF: number; lev: number }

const Y = ['systolische bloeddruk', 'BMI', 'cholesterol', 'hartslag', 'pijnscore', 'FEV1', 'reactietijd']
const GROEPEN: [string, string][] = [['mannen', 'vrouwen'], ['placebo', 'behandeling'], ['rokers', 'niet-rokers'], ['jonger dan 50', '50 jaar en ouder']]

export const aannames: Uitvoer<Aannames> = {
  data: (rng) => {
    const gepaard = kans(0.3, rng)
    const groot = kans(0.5, rng)
    const n = groot ? geheel(4, 12, rng) * 100 : geheel(12, 20, rng)
    const sw = () => (kans(0.5, rng) ? tussen(0.12, 0.85, rng) : kans(0.5, rng) ? 0.0001 : tussen(0.002, 0.02, rng))
    const p: [number, number] = [sw(), sw()]
    const lev = kans(0.6, rng) ? tussen(0.12, 0.9, rng) : kans(0.5, rng) ? 0.0001 : tussen(0.002, 0.02, rng)
    const levF = lev > 0.1 ? tussen(0.02, 2, rng) : tussen(6, 25, rng)
    return { wat: kies(Y, rng), groepen: kies(GROEPEN, rng), gepaard, n, w: [rond(p[0] > 0.05 ? tussen(0.95, 0.99, rng) : tussen(0.81, 0.92, rng), 3), rond(p[1] > 0.05 ? tussen(0.95, 0.99, rng) : tussen(0.81, 0.92, rng), 3)], sw: p, levF, lev }
  },
  context: (d) =>
    d.gepaard
      ? `Je wil met een gepaarde t-toets nagaan of de ${d.wat} voor en na een behandeling verschilt. Je controleert eerst de aannames.`
      : `Je wil de gemiddelde ${d.wat} vergelijken tussen de groepen "${d.groepen[0]}" en "${d.groepen[1]}". Je controleert eerst de aannames.`,
  tabellen: (d) => {
    const normaal: Tabel = {
      titel: 'Tests of Normality',
      kop: ['', 'Shapiro-Wilk Statistic', 'df', 'Sig.'],
      rijen: d.gepaard
        ? [['verschil (na − voor)', dec(d.w[0]), String(d.n), sig(d.sw[0])]]
        : d.groepen.map((g, i) => [g, dec(d.w[i]), String(d.n), sig(d.sw[i])]),
    }
    return d.gepaard
      ? [normaal]
      : [normaal, { titel: "Levene's Test for Equality of Variances", kop: ['', 'F', 'Sig.'], rijen: [[d.wat, dec(d.levF), sig(d.lev)]] }]
  },
  uitspraken: (d) => {
    const normaal = d.sw[0] >= 0.05 && (d.gepaard || d.sw[1] >= 0.05)
    const groot = d.n >= 200
    const gelijk = d.lev >= 0.05
    const mag = normaal || groot
    const toets = d.gepaard ? 'gepaarde t-toets' : 't-toets'
    const grootte = d.gepaard ? `${d.n} paren` : `${d.n} per groep`
    const uit: Uit[] = [
      u('sw-h0', true, 'De nulhypothese van Shapiro-Wilk is dat de gegevens normaal verdeeld zijn.', 'H₀ van Shapiro-Wilk: de variabele is normaal verdeeld.'),
      u('sw-h0-omgekeerd', false, 'De nulhypothese van Shapiro-Wilk is dat de gegevens niet normaal verdeeld zijn.', 'H₀ van Shapiro-Wilk is net dat de variabele wél normaal verdeeld is.'),
      u('sw-sig', !normaal, `Shapiro-Wilk wijst ${d.gepaard ? 'bij de verschillen' : 'in minstens één groep'} op een significante afwijking van normaliteit (α = 0,05).`, normaal ? 'Alle p-waarden van Shapiro-Wilk zijn ≥ 0,05.' : 'Een p-waarde van Shapiro-Wilk is < 0,05.'),
      u('mag', mag, `Je mag de ${toets} hier interpreteren.`, groot && !normaal ? `Met ${grootte} geldt de centrale limietstelling, dus normaliteit is niet kritisch.` : mag ? 'De normaliteit wordt niet verworpen.' : `Niet normaal en maar ${grootte}: de centrale limietstelling helpt niet.`),
      u('nonpar', !mag, 'Door de kleine steekproef en de afwijking van normaliteit is een niet-parametrische toets aangewezen.', !mag ? `Niet normaal en slechts ${grootte}.` : groot ? `Met ${grootte} is de t-toets door de centrale limietstelling geldig.` : 'Er is geen significante afwijking van normaliteit.'),
      u('nooit', false, `Omdat Shapiro-Wilk significant is, mag je nooit een ${toets} uitvoeren.`, 'Bij grote steekproeven mag het wel (centrale limietstelling); volg Shapiro-Wilk niet blind.'),
      u('clt-groot', groot, 'De steekproef is zo groot dat het gemiddelde bij benadering normaal verdeeld is, ook als de gegevens dat niet zijn.', groot ? `${grootte}: de centrale limietstelling geldt.` : `Met ${grootte} mag je niet op de centrale limietstelling rekenen (vuistregel: meer dan 30 per groep).`),
    ]
    if (d.gepaard)
      uit.push(
        u('levene-nodig', false, 'Voor je verder gaat, moet je met Levene de gelijkheid van de varianties van voor en na controleren.', 'Bij een gepaarde toets is er maar één reeks getallen (de verschillen): Levene is niet nodig.'),
        u('verschil', true, 'Bij een gepaarde toets beoordeel je de normaliteit op de verschillen, niet op de voor- en nametingen apart.', 'De toets werkt met het verschil per persoon.'),
      )
    else
      uit.push(
        u('levene-h0', true, 'De nulhypothese van de Levene-toets is dat de varianties in beide groepen gelijk zijn.', 'H₀ van Levene: σ₁² = σ₂².'),
        u('levene-verworpen', !gelijk, 'De nulhypothese van gelijke varianties wordt verworpen (α = 0,05).', `p van Levene = ${sig(d.lev)}, ${gelijk ? 'dus niet verworpen' : 'dus verworpen'}.`),
        u('rij-gelijk', gelijk, 'Voor de t-toets lees je de rij "Equal variances assumed".', gelijk ? `Levene p = ${sig(d.lev)} ≥ 0,05: gelijke varianties.` : `Levene p = ${sig(d.lev)} < 0,05: lees "Equal variances not assumed" (Welch).`),
        u('rij-welch', !gelijk, 'Voor de t-toets lees je de rij "Equal variances not assumed" (Welch).', !gelijk ? `Levene p = ${sig(d.lev)} < 0,05.` : `Levene p = ${sig(d.lev)} ≥ 0,05: lees "Equal variances assumed".`),
        u('levene-gemiddelde', false, 'De p-waarde van Levene geeft aan of de twee gemiddelden verschillen.', 'Levene vergelijkt de varianties, niet de gemiddelden.'),
      )
    return uit
  },
}

// ======================================================================= ongepaarde t-toets

type TTest = { wat: string; groepen: [string, string]; n: [number, number]; m: [number, number]; s: [number, number]; lev: number; levF: number }

export function tCijfers(d: TTest) {
  const [n1, n2] = d.n
  const [s1, s2] = d.s
  const verschil = d.m[0] - d.m[1]
  const df = n1 + n2 - 2
  const sp = Math.sqrt(((n1 - 1) * s1 * s1 + (n2 - 1) * s2 * s2) / df)
  const se = sp * Math.sqrt(1 / n1 + 1 / n2)
  const v1 = (s1 * s1) / n1
  const v2 = (s2 * s2) / n2
  const seW = Math.sqrt(v1 + v2)
  const dfW = (v1 + v2) ** 2 / (v1 ** 2 / (n1 - 1) + v2 ** 2 / (n2 - 1))
  const rij = (se: number, df: number) => {
    const t = verschil / se
    const k = tKritiek(df)
    return { t, df, se, p: pT(t, df), lo: verschil - k * se, hi: verschil + k * se }
  }
  return { verschil, gelijk: rij(se, df), welch: rij(seW, dfW) }
}

export const tOngepaard: Uitvoer<TTest> = {
  data: (rng) =>
    tot(
      () => {
        const ongelijk = kans(0.3, rng)
        const s1 = geheel(6, 14, rng)
        const s2 = ongelijk ? s1 * 2 + geheel(0, 4, rng) : s1 + geheel(-1, 1, rng)
        const n1 = geheel(25, 80, rng)
        const n2 = geheel(25, 80, rng)
        const m2 = geheel(100, 140, rng)
        const se = Math.sqrt((s1 * s1) / n1 + (s2 * s2) / n2)
        const z = kans(0.5, rng) ? tussen(2.8, 4.5, rng) : tussen(0.1, 1.4, rng)
        const m1 = rond(m2 + (kans(0.5, rng) ? 1 : -1) * z * se, 1)
        return { wat: kies(Y, rng), groepen: kies(GROEPEN, rng), n: [n1, n2] as [number, number], m: [m1, m2] as [number, number], s: [s1, s2] as [number, number], lev: ongelijk ? tussen(0.001, 0.02, rng) : tussen(0.2, 0.9, rng), levF: ongelijk ? tussen(7, 22, rng) : tussen(0.02, 1.5, rng) }
      },
      (d) => {
        const c = tCijfers(d)
        return helder(c.gelijk.p) && helder(c.welch.p) && c.gelijk.p < 0.05 === c.welch.p < 0.05 && d.m[0] !== d.m[1]
      },
    ),
  context: (d) => `De ${d.wat} wordt vergeleken tussen de groepen "${d.groepen[0]}" en "${d.groepen[1]}" (normaliteit is in orde).`,
  tabellen: (d) => {
    const c = tCijfers(d)
    const rij = (naam: string, r: typeof c.gelijk, dfd: number) => [naam, dec(r.t), dec(r.df, dfd), sig(r.p), dec(c.verschil, 2), dec(r.se, 2), dec(r.lo, 2), dec(r.hi, 2)]
    return [
      { titel: 'Group Statistics', kop: ['Groep', 'N', 'Mean', 'Std. Deviation', 'Std. Error Mean'], rijen: d.groepen.map((g, i) => [g, String(d.n[i]), dec(d.m[i], 2), dec(d.s[i], 2), dec(d.s[i] / Math.sqrt(d.n[i]), 2)]) },
      { titel: "Levene's Test for Equality of Variances", kop: ['', 'F', 'Sig.'], rijen: [[d.wat, dec(d.levF), sig(d.lev)]] },
      { titel: 't-test for Equality of Means', kop: ['', 't', 'df', 'Sig. (2-tailed)', 'Mean Difference', 'Std. Error Difference', '95 % CI Lower', '95 % CI Upper'], rijen: [rij('Equal variances assumed', c.gelijk, 0), rij('Equal variances not assumed', c.welch, 3)] },
    ]
  },
  uitspraken: (d) => {
    const c = tCijfers(d)
    const gelijk = d.lev >= 0.05
    const r = gelijk ? c.gelijk : c.welch
    const sign = r.p < 0.05
    const naamRij = gelijk ? 'Equal variances assumed' : 'Equal variances not assumed'
    return [
      u('rij', true, `Voor de conclusie lees je de rij "${naamRij}".`, `Levene p = ${sig(d.lev)}.`),
      u('rij-fout', false, `Voor de conclusie lees je de rij "${gelijk ? 'Equal variances not assumed' : 'Equal variances assumed'}".`, `Levene p = ${sig(d.lev)}: lees "${naamRij}".`),
      u('verwerpen', sign, 'De nulhypothese van gelijke gemiddelden wordt verworpen (α = 0,05).', `p = ${sig(r.p)} in de juiste rij.`),
      u('niet-verworpen', !sign, 'Er is onvoldoende bewijs voor een verschil tussen de twee gemiddelden.', `p = ${sig(r.p)} in de juiste rij.`),
      u('bewijs-gelijk', false, 'Deze toets bewijst dat de twee populatiegemiddelden gelijk zijn.', 'Niet verwerpen is nooit een bewijs van gelijkheid; daarvoor is een equivalentietoets nodig.'),
      u('bi-nul', r.lo < 0 && r.hi > 0, 'Het 95 %-BI voor het verschil bevat 0.', `BI [${dec(r.lo, 2)}; ${dec(r.hi, 2)}].`),
      u('bi-99', true, 'Een 99 %-BI voor het verschil zou breder zijn dan het 95 %-BI.', 'Meer betrouwbaarheid vraagt een breder interval.'),
      u('p-levene', false, `De p-waarde voor het verschil in gemiddelden is ${sig(d.lev)}.`, 'Dat is de p-waarde van Levene (gelijke varianties), niet die van de t-toets.'),
      u('p-kans-h0', false, `${sig(r.p).replace('<', 'Minder dan ')} is de kans dat de nulhypothese waar is.`, 'De p-waarde is de kans op minstens zo extreme gegevens als H₀ waar is, niet de kans dat H₀ waar is.'),
      u('t-ratio', true, 't is het verschil tussen de gemiddelden gedeeld door de standaardfout van dat verschil.', 'Signaal gedeeld door ruis.'),
      u('t-sd', false, 't is het verschil tussen de gemiddelden gedeeld door de standaarddeviatie van de metingen.', 'Je deelt door de standaardfout van het verschil, niet door de standaarddeviatie.'),
      u('hoger', d.m[0] > d.m[1], `In de steekproef is het gemiddelde in de groep "${d.groepen[0]}" hoger dan in de groep "${d.groepen[1]}".`, `${dec(d.m[0], 2)} tegenover ${dec(d.m[1], 2)}.`),
      u('df', true, `Bij gelijke varianties is het aantal vrijheidsgraden n₁ + n₂ − 2 = ${d.n[0] + d.n[1] - 2}.`, 'df = n₁ + n₂ − 2.'),
    ]
  },
}

// ======================================================================= gepaarde t-toets

type Paar = { wat: string; n: number; voor: number; s: [number, number]; r: number; verschil: number }

export function paarCijfers(d: Paar) {
  const sd = Math.sqrt(d.s[0] ** 2 + d.s[1] ** 2 - 2 * d.r * d.s[0] * d.s[1])
  const se = sd / Math.sqrt(d.n)
  const t = d.verschil / se
  const k = tKritiek(d.n - 1)
  return { sd, se, t, p: pT(t, d.n - 1), lo: d.verschil - k * se, hi: d.verschil + k * se, seOngepaard: Math.sqrt((d.s[0] ** 2 + d.s[1] ** 2) / d.n) }
}

export const tGepaard: Uitvoer<Paar> = {
  data: (rng) =>
    tot(
      () => {
        const r = rond((kans(0.75, rng) ? 1 : -1) * tussen(0.35, 0.85, rng), 3)
        const s1 = geheel(8, 18, rng)
        const s2 = s1 + geheel(-2, 2, rng)
        const n = geheel(20, 90, rng)
        const sd = Math.sqrt(s1 * s1 + s2 * s2 - 2 * r * s1 * s2)
        const z = kans(0.6, rng) ? tussen(2.8, 5, rng) : tussen(0.2, 1.4, rng)
        return { wat: kies(Y, rng), n, voor: geheel(90, 150, rng), s: [s1, s2] as [number, number], r, verschil: rond((kans(0.7, rng) ? -1 : 1) * z * (sd / Math.sqrt(n)), 2) }
      },
      (d) => helder(paarCijfers(d).p) && d.verschil !== 0,
    ),
  context: (d) => `Bij ${d.n} patiënten werd de ${d.wat} voor en na een behandeling gemeten (normaliteit van de verschillen is in orde).`,
  tabellen: (d) => {
    const c = paarCijfers(d)
    return [
      { titel: 'Paired Samples Statistics', kop: ['', 'Mean', 'N', 'Std. Deviation'], rijen: [['na', dec(d.voor + d.verschil, 2), String(d.n), dec(d.s[1], 2)], ['voor', dec(d.voor, 2), String(d.n), dec(d.s[0], 2)]] },
      { titel: 'Paired Samples Correlations', kop: ['', 'N', 'Correlation'], rijen: [['na & voor', String(d.n), dec(d.r)]] },
      { titel: 'Paired Samples Test', kop: ['', 'Mean', 'Std. Deviation', 'Std. Error Mean', '95 % CI Lower', '95 % CI Upper', 't', 'df', 'Sig. (2-tailed)'], rijen: [['na − voor', dec(d.verschil, 2), dec(c.sd, 2), dec(c.se, 2), dec(c.lo, 2), dec(c.hi, 2), dec(c.t), String(d.n - 1), sig(c.p)]] },
    ]
  },
  uitspraken: (d) => {
    const c = paarCijfers(d)
    const sign = c.p < 0.05
    const pos = d.r > 0
    return [
      u('preciezer', pos, 'Door de correlatie tussen beide metingen is het gemiddelde verschil preciezer geschat dan bij twee onafhankelijke groepen van deze grootte.', pos ? 'Positieve correlatie: Var(Y₁ − Y₂) = σ₁² + σ₂² − 2σ₁₂ wordt kleiner.' : 'De correlatie is negatief: dan is de variantie van het verschil juist groter.'),
      u('minder-precies', !pos, 'Door de correlatie tussen beide metingen is het gemiddelde verschil minder precies geschat dan bij twee onafhankelijke groepen van deze grootte.', !pos ? 'Negatieve correlatie vergroot de variantie van het verschil.' : 'Positieve correlatie maakt het verschil juist preciezer.'),
      u('som', pos, 'Door deze correlatie wordt de som van beide metingen minder precies geschat dan bij onafhankelijke metingen.', pos ? 'Var(Y₁ + Y₂) = σ₁² + σ₂² + 2σ₁₂ wordt groter bij positieve correlatie.' : 'Bij negatieve correlatie wordt de som juist preciezer.'),
      u('verwerpen', sign, 'Het gemiddelde verschil is significant verschillend van 0 (α = 0,05).', `p = ${sig(c.p)}.`),
      u('niet-verworpen', !sign, 'Er is onvoldoende bewijs dat de behandeling de gemiddelde waarde verandert.', `p = ${sig(c.p)}.`),
      u('bi-nul', c.lo < 0 && c.hi > 0, 'Het 95 %-BI voor het gemiddelde verschil bevat 0.', `BI [${dec(c.lo, 2)}; ${dec(c.hi, 2)}].`),
      u('gedaald', d.verschil < 0, 'In de steekproef ligt de gemiddelde waarde na de behandeling lager dan ervoor.', `Mean (na − voor) = ${dec(d.verschil, 2)}.`),
      u('levene', false, 'Voor je deze toets interpreteert, moet je met Levene gelijke varianties van voor en na aantonen.', 'Een gepaarde toets werkt met één reeks verschillen: Levene hoort er niet bij.'),
      u('df', true, `Het aantal vrijheidsgraden is het aantal paren min 1: ${d.n - 1}.`, 'df = n − 1.'),
      u('df-fout', false, `Het aantal vrijheidsgraden had ${2 * d.n - 2} moeten zijn, want er zijn ${2 * d.n} metingen.`, 'Bij paren tel je de verschillen: df = n − 1.'),
      u('corr-effect', false, 'De correlatie in de tweede tabel toont of de behandeling een effect heeft.', 'De correlatie zegt hoe sterk beide metingen samenhangen; het effect staat in het gemiddelde verschil.'),
    ]
  },
}

// ======================================================================= lineaire regressie: coëfficiënten

type Reg = { x: string; y: string; eenheid: string; n: number; a: number; b: number; se: number }
const REGPAREN: [string, string, string, number, number, number][] = [
  ['leeftijd (jaren)', 'systolische bloeddruk', 'jaar leeftijd', 100, 0.6, 0.12],
  ['BMI', 'nuchtere glycemie (mg/dl)', 'BMI-punt', 70, 1.2, 0.25],
  ['sport (uren per week)', 'rusthartslag', 'uur sport per week', 75, -1.4, 0.3],
  ['ADL-score', 'MMSE-score', 'punt ADL', 30, -0.5, 0.12],
  ['zoutinname (g/dag)', 'diastolische bloeddruk', 'gram zout per dag', 70, 0.9, 0.2],
]

export function regCijfers(d: Reg) {
  const df = d.n - 2
  const t = d.b / d.se
  const k = tKritiek(df)
  return { t, df, p: pT(t, df), lo: d.b - k * d.se, hi: d.b + k * d.se }
}

export const regressie: Uitvoer<Reg> = {
  data: (rng) =>
    tot(
      () => {
        const [x, y, eenheid, a, b0, se0] = kies(REGPAREN, rng)
        const se = rond(se0 * tussen(0.7, 1.5, rng), 3)
        const z = kans(0.6, rng) ? tussen(2.9, 6, rng) : tussen(0.2, 1.4, rng)
        return { x, y, eenheid, n: geheel(12, 40, rng) * 10, a: rond(a + tussen(-5, 5, rng), 2), b: rond(Math.sign(b0) * z * se, 3), se }
      },
      (d) => helder(regCijfers(d).p) && Math.abs(d.b) > 0.01,
    ),
  context: (d) => `Lineaire regressie met ${d.y} als afhankelijke variabele en ${d.x} als verklarende variabele (n = ${d.n}).`,
  tabellen: (d) => {
    const c = regCijfers(d)
    const seA = Math.abs(d.a) / 14
    return [
      {
        titel: 'Coefficients',
        kop: ['Model', 'B', 'Std. Error', 't', 'Sig.', '95 % CI Lower', '95 % CI Upper'],
        rijen: [
          ['(Constant)', dec(d.a), dec(seA), dec(d.a / seA), '<0,001', dec(d.a - 1.96 * seA), dec(d.a + 1.96 * seA)],
          [d.x, dec(d.b), dec(d.se), dec(c.t), sig(c.p), dec(c.lo), dec(c.hi)],
        ],
        voet: `Dependent Variable: ${d.y}`,
      },
    ]
  },
  uitspraken: (d) => {
    const c = regCijfers(d)
    const sign = c.p < 0.05
    const b = dec(d.b)
    const bi = (k: number) => `[${dec(d.b - k * d.se, 2)}; ${dec(d.b + k * d.se, 2)}]`
    const uit: Uit[] = [
      u('sig', sign, `De helling van ${d.x} verschilt significant van 0 (α = 0,05).`, `p = ${sig(c.p)}.`),
      u('bi-nul', c.lo < 0 && c.hi > 0, 'Het 95 %-BI voor de helling bevat 0.', `BI [${dec(c.lo)}; ${dec(c.hi)}].`),
      u('bi-2se', true, `Het 95 %-BI voor de helling is ongeveer ${bi(2)}.`, 'Schatting ± 2 × standaardfout.'),
      u('bi-1se', false, `Het 95 %-BI voor de helling is ongeveer ${bi(1)}.`, `Je neemt ± 2 × standaardfout (1,96), niet ± 1: ${bi(2)}.`),
      u('tussen', true, `Twee personen die 1 ${d.eenheid} verschillen, verschillen gemiddeld ${b} in ${d.y}.`, 'De helling vergelijkt groepen personen met een verschillende x.'),
      u('binnen', false, `Als bij een bepaalde persoon de waarde 1 ${d.eenheid} hoger wordt, verandert zijn ${d.y} met ${b}.`, 'Een dwarsdoorsnede vergelijkt personen; ze zegt niets over de verandering binnen één persoon.'),
      u('intercept', false, `De constante (${dec(d.a)}) is de verandering in ${d.y} per ${d.eenheid}.`, 'De constante is de verwachte y bij x = 0; de verandering per eenheid is de helling.'),
      u('t', true, 't is de coëfficiënt B gedeeld door zijn standaardfout.', 't = B / Std. Error.'),
      u('oorzaak', false, `Deze analyse bewijst dat ${d.x} de oorzaak is van veranderingen in ${d.y}.`, 'Regressie toont een verband; causaliteit volgt uit het studieontwerp (randomisatie).'),
      u('h0', true, 'De nulhypothese voor de helling is dat ze 0 is.', 'H₀: β₁ = 0.'),
    ]
    if (sign) uit.push(u('richting', d.b > 0, `Een hogere waarde van ${d.x} gaat samen met een gemiddeld hogere ${d.y}.`, `B = ${b}.`))
    return uit
  },
}

// ======================================================================= R², ANOVA-tabel van de regressie

type R2 = { x: string; y: string; n: number; r2: number; ssto: number }

export function r2Cijfers(d: R2) {
  const ssr = rond(d.r2 * d.ssto, 1)
  const sse = rond(d.ssto - ssr, 1)
  const df2 = d.n - 2
  const mse = sse / df2
  const f = ssr / mse
  return { ssr, sse, df2, mse, f, p: pF(f, 1, df2) }
}

export const modelSamenvatting: Uitvoer<R2> = {
  data: (rng) =>
    tot(
      () => {
        const [x, y] = kies(REGPAREN, rng)
        const soort = kies(['zwak-sig', 'sterk', 'niet-sig'] as const, rng)
        const n = soort === 'zwak-sig' ? geheel(5, 15, rng) * 100 : soort === 'sterk' ? geheel(4, 12, rng) * 10 : geheel(15, 40, rng)
        const r2 = soort === 'zwak-sig' ? rond(tussen(0.02, 0.07, rng)) : soort === 'sterk' ? rond(tussen(0.55, 0.82, rng)) : rond(tussen(0.01, 0.03, rng))
        return { x, y, n, r2, ssto: geheel(20, 90, rng) * 100 }
      },
      (d) => helder(r2Cijfers(d).p),
    ),
  context: (d) => `Lineaire regressie van ${d.y} op ${d.x} (n = ${d.n}).`,
  tabellen: (d) => {
    const c = r2Cijfers(d)
    return [
      { titel: 'Model Summary', kop: ['Model', 'R', 'R Square', 'Std. Error of the Estimate'], rijen: [['1', dec(Math.sqrt(d.r2)), dec(d.r2), dec(Math.sqrt(c.mse))]] },
      {
        titel: 'ANOVA',
        kop: ['', 'Sum of Squares', 'df', 'Mean Square', 'F', 'Sig.'],
        rijen: [
          ['Regression', dec(c.ssr, 1), '1', dec(c.ssr, 1), dec(c.f, 2), sig(c.p)],
          ['Residual', dec(c.sse, 1), String(c.df2), dec(c.mse, 2), '', ''],
          ['Total', dec(d.ssto, 1), String(d.n - 1), '', '', ''],
        ],
      },
    ]
  },
  uitspraken: (d) => {
    const c = r2Cijfers(d)
    const sign = c.p < 0.05
    const pct = Math.round(d.r2 * 100)
    return [
      u('r2', true, `Ongeveer ${pct} % van de variatie in ${d.y} wordt door het model verklaard.`, 'R² = verklaarde fractie van de variatie.'),
      u('r2-omgekeerd', false, `Ongeveer ${100 - pct} % van de variatie in ${d.y} wordt door het model verklaard.`, `Dat is het onverklaarde deel; verklaard is ${pct} %.`),
      u('r2-ssr', true, 'R² is gelijk aan SS Regression gedeeld door SS Total.', 'R² = SSR / SSTO.'),
      u('r2-sse', false, 'R² is gelijk aan SS Residual gedeeld door SS Total.', 'SSE / SSTO is het onverklaarde deel, dus 1 − R².'),
      u('som', true, 'SS Total is de som van SS Regression en SS Residual.', 'SSTO = SSR + SSE.'),
      u('sig', sign, 'Het lineaire verband is statistisch significant (α = 0,05).', `p = ${sig(c.p)}.`),
      u('niet-sig', !sign, 'Er is onvoldoende bewijs voor een lineair verband.', `p = ${sig(c.p)}.`),
      u('meeste', d.r2 > 0.5, `${d.x} verklaart meer dan de helft van de variatie in ${d.y}.`, `R² = ${dec(d.r2)}.`),
      u('zwak-sig', sign && d.r2 < 0.1, 'Het verband is significant, maar verklaart maar een heel klein deel van de variatie.', sign && d.r2 < 0.1 ? `p = ${sig(c.p)} en toch R² = ${dec(d.r2)}: significant is niet hetzelfde als relevant.` : `p = ${sig(c.p)}, R² = ${dec(d.r2)}.`),
      u('p-r2', false, 'R² is de kans dat de nulhypothese waar is.', 'R² meet de verklaarde variatie, niet een kans op H₀.'),
      u('f', true, 'F is de Mean Square van de regressie gedeeld door de Mean Square van de residuen.', 'F = MSR / MSE.'),
      u('df', true, `Het residu heeft n − 2 = ${c.df2} vrijheidsgraden.`, 'Twee parameters geschat (intercept en helling).'),
    ]
  },
}

// ======================================================================= logistische regressie

type Log = { uitkomst: string; a: string; ref: string; c: string; eenheid: string; bA: number; seA: number; bC: number; seC: number }
const LOGS: [string, string, string, string, string][] = [
  ['hypertensie', 'roken', 'niet-roken', 'leeftijd', 'jaar'],
  ['een wondinfectie', 'diabetes', 'geen diabetes', 'BMI', 'BMI-punt'],
  ['heropname', 'alleenwonend', 'samenwonend', 'leeftijd', 'jaar'],
  ['uitval uit de studie', 'behandeling', 'placebo', 'pijnscore bij aanvang', 'punt pijnscore'],
  ['slokdarmkanker', 'hoog alcoholgebruik', 'laag alcoholgebruik', 'leeftijd', 'jaar'],
]

export function orRij(b: number, se: number) {
  const wald = (b / se) ** 2
  return { wald, p: pChi(wald, 1), or: Math.exp(b), lo: Math.exp(b - 1.96 * se), hi: Math.exp(b + 1.96 * se) }
}

export const logistisch: Uitvoer<Log> = {
  data: (rng) =>
    tot(
      () => {
        const [uitkomst, a, ref, c, eenheid] = kies(LOGS, rng)
        const z = () => (kans(0.55, rng) ? tussen(2.6, 4.5, rng) : tussen(0.2, 1.3, rng))
        const seA = rond(tussen(0.18, 0.4, rng), 3)
        const seC = rond(tussen(0.006, 0.02, rng), 3)
        return { uitkomst, a, ref, c, eenheid, bA: rond((kans(0.65, rng) ? 1 : -1) * z() * seA, 3), seA, bC: rond(z() * seC, 3), seC }
      },
      (d) => {
        const x = orRij(d.bA, d.seA)
        const y = orRij(d.bC, d.seC)
        return helder(x.p) && helder(y.p) && Math.abs(x.or - 1) > 0.1 && y.or > 1.005
      },
    ),
  context: (d) => `Logistische regressie voor ${d.uitkomst} (1 = ja), met ${d.a} (referentie: ${d.ref}) en ${d.c} (per ${d.eenheid}).`,
  tabellen: (d) => {
    const rij = (naam: string, b: number, se: number) => {
      const r = orRij(b, se)
      return [naam, dec(b), dec(se), dec(r.wald), '1', sig(r.p), dec(r.or), dec(r.lo), dec(r.hi)]
    }
    return [{ titel: 'Variables in the Equation', kop: ['', 'B', 'S.E.', 'Wald', 'df', 'Sig.', 'Exp(B)', '95 % CI EXP(B) Lower', 'Upper'], rijen: [rij(d.a, d.bA, d.seA), rij(d.c, d.bC, d.seC), ['Constant', dec(-2.1), dec(0.52), dec(16.31), '1', '<0,001', dec(Math.exp(-2.1)), '', '']] }]
  },
  uitspraken: (d) => {
    const a = orRij(d.bA, d.seA)
    const c = orRij(d.bC, d.seC)
    return [
      u('sig-a', a.p < 0.05, `${d.a[0].toUpperCase()}${d.a.slice(1)} hangt significant samen met ${d.uitkomst} (α = 0,05).`, `p = ${sig(a.p)}.`),
      u('niet-sig-c', c.p >= 0.05, `Er is onvoldoende bewijs voor een verband tussen ${d.c} en ${d.uitkomst}.`, `p = ${sig(c.p)}.`),
      u('bi1-a', a.lo <= 1 && a.hi >= 1, `Het 95 %-BI van de odds ratio voor ${d.a} bevat 1.`, `BI [${dec(a.lo)}; ${dec(a.hi)}].`),
      u('h0-or1', true, `De nulhypothese voor ${d.a} is dat de odds ratio 1 is (B = 0).`, 'B = 0 ⇔ OR = e⁰ = 1.'),
      u('h0-or0', false, `De nulhypothese voor ${d.a} is dat de odds ratio 0 is.`, 'Geen effect betekent OR = 1. Een odds ratio is nooit 0 bij "geen effect".'),
      u('hoger', d.bA > 0, `De geschatte odds op ${d.uitkomst} zijn hoger bij ${d.a} dan bij ${d.ref} (gelijke ${d.c}).`, `B = ${dec(d.bA)}, dus OR = ${dec(a.or)}.`),
      u('kans', false, `De kans op ${d.uitkomst} is bij ${d.a} ${dec(a.or, 2)} keer zo groot als bij ${d.ref}.`, 'Exp(B) is een verhouding van odds, niet van kansen.'),
      u('exp', true, `Exp(B) voor ${d.a} is de odds ratio gecorrigeerd voor ${d.c}.`, 'In een meervoudig model is elke OR gecorrigeerd voor de andere variabelen.'),
      u('per-eenheid', true, `Per ${d.eenheid} meer worden de geschatte odds op ${d.uitkomst} met ongeveer ${dec(c.or)} vermenigvuldigd, bij gelijke ${d.a}-status.`, 'e^B werkt multiplicatief op de odds.'),
      u('per-eenheid-kans', false, `Per ${d.eenheid} meer stijgt de kans op ${d.uitkomst} met ongeveer ${dec(d.bC)}.`, 'B is de verandering in de logit (log-odds), niet in de kans.'),
      u('neg-or', false, 'Een negatieve B betekent dat de odds ratio negatief is.', 'e^B is altijd positief; B < 0 geeft een OR tussen 0 en 1.'),
      u('wald', true, 'De Wald-statistiek is hier (B / S.E.)².', 'Wald = (B / S.E.)², te vergelijken met χ² met 1 df.'),
    ]
  },
}

// ======================================================================= ICC uit covariantieparameters

type Icc = { wat: string; tau: number; rest: number }
const ICC_PAREN: [number, number][] = [[10, 90], [20, 80], [20, 60], [30, 70], [40, 60], [60, 40], [70, 30], [60, 20], [80, 20], [90, 10], [75, 25], [25, 75]]
export const iccVan = (tau: number, rest: number) => tau / (tau + rest)

export const icc: Uitvoer<Icc> = {
  data: (rng) => {
    const [a, b] = kies(ICC_PAREN, rng)
    const f = kies([0.1, 0.5, 1, 2, 3], rng)
    return { wat: kies(['de systolische bloeddruk', 'de staartlengte', 'de pijnscore', 'de knijpkracht'], rng), tau: rond(a * f), rest: rond(b * f) }
  },
  context: (d) => `Een lineair gemengd model met een random intercept per persoon voor herhaalde metingen van ${d.wat}.`,
  tabellen: (d) => [
    {
      titel: 'Estimates of Covariance Parameters',
      kop: ['Parameter', 'Estimate'],
      rijen: [['Residual', dec(d.rest, 2)], ['Intercept [subject = persoon] Variance', dec(d.tau, 2)]],
    },
  ],
  uitspraken: (d) => {
    const c = iccVan(d.tau, d.rest)
    const ander = 1 - c
    return [
      u('icc', true, `De intraclass-correlatie is ${dec(c, 2)}.`, `ICC = ${dec(d.tau, 2)} / (${dec(d.tau, 2)} + ${dec(d.rest, 2)}) = ${dec(c, 2)}.`),
      u('icc-rest', false, `De intraclass-correlatie is ${dec(ander, 2)}.`, `Dat is de residuele fractie; de ICC zet de variantie tussen personen in de teller: ${dec(c, 2)}.`),
      u('icc-breuk', false, `De intraclass-correlatie is ${dec(d.tau / d.rest, 2)}.`, `De noemer is de totale variantie, niet alleen de residuele: ${dec(c, 2)}.`),
      u('totaal', true, `De totale variantie is ${dec(d.tau + d.rest, 2)}.`, 'Totaal = variantie tussen personen + residuele variantie.'),
      u('tussen', c > 0.5, 'Het grootste deel van de variantie zit tussen personen.', `ICC = ${dec(c, 2)}.`),
      u('binnen', c < 0.5, 'Het grootste deel van de variantie zit binnen personen (van meting tot meting).', `ICC = ${dec(c, 2)}.`),
      u('sterk', c > 0.5, 'Twee metingen van dezelfde persoon zijn sterk gecorreleerd (meer dan 0,5).', `De correlatie tussen twee metingen van één persoon is de ICC: ${dec(c, 2)}.`),
      u('residual', false, 'De parameter "Residual" meet de verschillen tussen personen.', 'Residual is de variatie binnen een persoon; de intercept-variantie zit tussen personen.'),
      u('onafh', false, 'De metingen van eenzelfde persoon mag je als onafhankelijk behandelen.', `De ICC is ${dec(c, 2)}, niet 0: metingen van één persoon lijken op elkaar.`),
      u('ri', true, 'De random intercept laat toe dat elke persoon een eigen niveau heeft.', 'Dat is de betekenis van een random intercept.'),
    ]
  },
}

// ======================================================================= Kaplan-Meier: overlevingscurves vergelijken

type Km = { wat: string; groepen: [string, string]; med: [number, number]; lr: number; br: number }

export const overleving: Uitvoer<Km> = {
  data: (rng) => {
    const soort = kies(['laat', 'vroeg', 'beide', 'geen'] as const, rng)
    const groot = () => tussen(6, 14, rng)
    const klein = () => tussen(0.05, 2, rng)
    const m1 = geheel(8, 30, rng)
    return {
      wat: kies(['overlijden', 'herval', 'ontslag uit het ziekenhuis'], rng),
      groepen: kies([['behandeling A', 'behandeling B'], ['mannen', 'vrouwen'], ['placebo', 'actief middel']] as [string, string][], rng),
      med: [m1, m1 + (kans(0.5, rng) ? 1 : -1) * geheel(2, 7, rng)],
      lr: rond(soort === 'laat' || soort === 'beide' ? groot() : klein(), 3),
      br: rond(soort === 'vroeg' || soort === 'beide' ? groot() : klein(), 3),
    }
  },
  context: (d) => `Kaplan-Meier-analyse van de tijd (maanden) tot ${d.wat}, voor ${d.groepen[0]} en ${d.groepen[1]}.`,
  tabellen: (d) => [
    { titel: 'Means and Medians for Survival Time', kop: ['Groep', 'Median Estimate'], rijen: d.groepen.map((g, i) => [g, dec(d.med[i], 2)]) },
    {
      titel: 'Overall Comparisons',
      kop: ['', 'Chi-Square', 'df', 'Sig.'],
      rijen: [['Log Rank (Mantel-Cox)', dec(d.lr), '1', sig(pChi(d.lr, 1))], ['Breslow (Generalized Wilcoxon)', dec(d.br), '1', sig(pChi(d.br, 1))]],
    },
  ],
  uitspraken: (d) => {
    const lr = pChi(d.lr, 1)
    const br = pChi(d.br, 1)
    return [
      u('lr-sig', lr < 0.05, 'Volgens de logrank-toets verschillen de twee overlevingsfuncties significant (α = 0,05).', `p logrank = ${sig(lr)}.`),
      u('br-sig', br < 0.05, 'Volgens de Wilcoxon-toets (Breslow) verschillen de twee overlevingsfuncties significant (α = 0,05).', `p Breslow = ${sig(br)}.`),
      u('geen', lr >= 0.05 && br >= 0.05, 'Geen van beide toetsen toont een significant verschil.', `p = ${sig(lr)} en ${sig(br)}.`),
      u('h0', true, 'De nulhypothese van beide toetsen is dat de twee overlevingsfuncties gelijk zijn.', 'H₀: S₁(t) = S₂(t).'),
      u('br-vroeg', true, 'De Wilcoxon-toets (Breslow) heeft meer power voor vroege verschillen.', 'Wilcoxon: vroege verschillen; logrank: late verschillen.'),
      u('lr-vroeg', false, 'De logrank-toets heeft meer power voor vroege verschillen dan de Wilcoxon-toets.', 'Omgekeerd: logrank is gevoeliger voor late verschillen.'),
      u('mediaan', d.med[0] > d.med[1], `De geschatte mediane tijd tot ${d.wat} is langer bij ${d.groepen[0]} dan bij ${d.groepen[1]}.`, `${d.med[0]} tegenover ${d.med[1]} maanden.`),
      u('mediaan-def', true, 'Op de mediane overlevingstijd is de geschatte overlevingskans gedaald tot 0,50.', 'De mediaan is het tijdstip waarop de curve onder 0,50 komt.'),
      u('ttest', false, 'Door de censurering had je hier beter een t-toets op de tijden gebruikt.', 'Net niet: door censurering zijn t-toets en gewone Wilcoxon niet bruikbaar.'),
      u('cens-gebeurtenis', false, 'Gecensureerde personen tellen in de Kaplan-Meier-schatting als een gebeurtenis.', 'Censurering telt niet in de teller; ze verlaagt enkel het aantal at risk.'),
    ]
  },
}

// ======================================================================= Cox

type Cox = { wat: string; a: string; ref: string; bA: number; seA: number; bL: number; seL: number }

export const cox: Uitvoer<Cox> = {
  data: (rng) =>
    tot(
      () => {
        const [wat, a, ref] = kies([['overlijden', 'nieuwe behandeling', 'standaardbehandeling'], ['herval', 'roken', 'niet-roken'], ['ziekenhuisopname', 'broers of zussen', 'geen broers of zussen'], ['een hartinfarct', 'diabetes', 'geen diabetes']] as const, rng)
        const z = () => (kans(0.6, rng) ? tussen(2.6, 4.5, rng) : tussen(0.2, 1.3, rng))
        const seA = rond(tussen(0.15, 0.35, rng), 3)
        const seL = rond(tussen(0.008, 0.02, rng), 3)
        return { wat, a, ref, bA: rond((kans(0.5, rng) ? 1 : -1) * z() * seA, 3), seA, bL: rond(z() * seL, 3), seL }
      },
      (d) => helder(orRij(d.bA, d.seA).p) && helder(orRij(d.bL, d.seL).p) && Math.abs(Math.exp(d.bA) - 1) > 0.1,
    ),
  context: (d) => `Cox-regressie voor de tijd tot ${d.wat}, met ${d.a} (referentie: ${d.ref}) en leeftijd (per jaar).`,
  tabellen: (d) => {
    const rij = (naam: string, b: number, se: number) => {
      const r = orRij(b, se)
      return [naam, dec(b), dec(se), dec(r.wald), '1', sig(r.p), dec(r.or), dec(r.lo), dec(r.hi)]
    }
    return [{ titel: 'Variables in the Equation', kop: ['', 'B', 'SE', 'Wald', 'df', 'Sig.', 'Exp(B)', '95 % CI Exp(B) Lower', 'Upper'], rijen: [rij(d.a, d.bA, d.seA), rij('leeftijd', d.bL, d.seL)] }]
  },
  uitspraken: (d) => {
    const a = orRij(d.bA, d.seA)
    return [
      u('sig', a.p < 0.05, `Het effect van ${d.a} op de tijd tot ${d.wat} is significant (α = 0,05).`, `p = ${sig(a.p)}.`),
      u('bi1', a.lo <= 1 && a.hi >= 1, `Het 95 %-BI van de hazard ratio voor ${d.a} bevat 1.`, `BI [${dec(a.lo)}; ${dec(a.hi)}].`),
      u('hoger', d.bA > 0, `Bij ${d.a} is het geschatte risico (hazard) op ${d.wat} hoger dan bij ${d.ref}.`, `HR = ${dec(a.or)}.`),
      u('overleving-hoger', d.bA < 0, `Bij ${d.a} ligt de geschatte curve "nog geen ${d.wat}" hoger dan bij ${d.ref} (gelijke leeftijd).`, d.bA < 0 ? 'B < 0: S₀(t) tot een macht kleiner dan 1 ligt hoger.' : 'B > 0: een grotere exponent geeft een lagere curve.'),
      u('h0', true, `De nulhypothese voor ${d.a} is dat de hazard ratio 1 is.`, 'H₀: exp(β) = 1.'),
      u('h0-nul', false, `De nulhypothese voor ${d.a} is dat de hazard ratio 0 is.`, 'Geen effect is HR = 1 (β = 0).'),
      u('mediaan', false, `De mediane tijd tot ${d.wat} is bij ${d.a} ${dec(a.or, 2)} keer die bij ${d.ref}.`, 'Exp(B) is een verhouding van hazards, niet van overlevingstijden.'),
      u('formule', true, 'Het model is S_x(t) = S₀(t) tot de macht exp(βx).', 'Dat is het Cox-model (proportionele hazards).'),
      u('censuur', true, 'Personen bij wie de gebeurtenis niet is opgetreden, mogen als gecensureerd meedoen.', 'Cox-regressie verwerkt censurering.'),
      u('logistisch', false, 'Hetzelfde resultaat had je met een gewone logistische regressie gekregen, want de tijd speelt geen rol.', 'Logistische regressie negeert tijd en censurering.'),
    ]
  },
}

// ======================================================================= kruistabel met χ² en Fisher

type Kruis = { rij: string; kolom: string; groepen: [string, string]; a: number; b: number; c: number; d: number }

export function kruisCijfers(d: Kruis) {
  const n = d.a + d.b + d.c + d.d
  const r = [d.a + d.b, d.c + d.d]
  const k = [d.a + d.c, d.b + d.d]
  const e = [(r[0] * k[0]) / n, (r[0] * k[1]) / n, (r[1] * k[0]) / n, (r[1] * k[1]) / n]
  const o = [d.a, d.b, d.c, d.d]
  const x2 = o.reduce((s, x, i) => s + (x - e[i]) ** 2 / e[i], 0)
  const yates = o.reduce((s, x, i) => s + Math.max(0, Math.abs(x - e[i]) - 0.5) ** 2 / e[i], 0)
  const fis = fisher(d.a, d.b, d.c, d.d)
  return { n, r, k, e, min: Math.min(...e), x2, yates, p: pChi(x2, 1), pYates: pChi(yates, 1), fisher: fis, klein: e.filter((x) => x < 5).length }
}

export const kruistabel: Uitvoer<Kruis> = {
  data: (rng) =>
    tot(
      () => {
        const klein = kans(0.5, rng)
        const n1 = klein ? geheel(7, 12, rng) : geheel(60, 200, rng)
        const n2 = klein ? geheel(7, 12, rng) : geheel(60, 200, rng)
        const anders = kans(0.55, rng)
        const p1 = klein ? tussen(0.05, 0.4, rng) : tussen(0.2, 0.5, rng)
        const p2 = anders ? Math.min(0.95, p1 + tussen(klein ? 0.45 : 0.2, klein ? 0.6 : 0.3, rng)) : p1 + tussen(-0.04, 0.04, rng)
        const a = Math.max(1, Math.round(n1 * p1))
        const c = Math.max(1, Math.round(n2 * p2))
        const [rij, kolom] = kies([['behandeling', 'genezen'], ['blootstelling', 'ziek'], ['geslacht', 'klachten'], ['vaccin', 'infectie']] as const, rng)
        return { rij, kolom, groepen: ['groep 1', 'groep 2'] as [string, string], a, b: n1 - a, c, d: n2 - c }
      },
      (d) => {
        if (d.b < 1 || d.d < 1) return false
        const c = kruisCijfers(d)
        return (c.min < 4.5 || c.min >= 8) && helder(c.fisher) && (c.min < 5 ? true : helder(c.p) && c.p < 0.05 === c.fisher < 0.05)
      },
    ),
  context: (d) => `Twee onafhankelijke groepen worden vergeleken voor "${d.kolom}" (ja/nee).`,
  tabellen: (d) => {
    const c = kruisCijfers(d)
    return [
      { titel: `${d.rij} * ${d.kolom} Crosstabulation (Count)`, kop: ['', 'ja', 'nee', 'Total'], rijen: [[d.groepen[0], String(d.a), String(d.b), String(c.r[0])], [d.groepen[1], String(d.c), String(d.d), String(c.r[1])], ['Total', String(c.k[0]), String(c.k[1]), String(c.n)]] },
      {
        titel: 'Chi-Square Tests',
        kop: ['', 'Value', 'df', 'Asymp. Sig. (2-sided)', 'Exact Sig. (2-sided)'],
        rijen: [['Pearson Chi-Square', dec(c.x2), '1', sig(c.p), ''], ['Continuity Correction', dec(c.yates), '1', sig(c.pYates), ''], ["Fisher's Exact Test", '', '', '', sig(c.fisher)], ['N of Valid Cases', String(c.n), '', '', '']],
        voet: `${c.klein} cells (${dec(c.klein * 25, 1)}%) have expected count less than 5. The minimum expected count is ${dec(c.min, 2)}.`,
      },
    ]
  },
  uitspraken: (d) => {
    const c = kruisCijfers(d)
    const ok = c.min >= 5
    const sign = c.fisher < 0.05
    return [
      u('geldig', ok, 'De voorwaarde voor de Pearson-χ²-toets is voldaan.', `Kleinste verwachte aantal: ${dec(c.min, 2)} (vuistregel ≥ 5).`),
      u('ongeldig', !ok, 'Omdat minstens een verwacht aantal kleiner is dan 5, rapporteer je beter de toets van Fisher.', `Kleinste verwachte aantal: ${dec(c.min, 2)}.`),
      u('fisher', true, 'De exacte toets van Fisher mag je hier gebruiken.', 'Fisher vraagt geen minimale verwachte aantallen.'),
      u('sig', sign, `Er is een significant verband tussen "${d.rij}" en "${d.kolom}" (α = 0,05).`, `p (Fisher) = ${sig(c.fisher)}.`),
      u('niet-sig', !sign, `Er is onvoldoende bewijs voor een verband tussen "${d.rij}" en "${d.kolom}".`, `p (Fisher) = ${sig(c.fisher)}.`),
      u('h0', true, 'De nulhypothese is dat er geen associatie is tussen de rij- en de kolomvariabele.', 'H₀: gelijke kansen in beide groepen.'),
      u('df', true, 'Deze tabel heeft (2 − 1) × (2 − 1) = 1 vrijheidsgraad.', 'df = (R − 1)(C − 1).'),
      u('df-fout', false, 'Deze tabel heeft 2 × 2 − 1 = 3 vrijheidsgraden.', 'df = (R − 1)(C − 1) = 1.'),
      u('mcnemar', false, 'Omdat het een 2 × 2-tabel is, moet je McNemar gebruiken.', 'McNemar is voor gepaarde metingen; deze groepen zijn onafhankelijk.'),
      u('waargenomen', false, 'De vuistregel "minstens 5" slaat op de waargenomen aantallen in de cellen.', 'De voorwaarde gaat over de verwachte aantallen onder H₀.'),
      u('correctie', true, 'De continuïteitscorrectie maakt de χ²-toets conservatiever.', 'Ze trekt 0,5 af van |O − E|.'),
    ]
  },
}

// ======================================================================= 1-weg ANOVA

type Anova = { wat: string; namen: string[]; n: number; m: number[]; sd: number[]; lev: number }

export function anovaCijfers(d: Anova) {
  const k = d.m.length
  const gem = d.m.reduce((a, b) => a + b, 0) / k
  const ssb = d.n * d.m.reduce((s, m) => s + (m - gem) ** 2, 0)
  const ssw = (d.n - 1) * d.sd.reduce((s, x) => s + x * x, 0)
  const df1 = k - 1
  const df2 = k * (d.n - 1)
  const msb = ssb / df1
  const msw = ssw / df2
  const f = msb / msw
  return { ssb, ssw, df1, df2, msb, msw, f, p: pF(f, df1, df2) }
}

export const anova: Uitvoer<Anova> = {
  data: (rng) =>
    tot(
      () => {
        const namen = kies([['dieet A', 'dieet B', 'dieet C'], ['alleen', 'met partner', 'rusthuis'], ['dosis 0', 'dosis 10', 'dosis 20', 'dosis 40']], rng)
        const n = geheel(15, 40, rng)
        const basis = geheel(40, 80, rng)
        const effect = kans(0.6, rng) ? tussen(3, 7, rng) : tussen(0, 1.2, rng)
        const sd0 = geheel(6, 11, rng)
        const volgorde = shuffle(namen.map((_, i) => i), rng)
        return { wat: kies(Y, rng), namen, n, m: volgorde.map((i) => rond(basis + i * effect + tussen(-0.6, 0.6, rng), 1)), sd: namen.map(() => rond(sd0 + tussen(-1, 1, rng), 1)), lev: kans(0.75, rng) ? tussen(0.15, 0.9, rng) : tussen(0.002, 0.02, rng) }
      },
      (d) => helder(anovaCijfers(d).p),
    ),
  context: (d) => `Eenweg-ANOVA van de ${d.wat} over ${d.namen.length} groepen.`,
  tabellen: (d) => {
    const c = anovaCijfers(d)
    return [
      { titel: 'Descriptives', kop: ['Groep', 'N', 'Mean', 'Std. Deviation'], rijen: d.namen.map((g, i) => [g, String(d.n), dec(d.m[i], 2), dec(d.sd[i], 2)]) },
      { titel: 'Test of Homogeneity of Variances', kop: ['', "Levene Statistic Sig."], rijen: [[d.wat, sig(d.lev)]] },
      {
        titel: 'ANOVA',
        kop: ['', 'Sum of Squares', 'df', 'Mean Square', 'F', 'Sig.'],
        rijen: [
          ['Between Groups', dec(c.ssb, 2), String(c.df1), dec(c.msb, 2), dec(c.f), sig(c.p)],
          ['Within Groups', dec(c.ssw, 2), String(c.df2), dec(c.msw, 2), '', ''],
          ['Total', dec(c.ssb + c.ssw, 2), String(c.df1 + c.df2), '', '', ''],
        ],
      },
    ]
  },
  uitspraken: (d) => {
    const c = anovaCijfers(d)
    const sign = c.p < 0.05
    const k = d.m.length
    return [
      u('minstens', sign, 'Minstens twee groepsgemiddelden verschillen significant van elkaar.', `p = ${sig(c.p)}.`),
      u('onvoldoende', !sign, 'Er is onvoldoende bewijs dat de groepsgemiddelden verschillen.', `p = ${sig(c.p)}.`),
      u('alle', false, 'Uit deze F-toets volgt dat alle groepsgemiddelden onderling verschillen.', 'Een significante F-toets zegt alleen dat niet alle gemiddelden gelijk zijn.'),
      u('welke', false, 'Uit de F-toets kan je aflezen welke twee groepen van elkaar verschillen.', 'De globale toets zegt niet welke groepen verschillen.'),
      u('f', true, 'F is de Mean Square tussen de groepen gedeeld door de Mean Square binnen de groepen.', 'F = signaal / ruis.'),
      u('f-ss', false, 'F is de Sum of Squares tussen de groepen gedeeld door de Sum of Squares binnen de groepen.', 'Je deelt de Mean Squares (SS / df), niet de SS.'),
      u('f-neg', false, 'F kan negatief worden als de eerste groep het laagste gemiddelde heeft.', 'F is een verhouding van kwadraten: nooit negatief.'),
      u('df1', true, `Het aantal vrijheidsgraden tussen de groepen is ${k} − 1 = ${c.df1}.`, 'df tussen = aantal groepen − 1.'),
      u('levene', d.lev < 0.05, 'De aanname van gelijke varianties wordt door Levene verworpen (α = 0,05).', `p Levene = ${sig(d.lev)}.`),
      u('h0', true, 'De nulhypothese van de F-toets is dat alle populatiegemiddelden gelijk zijn.', 'H₀: μ₁ = μ₂ = … = μ_r.'),
      u('ttoetsen', true, `Alle paren apart met t-toetsen vergelijken zou de kans op een type I-fout verhogen.`, 'Meervoudig toetsen.'),
    ]
  },
}

// ======================================================================= opgaven

/** Vier uitspraken: "welke klopt?" (1 juist, 3 fout) of "welke klopt niet?" (3 juist, 1 fout). */
export function uitspraakOpgave<D>(def: Uitvoer<D>, rng: Rng, d: D = def.data(rng)): Opgave {
  const alle = def.uitspraken(d)
  const waar = alle.filter((x) => x.w)
  const vals = alle.filter((x) => !x.w)
  const vormen = [...(waar.length >= 1 && vals.length >= 3 ? ['klopt'] : []), ...(waar.length >= 3 && vals.length >= 1 ? ['niet'] : [])]
  const vorm = kies(vormen, rng)
  const juist = vorm === 'klopt' ? kies(waar, rng) : kies(vals, rng)
  const rest = neem(vorm === 'klopt' ? vals : waar, 3, rng)
  return {
    vraag: `${def.context(d)}\nWelke uitspraak is ${vorm === 'klopt' ? 'juist' : 'NIET juist'}?`,
    opties: [juist, ...rest].map((x) => ({ tekst: x.t, juist: x === juist, waarom: x.waarom })),
    uitleg: [`${vorm === 'klopt' ? 'Juist' : 'Fout'}: ${juist.waarom}`],
    visual: { tabellen: def.tabellen(d) },
  }
}

const gen = <D,>(id: string, titel: string, hoofdstuk: number, sectie: string, concept: [Concept, ...Concept[]], def: Uitvoer<D>): Generator => ({
  id: `bs:gen:${id}`,
  titel,
  groep: 'uitvoer',
  hoofdstuk,
  sectie,
  concept,
  maak: (rng) => uitspraakOpgave(def, rng),
})

export const UITVOER = { aannames, tOngepaard, tGepaard, regressie, modelSamenvatting, logistisch, icc, overleving, cox, kruistabel, anova }

export const UITVOER_GENERATOREN: Generator[] = [
  gen('uit-aannames', 'Levene en Shapiro-Wilk', 3, 'De ongepaarde t-toets (twee onafhankelijke groepen)', ['levene-shapiro', 'clt'], aannames),
  gen('uit-ttoets', 'Ongepaarde t-toets', 3, 'In SPSS (werkzitting 2)', ['t-toets-uitvoer', 'bi-p-waarde'], tOngepaard),
  gen('uit-gepaard', 'Gepaarde t-toets', 3, 'De gepaarde t-toets', ['gepaard-correlatie', 't-toets-uitvoer'], tGepaard),
  gen('uit-regressie', 'Regressiecoëfficiënten', 4, 'Statistische inferentie', ['regressie-bi', 'regressie-interpretatie'], regressie),
  gen('uit-r2', 'R² en de ANOVA-tabel', 4, 'Variantie-opdeling: SSTO, SSR, SSE en R²', ['r2-f', 'significant-relevant'], modelSamenvatting),
  gen('uit-logistisch', 'Exp(B) en betrouwbaarheidsinterval', 6, 'In SPSS (werkzitting 3)', ['logistisch-or', 'or-nulhypothese'], logistisch),
  gen('uit-icc', 'Covariantieparameters en ICC', 9, 'Random intercept', ['icc', 'lmm-effecten'], icc),
  gen('uit-km', 'Logrank en Wilcoxon', 11, 'Overlevingscurves vergelijken', ['logrank-wilcoxon', 'kaplan-meier'], overleving),
  gen('uit-cox', 'Cox-regressie', 11, 'Regressie voor overlevingsdata: het Cox-model', ['cox'], cox),
  gen('uit-kruistabel', 'Kruistabel: χ² en Fisher', 2, 'Wanneer is de chi-kwadraattoets geldig?', ['chi2-fisher', 'df-kruistabel'], kruistabel),
  gen('uit-anova', 'ANOVA-tabel', 5, '1-weg ANOVA: signaal tegenover ruis', ['anova'], anova),
]
