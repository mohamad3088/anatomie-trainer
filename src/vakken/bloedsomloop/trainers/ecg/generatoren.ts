// Generatoren van de trainer 'ecg'. Elke generator: (rng, moeilijkheid) => Opgave, kaart-id bl:gen:<naam>.
// Contract en regels: ../LEESMIJ.md. De waarheid komt uit model.ts (projectie, Bazett, papier) en ritmes.ts (ritmemodellen);
// de tekening gebruikt exact dezelfde parameters (beeld = de slagen zelf).
import { eis, geheel, getal, kans, kies, mc, mcVast, metHerkansing, nl, schud, stapjes, type Rng } from '../basis'
import type { Generator, Moeilijkheid, Opgave, Stap } from '../types'
import { kaartId } from '../types'
import {
  afstandTotGrens, alsJson, asUitIenAVF, bazett, graden, HOEK, isoLid, LEDEN, msPerGrootHokje, msPerMm, netto, normHoek,
  positieveLeden, projectie, qtUitQtc, sector, SECTOR_NAAM, slag, slagLid,
  type Aanduiding, type EcgBeeld, type HexBeeld, type Lid, type Paneel, type Sector, type Slag, type Spoor,
} from './model'
import { KENMERK, maakRitme, RITME_NAAM, RITMES, VERWARBAAR, type Ritme } from './ritmes'

// ---------------------------------------------------------------- secties (samenvatting H4)

export const S = {
  as: 'bl4-stap-3-de-elektrische-hartas-frontaal-vlak',
  vector: 'bl4-elementaire-begrippen-hartvector-en-afleidingen',
  freq: 'bl4-stap-2-de-hartfrequentie',
  kalibratie: 'bl4-kalibratie',
  nomenclatuur: 'bl4-nomenclatuur-deflexies-segmenten-intervallen',
  qt: 'bl4-het-qt-interval',
  intervallen: 'bl4-stap-4-intervallen-en-verhoudingen',
  ritme: 'bl4-ritmestoornissen',
  blok: 'bl4-abnormale-geleiding-vertraging-en-blok',
  fibrillatie: 'bl4-fibrillatie',
  prikkel: 'bl4-abnormale-prikkelvorming',
  ischemie: 'bl4-de-ischemievector',
  wanden: 'bl4-de-12-afleidingen',
} as const

const M = 1.5 // grootte van de QRS-vector in mV (15 mm)
const mm = (mv: number) => `${mv > 0.0001 ? '+' : mv < -0.0001 ? '−' : ''}${nl(Math.abs(mv) * 10, 1)} mm`
const teken = (x: number) => (x > 1e-9 ? 'positief' : x < -1e-9 ? 'negatief' : 'iso-elektrisch')
const plus = (x: number) => (x > 1e-9 ? '+' : '−')

function basis(naam: string, concept: string, m: Moeilijkheid, sectie: string, vaardigheid: Opgave['vaardigheid'] = 'ecg') {
  return { id: kaartId(naam), trainer: 'ecg' as const, concept, moeilijkheid: m, sectie, vaardigheid }
}

// ---------------------------------------------------------------- beelden

/** De extremiteitsafleidingen bij een as: per afleiding twee slagen (RR 800 ms), panelen van 1600 ms. */
export function ledenBeeld(as: number, leden: readonly Lid[] = LEDEN, notities = false, kolommen = 3): EcgBeeld {
  const panelen: Paneel[] = leden.map((l) => {
    const sp: Spoor = { naam: l, slagen: [slagLid(as, l, 400, M), slagLid(as, l, 1200, M)] }
    return { spoor: sp, van: 0, tot: 1600, label: l, notitie: notities ? `netto ${mm(netto(sp.slagen[0]))}` : undefined }
  })
  return { soort: 'ecg', snelheid: 25, kolommen: Math.min(kolommen, leden.length), rijHoogte: 40, panelen }
}

export function strookBeeld(sporen: Spoor[], duur: number, snelheid: 25 | 50 = 25, rijHoogte = 40, aanduidingen?: Aanduiding[]): EcgBeeld {
  return { soort: 'ecg', snelheid, kolommen: 1, rijHoogte, panelen: sporen.map((sp) => ({ spoor: sp, van: 0, tot: duur, label: sp.naam })), ...(aanduidingen ? { aanduidingen } : {}) }
}

const hex = (as: number | null, toonAs = true): HexBeeld => ({ soort: 'hexaxiaal', as, toonAs })

// ---------------------------------------------------------------- hartas

const tekens = (as: number, leden: readonly Lid[]) => leden.map((l) => `${l} ${teken(projectie(as, l))}`).join(', ')

/** Wat een sector op het ECG geeft (tekens van I, II, aVF). */
const HANDTEKENING: Record<Sector, string> = {
  normaal: 'I en II allebei positief',
  links: 'I positief maar II en aVF negatief',
  rechts: 'I negatief en aVF positief',
  extreem: 'I en aVF allebei negatief',
}

function asUitleg(as: number): string {
  const i = projectie(as, 'I', M)
  const f = projectie(as, 'aVF', M)
  return `Netto QRS (R − S) in I = ${mm(i)}, in aVF = ${mm(f)}. Zet I uit op de as van 0° en aVF op de as van +90° en trek de loodlijnen: de vector wijst naar ${graden(as)} (de hoek waarvan de tangens aVF/I is, in het kwadrant van de tekens: I ${plus(i)}, aVF ${plus(f)}).\n\nDat is een ${SECTOR_NAAM[sector(as)].toLowerCase()}. Controle: de afleiding loodrecht op de as is het kleinst (bijna iso-elektrisch), de afleiding die het meest langs de as ligt het grootst.`
}

export const asExact: Generator = {
  naam: 'ecg-as-exact', trainer: 'ecg', concept: 'hartas', titel: 'Hartas in graden (geometrische methode)', sectie: S.as,
  maak: (rng, m) => metHerkansing(() => {
    const as = m === 1 ? stapjes(-30, 150, 15, rng) : m === 2 ? stapjes(-90, 175, 5, rng) : stapjes(-170, 170, 5, rng)
    // geen hoek precies op een grens (−30°, +90°, 180°, −90°): de uitleg noemt een sector (controle 19/12)
    eis(afstandTotGrens(as) >= 5)
    const marge = m === 1 ? 15 : 10
    return {
      ...basis('ecg-as-exact', 'hartas', m, S.as),
      vraag: `Bepaal de gemiddelde elektrische hartas uit de zes extremiteitsafleidingen (25 mm/s, 10 mm/mV).${m === 1 ? ' De netto uitslag van het QRS staat bij elke afleiding.' : ''}\n\nGeef een hoek tussen −180° en +180° (positief = naar onder, aVF = +90°).`,
      beeld: alsJson(ledenBeeld(as, LEDEN, m === 1)),
      ...getal(as, {
        marge: 0, margeAbs: marge, eenheid: '°', decimalen: 0,
        fouten: [
          { waarde: normHoek(-as), fout: 'Teken van aVF omgekeerd: positieve hoeken wijzen naar onder (aVF = +90°), negatieve naar boven (aVL = −30°).' },
          { waarde: normHoek(90 - as), fout: 'I en aVF verwisseld: I staat op 0°, aVF op +90°.' },
          { waarde: normHoek(as + 180), fout: 'Je nam de negatieve pool: de vector wijst naar de afleiding waarin het QRS positief is.' },
        ],
      }),
      uitleg: asUitleg(as),
    }
  }),
}

export const asSector: Generator = {
  naam: 'ecg-as-sector', trainer: 'ecg', concept: 'hartas', titel: 'Normale as, linker-, rechterasdeviatie of extreme as', sectie: S.as,
  maak: (rng, m) => metHerkansing(() => {
    const as = m === 3 && kans(0.4, rng) ? stapjes(-80, -5, 5, rng) : stapjes(-175, 180, 5, rng)
    eis(afstandTotGrens(as) >= (m === 1 ? 20 : 10))
    const juist = sector(as)
    const hier = tekens(as, ['I', 'II', 'aVF'])
    const fout: Record<string, string> = {}
    for (const s of ['normaal', 'links', 'rechts', 'extreem'] as Sector[]) fout[SECTOR_NAAM[s]] = `Een ${SECTOR_NAAM[s].toLowerCase()} geeft ${HANDTEKENING[s]}. Hier: ${hier}.`
    return {
      ...basis('ecg-as-sector', 'hartas', m, S.as),
      vraag: 'In welke sector ligt de hartas van dit ECG?',
      beeld: alsJson(ledenBeeld(as)),
      ...mcVast(Object.values(SECTOR_NAAM), SECTOR_NAAM[juist], fout),
      uitleg: `Tekens: ${hier}. ${asUitleg(as)}\n\nGrenzen (H4): normaal −30° tot +90°, linkerasdeviatie −30° tot −90°, rechterasdeviatie +90° tot 180°, extreme as 180° tot −90°. Valkuil: I positief en aVF negatief kan nog normaal zijn (0° tot −30°): beslis dan met II (loodrecht op −30°).`,
    }
  }),
}

type Gebied = { id: string; tekst: string; van: number; tot: number; kenmerk: string }
const GEBIEDEN: Gebied[] = [
  { id: 'q1', tekst: 'Tussen 0° en +90°', van: 0, tot: 90, kenmerk: 'I positief en aVF positief ("two thumbs up")' },
  { id: 'q2', tekst: 'Tussen 0° en −90°', van: -90, tot: 0, kenmerk: 'I positief en aVF negatief' },
  { id: 'q3', tekst: 'Tussen +90° en 180°', van: 90, tot: 180, kenmerk: 'I negatief en aVF positief' },
  { id: 'q4', tekst: 'Tussen −90° en −180°', van: -180, tot: -90, kenmerk: 'I negatief en aVF negatief' },
]
const GEBIEDEN_II: Gebied[] = [
  GEBIEDEN[0],
  { id: 'q2a', tekst: 'Tussen −30° en 0°', van: -30, tot: 0, kenmerk: 'I positief, aVF negatief en II nog positief' },
  { id: 'q2b', tekst: 'Tussen −30° en −90°', van: -90, tot: -30, kenmerk: 'I positief, aVF negatief en II negatief' },
  GEBIEDEN[2], GEBIEDEN[3],
]
const inGebied = (as: number, g: Gebied) => as > g.van && as < g.tot

export const asKwadrant: Generator = {
  naam: 'ecg-as-kwadrant', trainer: 'ecg', concept: 'hartas', titel: 'Kwadrantmethode met I en aVF (en II)', sectie: S.as,
  maak: (rng, m) => metHerkansing(() => {
    const metII = m === 3
    const as = metII && kans(0.6, rng) ? stapjes(-85, -5, 5, rng) : stapjes(-175, 175, 5, rng)
    const grenzen = metII ? [0, 90, 180, -90, -30] : [0, 90, 180, -90]
    eis(Math.min(...grenzen.map((g) => Math.abs(normHoek(as - g)))) >= 10)
    const lijst = metII ? GEBIEDEN_II : GEBIEDEN
    const juist = lijst.find((g) => inGebied(as, g))!
    const leden: Lid[] = metII ? ['I', 'II', 'aVF'] : ['I', 'aVF']
    const hier = tekens(as, leden)
    const a = mc(juist.tekst, lijst.filter((g) => g !== juist).map((g) => ({ tekst: g.tekst, fout: `Dat gebied geeft ${g.kenmerk}. Hier: ${hier}.` })), rng)
    return {
      ...basis('ecg-as-kwadrant', 'hartas', m, S.as),
      vraag: `Gebruik de kwadrantmethode${metII ? ' (met II als controle)' : ''}: waar ligt de hartas?`,
      beeld: alsJson(ledenBeeld(as, leden, false, leden.length)),
      ...a,
      uitleg: `${hier}. I wijst naar 0°, aVF naar +90°: ${juist.kenmerk} betekent ${juist.tekst.toLowerCase()} (hier precies ${graden(as)}).${metII ? '\n\nII staat loodrecht op −30°: is II nog positief, dan ligt de as boven −30° en is ze normaal; is II negatief, dan is er een linkerasdeviatie.' : ''}`,
    }
  }),
}

export const asIso: Generator = {
  naam: 'ecg-as-isoelektrisch', trainer: 'ecg', concept: 'hartas', titel: 'Iso-elektrische afleiding en loodlijnmethode', sectie: S.as,
  maak: (rng, m) => {
    const L = kies(LEDEN, rng)
    const as = normHoek(HOEK[L] + (kans(0.5, rng) ? 90 : -90))
    const iso = isoLid(as)!
    if (m < 3) {
      return {
        ...basis('ecg-as-isoelektrisch', 'hartas', m, S.as),
        vraag: 'In welke afleiding is het QRS iso-elektrisch (de R even groot als de S, netto 0)? Klik op de afleiding.',
        beeld: alsJson({ ...ledenBeeld(as), klikPanelen: true }),
        vorm: 'aanklik',
        doelen: LEDEN.map((l) => (l === iso ? { id: l, label: l } : { id: l, label: l, fout: `In ${l} is het QRS netto ${teken(projectie(as, l))} (${mm(projectie(as, l, M))}): de as staat er niet loodrecht op.` })),
        juist: iso,
        uitleg: `${iso} is iso-elektrisch: de hartvector (${graden(as)}) staat loodrecht op ${iso} (${graden(HOEK[iso])}), dus de projectie is nul. Loodlijnmethode: de as ligt op ${graden(HOEK[iso])} ± 90°, aan de kant van de afleidingen die positief zijn.`,
      }
    }
    // m3: de as uit de iso-elektrische afleiding; de juiste kant volgt uit een positieve afleiding
    const ref = LEDEN.filter((l) => Math.abs(projectie(as, l)) > 0.8)
    const pos = ref.find((l) => projectie(as, l) > 0)!
    const a = mc(graden(as), [
      { tekst: graden(normHoek(as + 180)), fout: `Verkeerde kant van de loodlijn: ${pos} is positief, dus de vector wijst naar ${pos} (${graden(HOEK[pos])}).` },
      { tekst: graden(HOEK[iso]), fout: 'De as ligt loodrecht op de iso-elektrische afleiding, niet erlangs.' },
      { tekst: graden(normHoek(HOEK[iso] + 180)), fout: 'De as ligt loodrecht op de iso-elektrische afleiding, niet langs haar negatieve pool.' },
    ], rng)
    return {
      ...basis('ecg-as-isoelektrisch', 'hartas', m, S.as),
      vraag: `Gebruik de loodlijnmethode. Welke hartas heeft dit ECG?`,
      beeld: alsJson(ledenBeeld(as)),
      ...a,
      uitleg: `${iso} (${graden(HOEK[iso])}) is iso-elektrisch, dus de as ligt op ${graden(normHoek(HOEK[iso] + 90))} of ${graden(normHoek(HOEK[iso] - 90))}. ${pos} is duidelijk positief: de vector wijst naar ${pos}, dus ${graden(as)}.`,
    }
  },
}

const ledenTekst = (l: Lid[]) => (l.length ? l.join(', ') : 'geen enkele')

export const asPositief: Generator = {
  naam: 'ecg-as-positief', trainer: 'ecg', concept: 'hartas', titel: 'Omgekeerd: welke afleidingen zijn positief?', sectie: S.vector,
  maak: (rng, m) => metHerkansing(() => {
    if (m >= 2 && kans(0.4, rng)) {
      const as = stapjes(-175, 180, 5, rng)
      const p = LEDEN.map((l) => ({ l, c: projectie(as, l) })).sort((x, y) => y.c - x.c)
      eis(p[0].c - p[1].c >= 0.05 && p[1].c - p[2].c >= 0.05)
      const iso = [...p].sort((x, y) => Math.abs(x.c) - Math.abs(y.c))[0]
      const fouten = [
        { tekst: p[p.length - 1].l, fout: `${p[p.length - 1].l} heeft de grootste negatieve uitslag: de vector wijst van die afleiding weg.` },
        { tekst: p[1].l, fout: `${p[1].l} is ook positief, maar ligt verder van de as dan ${p[0].l}: de uitslag is kleiner.` },
        { tekst: iso.l, fout: `${iso.l} staat (bijna) loodrecht op de as: daar is de uitslag het kleinst.` },
      ]
      return {
        ...basis('ecg-as-positief', 'hartas', m, S.vector, 'redeneren'),
        vraag: `De hartas is ${graden(as)}. In welke extremiteitsafleiding is het QRS het grootst positief?`,
        beeld: alsJson(hex(as)),
        ...mc(p[0].l, fouten, rng),
        uitleg: `De uitslag is de projectie van de vector op de afleiding: M·cos(hoek tussen as en afleiding). ${p[0].l} (${graden(HOEK[p[0].l])}) ligt het dichtst bij ${graden(as)}, dus daar is de positieve uitslag het grootst.`,
      }
    }
    const as = m === 1 ? stapjes(-15, 135, 30, rng) : stapjes(-165, 165, 30, rng)
    const juist = positieveLeden(as)
    const a = mc(ledenTekst(juist), [
      { tekst: ledenTekst(positieveLeden(-as)), fout: 'Je spiegelde de as: positieve hoeken wijzen naar onder (aVF = +90°), negatieve naar boven (aVL = −30°).' },
      { tekst: ledenTekst(positieveLeden(normHoek(as + 180))), fout: 'Je nam de negatieve pool: het QRS is positief als de vector naar de positieve pool van de afleiding wijst.' },
      { tekst: ledenTekst(positieveLeden(normHoek(90 - as))), fout: 'Je verwisselde I (0°) en aVF (+90°).' },
      { tekst: ledenTekst(positieveLeden(normHoek(as + 60))), fout: 'Je draaide de as 60° te ver (II staat op +60°, III op +120°).' },
    ], rng)
    return {
      ...basis('ecg-as-positief', 'hartas', m, S.vector, 'redeneren'),
      vraag: `De hartas is ${graden(as)}. In welke extremiteitsafleidingen is het QRS netto positief?`,
      beeld: alsJson(hex(as)),
      ...a,
      uitleg: `Een afleiding is positief als de vector naar haar positieve pool wijst, dus als de hoek tussen as en afleiding kleiner is dan 90°. Bij ${graden(as)}: ${LEDEN.map((l) => `${l} (${graden(HOEK[l])}) ${teken(projectie(as, l))}`).join(', ')}.`,
    }
  }),
}

// ---------------------------------------------------------------- frequentie

/** Sinusslagen met RR, eerste R-top op een dikke lijn. */
function sinusOpRaster(rr: number, duur: number, eersteR: number, opt: { pr?: number; qt?: number } = {}): Slag[] {
  const qt = opt.qt ?? Math.round(qtUitQtc(400, rr))
  const r: Slag[] = []
  for (let top = eersteR; top < duur - 120; top += rr) r.push(slag({ q: top - 36, pr: opt.pr ?? 160, qrs: 90, qt }))
  return r
}

export const freqRegelmatig: Generator = {
  naam: 'ecg-frequentie', trainer: 'ecg', concept: 'frequentie', titel: 'Hartfrequentie bij een regelmatig ritme (25 en 50 mm/s)', sectie: S.freq,
  maak: (rng, m) => {
    const snelheid: 25 | 50 = m === 1 ? 25 : m === 2 ? kies([25, 50] as const, rng) : kans(0.65, rng) ? 50 : 25
    const groot = msPerGrootHokje(snelheid)
    const klein = msPerMm(snelheid)
    let rr: number
    if (m === 1) rr = kies([2, 3, 4, 5, 6], rng) * groot
    else if (snelheid === 25) rr = geheel(10, 37, rng) * klein
    else rr = kans(0.5, rng) ? geheel(4, 14, rng) * groot : geheel(20, 74, rng) * klein
    const hf = 60000 / rr
    const nK = rr / klein
    const nG = rr / groot
    const duur = snelheid === 25 ? 6000 : 3000
    const eersteR = 2 * groot
    const sp: Spoor = { naam: 'II', slagen: sinusOpRaster(rr, duur, eersteR) }
    const regel = snelheid === 25 ? 300 : 600
    const fouten = snelheid === 25
      ? [
          { waarde: 600 / nG, fout: 'Verkeerde papiersnelheid: de regel van 600 geldt bij 50 mm/s; bij 25 mm/s is een groot hokje 200 ms (300/aantal).' },
          { waarde: 1500 / nG, fout: '1500 hoort bij kleine hokjes; bij grote hokjes is het 300/aantal.' },
          { waarde: 300 / nK, fout: '300 hoort bij grote hokjes; bij kleine hokjes is het 1500/aantal.' },
        ]
      : [
          { waarde: 300 / nG, fout: 'Verkeerde papiersnelheid: bij 50 mm/s is een groot hokje maar 100 ms, dus 600/aantal grote hokjes (niet 300).' },
          { waarde: 600 / nK, fout: '600 hoort bij grote hokjes; tel je kleine hokjes, reken dan met RR = aantal × 20 ms.' },
        ]
    return {
      ...basis('ecg-frequentie', 'frequentie', m, S.freq, 'rekenen'),
      vraag: `Ritmestrook II, papiersnelheid ${snelheid} mm/s, regelmatig ritme. Hoeveel bedraagt de hartfrequentie?`,
      beeld: alsJson(strookBeeld([sp], duur, snelheid, 30)),
      ...getal(hf, { marge: 0.03, eenheid: '/min', decimalen: 0, fouten }),
      uitleg: `Tussen twee R-toppen liggen ${nl(nK, 1)} kleine hokjes (${nl(nG, 1)} grote). Bij ${snelheid} mm/s is 1 klein hokje ${klein} ms en 1 groot hokje ${groot} ms, dus RR = ${nl(rr, 0)} ms.\n\nHF = 60 000 / RR = ${nl(hf, 1)}/min. Kort: ${regel} / aantal grote hokjes${snelheid === 25 ? ' of 1500 / aantal kleine hokjes' : ''} (bij ${snelheid} mm/s).`,
    }
  },
}

export const freqOnregelmatig: Generator = {
  naam: 'ecg-frequentie-onregelmatig', trainer: 'ecg', concept: 'frequentie', titel: 'Hartfrequentie bij een onregelmatig ritme (tellen)', sectie: S.freq,
  maak: (rng, m) => metHerkansing(() => {
    const sec = m === 3 ? kies([5, 6, 10], rng) : 5
    const duur = sec * 1000
    const slagen: Slag[] = []
    let top = geheel(150, 450, rng)
    while (top < duur - 150) {
      slagen.push(slag({ q: top - 36, qrs: 90, qt: 320, geenP: true }))
      top += geheel(360, 1050, rng)
    }
    const n = slagen.length
    eis(n >= 4)
    const maal = 60 / sec
    const hf = n * maal
    const rr1 = (slagen[1].q! - slagen[0].q!) / 200
    const sp: Spoor = { naam: 'II', slagen, ruis: { soort: 'vkf', zaad: geheel(1, 1e6, rng) } }
    const fouten = [
      { waarde: 300 / rr1, fout: 'De regel van 300 werkt alleen bij een regelmatig ritme: één RR-interval zegt hier niets.' },
      ...(sec !== 5 ? [{ waarde: n * 12, fout: `× 12 geldt voor een strook van 5 s; deze strook duurt ${sec} s (× ${maal}).` }] : [{ waarde: n * 10, fout: 'Een strook van 5 s maal 12 (niet 10): 60 s / 5 s = 12.' }]),
      ...(sec !== 10 ? [{ waarde: n * 6, fout: `× 6 geldt voor een strook van 10 s; deze strook duurt ${sec} s (× ${maal}).` }] : []),
    ]
    return {
      ...basis('ecg-frequentie-onregelmatig', 'frequentie', m, S.freq, 'rekenen'),
      vraag: `Onregelmatig ritme, papiersnelheid 25 mm/s. ${m === 1 ? `De strook duurt ${sec} s.` : `De strook is ${sec * 5} grote hokjes lang.`} Hoeveel bedraagt de gemiddelde ventrikelfrequentie?`,
      beeld: alsJson(strookBeeld([sp], duur, 25, 30)),
      ...getal(hf, { marge: 0, margeAbs: maal / 2, eenheid: '/min', decimalen: 0, fouten }),
      uitleg: `Bij een onregelmatig ritme tel je de QRS-complexen op een strook van bekende duur. ${sec * 5} grote hokjes × 200 ms = ${sec} s. Er staan ${n} QRS-complexen op: ${n} × (60 / ${sec}) = ${n} × ${maal} = ${nl(hf, 0)}/min.\n\nDit is voorkamerfibrillatie: geen P-golven, onregelmatig onregelmatig.`,
    }
  }),
}

// ---------------------------------------------------------------- intervallen

type Maat = 'PR' | 'QRS' | 'QT'

/** Eén slag op het raster: P-begin op 400 ms. Alle intervallen zijn een geheel aantal kleine hokjes. */
export function rasterSlag(pr: number, qrs: number, qt: number): Slag {
  return slag({ q: 400 + pr, pr, qrs, qt, pd: 100 })
}

function kiesWaarden(rng: Rng, snelheid: 25 | 50, m: Moeilijkheid) {
  const k = msPerMm(snelheid)
  const uit = (lijst: number[]) => kies(lijst.filter((x) => Math.abs(x / k - Math.round(x / k)) < 1e-9), rng)
  const reeks = (van: number, tot: number, stap: number) => Array.from({ length: Math.floor((tot - van) / stap) + 1 }, (_, i) => van + i * stap)
  const pr = uit(m === 3 ? reeks(80, 320, 20).filter((x) => x !== 120 && x !== 200) : reeks(120, 320, 20))
  const qrs = uit(m === 3 ? [80, 140, 160, 180] : reeks(80, 160, 20))
  const qt = uit(reeks(320, 480, 20))
  return { pr, qrs, qt }
}

const MAAT_NAAM: Record<Maat, string> = { PR: 'het PR-interval', QRS: 'de QRS-duur', QT: 'het QT-interval' }

export const intervalMeten: Generator = {
  naam: 'ecg-interval-meten', trainer: 'ecg', concept: 'intervallen', titel: 'PR, QRS en QT opmeten', sectie: S.intervallen,
  maak: (rng, m) => {
    const snelheid: 25 | 50 = m === 1 ? 25 : kies([25, 50] as const, rng)
    const k = msPerMm(snelheid)
    const { pr, qrs, qt } = kiesWaarden(rng, snelheid, m)
    const welk: Maat = kies(['PR', 'QRS', 'QT'] as const, rng)
    const s = rasterSlag(pr, qrs, qt)
    const sp: Spoor = { naam: 'II', slagen: [s] }
    const tDuur = s.te! - s.ts!
    const juist = welk === 'PR' ? pr : welk === 'QRS' ? qrs : qt
    const ander = snelheid === 25 ? 50 : 25
    const snelFout = { waarde: (juist * snelheid) / ander, fout: `Verkeerde papiersnelheid: bij ${snelheid} mm/s is 1 mm ${k} ms (niet ${msPerMm(ander)} ms).` }
    const fouten = welk === 'PR'
      ? [snelFout, ...(pr > 100 ? [{ waarde: pr - 100, fout: 'Je mat het PR-segment (einde P tot begin QRS); het PR-interval begint bij het begin van de P-golf.' }] : [])]
      : welk === 'QRS'
        ? [snelFout]
        : [snelFout, { waarde: qt - tDuur, fout: 'Je mat tot het begin van de T-golf: het QT loopt tot het einde van de T.' }, { waarde: qt - qrs, fout: 'Je mat vanaf het einde van het QRS (ST-interval); het QT begint bij het begin van het QRS.' }]
    const meet = getal(juist, { marge: 0, margeAbs: k, eenheid: 'ms', decimalen: 0, fouten })
    const vraag = `Ritmestrook II, ${snelheid} mm/s, 10 mm/mV. Meet ${MAAT_NAAM[welk]} (in ms).`
    const meetUitleg = `${MAAT_NAAM[welk][0].toUpperCase() + MAAT_NAAM[welk].slice(1)} loopt ${welk === 'PR' ? 'van het begin van de P-golf tot het begin van het QRS' : welk === 'QRS' ? 'van het begin tot het einde van het QRS' : 'van het begin van het QRS tot het einde van de T-golf'}: ${nl(juist / k, 0)} kleine hokjes × ${k} ms = ${juist} ms.`
    const beeld = alsJson(strookBeeld([sp], 1400, snelheid, 30))
    const kop = basis('ecg-interval-meten', 'intervallen', m, S.intervallen, 'ecg')
    if (m < 3) return { ...kop, vraag, beeld, ...meet, uitleg: `${meetUitleg} Normaal (H4): PR 120–200 ms, QRS 80–100 ms, QTc 360–450 ms (man).` }
    const stap: Stap = { ...meet, vraag, uitleg: meetUitleg, punten: 1 }
    if (welk === 'QT') {
      const rr = kies([600, 750, 800, 1000, 1200].filter((x) => bazett(qt, x) >= 340 && bazett(qt, x) <= 520), rng)
      const qtc = bazett(qt, rr)
      return {
        ...kop, beeld, stappen: [stap],
        vraag: `De hartfrequentie is ${nl(60000 / rr, 0)}/min (RR = ${rr} ms). Wat is het QTc volgens Bazett?`,
        ...getal(qtc, { marge: 0.04, eenheid: 'ms', decimalen: 0, fouten: bazettFouten(qt, rr) }),
        uitleg: `QTc = QT / √RR (RR in s) = ${qt} / √${nl(rr / 1000, 2)} = ${nl(qtc, 0)} ms.`,
      }
    }
    const waarde = welk === 'PR' ? pr : qrs
    // vierde optie: de klassieke verwarring tussen PR (AV-geleiding) en QRS (ventrikeldepolarisatie)
    const verwar = welk === 'PR'
      ? { tekst: 'Verlengd door een bundeltakblok', fout: 'Een bundeltakblok verbreedt het QRS; het PR-interval (AV-geleiding) verandert er niet door.' }
      : { tekst: 'Verbreed door een AV-blok 1e graad', fout: 'Een AV-blok 1e graad verlengt het PR-interval; het QRS blijft smal.' }
    const lijst = welk === 'PR'
      ? ['Kort (< 120 ms): pre-excitatie via een extra verbinding', 'Normaal (120–200 ms)', 'Verlengd (> 200 ms): AV-blok 1e graad', verwar.tekst]
      : ['Normaal (< 100 ms)', 'Onvolledig bundeltakblok (100–120 ms)', 'Volledig bundeltakblok (> 120 ms)', verwar.tekst]
    const i = welk === 'PR' ? (waarde < 120 ? 0 : waarde <= 200 ? 1 : 2) : waarde < 100 ? 0 : waarde <= 120 ? 1 : 2
    return {
      ...kop, beeld, stappen: [stap],
      vraag: `Wat besluit je uit ${MAAT_NAAM[welk]} van ${waarde} ms?`,
      ...mcVast(lijst, lijst[i], Object.fromEntries(lijst.map((t) => [t, t === verwar.tekst ? verwar.fout : `${waarde} ms valt niet in dat bereik.`]))),
      uitleg: welk === 'PR'
        ? 'PR = AV-geleidingstijd, normaal 120–200 ms (H4). Langer dan 200 ms met elke P doorgeleid = AV-blok 1e graad; abnormaal kort = de prikkel gaat buiten de AV-knoop om (Kent-bundel, pre-excitatie, H4 casus 2).'
        : 'Een bundeltakblok maakt het QRS breder dan 100 ms: onvolledig bij 100–120 ms, volledig bij meer dan 120 ms (H4).',
      sectie: welk === 'PR' ? S.intervallen : S.blok,
    }
  },
}

function bazettFouten(qt: number, rr: number) {
  return [
    { waarde: qt * Math.sqrt(rr / 1000), fout: 'Vermenigvuldigd met √RR in plaats van gedeeld.' },
    { waarde: qt / (rr / 1000), fout: 'Zonder wortel: Bazett deelt door √RR.' },
    { waarde: qt / Math.sqrt(rr), fout: 'RR in ms ingevuld: in de formule van Bazett staat RR in seconden.' },
    { waarde: qt, fout: 'Niet gecorrigeerd: QTc = QT / √RR.' },
  ]
}

/** n kleine hokjes (25 mm/s) als "a grote hokjes × 200 ms + b kleine hokjes × 40 ms". */
const hokjes = (n: number) => {
  const g = Math.floor(n / 5)
  const k = n % 5
  return `${g} grote hokjes × 200 ms${k ? ` + ${k} kleine hokje${k > 1 ? 's' : ''} × 40 ms` : ''}`
}

export const qtc: Generator = {
  naam: 'ecg-qtc', trainer: 'ecg', concept: 'qt', titel: 'QTc met de formule van Bazett', sectie: S.qt,
  maak: (rng, m) => metHerkansing(() => {
    if (m === 1) {
      const rr = kies([500, 600, 800, 1000, 1200], rng)
      const qt = stapjes(320, 480, 20, rng)
      eis(bazett(qt, rr) >= 340 && bazett(qt, rr) <= 520)
      const w = bazett(qt, rr)
      return {
        ...basis('ecg-qtc', 'qt', m, S.qt, 'rekenen'),
        vraag: `QT = ${qt} ms bij een hartfrequentie van ${nl(60000 / rr, 0)}/min. Bereken het QTc met de formule van Bazett.`,
        ...getal(w, { marge: 0.03, eenheid: 'ms', decimalen: 0, fouten: bazettFouten(qt, rr) }),
        uitleg: `RR = 60 / ${nl(60000 / rr, 0)} = ${nl(rr / 1000, 2)} s. QTc = QT / √RR = ${qt} / ${nl(Math.sqrt(rr / 1000), 3)} = ${nl(w, 0)} ms. Bij RR = 1 s (60/min) is QTc = QT. Normaal: 360–450 ms (man), tot 460 ms (vrouw).`,
      }
    }
    // RR in kleine hokjes (40 ms): 600–1200 ms, meer variatie dan alleen hele grote hokjes (controle 19/12)
    const nK = stapjes(15, 30, 1, rng)
    const rr = nK * 40
    const qt = stapjes(320, 480, 40, rng)
    eis(bazett(qt, rr) >= 340 && bazett(qt, rr) <= 520)
    const q1 = 400
    const slagen = [slag({ q: q1, qt }), slag({ q: q1 + rr, qt })]
    const duur = Math.ceil((q1 + rr + qt + 200) / 200) * 200
    const w = bazett(qt, rr)
    const beeld = alsJson(strookBeeld([{ naam: 'II', slagen }], duur, 25, 30))
    const kop = basis('ecg-qtc', 'qt', m, S.qt, 'rekenen')
    const slot = { ...getal(w, { marge: 0.05, eenheid: 'ms', decimalen: 0, fouten: bazettFouten(qt, rr) }) }
    const uitleg = `RR = ${hokjes(nK)} = ${rr} ms; QT = ${qt / 40} kleine hokjes × 40 ms = ${qt} ms. QTc = ${qt} / √${nl(rr / 1000, 2)} = ${nl(w, 0)} ms.`
    if (m === 2) return { ...kop, vraag: 'Ritmestrook II, 25 mm/s. Meet RR en QT en bereken het QTc (Bazett).', beeld, ...slot, uitleg }
    return {
      ...kop, beeld,
      stappen: [
        { ...getal(rr, { marge: 0, margeAbs: 40, eenheid: 'ms', decimalen: 0, fouten: [{ waarde: rr / 2, fout: 'Verkeerde papiersnelheid: bij 25 mm/s is een groot hokje 200 ms.' }] }), vraag: 'Ritmestrook II, 25 mm/s. Meet het RR-interval (ms).', uitleg: `${hokjes(nK)} = ${rr} ms.`, punten: 1 },
        { ...getal(qt, { marge: 0, margeAbs: 40, eenheid: 'ms', decimalen: 0, fouten: [{ waarde: qt - 160, fout: 'Tot het begin van de T gemeten: het QT loopt tot het einde van de T.' }] }), vraag: 'Meet het QT-interval (ms).', uitleg: `Begin QRS tot einde T: ${qt / 40} kleine hokjes × 40 ms = ${qt} ms.`, punten: 1 },
      ],
      vraag: 'Bereken het QTc met de formule van Bazett.', ...slot, uitleg,
    }
  }),
}

type Stuk = 'prseg' | 'print' | 'qrs' | 'stseg' | 'stint' | 'qt'
const STUK: Record<Stuk, { naam: string; def: string }> = {
  prseg: { naam: 'PR-segment', def: 'van het einde van de P-golf tot het begin van het QRS' },
  print: { naam: 'PR-interval', def: 'van het begin van de P-golf tot het begin van het QRS (AV-geleidingstijd)' },
  qrs: { naam: 'QRS-complex', def: 'van het begin tot het einde van het QRS (depolarisatie van de ventrikels)' },
  stseg: { naam: 'ST-segment', def: 'van het einde van het QRS (J-punt) tot het begin van de T-golf' },
  stint: { naam: 'ST-interval', def: 'van het einde van het QRS (J-punt) tot het einde van de T-golf' },
  qt: { naam: 'QT-interval', def: 'van het begin van het QRS tot het einde van de T-golf' },
}

/** De tijdspannes van één slag (voor de aanduidingen en de test). */
export function stukken(s: Slag): Record<Stuk, [number, number]> {
  const q = s.q!
  const j = q + s.k![s.k!.length - 1][0]
  return { prseg: [s.p! + s.pd!, q], print: [s.p!, q], qrs: [q, j], stseg: [j, s.ts!], stint: [j, s.te!], qt: [q, s.te!] }
}

export const intervalAanklik: Generator = {
  naam: 'ecg-interval-aanklik', trainer: 'ecg', concept: 'intervallen', titel: 'Segment of interval aanduiden', sectie: S.nomenclatuur,
  maak: (rng, m) => {
    const vraagbaar: Stuk[] = ['prseg', 'print', 'stseg', 'stint', 'qt']
    const doel = kies(vraagbaar, rng)
    const pr = stapjes(140, 200, 20, rng)
    const qt = stapjes(360, 420, 20, rng)
    const s = slag({ q: 200 + pr, pr, qrs: 90, qt, pd: 100, tDuur: 160 })
    const t = stukken(s)
    const n = m === 1 ? 3 : m === 2 ? 4 : 6
    const andere = (Object.keys(STUK) as Stuk[]).filter((x) => x !== doel)
    // verwarbare eerst: segment ↔ interval
    const paar: Partial<Record<Stuk, Stuk[]>> = { prseg: ['print'], print: ['prseg'], stseg: ['stint'], stint: ['stseg', 'qt'], qt: ['stint'] }
    const gekozen = [doel, ...(paar[doel] ?? []), ...schud(andere.filter((x) => !(paar[doel] ?? []).includes(x)), rng)].slice(0, n)
    const volgorde = schud(gekozen, rng)
    const letters = 'ABCDEF'
    const aanduidingen: Aanduiding[] = volgorde.map((x, i) => ({ id: x, van: t[x][0], tot: t[x][1], label: letters[i] }))
    return {
      ...basis('ecg-interval-aanklik', 'intervallen', m, S.nomenclatuur),
      vraag: `Welke aanduiding is het ${STUK[doel].naam}? Klik op de juiste balk.`,
      beeld: alsJson(strookBeeld([{ naam: 'II', slagen: [s] }], 1000, 50, 30, aanduidingen)),
      vorm: 'aanklik',
      doelen: volgorde.map((x, i) => (x === doel ? { id: x, label: `Aanduiding ${letters[i]}` } : { id: x, label: `Aanduiding ${letters[i]}`, fout: `Aanduiding ${letters[i]} is het ${STUK[x].naam}: ${STUK[x].def}.` })),
      juist: doel,
      uitleg: `Het ${STUK[doel].naam} loopt ${STUK[doel].def}.\n\nSegment = vlak lijnstuk tussen twee deflexies (PR-segment, ST-segment); interval = bevat ook een deflexie (PR-interval met de P, QT-interval met QRS en T). Het ST-segment eindigt bij het begin van de T, het ST-interval bij het einde ervan.`,
    }
  },
}

// ---------------------------------------------------------------- ritmes

const RITME_SECTIE: Record<Ritme, string> = {
  sinus: S.ritme, brady: S.prikkel, tachy: S.ritme, vkf: S.fibrillatie, vf: S.fibrillatie, vt: S.ritme,
  av1: S.blok, wenckebach: S.blok, mobitz2: S.blok, av3: S.blok, rbtb: S.blok, lbtb: S.blok,
  stelevatie: S.ischemie, stdepressie: S.ischemie, ves: S.prikkel,
}
const POOL: Record<Moeilijkheid, Ritme[]> = {
  1: ['sinus', 'brady', 'tachy', 'vkf', 'vf', 'av3', 'ves', 'stelevatie'],
  2: ['sinus', 'brady', 'tachy', 'vkf', 'vf', 'vt', 'av1', 'wenckebach', 'mobitz2', 'av3', 'ves', 'stelevatie', 'stdepressie', 'rbtb', 'lbtb'],
  3: [...RITMES],
}

/** Bij moeilijkheid 1–2 heet een bundeltakblok gewoon "Bundeltakblok" (links/rechts pas bij 3). */
function naamVan(r: Ritme, m: Moeilijkheid) {
  return (r === 'rbtb' || r === 'lbtb') && m < 3 ? 'Bundeltakblok' : RITME_NAAM[r]
}

export function ritmeOpgave(rng: Rng, m: Moeilijkheid, focus?: Ritme[]): Opgave {
  const pool = POOL[m]
  const r = focus?.length ? kies(focus, rng) : kies(pool, rng)
  const strook = maakRitme(r, rng)
  const naam = naamVan(r, m)
  const kandidaten = [...VERWARBAAR[r], ...schud(RITMES.filter((x) => x !== r), rng)]
  const gezien = new Set<string>([naam])
  const fouten: { tekst: string; fout: string }[] = []
  for (const g of kandidaten) {
    const t = naamVan(g, m)
    if (gezien.has(t) || (m < 3 && !pool.includes(g) && !VERWARBAAR[r].includes(g))) continue
    gezien.add(t)
    const kenmerk = t === 'Bundeltakblok' ? 'een QRS breder dan 120 ms, met een P-golf vóór elk QRS' : KENMERK[g]
    fouten.push({ tekst: t, fout: `${t} zou ${kenmerk} geven. Hier zie je ${KENMERK[r]}.` })
  }
  const metV1 = strook.sporen.length > 1
  return {
    ...basis('ecg-ritme', 'ritme', m, RITME_SECTIE[r]),
    vraag: `Ritmestrook ${metV1 ? 'II en V1' : 'II'}, 25 mm/s, 10 mm/mV. Welk ritme of welke afwijking zie je?`,
    beeld: alsJson(strookBeeld(strook.sporen, strook.duur, 25, 40)),
    ...mc(naam, fouten, rng),
    uitleg: `${RITME_NAAM[r]}: ${KENMERK[r]}.${strook.hf ? ` Frequentie ± ${strook.hf}/min.` : ''}${strook.pr ? ` PR ${strook.pr} ms.` : ''}${strook.qrs && strook.qrs > 100 ? ` QRS ${strook.qrs} ms.` : ''}`,
  }
}

export const ritme: Generator = {
  naam: 'ecg-ritme', trainer: 'ecg', concept: 'ritme', titel: 'Welk ritme? (ritmestrook)', sectie: S.ritme,
  maak: (rng, m) => ritmeOpgave(rng, m),
}

/** Dezelfde generator (zelfde kaart-id), beperkt tot enkele ritmes (voor ?instelling=vkf enz.). */
export const ritmeMetFocus = (focus: Ritme[]): Generator => ({ ...ritme, maak: (rng, m) => ritmeOpgave(rng, m, focus) })

// ---------------------------------------------------------------- ischemie

type Toestand = 'elevatie' | 'depressie' | 'normaal' | 'necrose'
const TOESTAND: Record<Toestand, { naam: string; beeld: string }> = {
  elevatie: { naam: 'ST-elevatie: transmurale ischemie (STEMI)', beeld: 'een ST-segment boven de iso-elektrische lijn (PR-segment)' },
  depressie: { naam: 'ST-depressie: subendocardiale ischemie (NSTE-ACS)', beeld: 'een ST-segment onder de iso-elektrische lijn (PR-segment)' },
  normaal: { naam: 'Geen ST-afwijking: iso-elektrisch ST-segment', beeld: 'een ST-segment op dezelfde hoogte als het PR-segment' },
  necrose: { naam: 'QS-beeld: doorgemaakt infarct (necrose)', beeld: 'R-verlies met een volledig negatief QRS (QS)' },
}

/** Vorm van het QRS per afleiding (schematisch: V1–V2 rS, V3–V4 RS, de rest qR). */
function vormVan(lid: string): { R: number; S: number; Q: number } {
  if (lid === 'V1' || lid === 'V2') return { R: 0.3, S: 1.0, Q: 0 }
  if (lid === 'V3' || lid === 'V4') return { R: 0.8, S: 0.8, Q: 0 }
  return { R: 1.2, S: 0.2, Q: 0.1 }
}

export function ischemieSpoor(lid: string, t: Toestand, rr = 900): Spoor {
  const v = vormVan(lid)
  const slagen: Slag[] = []
  for (let q = 360; q < 2600; q += rr) {
    if (t === 'necrose') {
      const s = slag({ q, qrs: 90, qt: 380, ta: -0.2 })
      s.k = [[0, 0], [45, -1.2], [90, 0]]
      slagen.push(s)
    } else {
      const st = t === 'elevatie' ? 0.25 : t === 'depressie' ? -0.2 : 0
      slagen.push(slag({ q, qrs: 90, qt: 380, st, ...v, ta: t === 'elevatie' ? 0.4 : t === 'depressie' ? 0.1 : 0.3 }))
    }
  }
  return { naam: lid, slagen }
}

const BIJV: Record<string, string> = { inferieur: 'inferieure', lateraal: 'laterale', anterieur: 'anterieure', septaal: 'septale' }
const WAND: Record<string, string[]> = { inferieur: ['II', 'III', 'aVF'], lateraal: ['I', 'aVL', 'V5', 'V6'], anterieur: ['V3', 'V4'], septaal: ['V1', 'V2'] }

export const ischemie: Generator = {
  naam: 'ecg-ischemie', trainer: 'ecg', concept: 'ischemie', titel: 'ST-elevatie, ST-depressie en de ischemievector', sectie: S.ischemie,
  maak: (rng, m) => {
    const variant = m === 1 ? 'beeld' : kies(m === 2 ? ['beeld', 'beeld', 'wand'] : ['beeld', 'wand', 'vector'], rng)
    const kop = basis('ecg-ischemie', 'ischemie', m, S.ischemie)
    if (variant === 'wand') {
      const wand = kies(Object.keys(WAND), rng)
      const leden = WAND[wand]
      return {
        ...kop, sectie: S.wanden,
        vraag: `ST-elevatie in ${leden.join(', ')}. Welke wand van de linkerventrikel is ischemisch?`,
        beeld: alsJson(strookBeeld(leden.map((l) => ischemieSpoor(l, 'elevatie')), 2600, 25, 30)),
        ...mc(wand, Object.keys(WAND).filter((w) => w !== wand).map((w) => ({ tekst: w, fout: `De ${BIJV[w]} wand zie je in ${WAND[w].join(', ')}.` })), rng),
        uitleg: `Elke wand heeft zijn afleidingen (H4): inferieur II, III, aVF; lateraal I, aVL, V5, V6; anterieur V3, V4; septaal V1, V2. ST-elevatie in ${leden.join(', ')} = transmurale ischemie van de ${BIJV[wand]} wand.`,
      }
    }
    if (variant === 'vector') {
      const t: Toestand = kies(['elevatie', 'depressie'], rng)
      const lid = kies(['II', 'V3', 'V5'], rng)
      const juist = t === 'elevatie' ? 'Naar de afleiding toe: het subepicard (transmurale ischemie)' : 'Van de afleiding weg: naar het subendocard (subendocardiale ischemie)'
      const ander = t === 'elevatie' ? 'Van de afleiding weg: naar het subendocard (subendocardiale ischemie)' : 'Naar de afleiding toe: het subepicard (transmurale ischemie)'
      return {
        ...kop,
        vraag: `Afleiding ${lid} toont dit ST-segment. Waar wijst de systolische ischemievector?`,
        beeld: alsJson(strookBeeld([ischemieSpoor(lid, t)], 2600, 25, 30)),
        ...mc(juist, [
          { tekst: ander, fout: `Dat zou ${t === 'elevatie' ? 'ST-depressie' : 'ST-elevatie'} geven: een vector naar de afleiding geeft een positieve uitslag, ervan weg een negatieve.` },
          { tekst: 'Loodrecht op de afleiding: het ST-segment blijft iso-elektrisch', fout: 'Een vector loodrecht op de afleiding geeft geen uitslag; hier verschuift het ST-segment wel.' },
          { tekst: 'Weg van de ischemische zone, naar het gezonde weefsel', fout: 'De systolische ischemievector wijst naar de zone van ischemie (die is tijdens het plateau relatief positief).' },
        ], rng),
        uitleg: `De systolische ischemievector wijst naar de zone van ischemie. ${t === 'elevatie' ? 'Transmuraal (volledige afsluiting): het sterkst subepicardiaal, dus naar de afleiding toe: ST-elevatie (STEMI).' : 'Subendocardiaal (vernauwd vat, lage perfusiedruk): naar de binnenkant, weg van de afleiding: ST-depressie (NSTE-ACS).'}`,
      }
    }
    const t: Toestand = kies(m === 1 ? ['elevatie', 'depressie', 'normaal'] : ['elevatie', 'depressie', 'normaal', 'necrose'], rng)
    const lid = kies(['II', 'V3', 'V5'], rng)
    const fouten = (Object.keys(TOESTAND) as Toestand[]).filter((x) => x !== t).map((x) => ({ tekst: TOESTAND[x].naam, fout: `Dat geeft ${TOESTAND[x].beeld}. Hier zie je ${TOESTAND[t].beeld}.` }))
    return {
      ...kop,
      vraag: `Afleiding ${lid}, 25 mm/s, 10 mm/mV. Wat toont dit ECG? Vergelijk het ST-segment met het PR-segment.`,
      beeld: alsJson(strookBeeld([ischemieSpoor(lid, t)], 2600, 25, 30)),
      ...mc(TOESTAND[t].naam, fouten, rng),
      uitleg: `${TOESTAND[t].naam}: ${TOESTAND[t].beeld}.\n\nDe systolische ischemievector wijst naar de ischemische zone: transmuraal (subepicardiaal het sterkst) → naar de afleiding → ST-elevatie; subendocardiaal → weg van de afleiding → ST-depressie. Necrose maakt geen vector meer: R-verlies, pathologische Q of QS.`,
    }
  },
}

// ---------------------------------------------------------------- lijst en instellingen

export const GENERATOREN: Generator[] = [
  asExact, asSector, asKwadrant, asIso, asPositief,
  freqRegelmatig, freqOnregelmatig,
  intervalMeten, qtc, intervalAanklik,
  ritme, ischemie,
]

const AS = ['ecg-as-exact', 'ecg-as-sector', 'ecg-as-kwadrant', 'ecg-as-isoelektrisch', 'ecg-as-positief']
const FREQ = ['ecg-frequentie', 'ecg-frequentie-onregelmatig']
const INT = ['ecg-interval-meten', 'ecg-qtc', 'ecg-interval-aanklik']

/** `?instelling=<waarde>` → generatornamen (en eventueel een ritmefocus). */
export const INSTELLINGEN: Record<string, { namen: string[]; focus?: Ritme[]; titel: string }> = {
  hartas: { namen: AS, titel: 'Hartas' },
  as: { namen: AS, titel: 'Hartas' },
  frequentie: { namen: FREQ, titel: 'Hartfrequentie' },
  hartfrequentie: { namen: FREQ, titel: 'Hartfrequentie' },
  intervallen: { namen: INT, titel: 'Intervallen' },
  interval: { namen: INT, titel: 'Intervallen' },
  pr: { namen: ['ecg-interval-meten', 'ecg-interval-aanklik'], titel: 'PR-interval' },
  qrs: { namen: ['ecg-interval-meten'], titel: 'QRS-duur' },
  qt: { namen: ['ecg-qtc', 'ecg-interval-aanklik'], titel: 'QT-interval' },
  qtc: { namen: ['ecg-qtc'], titel: 'QTc' },
  st: { namen: ['ecg-interval-aanklik', 'ecg-ischemie'], titel: 'ST-segment' },
  ritme: { namen: ['ecg-ritme'], titel: 'Ritmes' },
  ritmestoornis: { namen: ['ecg-ritme'], titel: 'Ritmes' },
  ischemie: { namen: ['ecg-ischemie'], titel: 'Ischemie' },
  vkf: { namen: ['ecg-ritme'], focus: ['vkf', 'vf', 'tachy'], titel: 'Fibrillatie' },
  fibrillatie: { namen: ['ecg-ritme'], focus: ['vkf', 'vf'], titel: 'Fibrillatie' },
  'av-blok': { namen: ['ecg-ritme'], focus: ['av1', 'wenckebach', 'mobitz2', 'av3'], titel: 'AV-blok' },
  bundeltakblok: { namen: ['ecg-ritme'], focus: ['rbtb', 'lbtb'], titel: 'Bundeltakblok' },
  extrasystole: { namen: ['ecg-ritme'], focus: ['ves'], titel: 'Extrasystole' },
  tachycardie: { namen: ['ecg-ritme'], focus: ['tachy', 'vt', 'vkf'], titel: 'Tachycardie' },
}

/** De generatoren voor een instelling (onbekend of leeg = alle). */
export function generatorenVoor(instelling: string | null): { lijst: Generator[]; titel?: string } {
  const i = instelling ? INSTELLINGEN[instelling.toLowerCase()] : undefined
  if (!i) return { lijst: GENERATOREN }
  const lijst = GENERATOREN.filter((g) => i.namen.includes(g.naam)).map((g) => (g.naam === 'ecg-ritme' && i.focus ? ritmeMetFocus(i.focus) : g))
  return { lijst, titel: i.titel }
}

export { asUitIenAVF }
