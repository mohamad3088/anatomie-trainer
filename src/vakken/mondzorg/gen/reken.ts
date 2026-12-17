// Rekengeneratoren van Preventieve mondzorg (H2, H3, H5, H7). Waarheid in code, alleen getallen uit de samenvatting.
// Kaart-id's `pm:gen:<naam>`: nooit hernoemen. Elke foute optie is een typische rekenfout, met `waarom`.
// Botsende getallen (twee opties gelijk na afronden, of een uitkomst te dicht bij een drempel) → metHerkansing.
import type { Rng } from '../../../lib/questions'
import { shuffle } from '../../../lib/questions'
import { aanvallen, duurTekst, minutenOnder, uur, type Model } from '../stephan'
import type { Inname } from '../types'
import { getal, int, kans, metHerkansing, pick, vijf, type GenOptie, type Generator, type Opgave } from './basis'

const ppmT = (x: number) => (x < 10000 ? String(x).replace('.', ',') : getal(x, 0))
const TOX = 'H7 · Accidentele inname: reken in mg per kg'
const TOX_SECTIE = 'pm7-accidentele-inname-reken-mg'

/** dosis in mg F per kg (H7: gram × ppm/1000 / kg) */
export const fluorDosis = (gram: number, ppm: number, kg: number) => (gram * ppm) / 1000 / kg
export type ToxActie = 'observeren' | 'ziekenhuis' | 'spoed'
/** H7-tabel: < 5 melk + observeren; ≥ 5 melk + ziekenhuis; ≥ 15 spoed (IV calcium). */
export const toxActie = (dosis: number): ToxActie => (dosis >= 15 ? 'spoed' : dosis >= 5 ? 'ziekenhuis' : 'observeren')
const ACTIE_TEKST: Record<ToxActie | 'braken' | 'niets', string> = {
  observeren: 'Melk geven en thuis enkele uren observeren',
  ziekenhuis: 'Melk geven en naar het ziekenhuis ter observatie',
  spoed: 'Spoed: ziekenhuis, bewaking en intraveneus calcium',
  braken: 'Braken opwekken en daarna thuis observeren',
  niets: 'Niets doen: zoveel tandpasta is onschuldig',
}

function fluorTox(rng: Rng): Opgave {
  const kg = int(10, 30, rng)
  const ppm = pick([1000, 1000, 1450, 1450, 5000], rng)
  const gram = pick(ppm === 5000 ? [10, 20, 30, 40, 50, 75] : [10, 15, 20, 25, 30, 40, 50, 75, 100], rng)
  const dosis = fluorDosis(gram, ppm, kg)
  if (Math.abs(dosis - 5) / 5 < 0.1 || Math.abs(dosis - 15) / 15 < 0.1) throw new Error('te dicht bij een drempel')
  const mg = (gram * ppm) / 1000
  const kind = `Een kind van ${kg} kg eet ${gram} g tandpasta van ${ppmT(ppm)} ppm op.`
  const meta = { kg, ppm, gram, dosis }
  const stappen = `${gram} g × ${getal(ppm / 1000, 3)} mg/g = ${getal(mg, 1)} mg F; ${getal(mg, 1)} / ${kg} kg = ${getal(dosis, 1)} mg F/kg.`
  if (kans(0.5, rng)) {
    const f = (x: number) => `${getal(x, 1)} mg F/kg`
    const juist = f(dosis)
    const fouten: GenOptie[] = [
      { tekst: f(mg), waarom: `Dat is de totale hoeveelheid fluoride (${getal(mg, 1)} mg), nog niet gedeeld door het gewicht.` },
      { tekst: f(dosis * 10), waarom: 'Een factor 10 te veel: 1000 ppm is 1 mg F per gram, niet 10.' },
      { tekst: f(dosis / 10), waarom: 'Een factor 10 te weinig: 1000 ppm is 1 mg F per gram, niet 0,1.' },
      { tekst: f(gram / kg), waarom: 'Je deelde de gram tandpasta door het gewicht, zonder de concentratie (ppm) mee te tellen.' },
      { tekst: f((kg * ppm) / 1000 / gram), waarom: 'Gewicht en hoeveelheid zijn omgewisseld.' },
    ].filter((o) => !o.tekst.startsWith('0 ') && o.tekst !== juist)
    return {
      vraag: `${kind} Hoeveel fluoride heeft het ingenomen, per kg lichaamsgewicht?`,
      uitleg: `${stappen} Formule: dosis = gram × ppm/1000 / kg.`, opties: vijf({ tekst: juist }, fouten, rng),
      concepten: ['fluoride-toxiciteit'], sectie: TOX_SECTIE, bron: TOX, meta: { ...meta, vorm: 'getal' },
    }
  }
  const actie = toxActie(dosis)
  const waarom = (a: ToxActie | 'braken' | 'niets') =>
    a === 'braken' ? 'Bij fluoride-inname wek je geen braken op; je geeft melk (calcium).'
      : a === 'niets' ? 'Melk geven en het Antigifcentrum bellen is altijd de eerste stap.'
        : a === 'observeren' ? `Thuis observeren geldt onder 5 mg F/kg; hier is het ${getal(dosis, 1)} mg/kg.`
          : a === 'ziekenhuis' ? (dosis < 5 ? `Het ziekenhuis is voor ≥ 5 mg F/kg; hier is het ${getal(dosis, 1)} mg/kg.` : `Vanaf 15 mg F/kg is het spoed (IV calcium); hier is het ${getal(dosis, 1)} mg/kg.`)
            : `Spoed met intraveneus calcium is voor ≥ 15 mg F/kg; hier is het ${getal(dosis, 1)} mg/kg.`
  const alle: (ToxActie | 'braken' | 'niets')[] = ['observeren', 'ziekenhuis', 'spoed', 'braken', 'niets']
  return {
    vraag: `${kind} Wat doe je (na het bellen van het Antigifcentrum)?`,
    uitleg: `${stappen} ${actie === 'observeren' ? 'Onder 5 mg/kg: melk geven en enkele uren observeren, geen braken opwekken.' : actie === 'ziekenhuis' ? 'Vanaf 5 mg/kg (waarschijnlijk toxische dosis): melk geven en naar het ziekenhuis.' : 'Vanaf 15 mg/kg: spoed, bewaking en intraveneus calcium.'}`,
    opties: vijf({ tekst: ACTIE_TEKST[actie] }, alle.filter((a) => a !== actie).map((a) => ({ tekst: ACTIE_TEKST[a], waarom: waarom(a) })), rng),
    concepten: ['fluoride-toxiciteit'], sectie: TOX_SECTIE, bron: TOX, meta: { ...meta, vorm: 'actie', actie },
  }
}

// ----- ppm -----
/** De concentratieladder (H7, tabel). */
export const LADDER: { naam: string; ppm: number }[] = [
  { naam: 'gefluorideerd drinkwater', ppm: 0.7 },
  { naam: 'spoeling 0,05% NaF', ppm: 225 },
  { naam: 'spoeling 0,2% NaF', ppm: 900 },
  { naam: 'kindertandpasta', ppm: 1000 },
  { naam: 'tandpasta volwassene', ppm: 1450 },
  { naam: 'tandpasta op voorschrift', ppm: 5000 },
  { naam: 'gel (APF)', ppm: 12300 },
  { naam: 'fluoridelak', ppm: 22600 },
  { naam: 'zilverdiaminefluoride 38%', ppm: 44800 },
]

function ppmVraag(rng: Rng): Opgave {
  const vorm = pick(['mg', 'procent', 'ladder'] as const, rng)
  if (vorm === 'mg') {
    const ppm = pick([1000, 1450, 5000], rng)
    const gram = pick([0.125, 0.25, 0.5, 1, 1.5, 2], rng)
    const mg = (gram * ppm) / 1000
    const f = (x: number) => `${getal(x, 4)} mg F`
    const fouten: GenOptie[] = [
      { tekst: f(gram * ppm), waarom: 'Je vergat te delen door 1000: 1 ppm = 1 mg per kg, dus per gram is het ppm/1000 mg.' },
      { tekst: f(mg * 10), waarom: 'Een factor 10 te veel.' },
      { tekst: f(mg / 10), waarom: 'Een factor 10 te weinig.' },
      { tekst: f(ppm / 1000), waarom: `Dat is de hoeveelheid in 1 g, niet in ${getal(gram, 3)} g.` },
      { tekst: f(gram / ppm * 1000), waarom: 'Gram gedeeld door ppm in plaats van vermenigvuldigd.' },
    ]
    return {
      vraag: `Hoeveel fluoride zit er in ${getal(gram, 3)} g tandpasta van ${ppmT(ppm)} ppm?`,
      uitleg: `${ppmT(ppm)} ppm = ${getal(ppm / 1000, 3)} mg F per gram, dus ${getal(gram, 3)} g × ${getal(ppm / 1000, 3)} = ${getal(mg, 4)} mg F.`,
      opties: vijf({ tekst: f(mg) }, fouten.filter((o) => o.tekst !== f(mg)), rng),
      concepten: ['fluoride-toxiciteit'], sectie: 'pm7-wat-is-fluoride-hoeveel', bron: 'H7 · Wat is fluoride en hoeveel zit erin?', meta: { vorm, ppm, gram, mg },
    }
  }
  if (vorm === 'procent') {
    const p = pick([225, 900, 1000, 1450, 5000, 12300, 22600, 44800], rng)
    const f = (x: number) => `${getal(x, 5)}%`
    const pct = p / 10000
    const fouten: GenOptie[] = [
      { tekst: f(pct * 10), waarom: 'Een factor 10 te veel: 1 ppm = 0,0001%, dus delen door 10.000.' },
      { tekst: f(pct / 10), waarom: 'Een factor 10 te weinig: delen door 10.000, niet door 100.000.' },
      { tekst: f(pct * 100), waarom: 'Je deelde door 100 (zoals bij een gewoon percentage) in plaats van door 10.000.' },
      { tekst: f(pct / 100), waarom: 'Een factor 100 te weinig.' },
    ]
    return {
      vraag: `Een product bevat ${ppmT(p)} ppm fluoride. Hoeveel procent is dat?`,
      uitleg: `1 ppm = 1 mg per liter (of kg) = 0,0001%. Dus ${ppmT(p)} ppm = ${ppmT(p)} / 10.000 = ${f(pct)}.`,
      opties: vijf({ tekst: f(pct) }, fouten, rng),
      concepten: ['fluoride-toxiciteit'], sectie: 'pm7-wat-is-fluoride-hoeveel', bron: 'H7 · Wat is fluoride en hoeveel zit erin?', meta: { vorm, p, pct },
    }
  }
  const vijfP = shuffle(LADDER, rng).slice(0, 5)
  const hoog = kans(0.5, rng)
  const juist = vijfP.reduce((a, b) => ((hoog ? b.ppm > a.ppm : b.ppm < a.ppm) ? b : a))
  return {
    vraag: `Welk product heeft de ${hoog ? 'hoogste' : 'laagste'} fluorideconcentratie?`,
    uitleg: `De ladder (×10 per stap): ${LADDER.map((l) => `${l.naam} ${ppmT(l.ppm)}`).join(' < ')} ppm.`,
    opties: vijf({ tekst: juist.naam }, vijfP.filter((l) => l !== juist).map((l) => ({ tekst: l.naam, waarom: `${l.naam}: ${ppmT(l.ppm)} ppm; ${juist.naam}: ${ppmT(juist.ppm)} ppm.` })), rng),
    concepten: ['hoge-concentratie-fluoride'], sectie: 'pm7-concentratieladder', bron: 'H7 · De concentratieladder', meta: { vorm, hoog, juist: juist.ppm, getoond: vijfP.map((l) => l.ppm) },
  }
}

// ----- tandpasta volgens leeftijd -----
type TpCombo = { ppm: number; h: 'rijstkorrel' | 'erwt' | 'borstel' }
const TP_TEKST = (c: TpCombo) => `${c.ppm ? `${ppmT(c.ppm)} ppm` : 'fluoridevrij'}, ${c.h === 'rijstkorrel' ? 'een rijstkorrel (0,125 g)' : c.h === 'erwt' ? 'een erwt (0,25 g)' : '0,5–1 g (1–2 cm)'}`
const GRAM = { rijstkorrel: 0.125, erwt: 0.25, borstel: 0.75 }
/** EAPD (H7): < 2 jaar 1000 rijstkorrel; 2–5 1000 erwt (hoog risico ook > 1000, bv. 1450, zelfde erwt); ≥ 6 1450 0,5–1 g. */
export function tandpastaAdvies(leeftijd: number): TpCombo { return leeftijd < 2 ? { ppm: 1000, h: 'rijstkorrel' } : leeftijd < 6 ? { ppm: 1000, h: 'erwt' } : { ppm: 1450, h: 'borstel' } }

function tandpastaVraag(rng: Rng): Opgave {
  const maanden = pick([10, 14, 18, 30, 36, 48, 60, 84, 108, 144], rng)
  const jaar = maanden / 12
  const lft = maanden < 24 ? `${maanden} maanden` : `${Math.floor(jaar)} jaar`
  const bron = 'H7 · Tandpasta volgens leeftijd (EAPD 2019)', sectie = 'pm7-tandpasta-volgens-leeftijd'
  if (kans(0.3, rng)) {
    // mg F per poetsbeurt
    const c = tandpastaAdvies(jaar)
    const mg = (GRAM[c.h] * c.ppm) / 1000
    if (c.h === 'borstel') throw new Error('0,5–1 g is een bereik: geen rekenvraag')
    const f = (x: number) => `${getal(x, 4)} mg F`
    const andere = c.h === 'erwt' ? 'rijstkorrel' : 'erwt'
    return {
      vraag: `Een kind van ${lft} poetst met de aanbevolen tandpasta en hoeveelheid. Hoeveel fluoride is dat per poetsbeurt?`,
      uitleg: `${TP_TEKST(c)}: ${getal(GRAM[c.h], 3)} g × ${getal(c.ppm / 1000, 3)} mg/g = ${getal(mg, 4)} mg F.`,
      opties: vijf({ tekst: f(mg) }, [
        { tekst: f((GRAM[andere] * c.ppm) / 1000), waarom: `Dat is een ${andere} (${getal(GRAM[andere], 3)} g); op ${lft} is het een ${c.h}.` },
        { tekst: f((GRAM[c.h] * 1450) / 1000), waarom: `Gerekend met 1450 ppm; onder 6 jaar is de norm 1000 ppm.` },
        { tekst: f(GRAM[c.h] * c.ppm), waarom: 'Niet gedeeld door 1000 (1000 ppm = 1 mg per gram).' },
        { tekst: f((GRAM[c.h] * c.ppm) / 10000), waarom: 'Een factor 10 te weinig: 1000 ppm = 1 mg per gram.' },
        { tekst: f((GRAM[c.h] * 500) / 1000), waarom: 'Gerekend met 500 ppm: dat oude advies is vervangen door 1000 ppm.' },
      ], rng),
      concepten: ['fluoride-tandpasta'], sectie, bron, meta: { vorm: 'mg', jaar, mg },
    }
  }
  const risico = jaar >= 2 && jaar < 6 && kans(0.4, rng)
  if (risico) {
    const juist: TpCombo = { ppm: 1450, h: 'erwt' }
    const fouten: [TpCombo, string][] = [
      [{ ppm: 1450, h: 'borstel' }, 'Wel meer ppm, maar dezelfde kleine hoeveelheid (een erwt): het fluorosevenster.'],
      [{ ppm: 1000, h: 'rijstkorrel' }, 'Een rijstkorrel is voor jonger dan 2 jaar.'],
      [{ ppm: 500, h: 'erwt' }, '500 ppm is het oude advies en haalt de norm niet.'],
      [{ ppm: 0, h: 'erwt' }, 'Fluoridevrij beschermt niet even goed, zeker niet bij een hoog risico.'],
    ]
    return {
      vraag: `Een kind van ${lft} heeft een hoog cariësrisico. Naast 1000 ppm, een erwt: welke tandpasta mag hier ook?`,
      uitleg: 'Bij hoog cariësrisico kan tussen 2 en 6 jaar ook meer dan 1000 ppm (bv. 1450), met dezelfde kleine hoeveelheid (een erwt).',
      opties: vijf({ tekst: TP_TEKST(juist) }, fouten.map(([c, w]) => ({ tekst: TP_TEKST(c), waarom: w })), rng),
      concepten: ['fluoride-tandpasta'], sectie, bron, meta: { vorm: 'risico', jaar },
    }
  }
  const juist = tandpastaAdvies(jaar)
  const kandidaten: [TpCombo, string][] = [
    [{ ppm: 1000, h: 'rijstkorrel' }, 'Een rijstkorrel is de hoeveelheid tot 2 jaar.'],
    [{ ppm: 1000, h: 'erwt' }, jaar < 2 ? 'Een erwt is voor 2 tot 6 jaar; jonger dan 2 jaar is het een rijstkorrel.' : 'Een erwt van 1000 ppm is voor 2 tot 6 jaar; vanaf 6 jaar 1450 ppm, 0,5–1 g.'],
    [{ ppm: 1450, h: 'borstel' }, 'Volwassenentandpasta, 0,5–1 g, is vanaf 6 jaar.'],
    [{ ppm: 500, h: jaar < 2 ? 'rijstkorrel' : 'erwt' }, '500 ppm is het oude advies voor jonge kinderen; het is vervangen door 1000 ppm.'],
    [{ ppm: 0, h: jaar < 6 ? 'erwt' : 'borstel' }, 'Fluoridevrije tandpasta beschermt niet even goed.'],
    [{ ppm: 1000, h: 'borstel' }, 'Een kindertandpasta op een volle borstel past bij geen enkele leeftijd.'],
  ]
  return {
    vraag: `Welke tandpasta en hoeveelheid raad je aan voor een kind van ${lft}, 2× per dag?`,
    uitleg: 'EAPD (en Gezond Leven): eerste tand tot 2 jaar 1000 ppm, een rijstkorrel; 2–6 jaar 1000 ppm, een erwt; vanaf 6 jaar 1450 ppm, 0,5–1 g. Uitspuwen, niet naspoelen.',
    opties: vijf({ tekst: TP_TEKST(juist) }, shuffle(kandidaten.filter(([c]) => TP_TEKST(c) !== TP_TEKST(juist)), rng).map(([c, w]) => ({ tekst: TP_TEKST(c), waarom: w })), rng),
    concepten: ['fluoride-tandpasta'], sectie, bron, meta: { vorm: 'advies', jaar, juist },
  }
}

// ----- epidemiologie (H2–H3) -----
const pct = (x: number) => `${getal(100 * x, 1)}%`
function epiVraag(rng: Rng): Opgave {
  const vorm = pick(['prevalentie', 'incidentie', 'dmft', 'rr', 'or', 'design'] as const, rng)
  const groep = pick(['kinderen van 5 jaar', 'adolescenten van 15–18 jaar', 'kinderen van 12 jaar', 'bewoners van een woonzorgcentrum'], rng)
  if (vorm === 'prevalentie') {
    const n = int(200, 900, rng), k = int(Math.round(n * 0.1), Math.round(n * 0.6), rng)
    const p = k / n
    return {
      vraag: `In een regio worden ${n} ${groep} op één moment onderzocht; ${k} van hen hebben tekenen van tandbederf. Wat is de prevalentie?`,
      uitleg: `Prevalentie = aantal met de aandoening / totaal, op één moment: ${k}/${n} = ${pct(p)}.`,
      opties: vijf({ tekst: pct(p) }, [
        { tekst: pct(k / (n - k)), waarom: `Gedeeld door wie geen tandbederf heeft (${n - k}): dat is een odds, geen prevalentie.` },
        { tekst: pct((n - k) / n), waarom: 'Dat is het aandeel zonder tandbederf.' },
        { tekst: pct(p / 10), waarom: 'Een factor 10 te klein.' },
        { tekst: pct(Math.min(0.99, p * 1.5)), waarom: 'Rekenfout: deel het aantal gevallen door het totaal.' },
        { tekst: pct(k / (n + k)), waarom: 'Het totaal is de hele groep, niet groep + gevallen.' },
      ], rng),
      concepten: ['epi-maten'], sectie: 'pm2-prevalentie', bron: 'H2 · Prevalentie', meta: { vorm, n, k, p },
    }
  }
  if (vorm === 'incidentie') {
    const n = int(200, 900, rng), jaren = int(1, 4, rng), k = int(Math.round(n * 0.05), Math.round(n * 0.3), rng)
    const i = k / n / jaren
    const f = (x: number) => `${getal(x, 3)} per jaar`
    return {
      vraag: `${n} ${groep} zonder tandbederf worden ${jaren === 1 ? 'één jaar' : `${jaren} jaar`} gevolgd. In die periode krijgen ${k} van hen tandbederf. Wat is de incidentie?`,
      uitleg: `Incidentie = nieuwe gevallen / populatie × 1/periode: ${k}/${n}${jaren > 1 ? ` / ${jaren}` : ''} = ${f(i)}.`,
      opties: vijf({ tekst: f(i) }, [
        ...(jaren > 1 ? [{ tekst: f(k / n), waarom: `Niet gedeeld door de periode (${jaren} jaar).` }, { tekst: f((k / n) * jaren), waarom: 'Vermenigvuldigd met de periode in plaats van erdoor gedeeld.' }] : []),
        { tekst: f(k / (n - k) / jaren), waarom: 'Gedeeld door wie geen tandbederf kreeg in plaats van door de hele populatie.' },
        { tekst: f((n - k) / n / jaren), waarom: 'Dat is het aandeel dat gezond bleef.' },
        { tekst: f(k / n / jaren / 10), waarom: 'Een factor 10 te klein.' },
        { tekst: f((k / n / jaren) * 10), waarom: 'Een factor 10 te groot.' },
      ], rng),
      concepten: ['epi-maten'], sectie: 'pm2-incidentie', bron: 'H2 · Incidentie', meta: { vorm, n, k, jaren, i },
    }
  }
  if (vorm === 'dmft') {
    const D = int(0, 4, rng), M = int(1, 3, rng), F = int(1, 7, rng), ortho = int(1, 2, rng), trauma = ortho === 1 ? 2 : 1
    const c = D + M + F
    return {
      vraag: `Een volwassene heeft ${D} tand${D === 1 ? '' : 'en'} met een cariëscaviteit, ${M + ortho} ontbrekende tanden (waarvan ${ortho} getrokken voor een orthodontische behandeling, de rest door cariës) en ${F + trauma} gevulde tanden (waarvan ${trauma} na een fietsongeval, de rest door cariës). Wat is de DMFT?`,
      uitleg: `DMFT = D + M + F, en M en F tellen alleen tanden die omwille van cariës ontbreken of gevuld zijn: ${D} + ${M} + ${F} = ${c}.`,
      opties: vijf({ tekst: String(c) }, [
        { tekst: String(c + ortho), waarom: 'De tanden die voor de orthodontie getrokken werden, tellen niet mee: M is alleen "omwille van cariës".' },
        { tekst: String(c + trauma), waarom: 'De vullingen na het ongeval tellen niet mee: F is alleen "omwille van cariës".' },
        { tekst: String(c + ortho + trauma), waarom: 'Alle ontbrekende en gevulde tanden meegeteld, ook die zonder cariës.' },
        { tekst: String(c - M), waarom: 'De door cariës getrokken tanden (M) tellen wel mee.' },
        { tekst: String(D), waarom: 'De DMF-index meet de cariëservaring: ook M en F tellen.' },
      ], rng),
      concepten: ['dmf-index'], sectie: 'pm3-hoe-meet-je-caries', bron: 'H3 · Hoe meet je cariës? (DMF-index)', meta: { vorm, D, M, F, c },
    }
  }
  if (vorm === 'rr' || vorm === 'or') {
    const a = int(10, 80, rng), b = int(20, 200, rng), c = int(5, 60, rng), d = int(20, 200, rng)
    const RR = a / (a + b) / (c / (c + d)), OR = (a * d) / (b * c)
    const expo = pick(['dagelijks frisdrank drinken', 'roken', 'geen fluoridetandpasta gebruiken'], rng)
    const visual = { soort: 'tabel' as const, kolommen: ['', 'cariës', 'geen cariës'], rijen: [[expo, String(a), String(b)], ['niet', String(c), String(d)]] }
    const f = (x: number) => getal(x, 2)
    if (vorm === 'rr') return {
      vraag: `In een cohortstudie worden jongeren gevolgd volgens blootstelling (${expo}). De tabel geeft wie na de opvolging cariës had. Wat is het relatief risico (RR)?`,
      uitleg: `RR = [a/(a+b)] / [c/(c+d)] = (${a}/${a + b}) / (${c}/${c + d}) = ${f(RR)}.`,
      opties: vijf({ tekst: f(RR) }, [
        { tekst: f(OR), waarom: 'Dat is de odds ratio (ad/bc), de maat van een case-controlstudie.' },
        { tekst: f(1 / RR), waarom: 'Omgekeerd: het risico bij de blootgestelden staat in de teller.' },
        { tekst: f(a / c), waarom: 'Alleen de zieken vergeleken, zonder te delen door de groepsgrootte.' },
        { tekst: f(a / (a + c) / (b / (b + d))), waarom: 'De tabel per kolom gelezen in plaats van per rij (blootgesteld of niet).' },
        { tekst: f(a / (a + b) - c / (c + d)), waarom: 'Dat is een verschil van risico\'s, geen verhouding.' },
      ].filter((o) => Number(o.tekst.replace(',', '.')) > 0), rng),
      concepten: ['epi-maten', 'studieopzet'], sectie: 'pm2-observationeel-onderzoek', bron: 'H2 · Observationeel onderzoek (cohort, RR)', visual, meta: { vorm, a, b, c, d, RR },
    }
    return {
      vraag: `In een case-controlstudie vergelijk je jongeren met en zonder cariës en vraag je achteraf naar de blootstelling (${expo}). Wat is de odds ratio (OR)?`,
      uitleg: `OR = (a × d) / (b × c) = (${a} × ${d}) / (${b} × ${c}) = ${f(OR)}. Een case-controlstudie is altijd retrospectief; een risico (RR) kan je er niet uit berekenen.`,
      opties: vijf({ tekst: f(OR) }, [
        { tekst: f(RR), waarom: 'Dat is het relatief risico van een cohortstudie; bij case-control bereken je de odds ratio.' },
        { tekst: f(1 / OR), waarom: 'Omgekeerd: ad/bc, niet bc/ad.' },
        { tekst: f((a * b) / (c * d)), waarom: 'Verkeerde kruisproducten: OR = ad/bc.' },
        { tekst: f(a / c), waarom: 'Alleen de cellen van de zieken vergeleken.' },
        { tekst: f((a + d) / (b + c)), waarom: 'Opgeteld in plaats van vermenigvuldigd.' },
      ], rng),
      concepten: ['epi-maten', 'studieopzet'], sectie: 'pm2-observationeel-onderzoek', bron: 'H2 · Observationeel onderzoek (case-control, OR)', visual, meta: { vorm, a, b, c, d, OR },
    }
  }
  const DESIGNS = ['Cohortonderzoek', 'Case-controlonderzoek', 'Gerandomiseerde klinische trial', 'Interventiestudie', 'Cross-sectioneel onderzoek'] as const
  const expo = pick(['frisdrank', 'een elektrische tandenborstel', 'tabak'], rng)
  const SCEN: Record<(typeof DESIGNS)[number], string> = {
    'Cohortonderzoek': `Onderzoekers volgen een groep jongeren van hetzelfde geboortejaar vijf jaar lang en vergelijken wie wel en wie geen ${expo} gebruikt; ze tellen wie gingivitis ontwikkelt.`,
    'Case-controlonderzoek': `Onderzoekers kiezen patiënten mét parodontitis en vergelijkbare personen zonder, en vragen allemaal naar hun vroegere gebruik van ${expo}.`,
    'Gerandomiseerde klinische trial': 'Patiënten die aan de inclusiecriteria voldoen, krijgen door loting een nieuwe fluoridelak of de standaardlak; na twee jaar vergelijkt men de nieuwe laesies.',
    'Interventiestudie': 'In de scholen van één stad start een wekelijkse fluoridemondspoeling; een vergelijkbare stad zonder spoeling dient als controle, met een nulmeting in beide.',
    'Cross-sectioneel onderzoek': 'Bij alle kinderen van 12 jaar in een provincie wordt op één moment de DMFT gemeten, om te weten hoe vaak cariës voorkomt.',
  }
  const WAAROM: Record<(typeof DESIGNS)[number], string> = {
    'Cohortonderzoek': 'Een cohort vertrekt van de blootstelling en volgt de groep in de tijd.',
    'Case-controlonderzoek': 'Case-control vertrekt van de aandoening en kijkt altijd terug (retrospectief).',
    'Gerandomiseerde klinische trial': 'Een RCT wijst de behandeling toe door toeval (loting) in een klinische setting.',
    'Interventiestudie': 'Een interventiestudie meet het effect van een interventie in de bevolking, met een controlegroep en nulmeting.',
    'Cross-sectioneel onderzoek': 'Cross-sectioneel = één meetmoment, het geeft de prevalentie.',
  }
  const juist = pick(DESIGNS, rng)
  return {
    vraag: `${SCEN[juist]} Welk type onderzoek is dit?`,
    uitleg: WAAROM[juist],
    opties: vijf({ tekst: juist }, DESIGNS.filter((d) => d !== juist).map((d) => ({ tekst: d, waarom: `${WAAROM[d]} Dat past hier niet.` })), rng),
    concepten: ['studieopzet'], sectie: 'pm2-analytisch-onderzoek', bron: 'H2 · Analytisch onderzoek', meta: { vorm, juist },
  }
}

// ----- Stephan-curve (H4–H5) -----
const ETEN: { label: string; soort: Inname['soort'] }[] = [
  { label: 'een koekje', soort: 'suiker' }, { label: 'een glas fruitsap', soort: 'drank' }, { label: 'een snoepje', soort: 'suiker' },
  { label: 'een blikje frisdrank', soort: 'drank' }, { label: 'een boterham met choco', soort: 'suiker' }, { label: 'een maaltijd', soort: 'maaltijd' },
]
function stephanVraag(rng: Rng): Opgave {
  const bron = 'H5 · Hoeveel of hoe vaak? Frequentie wint'
  if (kans(0.5, rng)) {
    const per = pick([20, 25, 30], rng)
    const n = int(3, 8, rng)
    const tijden = shuffle(Array.from({ length: 16 }, (_, k) => 7 * 60 + k * 60), rng).slice(0, n).sort((a, b) => a - b)
    const suiker: Inname[] = tijden.map((t) => ({ tijd: t, ...pick(ETEN, rng) }))
    const vrij = shuffle(Array.from({ length: 16 }, (_, k) => 7 * 60 + 30 + k * 60), rng).slice(0, int(1, 2, rng))
    const neutraal: Inname[] = vrij.map((t) => ({ tijd: t, soort: kans(0.5, rng) ? 'water' : 'kaas', label: '' }))
    neutraal.forEach((i) => { i.label = i.soort === 'water' ? 'een glas water' : 'een blokje kaas' })
    const alles = [...suiker, ...neutraal].sort((a, b) => a.tijd - b.tijd)
    const m: Model = { minutenPerInname: per }
    const min = minutenOnder(alles, m)
    const f = (x: number) => `± ${duurTekst(x)}`
    return {
      vraag: `Iemand eet en drinkt op één dag: ${alles.map((i) => `${uur(i.tijd)} ${i.label}`).join(', ')}. Reken met de vuistregel "elke suikerinname = ${per} minuten onder pH 5,5". Hoe lang zit de plaque die dag onder de kritische pH?`,
      uitleg: `${n} suikermomenten × ${per} min = ${duurTekst(min)}. Water en kaas geven geen zuuraanval (kaas beschermt zelfs). Hoe vaak telt zwaarder dan hoeveel.`,
      opties: vijf({ tekst: f(min) }, [
        { tekst: f((n + neutraal.length) * per), waarom: 'Water en kaas meegeteld: die geven geen zuuraanval.' },
        { tekst: f((n - 1) * per), waarom: 'Eén suikermoment te weinig geteld (ook een maaltijd of drankje is een inname).' },
        { tekst: f(n * 60), waarom: 'Elke inname is volgens de vuistregel 20 à 30 minuten onder 5,5, geen uur.' },
        { tekst: f(n * per * 2), waarom: 'Dubbel geteld: de vuistregel geeft de tijd onder 5,5 per inname.' },
        { tekst: f(per), waarom: 'Elke inname is een nieuwe zuuraanval: de tijd telt per moment op.' },
      ].filter((o) => o.tekst !== f(min)), rng),
      concepten: ['stephan-curve'], sectie: 'pm5-d-hoeveel-of-hoe', bron, meta: { vorm: 'minuten', per, innames: alles, min },
    }
  }
  // welk patroon geeft de meeste tijd onder 5,5? (aparte momenten tellen)
  const ii = (uren: number[], soort: Inname['soort']): Inname[] => uren.map((h) => ({ tijd: h * 60, soort }))
  const PATRONEN: { tekst: string; innames: Inname[] }[] = [
    { tekst: 'een zak snoep in één keer na het middageten', innames: [{ tijd: 12 * 60, soort: 'maaltijd' }, { tijd: 12 * 60 + 15, soort: 'suiker' }] },
    { tekst: 'dezelfde zak snoep over 6 momenten', innames: [8, 10, 12, 14, 16, 18].map((h) => ({ tijd: h * 60, soort: 'suiker' as const })) },
    { tekst: 'drie maaltijden, alleen water tussendoor', innames: [...ii([8, 12, 18], 'maaltijd'), ...ii([10, 15], 'water')] },
    { tekst: 'drie maaltijden en één zoet tussendoortje', innames: [8, 12, 15, 18].map((h) => ({ tijd: h * 60, soort: h === 15 ? 'suiker' as const : 'maaltijd' as const })) },
    { tekst: 'slokjes frisdrank op 8 momenten', innames: [8, 9.5, 11, 12.5, 14, 15.5, 17, 18.5].map((h) => ({ tijd: h * 60, soort: 'drank' as const })) },
    { tekst: 'frisdrank bij elk van de drie maaltijden', innames: [8, 12, 18].map((h) => ({ tijd: h * 60, soort: 'maaltijd' as const })) },
    { tekst: 'drie maaltijden en kaas als tussendoortje', innames: [...ii([8, 12, 18], 'maaltijd'), ...ii([15], 'kaas')] },
  ]
  const m: Model = { minutenPerInname: 25 }
  const gekozen = shuffle(PATRONEN, rng).slice(0, 5)
  const score = gekozen.map((p) => ({ p, a: aanvallen(p.innames, m), min: minutenOnder(p.innames, m) }))
  const max = Math.max(...score.map((s) => s.min))
  if (score.filter((s) => s.min === max).length !== 1) throw new Error('geen unieke grootste')
  const juist = score.find((s) => s.min === max)!
  return {
    vraag: 'Welk eetpatroon geeft de meeste tijd per dag onder pH 5,5?',
    uitleg: `${juist.p.tekst}: ${juist.a} aparte zuuraanvallen. Elke inname is een nieuwe zuuraanval en het speeksel krijgt geen tijd om te herstellen: hoe vaak telt zwaarder dan hoeveel.`,
    opties: vijf({ tekst: juist.p.tekst }, score.filter((s) => s !== juist).map((s) => ({ tekst: s.p.tekst, waarom: `${s.a} ${s.a === 1 ? 'zuuraanval' : 'aparte zuuraanvallen'}: minder tijd onder 5,5 dan ${juist.a}.` })), rng),
    concepten: ['stephan-curve', 'voedingsadvies'], sectie: 'pm5-d-hoeveel-of-hoe', bron, meta: { vorm: 'patroon', aanvallen: score.map((s) => s.a) },
  }
}

export const REKEN_GENERATOREN: Generator[] = [
  { id: 'pm:gen:fluor-tox', titel: 'Fluoride-intoxicatie: mg per kg en wat doe je', hoofdstuk: 7, sectie: TOX_SECTIE, concepten: ['fluoride-toxiciteit'], maak: fluorTox },
  { id: 'pm:gen:ppm', titel: 'ppm, mg en procent', hoofdstuk: 7, sectie: 'pm7-wat-is-fluoride-hoeveel', concepten: ['fluoride-toxiciteit', 'hoge-concentratie-fluoride'], maak: ppmVraag },
  { id: 'pm:gen:tandpasta-hoeveelheid', titel: 'Tandpasta volgens leeftijd', hoofdstuk: 7, sectie: 'pm7-tandpasta-volgens-leeftijd', concepten: ['fluoride-tandpasta'], maak: tandpastaVraag },
  { id: 'pm:gen:epi', titel: 'Prevalentie, incidentie, DMFT, RR en OR', hoofdstuk: 2, sectie: 'pm2-prevalentie', concepten: ['epi-maten', 'dmf-index', 'studieopzet'], maak: epiVraag },
  { id: 'pm:gen:stephan', titel: 'Stephan-curve: tijd onder pH 5,5', hoofdstuk: 5, sectie: 'pm5-d-hoeveel-of-hoe', concepten: ['stephan-curve', 'voedingsadvies'], maak: stephanVraag },
].map(metHerkansing)
