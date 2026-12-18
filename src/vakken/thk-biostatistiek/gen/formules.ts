// Formules (H5–H7, H10): de juiste formule herkennen tussen benoemde vergissingen (KaTeX), en stellingen over SE,
// vrijheidsgraden, kritische punten en gemiddelde tegenover mediaan. Alle getallen worden hier berekend.
import { dec, generator, kies, naDubbelpunt, nl, schud, vier, type Kandidaat } from './basis'
import type { Generator } from '../types'

const meta = { blok: 'molenberghs' as const, vaardigheid: 'rekenen' as const }

// ---------------------------------------------------------------- 95%-BI
type Bi = { id: string; tekst: string; waarom: string }
const BI_S: { juist: string; fout: Bi[] } = {
  juist: '$\\bar{x} \\pm 1{,}96 \\cdot \\dfrac{s}{\\sqrt{n}}$',
  fout: [
    { id: 's-n', tekst: '$\\bar{x} \\pm 1{,}96 \\cdot \\dfrac{s}{n}$', waarom: 'De standaardfout is s/√n, niet s/n.' },
    { id: 's2', tekst: '$\\bar{x} \\pm 1{,}96 \\cdot \\dfrac{s^2}{\\sqrt{n}}$', waarom: 'Je gebruikt de standaardafwijking s, niet de variantie s².' },
    { id: 'zonder-n', tekst: '$\\bar{x} \\pm 1{,}96 \\cdot s$', waarom: 'Dat is een interval voor individuele metingen; voor het gemiddelde deel je s door √n (standaardfout).' },
    { id: 'sqrt-n', tekst: '$\\bar{x} \\pm 1{,}96 \\cdot s \\cdot \\sqrt{n}$', waarom: 'Je deelt door √n: met meer metingen wordt het interval smaller, niet breder.' },
    { id: 'z1', tekst: '$\\bar{x} \\pm \\dfrac{s}{\\sqrt{n}}$', waarom: 'Plus en min één standaardfout geeft ongeveer 68 %, niet 95 %: vermenigvuldig met 1,96.' },
    { id: 'mu', tekst: '$\\mu \\pm 1{,}96 \\cdot \\dfrac{s}{\\sqrt{n}}$', waarom: 'μ is net de onbekende populatiewaarde; het interval ligt rond het steekproefgemiddelde x̄.' },
  ],
}
const BI_D: { juist: string; fout: Bi[] } = {
  juist: '$\\bar{x} \\pm 1{,}96 \\cdot \\dfrac{\\sqrt{d}}{\\sqrt{n}}$',
  fout: [
    { id: 'd-sqrtn', tekst: '$\\bar{x} \\pm 1{,}96 \\cdot \\dfrac{d}{\\sqrt{n}}$', waarom: 'd is de variantie: neem eerst de wortel (√d = standaardafwijking).' },
    { id: 'd-n', tekst: '$\\bar{x} \\pm 1{,}96 \\cdot \\dfrac{d}{n}$', waarom: 'd is de variantie en je deelt door √n: √d/√n.' },
    { id: 'sqrtd-n', tekst: '$\\bar{x} \\pm 1{,}96 \\cdot \\dfrac{\\sqrt{d}}{n}$', waarom: 'De standaardfout deelt door √n, niet door n.' },
    { id: 'd', tekst: '$\\bar{x} \\pm 1{,}96 \\cdot d$', waarom: 'De variantie zelf is geen standaardfout: √d/√n.' },
  ],
}

export const formuleBi: Generator = generator(
  { ...meta, hoofdstuk: 5, id: 'formule-bi', naam: 'Formule: 95%-BI voor het gemiddelde', concepten: ['bi', 'standaardfout'], sectie: 'tbs5-standaardafwijking-standaardfout-1-96' },
  (rng) => {
    const metD = kies([false, true, true], rng)
    const set = metD ? BI_D : BI_S
    const fout = schud(set.fout, rng)
    const opties = vier({ tekst: set.juist, sleutel: 'juist' }, fout.map((f) => ({ tekst: f.tekst, waarom: f.waarom, sleutel: f.id })))
    return {
      variant: `${metD ? 'd' : 's'}/${opties.slice(1).map((o) => o.sleutel).sort().join(',')}`,
      stam: metD
        ? 'Een steekproef van $n$ metingen heeft gemiddelde $\\bar{x}$ en **variantie** $d$. **Welke formule geeft het 95%-betrouwbaarheidsinterval voor het populatiegemiddelde μ?**'
        : 'Een steekproef van $n$ metingen heeft gemiddelde $\\bar{x}$ en standaardafwijking $s$. **Welke formule geeft het 95%-betrouwbaarheidsinterval voor het populatiegemiddelde μ?**',
      opties,
      uitleg: metD ? 'De standaardafwijking is √d, de standaardfout √d/√n; 95 % ≈ ± 1,96 standaardfouten.' : 'Standaardfout = s/√n; het 95%-BI is x̄ ± 1,96 · s/√n (ongeveer ± 2 SE).',
      sectie: 'tbs5-standaardafwijking-standaardfout-1-96',
    }
  },
)

// ---------------------------------------------------------------- vrijheidsgraden (formules)
type DfVraag = { id: string; vraag: string; juist: string; fout: [string, string][]; sectie: string; concepten: string[] }
const DF: DfVraag[] = [
  {
    id: 'chi2',
    vraag: 'Hoeveel vrijheidsgraden heeft de χ²-toets voor een kruistabel met $r$ rijen en $k$ kolommen?',
    juist: '$(r-1)(k-1)$',
    fout: [
      ['$r \\cdot k$', 'Niet alle cellen zijn vrij: rij- en kolomtotalen liggen vast.'],
      ['$r + k - 2$', 'Je vermenigvuldigt (r − 1) en (k − 1), je telt ze niet op.'],
      ['$r \\cdot k - 1$', 'Ook de rij- en kolomtotalen liggen vast: (r − 1)(k − 1).'],
      ['$(r-1) \\cdot k$', 'Ook per kolom ligt één cel vast door het kolomtotaal.'],
    ],
    sectie: 'tbs7-vrijheidsgraden',
    concepten: ['vrijheidsgraden-chi2'],
  },
  {
    id: 'ongepaard',
    vraag: 'Hoeveel vrijheidsgraden heeft de ongepaarde t-toets met $n_1$ en $n_2$ personen in de twee groepen?',
    juist: '$n_1 + n_2 - 2$',
    fout: [
      ['$n_1 + n_2 - 1$', 'Je schat twee gemiddelden, dus verlies je 2 vrijheidsgraden.'],
      ['$n_1 - 1$', 'Beide groepen tellen mee: N − 2.'],
      ['$(n_1 - 1)(n_2 - 1)$', 'Die vermenigvuldiging hoort bij een kruistabel, niet bij een t-toets.'],
    ],
    sectie: 'tbs8-ongepaarde-t-toets',
    concepten: ['ongepaarde-t', 't-verdeling'],
  },
  {
    id: 'gepaard',
    vraag: 'Hoeveel vrijheidsgraden heeft de gepaarde t-toets met $n$ paren?',
    juist: '$n - 1$',
    fout: [
      ['$2n - 2$', 'Je toetst één reeks verschillen (één per paar): n − 1.'],
      ['$n - 2$', 'Je schat één gemiddeld verschil: n − 1.'],
      ['$2n - 1$', 'Er zijn n verschillen, niet 2n metingen die tellen.'],
    ],
    sectie: 'tbs8-gepaarde-t-toets',
    concepten: ['gepaarde-t', 't-verdeling'],
  },
  {
    id: 'anova',
    vraag: 'Een 1-weg-ANOVA vergelijkt $r$ groepen met in totaal $N$ personen. Wat zijn de vrijheidsgraden van de F-toets (tussen; binnen)?',
    juist: '$r-1$ en $N-r$',
    fout: [
      ['$r$ en $N$', 'Je verliest telkens vrijheidsgraden: r − 1 en N − r.'],
      ['$r-1$ en $N-1$', 'N − 1 is het totaal; binnen de groepen is het N − r.'],
      ['$N-r$ en $r-1$', 'Omgekeerd: eerst tussen (r − 1), dan binnen (N − r).'],
    ],
    sectie: 'tbs10-f-toets',
    concepten: ['anova-vrijheidsgraden'],
  },
]

export const formuleDf: Generator = generator(
  { ...meta, hoofdstuk: 7, id: 'formule-df', naam: 'Formule: vrijheidsgraden', concepten: ['vrijheidsgraden-chi2', 'anova-vrijheidsgraden'], sectie: 'tbs7-vrijheidsgraden' },
  (rng) => {
    const v = kies(DF, rng)
    const opties = vier({ tekst: v.juist }, schud(v.fout, rng).map(([tekst, waarom]) => ({ tekst, waarom })))
    return {
      variant: `${v.id}/${opties.slice(1).map((o) => o.tekst).sort().join('|')}`,
      stam: `**${v.vraag}**`,
      opties,
      uitleg: `Juist: ${v.juist}.`,
      sectie: v.sectie,
      concepten: v.concepten,
    }
  },
)

// ---------------------------------------------------------------- meervoudig toetsen
export const kansFout = (k: number) => 1 - 0.95 ** k
export const alfaSter = (k: number) => 1 - 0.95 ** (1 / k)

export const formuleAlfa: Generator = generator(
  { ...meta, hoofdstuk: 6, id: 'formule-alfa', naam: 'Formule: meervoudig toetsen', concepten: ['meervoudig-toetsen', 'alfa-correctie'], sectie: 'tbs6-correctie' },
  (rng) => {
    const modus = kies(['formule', 'kans', 'ster'] as const, rng)
    if (modus === 'formule') {
      const fout: Kandidaat[] = schud(
        [
          { tekst: '$\\alpha^* = 0{,}95^{1/k}$', waarom: 'Dat is de kans op géén fout per toets; α* is 1 min dat.' },
          { tekst: '$\\alpha^* = 1 - 0{,}95^{k}$', waarom: 'Dat is de kans op minstens één fout bij k toetsen zonder correctie.' },
          { tekst: '$\\alpha^* = 1 - 0{,}05^{1/k}$', waarom: 'Je vertrekt van 0,95 (de kans op geen fout), niet van 0,05.' },
          { tekst: '$\\alpha^* = 0{,}05^{k}$', waarom: 'Dat wordt veel te klein; de correctie is 1 − 0,95^(1/k).' },
        ],
        rng,
      )
      const opties = vier({ tekst: '$\\alpha^* = 1 - 0{,}95^{1/k}$' }, fout)
      return {
        variant: `formule/${opties.slice(1).map((o) => o.tekst).sort().join('|')}`,
        stam: 'Je voert $k$ toetsen uit en wil de kans op minstens één type I-fout op 5 % houden. **Met welk significantieniveau α* toets je elke afzonderlijke toets?**',
        opties,
        uitleg: '(1 − α*)^k = 0,95, dus α* = 1 − 0,95^(1/k). Als k stijgt, gaat α* naar 0.',
      }
    }
    if (modus === 'kans') {
      const k = kies([2, 3, 4, 5, 10, 20], rng)
      const j = kansFout(k)
      const opties = vier(
        { tekst: nl(j, 2) },
        schud(
          [
            { tekst: nl(Math.min(0.05 * k, 1), 2), waarom: `0,05 × ${k} telt de kansen gewoon op; dat overschat (en kan boven 1 komen). Juist: 1 − 0,95^${k}.` },
            { tekst: nl(0.95 ** k, 2), waarom: `0,95^${k} is de kans op géén enkele fout.` },
            { tekst: '0,05', waarom: 'Per toets is de kans 0,05, maar over meerdere toetsen stijgt de kans op minstens één fout.' },
            { tekst: nl(0.05 / k, 3), waarom: '0,05/k is een gecorrigeerd niveau per toets, niet de kans op minstens één fout.' },
          ],
          rng,
        ),
      )
      return {
        variant: `kans:${k}/${opties.slice(1).map((o) => o.tekst).sort().join('|')}`,
        stam: `Je voert ${k} onafhankelijke toetsen uit, elk met α = 0,05, terwijl alle nulhypothesen waar zijn. **Hoe groot is (afgerond) de kans op minstens één type I-fout?**`,
        opties,
        uitleg: `P(minstens één fout) = 1 − 0,95^${k} ≈ ${nl(j, 2)}.`,
        sectie: 'tbs6-hoeveel-kans-minstens-fout',
        concepten: ['meervoudig-toetsen'],
      }
    }
    const k = kies([2, 3, 4, 5], rng)
    const opties = vier(
      { tekst: dec(alfaSter(k), 4) },
      schud(
        [
          { tekst: dec(kansFout(k), 4), waarom: `Dat is 1 − 0,95^${k}: de kans op minstens één fout zonder correctie.` },
          { tekst: dec(0.95 ** (1 / k), 4), waarom: `0,95^(1/${k}) is de kans op geen fout per toets; α* = 1 min dat.` },
          { tekst: dec(0.05 * k, 4), waarom: 'Het niveau per toets moet kleiner worden, niet groter.' },
        ],
        rng,
      ),
    )
    return {
      variant: `ster:${k}/${opties.slice(1).map((o) => o.tekst).sort().join('|')}`,
      stam: `Je voert ${k} toetsen uit en wil de kans op minstens één type I-fout op 0,05 houden. **Welk significantieniveau α* gebruik je per toets?** (α* = $1 - 0{,}95^{1/k}$)`,
      opties,
      uitleg: `α* = 1 − 0,95^(1/${k}) = ${dec(alfaSter(k), 4)}.`,
    }
  },
)

// ---------------------------------------------------------------- stellingen
type Stelling = { groep: string; tekst: string; w: boolean; waarom: string; sectie: string; concepten: string[] }
const st = (groep: string, w: boolean, tekst: string, waarom: string, sectie: string, concepten: string[]): Stelling => ({ groep, tekst, w, waarom, sectie, concepten })
const SE = 'tbs5-standaardafwijking-standaardfout-1-96'
export const STELLINGEN: Stelling[] = [
  st('se', true, 'Als de steekproef groter wordt, wordt de standaardfout kleiner.', 'SE = s/√n.', SE, ['standaardfout']),
  st('se', false, 'Als de steekproef groter wordt, wordt de standaardfout groter.', 'SE = s/√n: n staat in de noemer.', SE, ['standaardfout']),
  st('gem', true, 'Als de steekproef groter wordt, verandert het gemiddelde niet systematisch.', 'Een grotere n maakt de schatting preciezer, niet groter of kleiner.', SE, ['standaardfout']),
  st('gem', false, 'Als de steekproef groter wordt, wordt het steekproefgemiddelde systematisch groter.', 'Het gemiddelde schommelt rond μ; enkel de onzekerheid (SE) daalt.', SE, ['standaardfout']),
  st('vier', true, 'Met een 4 keer zo grote steekproef wordt het betrouwbaarheidsinterval ongeveer half zo breed.', '√4 = 2: de standaardfout halveert.', 'tbs5-betrouwbaarheidsinterval', ['bi']),
  st('vier', false, 'Met een 4 keer zo grote steekproef wordt het betrouwbaarheidsinterval 4 keer zo smal.', 'De breedte hangt af van 1/√n: 4 keer n geeft een half zo breed interval.', 'tbs5-betrouwbaarheidsinterval', ['bi']),
  st('niveau', true, 'Een 99%-betrouwbaarheidsinterval is breder dan een 95%-interval uit dezelfde gegevens.', 'Meer zekerheid vraagt een breder interval (2,58 in plaats van 1,96).', 'tbs5-betrouwbaarheidsinterval', ['bi']),
  st('niveau', false, 'Een 99%-betrouwbaarheidsinterval is smaller dan een 95%-interval uit dezelfde gegevens.', 'Meer zekerheid vraagt een breder interval.', 'tbs5-betrouwbaarheidsinterval', ['bi']),
  st('chi-df', true, 'Bij de χ²-toets hoort bij meer vrijheidsgraden een groter kritisch punt.', 'df 1: 3,84; df 2: 5,99; …', 'tbs7-kritisch-punt-p-waarde', ['kritisch-punt', 'vrijheidsgraden-chi2']),
  st('chi-df', false, 'Bij de χ²-toets hoort bij meer vrijheidsgraden een kleiner kritisch punt.', 'Omgekeerd: df 1 → 3,84, df 2 → 5,99.', 'tbs7-kritisch-punt-p-waarde', ['kritisch-punt', 'vrijheidsgraden-chi2']),
  st('t-df', true, 'Bij de t-toets hoort bij minder vrijheidsgraden een groter kritisch punt.', 'df 2: 4,303; df 10: 2,228; df 1000: 1,962.', 'tbs8-waarom-t-verdeling-geen', ['t-verdeling']),
  st('t-df', false, 'Bij de t-toets hoort bij meer vrijheidsgraden een groter kritisch punt.', 'Omgekeerd: met meer df daalt het kritisch punt naar 1,96 (df 2: 4,303; df 1000: 1,962).', 'tbs8-waarom-t-verdeling-geen', ['t-verdeling']),
  st('t-norm', true, 'Bij een groot aantal vrijheidsgraden ligt het kritisch punt van de t-verdeling dicht bij 1,96.', 'df 1000: 1,962.', 'tbs8-waarom-t-verdeling-geen', ['t-verdeling']),
  st('t-norm', false, 'Het kritisch punt van de t-verdeling is altijd 1,96, los van de vrijheidsgraden.', 'Bij weinig df is het groter (df 2: 4,303).', 'tbs8-waarom-t-verdeling-geen', ['t-verdeling']),
  st('mediaan', true, 'Het gemiddelde kan groter, kleiner of gelijk aan de mediaan zijn.', 'Dat hangt af van de vorm van de verdeling.', 'tbs5-locatiematen', ['locatiematen']),
  st('mediaan', false, 'Het gemiddelde is altijd groter dan de mediaan.', 'Het kan groter, kleiner of gelijk zijn, afhankelijk van de scheefheid.', 'tbs5-locatiematen', ['locatiematen']),
  st('scheef', true, 'Bij rechtsscheve gegevens ligt het gemiddelde rechts van de mediaan.', 'De lange staart naar rechts trekt het gemiddelde mee; de mediaan is robuust.', 'tbs5-locatiematen', ['locatiematen']),
  st('scheef', false, 'Bij rechtsscheve gegevens ligt het gemiddelde links van de mediaan.', 'De lange staart naar rechts trekt het gemiddelde naar rechts.', 'tbs5-locatiematen', ['locatiematen']),
  st('396', true, 'Het kritisch punt van de χ²-toets met 1 vrijheidsgraad (3,84) is 1,96².', '1,96² = 3,84.', 'tbs7-kritisch-punt-p-waarde', ['kritisch-punt']),
  st('396', false, 'Het kritisch punt van de χ²-toets met 1 vrijheidsgraad is 1,96.', 'Het is 1,96² = 3,84.', 'tbs7-kritisch-punt-p-waarde', ['kritisch-punt']),
  st('alfa-k', true, 'Hoe meer toetsen je uitvoert, hoe kleiner het gecorrigeerde niveau α* per toets.', 'α* = 1 − 0,95^(1/k) gaat naar 0 als k stijgt.', 'tbs6-correctie', ['alfa-correctie']),
  st('alfa-k', false, 'Hoe meer toetsen je uitvoert, hoe groter het gecorrigeerde niveau α* per toets.', 'α* daalt als k stijgt.', 'tbs6-correctie', ['alfa-correctie']),
  st('se-sd', true, 'De standaardfout is de standaardafwijking gedeeld door √n.', 'SE = s/√n.', SE, ['standaardfout']),
  st('se-sd', false, 'De standaardfout is de standaardafwijking gedeeld door n.', 'SE = s/√n.', SE, ['standaardfout']),
]

export const formuleStelling: Generator = generator(
  { ...meta, vaardigheid: 'begrijpen', hoofdstuk: 5, id: 'formule-stelling', naam: 'Stellingen: SE, df en kritische punten', concepten: ['standaardfout', 'kritisch-punt'], sectie: SE },
  (rng) => {
    const groepen = schud([...new Set(STELLINGEN.map((s) => s.groep))], rng).slice(0, 4)
    const zoekFout = kies([true, false], rng)
    const per = groepen.map((g, i) => STELLINGEN.find((s) => s.groep === g && s.w === (i === 0 ? !zoekFout : zoekFout))!)
    const [juist, ...rest] = per
    const opties = vier(
      { tekst: juist.tekst, sleutel: juist.groep },
      rest.map((s) => ({ tekst: s.tekst, sleutel: s.groep, waarom: zoekFout ? `Deze stelling klopt: ${naDubbelpunt(s.waarom)}` : s.waarom })),
    )
    return {
      variant: `${zoekFout ? 'fout' : 'juist'}:${juist.groep}/${rest.map((s) => s.groep).sort().join(',')}`,
      stam: zoekFout ? '**Welke stelling is fout?**' : '**Welke stelling is juist?**',
      opties,
      uitleg: zoekFout ? `Deze stelling is fout: ${juist.waarom}` : juist.waarom,
      sectie: juist.sectie,
      concepten: juist.concepten,
    }
  },
)

export const FORMULE_GENERATOREN = [formuleBi, formuleDf, formuleAlfa, formuleStelling]
