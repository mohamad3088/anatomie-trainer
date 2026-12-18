// Trainers klinisch redeneren (H4–H5). De waarheid zit in de functies hieronder; de grenzen van de woordscores
// komen uit H4 › "De woordscores: van buiten te kennen", de formules uit H5. De foute opties zijn de echte fouten
// die de samenvatting noemt (sens en spec verwisseld, LR− niet omgekeerd, "1 −" vergeten, in procent i.p.v. odds).
import type { Generator } from '../types'
import { eenUit, geheel, kies, metHerkansing, neem, nl, Opnieuw, rondAf, sorteer, type Fout, type Rng } from './maak'

// ---------------------------------------------------------------- de rekenregels (puur, getest)

export const KLASSEN = ['niet bruikbaar', 'zwak', 'goed', 'sterk', 'zeer sterk'] as const
export type Klasse = (typeof KLASSEN)[number]
/** Woordscore van een kracht (H4): eerst afronden tot een geheel getal; ≤ 1 niet bruikbaar, 2–5 zwak, 6–16 goed, 17–57 sterk, ≥ 58 zeer sterk. */
export function klasse(kracht: number): Klasse {
  const r = Math.round(kracht)
  return r <= 1 ? 'niet bruikbaar' : r <= 5 ? 'zwak' : r <= 16 ? 'goed' : r <= 57 ? 'sterk' : 'zeer sterk'
}
/** Stappen op de log-oddsschaal bij die woordscore: 0, ½, 1, 1½, 2. */
export const stappen = (k: Klasse) => KLASSEN.indexOf(k) / 2
/** Aantonende kracht LR+ = sens / (1 − spec); sens en spec als fractie. */
export const lrPlus = (sens: number, spec: number) => sens / (1 - spec)
/** LR− = (1 − sens) / spec. */
export const lrMin = (sens: number, spec: number) => (1 - sens) / spec
/** Uitsluitende kracht = 1 / LR− = spec / (1 − sens). */
export const uk = (sens: number, spec: number) => spec / (1 - sens)
export const odds = (p: number) => p / (1 - p)
export const kansUitOdds = (o: number) => o / (1 + o)
/** Nakans na een argument met kracht LR (Bayes in odds). */
export const nakans = (p: number, lr: number) => kansUitOdds(odds(p) * lr)
/** Positief voorspellende waarde bij een prevalentie (fracties). */
export const ppw = (prev: number, sens: number, spec: number) => (prev * sens) / (prev * sens + (1 - prev) * (1 - spec))
export const npw = (prev: number, sens: number, spec: number) => ((1 - prev) * spec) / ((1 - prev) * spec + prev * (1 - sens))

// ---------------------------------------------------------------- hulpjes

const pct = (x: number) => `${nl(x * 100, x * 100 < 10 ? 1 : 0)} %`
const getal = (x: number) => nl(x, x < 10 ? 1 : 0)
/** Kracht met een woordscore, zoals op het examen. */
const kr = (x: number) => `${getal(x)} (${klasse(x)})`
/** Een kracht die net op een afrondingsgrens valt (bv. 5,49 of 1,5) geeft discussie: opnieuw trekken. */
function geenGrens(x: number) {
  const f = x - Math.floor(x)
  if (Math.abs(f - 0.5) < 0.04) throw new Opnieuw()
}
const BRON_LR = 'H5 › De likelihood ratio: de kracht van een argument; H4 › De woordscores: van buiten te kennen'
const ARG = ['het argument', 'de test', 'het teken']
const trekSensSpec = (rng: Rng) => ({ sens: geheel(30, 99, rng) / 100, spec: geheel(50, 99, rng) / 100 })
const buur = (k: Klasse, d: number): Klasse | null => KLASSEN[KLASSEN.indexOf(k) + d] ?? null

const AK: Generator = {
  id: 'mp:gen:aantonende-kracht',
  naam: 'Aantonende kracht (LR+) berekenen en klasseren',
  groep: 'redeneren',
  hoofdstuk: 5,
  kop: 'De likelihood ratio: de kracht van een argument',
  vaardigheid: 'rekenen',
  tags: ['lr'],
  maak: (rng) =>
    metHerkansing(() => {
      const { sens, spec } = trekSensSpec(rng)
      const ak = lrPlus(sens, spec)
      for (const x of [ak, uk(sens, spec), sens / spec]) geenGrens(x)
      const k = klasse(ak)
      const andereKlasse = buur(k, 1) ?? buur(k, -1)!
      const fout: Fout[] = [
        { tekst: `LR+ = ${kr(uk(sens, spec))}`, waarom: 'Sensitiviteit en specificiteit verwisseld: spec / (1 − sens) is de uitsluitende kracht.' },
        { tekst: `LR+ = ${kr(lrMin(sens, spec))}`, waarom: 'Dat is LR− = (1 − sens) / spec: hoeveel de kans daalt bij een negatieve test.' },
        { tekst: `LR+ = ${kr(sens / spec)}`, waarom: 'De "1 −" vergeten: in de noemer staat 1 − specificiteit (het deel vals positieven).' },
        { tekst: `LR+ = ${getal(ak)} (${andereKlasse})`, waarom: `De waarde klopt, maar de klasse niet: afgerond ${Math.round(ak)} valt in "${k}" (H4).` },
        { tekst: `LR+ = ${kr((1 - spec) / sens)}`, waarom: 'Breuk omgekeerd: (1 − spec) / sens is het omgekeerde van de aantonende kracht.' },
        { tekst: `LR+ = ${kr(sens / (1 - sens))}`, waarom: 'Alleen de zieken gebruikt: de aantonende kracht vergelijkt zieken met niet-zieken (sens tegenover 1 − spec).' },
      ]
      const a = kies(ARG, rng)
      return eenUit(AK, rng, {
        casus: `Van ${a} zijn gepubliceerd: sensitiviteit ${nl(sens * 100, 0)} %, specificiteit ${nl(spec * 100, 0)} %.`,
        vraag: 'Wat is de aantonende kracht (LR+) en hoe sterk is ze volgens de woordscores?',
        juist: { tekst: `LR+ = ${kr(ak)}`, waarom: `sens / (1 − spec) = ${nl(sens, 2)} / ${nl(1 - spec, 2)} = ${nl(ak, 2)}; afgerond ${Math.round(ak)}: ${k}.` },
        fout,
        uitleg: `**LR+ = sens / (1 − spec)** = ${nl(sens, 2)} / ${nl(1 - spec, 2)} ≈ ${nl(ak, 1)}. De woordscores (van buiten kennen): ≤ 1 niet bruikbaar, 2–5 zwak, 6–16 goed, 17–57 sterk, ≥ 58 zeer sterk.`,
        bron: BRON_LR,
        data: { sens, spec, ak, klasse: k },
      })
    }),
}

const UK: Generator = {
  id: 'mp:gen:uitsluitende-kracht',
  naam: 'Uitsluitende kracht (1/LR−) berekenen en klasseren',
  groep: 'redeneren',
  hoofdstuk: 5,
  kop: 'De likelihood ratio: de kracht van een argument',
  vaardigheid: 'rekenen',
  tags: ['lr'],
  maak: (rng) =>
    metHerkansing(() => {
      const { sens, spec } = trekSensSpec(rng)
      const u = uk(sens, spec)
      for (const x of [u, lrPlus(sens, spec), spec / sens]) geenGrens(x)
      const k = klasse(u)
      const andere = buur(k, -1) ?? buur(k, 1)!
      const fout: Fout[] = [
        { tekst: `UK = ${nl(lrMin(sens, spec), 2)} (${klasse(lrMin(sens, spec))})`, waarom: 'Dat is LR− zelf. Op het examen geef je de uitsluitende kracht als getal groter dan 1: het omgekeerde, 1/LR−.' },
        { tekst: `UK = ${kr(lrPlus(sens, spec))}`, waarom: 'Sens en spec verwisseld: sens / (1 − spec) is de aantonende kracht.' },
        { tekst: `UK = ${kr(spec / sens)}`, waarom: 'De "1 −" vergeten: in de noemer staat 1 − sensitiviteit (het deel vals negatieven).' },
        { tekst: `UK = ${getal(u)} (${andere})`, waarom: `De waarde klopt, maar de klasse niet: afgerond ${Math.round(u)} is "${k}".` },
        { tekst: `UK = ${kr(sens / (1 - spec) / 2)}`, waarom: 'Geen bestaande formule: de uitsluitende kracht is spec / (1 − sens).' },
        { tekst: `UK = ${kr((1 - sens) / (1 - spec))}`, waarom: 'Verkeerde teller: bovenaan staat de specificiteit (de niet-zieken met een negatieve test).' },
      ]
      const a = kies(ARG, rng)
      return eenUit(UK, rng, {
        casus: `Van ${a} zijn gepubliceerd: sensitiviteit ${nl(sens * 100, 0)} %, specificiteit ${nl(spec * 100, 0)} %.`,
        vraag: 'Wat is de uitsluitende kracht en hoe sterk is ze?',
        juist: { tekst: `UK = ${kr(u)}`, waarom: `spec / (1 − sens) = ${nl(spec, 2)} / ${nl(1 - sens, 2)} = ${nl(u, 2)}; afgerond ${Math.round(u)}: ${k}.` },
        fout,
        uitleg: `**Uitsluitende kracht = 1/LR− = spec / (1 − sens)** ≈ ${nl(u, 1)}. Men geeft ze als getal groter dan 1, zodat je dezelfde woordscoretabel gebruikt. Een sterke uitsluiter heeft weinig vals negatieven (SnNOut).`,
        bron: BRON_LR,
        data: { sens, spec, uk: u, klasse: k },
      })
    }),
}

const WOORD: Record<Klasse, string> = { 'niet bruikbaar': 'niet bruikbare', zwak: 'zwakke', goed: 'goede', sterk: 'sterke', 'zeer sterk': 'zeer sterke' }
const ASYM: Generator = {
  id: 'mp:gen:asymmetrie',
  naam: 'Aantoner of uitsluiter? (asymmetrische argumenten)',
  groep: 'redeneren',
  hoofdstuk: 5,
  kop: 'De likelihood ratio: de kracht van een argument',
  vaardigheid: 'rekenen',
  tags: ['lr'],
  maak: (rng) =>
    metHerkansing(() => {
      const { sens, spec } = trekSensSpec(rng)
      const a = lrPlus(sens, spec)
      const u = uk(sens, spec)
      geenGrens(a)
      geenGrens(u)
      const ka = klasse(a)
      const ku = klasse(u)
      const zin = (x: Klasse, y: Klasse) => `een ${WOORD[x]} aantoner en een ${WOORD[y]} uitsluiter`
      const fout: Fout[] = []
      const voeg = (x: Klasse | null, y: Klasse | null, waarom: string) => { if (x && y && (x !== ka || y !== ku)) fout.push({ tekst: zin(x, y), waarom }) }
      voeg(ku, ka, 'Omgewisseld: de aantonende kracht is sens / (1 − spec), de uitsluitende spec / (1 − sens).')
      voeg(buur(ka, 1), ku, `De aantonende kracht is ${nl(a, 1)}: ${ka}, niet sterker.`)
      voeg(buur(ka, -1), ku, `De aantonende kracht is ${nl(a, 1)}: ${ka}, niet zwakker.`)
      voeg(ka, buur(ku, 1), `De uitsluitende kracht is ${nl(u, 1)}: ${ku}, niet sterker.`)
      voeg(ka, buur(ku, -1), `De uitsluitende kracht is ${nl(u, 1)}: ${ku}, niet zwakker.`)
      voeg(buur(ka, 1), buur(ku, 1), 'Beide te sterk ingeschat.')
      voeg(buur(ka, -1), buur(ku, -1), 'Beide te zwak ingeschat.')
      voeg(buur(ka, 2), buur(ku, -2), 'Ver naast de berekende krachten.')
      return eenUit(ASYM, rng, {
        casus: `Een klinisch teken heeft een sensitiviteit van ${nl(sens * 100, 0)} % en een specificiteit van ${nl(spec * 100, 0)} %.`,
        vraag: 'Welke uitspraak over dit argument klopt?',
        juist: { tekst: zin(ka, ku), waarom: `AK = ${nl(a, 1)} (${ka}), UK = ${nl(u, 1)} (${ku}).` },
        fout,
        uitleg: `Aantonende kracht = sens / (1 − spec) ≈ ${nl(a, 1)}; uitsluitende kracht = spec / (1 − sens) ≈ ${nl(u, 1)}. Een **asymmetrisch** argument heeft een aantonende kracht die verschilt van de uitsluitende: hoge specificiteit maakt een goede aantoner (SpPIn), hoge sensitiviteit een goede uitsluiter (SnNOut).`,
        bron: 'H5 › De likelihood ratio: de kracht van een argument; H4 › Argumenten: aantoners en uitsluiters',
        data: { sens, spec, ak: a, uk: u },
      })
    }),
}

const VOORKANSEN = [0.01, 0.02, 0.05, 0.1, 0.2, 0.25, 0.3, 0.4, 0.5]
const LRS = [2, 3, 4, 5, 6, 8, 10, 15, 20, 30]
const NAKANS: Generator = {
  id: 'mp:gen:nakans',
  naam: 'Van voorkans naar nakans (Bayes in odds)',
  groep: 'redeneren',
  hoofdstuk: 5,
  kop: 'Van voorkans naar nakans: de regel van Bayes',
  vaardigheid: 'rekenen',
  tags: ['bayes'],
  maak: (rng) =>
    metHerkansing(() => {
      const p = kies(VOORKANSEN, rng)
      const lr = kies(LRS, rng)
      const n = nakans(p, lr)
      const fout: Fout[] = [
        { tekst: pct(p), waarom: 'De voorkans blijft niet gelijk: een positief argument met kracht > 1 verhoogt de kans.' },
        { tekst: pct(nakans(p, 1 / lr)), waarom: 'Dat is wat een negatieve uitslag met uitsluitende kracht ' + lr + ' zou doen: gedeeld in plaats van vermenigvuldigd.' },
        { tekst: pct(1 - n), waarom: 'Dat is de kans dat de patiënt de ziekte níet heeft.' },
      ]
      if (p * lr < 0.99) fout.push({ tekst: pct(p * lr), waarom: 'In procent gerekend in plaats van in odds: de kracht vermenigvuldig je met de odds, niet met de kans.' })
      const o = odds(p) * lr
      if (o < 0.99) fout.push({ tekst: pct(o), waarom: `De nakans-odds (${nl(o, 2)}) niet teruggezet naar een kans: odds a/b wordt a/(a + b).` })
      fout.push({ tekst: pct(kansUitOdds(odds(p) + lr)), waarom: 'Opgeteld in plaats van vermenigvuldigd: nakans-odds = voorkans-odds × LR.' })
      if (Math.abs(n - p) < 0.02) throw new Opnieuw()
      return eenUit(NAKANS, rng, {
        casus: `Je schat de voorkans op ${pct(p)}. Het argument is aanwezig; zijn aantonende kracht (LR+) is ${lr}.`,
        vraag: 'Wat is de nakans?',
        juist: { tekst: pct(n), waarom: `odds ${nl(odds(p), 3)} × ${lr} = ${nl(o, 3)}; kans = ${nl(o, 3)} / (1 + ${nl(o, 3)}) = ${pct(n)}.` },
        fout,
        uitleg: `Reken in **odds**: voorkans-odds = p / (1 − p) = ${nl(odds(p), 3)}; × LR ${lr} = ${nl(o, 3)}; terug naar een kans: odds / (1 + odds) ≈ **${pct(n)}**. Onder ±10 % zijn odds en kans bijna gelijk.`,
        bron: 'H5 › Van voorkans naar nakans: de regel van Bayes',
        data: { p, lr, nakans: n },
      })
    }),
}

const PREVALENTIES = [1, 2, 5, 10, 20, 30, 50, 100, 200]
const PPW: Generator = {
  id: 'mp:gen:ppw',
  naam: 'Positief voorspellende waarde per 1000 patiënten',
  groep: 'redeneren',
  hoofdstuk: 5,
  kop: 'Sensitiviteit, specificiteit en de vierveldentabel',
  vaardigheid: 'rekenen',
  tags: ['bayes'],
  maak: (rng) =>
    metHerkansing(() => {
      const perDuizend = kies(PREVALENTIES, rng)
      const prev = perDuizend / 1000
      const { sens, spec } = trekSensSpec(rng)
      const w = ppw(prev, sens, spec)
      const a = 1000 * prev * sens
      const b = 1000 * (1 - prev) * (1 - spec)
      const fout: Fout[] = [
        { tekst: pct(sens), waarom: 'Dat is de sensitiviteit: het deel van de zieken met een positieve test, niet het deel van de positieven dat ziek is.' },
        { tekst: pct(spec), waarom: 'Dat is de specificiteit, een eigenschap van de test; de PPW hangt af van de voorkans.' },
        { tekst: pct(npw(prev, sens, spec)), waarom: 'Dat is de negatief voorspellende waarde: d / (c + d).' },
        { tekst: pct(prev), waarom: 'Dat is de voorkans (prevalentie) zelf, vóór de test.' },
        { tekst: pct(a / 1000), waarom: 'Echt-positieven gedeeld door alle 1000 patiënten in plaats van door alle positieven (a + b).' },
        { tekst: pct(lrPlus(sens, spec) / 100), waarom: 'De LR+ is geen kans; je moet de vierveldentabel met de echte prevalentie invullen.' },
      ]
      if (w < 0.005 || Math.abs(w - sens) < 0.02 || Math.abs(w - spec) < 0.02) throw new Opnieuw()
      return eenUit(PPW, rng, {
        casus: `In je praktijk heeft ${perDuizend} op 1000 patiënten met deze klacht de aandoening. De test heeft een sensitiviteit van ${nl(sens * 100, 0)} % en een specificiteit van ${nl(spec * 100, 0)} %.`,
        vraag: 'Hoe groot is de kans dat een patiënt met een positieve test de aandoening heeft (PPW)?',
        juist: { tekst: pct(w), waarom: `a = ${nl(a, 1)} echt-positieven, b = ${nl(b, 1)} vals-positieven; PPW = a / (a + b).` },
        fout,
        uitleg: `Vul een tabel met de **echte prevalentie** in: op 1000 patiënten ${perDuizend} zieken (a = ${perDuizend} × ${nl(sens, 2)} = ${nl(a, 1)}) en ${1000 - perDuizend} niet-zieken (b = ${1000 - perDuizend} × ${nl(1 - spec, 2)} = ${nl(b, 1)}). PPW = a / (a + b) ≈ **${pct(w)}**. Hoe lager de voorkans, hoe meer vals positieven.`,
        bron: 'H5 › Sensitiviteit, specificiteit en de vierveldentabel; H5 › Werkzitting 5: veelgestelde vragen over het rekenen',
        data: { prev, sens, spec, ppw: w },
      })
    }),
}

const STAPPEN: Generator = {
  id: 'mp:gen:stappen',
  naam: 'Stappen op de log-oddsschaal',
  groep: 'redeneren',
  hoofdstuk: 5,
  kop: 'De log-oddsschaal: rekenen in stappen',
  vaardigheid: 'rekenen',
  tags: ['bayes'],
  maak: (rng) =>
    metHerkansing(() => {
      const aantoner = rng() < 0.5
      const kracht = kies([1.2, 2, 3, 4, 5, 6, 8, 10, 12, 15, 18, 20, 25, 33, 40, 50, 60, 80, 100], rng)
      const k = klasse(kracht)
      const s = stappen(k) * (aantoner ? 1 : -1)
      const label = (x: number) => (x === 0 ? '0 stappen (geen verschuiving)' : `${x > 0 ? '+' : '−'}${nl(Math.abs(x), 1).replace(',5', '½').replace(/^0½$/, '½')} ${Math.abs(x) > 1 ? 'stappen' : 'stap'}`)
      const kandidaten = [-2, -1.5, -1, -0.5, 0, 0.5, 1, 1.5, 2].filter((x) => x !== s)
      const fout: Fout[] = kandidaten.map((x) => ({
        tekst: label(x),
        waarom: x === -s ? 'Verkeerde richting: een aanwezige aantoner gaat omhoog, een afwezig argument met uitsluitende kracht omlaag.' : `Een kracht van ${getal(kracht)} is ${k}: dat is ${label(s).replace(/^[+−]/, '')} op de log-oddsschaal.`,
      }))
      // de omgekeerde richting en de dichtste buren eerst
      const gekozen = [...fout].sort((x, y) => Number(y.tekst === label(-s)) - Number(x.tekst === label(-s)) || Math.abs(kandidaten[fout.indexOf(x)] - s) - Math.abs(kandidaten[fout.indexOf(y)] - s)).slice(0, 5)
      return eenUit(STAPPEN, rng, {
        casus: aantoner ? `Een argument met een aantonende kracht van ${getal(kracht)} is aanwezig.` : `Een argument met een uitsluitende kracht van ${getal(kracht)} is afwezig.`,
        vraag: 'Hoeveel verschuift de kans op ziekte op de log-oddsschaal (diagnostisch diagram)?',
        juist: { tekst: label(s), waarom: `kracht ${getal(kracht)} = ${k} = ${nl(Math.abs(s), 1)} stap ${aantoner ? 'omhoog' : 'omlaag'}.` },
        fout: gekozen,
        uitleg: 'Op de log-oddsschaal wordt vermenigvuldigen optellen: zwak (2–5) = ½ stap, goed (6–16) = 1 stap, sterk (17–57) = 1½ stap, zeer sterk (≥ 58) = 2 stappen; ≤ 1 = niet bruikbaar (0). Een aanwezige aantoner gaat omhoog, de afwezigheid van een uitsluiter omlaag.',
        bron: 'H5 › De log-oddsschaal: rekenen in stappen; H4 › De woordscores: van buiten te kennen',
        data: { kracht, aantoner, stappen: s },
      })
    }),
}

const TEST_OPTIES = {
  A: { tekst: 'Testen: een positieve uitslag brengt de kans boven de actiedrempel.', waarom: 'De voorkans ligt onder de drempel en de aantonende kracht is groot genoeg om erover te geraken (test A).' },
  B: { tekst: 'Niet testen: ook na een positieve uitslag blijft de kans onder de actiedrempel.', waarom: 'Voorkans onder de drempel, maar te ver eronder voor deze aantonende kracht: de test verandert het beleid niet (test B).' },
  C: { tekst: 'Testen: een negatieve uitslag brengt de kans onder de actiedrempel.', waarom: 'De voorkans ligt al boven de drempel en de uitsluitende kracht is groot genoeg om eronder te geraken (test C).' },
  D: { tekst: 'Niet testen maar behandelen: ook na een negatieve uitslag blijft de kans boven de actiedrempel.', waarom: 'Voorkans boven de drempel, maar te ver erboven voor deze uitsluitende kracht: je moet toch handelen (test D).' },
}
const TESTVELD: Generator = {
  id: 'mp:gen:testveld',
  naam: 'Heeft deze test zin? (testveld en actiedrempel)',
  groep: 'redeneren',
  hoofdstuk: 5,
  kop: 'Wanneer heeft een test zin? Het testveld',
  vaardigheid: 'rekenen',
  tags: ['drempels'],
  maak: (rng) =>
    metHerkansing(() => {
      const p = kies([0.005, 0.01, 0.02, 0.05, 0.1, 0.2, 0.3, 0.4, 0.6, 0.7, 0.8, 0.9, 0.95], rng)
      const t = kies([0.01, 0.05, 0.1, 0.2, 0.5, 0.8, 0.9], rng)
      const ak = kies([3, 5, 6, 10, 20, 40, 60], rng)
      const u = kies([2, 3, 6, 10, 20, 40], rng)
      const marge = (x: number) => Math.abs(Math.log10(odds(x)) - Math.log10(odds(t))) < 0.15
      if (marge(p)) throw new Opnieuw()
      let sit: keyof typeof TEST_OPTIES
      let na: number
      if (p < t) {
        na = nakans(p, ak)
        sit = na >= t ? 'A' : 'B'
      } else {
        na = nakans(p, 1 / u)
        sit = na < t ? 'C' : 'D'
      }
      if (marge(na)) throw new Opnieuw()
      const fout: Fout[] = (Object.keys(TEST_OPTIES) as (keyof typeof TEST_OPTIES)[]).filter((x) => x !== sit).map((x) => ({ tekst: TEST_OPTIES[x].tekst, waarom: p < t && (x === 'C' || x === 'D') ? 'De voorkans ligt onder de actiedrempel: dan gaat het om aantonen, niet om uitsluiten.' : p >= t && (x === 'A' || x === 'B') ? 'De voorkans ligt al boven de actiedrempel: dan gaat het om uitsluiten, niet om aantonen.' : `Reken na: de nakans wordt ${pct(na)}, de drempel is ${pct(t)}.` }))
      fout.push({ tekst: 'Testen tot de diagnose zeker is: pas dan beslis je.', waarom: 'Het doel van de arts is niet zekerheid, wel de actiedrempel bereiken: een test zonder invloed op het beleid heeft geen zin.' })
      fout.push({ tekst: 'Altijd testen: een test levert altijd informatie op.', waarom: 'Een test heeft alleen zin als hij je over een drempel kan brengen (binnen het testveld); anders vooral vals positieven.' })
      return eenUit(TESTVELD, rng, {
        casus: `Je schat de kans op de aandoening op ${pct(p)}. De actiedrempel is ${pct(t)}. De test heeft een aantonende kracht van ${ak} en een uitsluitende kracht van ${u}.`,
        vraag: 'Wat doe je?',
        juist: { tekst: TEST_OPTIES[sit].tekst, waarom: `${TEST_OPTIES[sit].waarom} Nakans ${p < t ? 'na een positieve' : 'na een negatieve'} uitslag ≈ ${pct(na)}.` },
        fout,
        uitleg: `Een test is alleen zinvol als hij je **over de drempel** kan brengen. Onder de drempel telt de aantonende kracht (odds × ${ak}), boven de drempel de uitsluitende (odds ÷ ${u}). Hier: ${pct(p)} → ${pct(na)} tegenover een drempel van ${pct(t)}.`,
        bron: 'H5 › Wanneer heeft een test zin? Het testveld; H5 › Fase 3: het beslismoment en de drempels',
        data: { p, t, ak, uk: u, nakans: na, situatie: sit },
      })
    }),
}

// ---------------------------------------------------------------- centraal aandachtspunt en cirkels (tabellen van H4)

type Aandacht = { casus: string; juist: string; diagnose: string; fout: Fout[]; zonderLeeftijd: string }
/** Uit H4 › Het centrale aandachtspunt (tabel met juist en fout). De casusbeschrijving is ingekort uit dezelfde rij. */
const AANDACHT: Aandacht[] = [
  { casus: 'Edgar (66) wordt bewusteloos gevonden op de gang, nadat hij al de hele dag maag-darmlast had. Na enkele minuten komt hij weer bij.', juist: 'Man, 66 jaar, transient bewustzijnsverlies', diagnose: 'Man, 66 jaar, epileptische aanval', zonderLeeftijd: 'Man, transient bewustzijnsverlies', fout: [{ tekst: 'Man, 66 jaar, maag-darmlast en bewustzijnsverlies', waarom: 'Twee elementen: één niet-pluisgegeven, anders beland je in een tunnel.' }] },
  { casus: 'Christine (64) verloor het bewustzijn na een nachtelijk toiletbezoek.', juist: 'Vrouw, 64 jaar, bewustzijnsverlies', diagnose: 'Vrouw, 64 jaar, mictiesyncope', zonderLeeftijd: 'Vrouw, bewustzijnsverlies', fout: [{ tekst: 'Bewustzijnsverlies', waarom: 'Onvolledig: geslacht en leeftijd ontbreken.' }] },
  { casus: 'Elien (32) heeft sinds enkele uren koliekpijn links in de flank.', juist: 'Vrouw, 32 jaar, acute pijn in de linkerflank', diagnose: 'Vrouw, 32 jaar, urolithiase', zonderLeeftijd: 'Koliekpijn', fout: [{ tekst: 'Vrouw, 32 jaar, acute flankpijn', waarom: 'De zijde ontbreekt: links of rechts bepaalt mee het landschap.' }] },
  { casus: 'Mevrouw Laekens (27) komt met een pijnlijke pols.', juist: 'Vrouw, 27 jaar, pijnlijke pols', diagnose: 'Vrouw, 27 jaar, septische artritis', zonderLeeftijd: 'Pijnlijke pols', fout: [] },
  { casus: 'Thijs (26) viel met zijn BMX en heeft een pijnlijke enkel.', juist: 'Man, 26 jaar, pijnlijke enkel', diagnose: 'Man, 26 jaar, enkelfractuur', zonderLeeftijd: 'Pijnlijke enkel', fout: [{ tekst: 'Man, 26 jaar, acuut trauma buitenenkel', waarom: 'Suggereert al een diagnose en leidt zo naar een tunnel.' }, { tekst: 'BMX-rijder, 26 jaar, pijnlijke enkel', waarom: 'Het BMX-rijden stuurt al richting een diagnose (tunnel); geslacht ontbreekt.' }] },
  { casus: 'Martine (67) heeft een drukkend gevoel op de borst, "als een loden cape".', juist: 'Vrouw, 67 jaar, pijn op de borst', diagnose: 'Vrouw, 67 jaar, acuut coronair syndroom', zonderLeeftijd: 'Vrouw, pijn op de borst', fout: [] },
  { casus: 'Hannah (14) heeft sinds vanmorgen acute buikpijn.', juist: 'Meisje, 14 jaar, acute buikpijn', diagnose: 'Meisje, 14 jaar, appendicitis', zonderLeeftijd: 'Acute buikpijn', fout: [] },
  { casus: 'Tine (20) neemt de pil (OAC) en heeft een gezwollen linkerkuit.', juist: 'Vrouw, 20 jaar, zwelling linkerkuit', diagnose: 'Vrouw, 20 jaar, diepe veneuze trombose', zonderLeeftijd: 'Zwelling linkerkuit', fout: [{ tekst: 'Vrouw, 20 jaar, OAC-inname', waarom: 'Dat is een risicofactor, geen klacht.' }] },
  { casus: 'Lucienne (84) is kortademig en eet minder.', juist: 'Vrouw, 84 jaar, dyspnoe', diagnose: 'Vrouw, 84 jaar, depressie', zonderLeeftijd: 'Dyspnoe', fout: [{ tekst: 'Vrouw, 84 jaar, dyspnoe en minder eetlust', waarom: 'Twee elementen: alleen bij koorts mag er een tweede bij.' }] },
  { casus: 'Marieke (27), gehuwd, zoontje van 2, pas verhuisd, heeft onhoudbare buikpijn die vanmorgen onverwacht opkwam.', juist: 'Vrouw, 27 jaar, acute buikpijn', diagnose: 'Vrouw, 27 jaar, acute appendicitis', zonderLeeftijd: 'Acute buikpijn', fout: [{ tekst: 'Gehuwde vrouw, 27 jaar, pas verhuisd, acute buikpijn', waarom: 'Gehuwd, kind en verhuis doen voor het landschap niet ter zake.' }] },
]
const AANDACHTSPUNT: Generator = {
  id: 'mp:gen:aandachtspunt',
  naam: 'Het centrale aandachtspunt formuleren',
  groep: 'redeneren',
  hoofdstuk: 4,
  kop: 'Het centrale aandachtspunt',
  vaardigheid: 'aandachtspunt',
  tags: ['aandachtspunt'],
  maak: (rng) =>
    metHerkansing(() => {
      const a = kies(AANDACHT, rng)
      const geslacht = a.juist.split(',')[0]
      const klacht = a.juist.split(', ').slice(2).join(', ')
      const fout: Fout[] = [
        ...a.fout,
        { tekst: a.diagnose, waarom: 'Dat is een diagnose: het centrale aandachtspunt is een klacht, nooit een diagnose.' },
        { tekst: a.zonderLeeftijd, waarom: 'Onvolledig: geslacht én leeftijd horen erbij, want je hypothesen hangen ervan af.' },
        { tekst: `${geslacht}, ${klacht}`, waarom: 'De leeftijd ontbreekt.' },
        { tekst: klacht.charAt(0).toUpperCase() + klacht.slice(1), waarom: 'Geslacht en leeftijd ontbreken.' },
        { tekst: `Patiënt, ${a.juist.split(', ')[1]}, ${klacht}`, waarom: 'Het geslacht ontbreekt: je hypothesen hangen ervan af.' },
        { tekst: a.juist.split(', ').slice(0, 2).join(', '), waarom: 'De klacht ontbreekt: het niet-pluisgegeven is de kern.' },
      ]
      return eenUit(AANDACHTSPUNT, rng, {
        casus: a.casus,
        vraag: 'Wat is het centrale aandachtspunt van het diagnostisch landschap?',
        juist: { tekst: a.juist, waarom: 'geslacht + leeftijd + één niet-pluisklacht.' },
        fout,
        aantal: Math.min(6, 1 + new Set(fout.map((f) => f.tekst)).size),
        uitleg: 'Het centrale aandachtspunt = **geslacht + leeftijd + één niet-pluisgegeven** (een klacht of verdachte bevinding). Nooit een diagnose of risicofactor; geen tweede klacht (behalve bij koorts), om tunneldenken te vermijden.',
        bron: 'H4 › Het centrale aandachtspunt',
      })
    }),
}

type Landschap = { casus: string; binnen: string[]; buiten: string[] }
/** Uit H4 › Oefen het landschap: wat hoort waar? (alleen de rijen zonder nuance). */
const LANDSCHAP: Landschap[] = [
  { casus: 'Edgar, 66 jaar, transient bewustzijnsverlies', binnen: ['hypoglycemie', 'TIA', 'sinus-caroticussyndroom', 'cardiale syncope', 'trauma capitis', 'epilepsie'], buiten: ['vagale syncope', 'hyperventilatie'] },
  { casus: 'Mevrouw Laekens, 27 jaar, pijnlijke pols', binnen: ['septische artritis'], buiten: ['tendinitis extensoren', 'jichtartritis', 'polskneuzing'] },
  { casus: 'Thijs, 26 jaar, pijnlijke enkel', binnen: ['enkelfractuur'], buiten: ['hematoom', 'enkeldistorsie', 'tendinopathie peroneuspezen'] },
  { casus: 'Hannah, 14 jaar, acute buikpijn', binnen: ['appendicitis', 'peritonitis', 'torsie van het ovarium', 'PID', 'extra-uteriene zwangerschap', 'pyelonefritis', 'ziekte van Crohn'], buiten: ['cystitis', 'niet-ingeklemde liesbreuk', 'stressgebonden buikpijn', 'virale enteritis', 'vaginitis', 'constipatie'] },
  { casus: 'Martine, 67 jaar, pijn op de borst', binnen: ['acuut coronair syndroom', 'longembolie', 'pneumonie', 'grote pneumothorax'], buiten: ['maagzuur', 'slokdarmspasme'] },
  { casus: 'Tine, 20 jaar, zwelling linkerkuit', binnen: ['diepe veneuze trombose', 'acuut hartfalen', 'HELLP-syndroom', 'nefrotisch syndroom', 'trauma'], buiten: ['oppervlakkige flebitis', 'veneuze insufficiëntie', 'hypothyreose'] },
  { casus: 'Marieke, 27 jaar, acute buikpijn', binnen: ['acute appendicitis', 'extra-uteriene zwangerschap', 'acute pyelonefritis', 'invaginatie', 'ovariumcyste (gedraaid of gescheurd)', 'urolithiase', 'PID'], buiten: ['constipatie', 'prikkelbaar darmsyndroom', 'virale gastro-enteritis', '(lage) urineweginfectie'] },
]
const CIRKELS: Generator = {
  id: 'mp:gen:cirkels',
  naam: 'Binnen- of buitencirkel',
  groep: 'redeneren',
  hoofdstuk: 4,
  kop: 'Oefen het landschap: wat hoort waar?',
  vaardigheid: 'cirkels',
  tags: ['cirkels'],
  maak: (rng) =>
    metHerkansing(() => {
      const l = kies(LANDSCHAP, rng)
      const nb = Math.min(l.binnen.length, 4)
      const nu = Math.min(l.buiten.length, Math.max(2, 7 - nb))
      const binnen = neem(l.binnen, nb, rng)
      const buiten = neem(l.buiten, nu, rng)
      return sorteer(CIRKELS, rng, {
        casus: `Centraal aandachtspunt: ${l.casus}.`,
        vraag: 'Zet elke hypothese in de binnen- of de buitencirkel van het diagnostisch landschap.',
        bakken: ['Binnencirkel', 'Buitencirkel'],
        items: [
          ...binnen.map((t) => ({ tekst: t, bak: 0, waarom: 'Binnencirkel: ernstig én behandelbaar, niet te missen.' })),
          ...buiten.map((t) => ({ tekst: t, bak: 1, waarom: 'Buitencirkel: minder ernstig of niet-behandelbaar, en frequent.' })),
        ],
        uitleg: 'In de **binnencirkel** staan de ziekten die ernstig én behandelbaar zijn (niet te missen, waakvlamdiagnoses); in de **buitencirkel** de minder ernstige, frequente verklaringen. Behandelbaar betekent niet te genezen, wel: snel actie nodig.',
        bron: 'H4 › Oefen het landschap: wat hoort waar?; H4 › De binnencirkel; H4 › De buitencirkel',
      })
    }),
}

export const REDENEREN: Generator[] = [AANDACHTSPUNT, CIRKELS, AK, UK, ASYM, NAKANS, PPW, STAPPEN, TESTVELD]
export { rondAf }
