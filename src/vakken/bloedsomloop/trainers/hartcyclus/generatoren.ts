// Generatoren van de trainer 'hartcyclus' (Wiggers en PV-lus). De waarheid komt uit het model (model.ts) en de
// kenmerken van elke toestand (toestanden.ts); feiten over harttonen en souffles uit de tabellen in data.ts.
// Kaart-id's bl:gen:<naam> nooit hernoemen.
import { eis, getal, geheel, kies, mc, mcVast, metHerkansing, neem, nl, rondAf, schud, stapjes } from '../basis'
import type { AanklikAntwoord, Beeld, Generator, MCAntwoord, Moeilijkheid, Opgave, Rng, Vaardigheid } from '../types'
import { HARTTONEN, KLEPPEN_PV, KLEPPEN_WIGGERS, FASEN_PV, FASEN_WIGGERS, LETSELS, RICHTINGEN, type Richting } from './data'
import { cyclusVan, pastBij, TOESTAND_IDS, TOESTANDEN, type ToestandId, type Weergave } from './toestanden'

const T = 'hartcyclus' as const
type Ernst = 0 | 1

type Rest = Opgave extends infer O ? (O extends Opgave ? Omit<O, 'id' | 'trainer' | 'concept'> : never) : never

function opgave(g: { naam: string; concept: string }, rest: Rest): Opgave {
  return { id: `bl:gen:${g.naam}`, trainer: T, concept: g.concept, ...rest } as Opgave
}

// ---------------------------------------------------------------------------------------------------------------
// 1. Welke van de vier grafieken past bij …?

/** Welke toestanden kunnen per weergave en moeilijkheid het juiste antwoord zijn. */
const DOELEN: Record<Weergave, Record<Moeilijkheid, ToestandId[]>> = {
  pv: {
    1: ['aortaklepinsufficientie', 'mitralisinsufficientie', 'preload', 'afterload', 'contractiliteit-op'],
    2: ['aortaklepinsufficientie', 'mitralisinsufficientie', 'preload', 'afterload', 'contractiliteit-op', 'contractiliteit-neer', 'restrictie', 'aortaklepstenose'],
    3: ['aortaklepinsufficientie', 'mitralisinsufficientie', 'preload', 'afterload', 'contractiliteit-op', 'contractiliteit-neer', 'restrictie', 'aortaklepstenose', 'mitralisstenose', 'normaal'],
  },
  wiggers: {
    1: ['aortaklepstenose', 'aortaklepinsufficientie', 'mitralisinsufficientie', 'mitralisstenose'],
    2: ['aortaklepstenose', 'aortaklepinsufficientie', 'mitralisinsufficientie', 'mitralisstenose', 'afterload', 'normaal'],
    3: ['aortaklepstenose', 'aortaklepinsufficientie', 'mitralisinsufficientie', 'mitralisstenose', 'afterload', 'normaal', 'bradycardie'],
  },
}
const KLEPLETSELS: ToestandId[] = ['aortaklepstenose', 'aortaklepinsufficientie', 'mitralisstenose', 'mitralisinsufficientie']
const familie = (t: ToestandId) => (KLEPLETSELS.includes(t) ? 'klep' : 'knop')

export type Paneel = { toestand: ToestandId; ernst: Ernst }

/**
 * Kiest drie afleiders: andere toestanden waarvan de curve het kenmerk van de gevraagde toestand NIET toont
 * (gemeten met `pastBij`). Op examenniveau eerst toestanden uit dezelfde familie (klepletsels tegenover knoppen).
 */
export function kiesAfleiders(doel: ToestandId, w: Weergave, m: Moeilijkheid, rng: Rng): Paneel[] {
  const kandidaten: Paneel[] = []
  for (const t of TOESTAND_IDS) {
    if (t === doel) continue
    const ernsten = schud([0, 1] as Ernst[], rng)
    const e = ernsten.find((x) => !pastBij(doel, cyclusVan(t, x), w))
    if (e !== undefined) kandidaten.push({ toestand: t, ernst: e })
  }
  const geschud = schud(kandidaten, rng)
  const voorkeur = m === 3 ? [...geschud.filter((k) => familie(k.toestand) === familie(doel)), ...geschud.filter((k) => familie(k.toestand) !== familie(doel))] : geschud
  const uit = voorkeur.slice(0, 3)
  eis(uit.length === 3)
  return uit
}

const NAAM_W: Record<Weergave, string> = { pv: 'PV-lus', wiggers: 'Wiggers-diagram' }
const MEERV_W: Record<Weergave, string> = { pv: 'PV-lussen', wiggers: 'Wiggers-diagrammen' }

export function maakWelke(w: Weergave, vast?: ToestandId[]): Generator {
  const g: Generator = {
    naam: w === 'pv' ? 'hc-welke-pv' : 'hc-welke-wiggers',
    trainer: T,
    concept: w === 'pv' ? 'pv-lus-toestand' : 'wiggers-toestand',
    titel: w === 'pv' ? 'Welke PV-lus past bij …?' : 'Welk Wiggers-diagram past bij …?',
    sectie: w === 'pv' ? 'bl6-3-druk-en-volume-de-druk-volumecurve-pv-loop' : 'bl5-het-wiggers-diagram-fase-per-fase-linkerhart',
    maak: (rng, m) => metHerkansing(() => {
      const lijst = vast?.filter((t) => TOESTANDEN[t].vraagIn.includes(w)) ?? DOELEN[w][m]
      eis(lijst.length > 0)
      const doel = kies(lijst, rng)
      const ernst: Ernst = m === 1 ? 1 : (kies([0, 1], rng) as Ernst)
      eis(pastBij(doel, cyclusVan(doel, ernst), w))
      const panelen = schud([{ toestand: doel, ernst }, ...kiesAfleiders(doel, w, m, rng)], rng)
      const juist = panelen.findIndex((p) => p.toestand === doel)
      const letter = (i: number) => String.fromCharCode(65 + i)
      const a: MCAntwoord = {
        vorm: 'mc',
        juist,
        opties: panelen.map((p, i) => (i === juist ? { tekst: `Grafiek ${letter(i)}` } : { tekst: `Grafiek ${letter(i)}`, fout: `Grafiek ${letter(i)} toont ${TOESTANDEN[p.toestand].naam.toLowerCase()}: ${TOESTANDEN[p.toestand].ziet[w]}.` })),
      }
      const t = TOESTANDEN[doel]
      const c = cyclusVan(doel, ernst).m
      const andere = panelen.map((p, i) => (i === juist ? null : `${letter(i)}: ${TOESTANDEN[p.toestand].naam.toLowerCase()}`)).filter(Boolean).join('; ')
      const getallen = w === 'pv'
        ? `In het model: EDV ${nl(c.edv, 0)} ml, ESV ${nl(c.esv, 0)} ml, piekdruk LV ${nl(c.plvMax, 0)} mmHg.`
        : `In het model: aorta ${nl(c.aoSys, 0)}/${nl(c.aoDia, 0)} mmHg, LA gemiddeld ${nl(c.laGem, 0)} mmHg, EDV ${nl(c.edv, 0)} ml.`
      const beeld: Beeld = { soort: 'hc-keuze', weergave: w, panelen: panelen.map((p) => ({ toestand: p.toestand, ernst: p.ernst })) }
      return opgave(g, {
        vraag: `Welke van de vier ${MEERV_W[w]} past bij ${t.bij}?${w === 'pv' ? ' De stippellijn is telkens de normale lus.' : ''}`,
        beeld,
        uitleg: `Grafiek ${letter(juist)}: bij ${t.bij} zie je ${t.ziet[w]}. ${getallen}\n\nDe andere grafieken: ${andere}.`,
        sectie: t.sectie,
        vaardigheid: 'grafiek',
        moeilijkheid: m,
        ...a,
      })
    }),
  }
  return g
}

// ---------------------------------------------------------------------------------------------------------------
// 2. Aanduiden op de PV-lus

const PV_RUSTIG: ToestandId[] = ['normaal', 'preload', 'afterload', 'contractiliteit-op', 'contractiliteit-neer']

function aanklik(juist: string, doelen: { id: string; label: string; fout: string }[], rng: Rng): AanklikAntwoord {
  const lijst = schud(doelen, rng).map((d) => (d.id === juist ? { id: d.id, label: d.label } : d))
  return { vorm: 'aanklik', doelen: lijst, juist }
}

export const PV_AANDUIDEN: Generator = {
  naam: 'hc-pv-aanduiden', trainer: T, concept: 'pv-lus-aanduiden', titel: 'Aanduiden op de PV-lus',
  sectie: 'bl6-3-druk-en-volume-de-druk-volumecurve-pv-loop',
  maak: (rng, m) => {
    const g = PV_AANDUIDEN
    const soort = kies(m === 1 ? ['klep', 'fase', 'volume'] : ['klep', 'fase', 'volume', 'grenslijn', 'klep'], rng)
    const toestand: ToestandId = m === 1 ? 'normaal' : m === 2 ? kies(PV_RUSTIG, rng) : kies([...PV_RUSTIG, 'bradycardie'], rng)
    const metRef = toestand !== 'normaal'
    const basis = { sectie: g.sectie, vaardigheid: 'grafiek' as Vaardigheid, moeilijkheid: m }
    const omstandig = toestand === 'normaal' ? '' : ` De volle lijn is de lus bij ${TOESTANDEN[toestand].bij}, de stippellijn de normale lus.`
    if (soort === 'klep') {
      const k = kies(KLEPPEN_PV, rng)
      const doelen: { id: string; label: string; fout: string }[] = KLEPPEN_PV.map((x) => ({ id: x.id, label: x.label, fout: x.fout }))
      if (m === 3 && metRef) doelen.push({ id: `ref-${k.id}`, label: `${k.label} (normale lus)`, fout: 'Dat is dezelfde hoek op de normale lus (stippellijn), niet op de nieuwe lus.' })
      return opgave(g, {
        ...basis,
        vraag: `Duid op de PV-lus aan waar de ${k.vraag}.${omstandig}`,
        beeld: { soort: 'hc-pv', toestand, ernst: 1, referentie: metRef, lijnen: false, doelen: doelen.map((d) => d.id) },
        uitleg: `De ${k.vraag} in de hoek ${k.hoek}. ${k.uitleg}\n\nDe lus loopt tegen de klok in: mitralis dicht (rechtsonder, EDV) → aorta open (rechtsboven) → aorta dicht (linksboven, ESV) → mitralis open (linksonder).`,
        ...aanklik(k.id, doelen, rng),
      })
    }
    if (soort === 'fase') {
      const f = kies(FASEN_PV, rng)
      const doelen = FASEN_PV.map((x) => ({ id: x.id, label: x.label, fout: `Dat is de ${x.zijde}: de ${x.label.toLowerCase()}.` }))
      return opgave(g, {
        ...basis,
        vraag: `Duid de ${f.label.toLowerCase()} aan op de PV-lus.${omstandig}`,
        beeld: { soort: 'hc-pv', toestand, ernst: 1, referentie: metRef, lijnen: false, doelen: doelen.map((d) => d.id) },
        uitleg: `De ${f.label.toLowerCase()} is de ${f.zijde}. ${f.uitleg}`,
        ...aanklik(f.id, doelen, rng),
      })
    }
    if (soort === 'volume') {
      const VOL = [
        { id: 'as-edv', label: 'EDV', uitleg: 'Het EDV (einddiastolisch volume) is het volume in de rechteronderhoek, waar de mitralisklep sluit.', fout: 'Dit is het EDV (rechteronderhoek, einde van de vulling).' },
        { id: 'as-esv', label: 'ESV', uitleg: 'Het ESV (eindsystolisch volume) is het volume in de linkerbovenhoek, waar de aortaklep sluit: wat na de ejectie in de LV achterblijft.', fout: 'Dit is het ESV (linkerbovenhoek, restvolume na de ejectie).' },
        { id: 'breedte-sv', label: 'SV (breedte van de lus)', uitleg: 'Het SV is de breedte van de lus: EDV − ESV.', fout: 'Dit is de breedte van de lus = SV = EDV − ESV.' },
      ]
      const v = kies(VOL, rng)
      return opgave(g, {
        ...basis,
        vraag: `Duid het ${v.label.split(' ')[0]} aan.${omstandig}`,
        beeld: { soort: 'hc-pv', toestand, ernst: 1, referentie: metRef, lijnen: false, doelen: VOL.map((d) => d.id) },
        uitleg: `${v.uitleg} Normaal EDV ± 120 ml − ESV ± 50 ml = SV ± 70 ml.`,
        ...aanklik(v.id, VOL.map(({ id, label, fout }) => ({ id, label, fout })), rng),
      })
    }
    const LIJN = [
      { id: 'lijn-espvr', label: 'ESPVR', fout: 'Dit is de ESPVR: de bovenste rechte door de linkerbovenhoek (contractiliteit).' },
      { id: 'lijn-edpvr', label: 'EDPVR', fout: 'Dit is de EDPVR: de onderste, vlakke curve (diastolische compliantie).' },
      { id: 'zijde-ejectie', label: 'Ejectie (zijde van de lus)', fout: 'Dit is de ejectiezijde van de lus zelf, geen grenslijn.' },
      { id: 'zijde-vulling', label: 'Vulling (zijde van de lus)', fout: 'Dit is de vullingszijde van de lus zelf; ze loopt langs de EDPVR maar is de grenslijn niet.' },
    ]
    const l = kies(LIJN.slice(0, 2), rng)
    return opgave(g, {
      ...basis,
      vraag: `Duid de ${l.label} aan.${omstandig}`,
      beeld: { soort: 'hc-pv', toestand, ernst: 1, referentie: metRef, lijnen: true, doelen: LIJN.map((d) => d.id) },
      uitleg: l.id === 'lijn-espvr'
        ? 'De ESPVR (end-systolic pressure-volume relationship) is de bovenste rechte: de maximale druk die de ventrikel bij een gegeven volume kan ontwikkelen. Ze loopt door de linkerbovenhoek (aortaklep sluit) en geeft de contractiliteit weer: steiler = positief inotroop.'
        : 'De EDPVR (end-diastolic pressure-volume relationship) is de onderste, niet-lineaire curve: de diastolische compliantie. Steiler = stijvere ventrikel (concentrische hypertrofie, restrictie).',
      ...aanklik(l.id, LIJN, rng),
    })
  },
}

// ---------------------------------------------------------------------------------------------------------------
// 3. Aanduiden op het Wiggers-diagram

const WIGGERS_RUSTIG: ToestandId[] = ['normaal', 'afterload', 'bradycardie', 'preload']

export const WIGGERS_AANDUIDEN: Generator = {
  naam: 'hc-wiggers-aanduiden', trainer: T, concept: 'wiggers-aanduiden', titel: 'Kleppen en fasen op het Wiggers-diagram',
  sectie: 'bl5-het-wiggers-diagram-fase-per-fase-linkerhart',
  maak: (rng, m) => {
    const g = WIGGERS_AANDUIDEN
    const toestand: ToestandId = m === 3 ? kies(WIGGERS_RUSTIG, rng) : 'normaal'
    const basis = { sectie: g.sectie, vaardigheid: 'grafiek' as Vaardigheid, moeilijkheid: m }
    if (kies(['klep', 'fase'], rng) === 'klep') {
      const k = kies(KLEPPEN_WIGGERS, rng)
      const doelen = KLEPPEN_WIGGERS.map((x) => ({ id: x.id, label: x.label, fout: x.fout }))
      return opgave(g, {
        ...basis,
        vraag: `Duid op het Wiggers-diagram aan waar de ${k.vraag}.`,
        beeld: { soort: 'hc-wiggers', toestand, ernst: 1, doelen: doelen.map((d) => d.id) },
        uitleg: `De ${k.vraag} ${k.kruising}. Kleppen openen en sluiten passief volgens de drukgradiënt (H5).${k.toon ? ` Dat moment is ${k.toon}.` : ''}`,
        ...aanklik(k.id, doelen, rng),
      })
    }
    const fasen = m === 1 ? FASEN_WIGGERS.filter((f) => ['fase-ivc', 'fase-ejectie', 'fase-ivr', 'fase-snel'].includes(f.id)) : FASEN_WIGGERS
    const f = kies(fasen, rng)
    const doelen = fasen.map((x) => ({ id: x.id, label: x.label, fout: `Dit is de ${x.label.toLowerCase()}: ${x.wat}.` }))
    return opgave(g, {
      ...basis,
      vraag: `Duid de ${f.label.toLowerCase()} aan op het Wiggers-diagram.`,
      beeld: { soort: 'hc-wiggers', toestand, ernst: 1, doelen: doelen.map((d) => d.id) },
      uitleg: `De ${f.label.toLowerCase()}: ${f.wat}. ${f.uitleg}`,
      ...aanklik(f.id, doelen, rng),
    })
  },
}

// ---------------------------------------------------------------------------------------------------------------
// 4. Harttonen S1–S4

export const HARTTONEN_GEN: Generator = {
  naam: 'hc-harttonen', trainer: T, concept: 'harttonen', titel: 'Harttonen S1–S4',
  sectie: 'bl5-harttonen-en-geruisen',
  maak: (rng, m) => {
    const g = HARTTONEN_GEN
    const basis = { sectie: g.sectie, moeilijkheid: m }
    const toon = kies(HARTTONEN, rng)
    const vorm = kies(m === 1 ? ['aanklik', 'oorzaak'] : ['aanklik', 'oorzaak', 'normaal'], rng)
    if (vorm === 'aanklik') {
      const doelen = HARTTONEN.map((h) => ({ id: h.doel, label: `${h.naam}: ${h.wanneer}`, fout: `Daar hoor je ${h.naam} (${h.oorzaak}).` }))
      return opgave(g, {
        ...basis,
        vaardigheid: 'grafiek',
        vraag: `Duid op het Wiggers-diagram aan wanneer je ${toon.naam} hoort.`,
        beeld: { soort: 'hc-wiggers', toestand: 'normaal', ernst: 1, doelen: doelen.map((d) => d.id) },
        uitleg: `${toon.naam} valt ${toon.wanneer}: ${toon.oorzaak}. ${toon.normaal}`,
        ...aanklik(toon.doel, doelen, rng),
      })
    }
    if (vorm === 'oorzaak') {
      return metHerkansing(() => opgave(g, {
        ...basis,
        vaardigheid: 'feit',
        vraag: `Wat veroorzaakt ${toon.naam}?`,
        uitleg: `${toon.naam}: ${toon.oorzaak}, ${toon.wanneer}. ${toon.normaal}`,
        ...mc(toon.oorzaakKort, HARTTONEN.filter((h) => h !== toon).map((h) => ({ tekst: h.oorzaakKort, fout: `Dat is ${h.naam}.` })), rng),
      }))
    }
    const wie = kies(['jong', 'oud'] as const, rng)
    const t = kies(HARTTONEN.filter((h) => h.naam === 'S3' || h.naam === 'S4'), rng)
    const leeftijd = wie === 'jong' ? geheel(10, 16, rng) : geheel(68, 82, rng)
    const pathologisch = t.naam === 'S4' || wie === 'oud'
    const J = 'Pathologisch: wijst op diastolische dysfunctie (stijve ventrikel)'
    const F = 'Fysiologisch: bij een jongere kan dit normaal zijn'
    return opgave(g, {
      ...basis,
      vaardigheid: 'redeneren',
      vraag: `Bij een patiënt van ${leeftijd} jaar hoor je een duidelijke ${t.naam}. Wat besluit je?`,
      uitleg: t.naam === 'S4'
        ? 'S4 (atriale contractie tegen een stijve ventrikel) is altijd pathologisch, op elke leeftijd (H5).'
        : `S3 (snelle vroege vulling) is fysiologisch bij jongeren en pathologisch bij ouderen (diastolische dysfunctie) (H5).`,
      ...mcVast([J, F], pathologisch ? J : F, {
        [J]: 'S3 is bij een jongere fysiologisch (poll in de les: een 12-jarige met een S3 heeft niets ernstigs).',
        [F]: t.naam === 'S4' ? 'S4 is altijd pathologisch, ook bij een jongere.' : 'Bij een oudere wijst een S3 op diastolische dysfunctie.',
      }),
    })
  },
}

// ---------------------------------------------------------------------------------------------------------------
// 5. Souffles

const SOUF_LABEL = { systolisch: 'Systolisch (tussen S1 en S2)', diastolisch: 'Diastolisch (tussen S2 en S1)' } as const

export const SOUFFLE: Generator = {
  naam: 'hc-souffle', trainer: T, concept: 'souffles', titel: 'Systolische of diastolische souffle',
  sectie: 'bl5-harttonen-en-geruisen',
  maak: (rng, m) => metHerkansing(() => {
    const g = SOUFFLE
    const kern = LETSELS.filter((l) => l.kern)
    const pool = m === 1 ? kern : LETSELS
    const l = kies(pool, rng)
    const basis = { sectie: g.sectie, moeilijkheid: m }
    const vorm = kies(m === 1 ? ['vast', 'aanklik'] : m === 2 ? ['vast', 'aanklik', 'welk'] : ['aanklik', 'welk', 'niet'], rng)
    const regel = (x: typeof l) => `${x.naam}: ${x.waarom}`
    if (vorm === 'vast') {
      return opgave(g, {
        ...basis, vaardigheid: 'redeneren',
        vraag: `Een patiënt heeft een ${l.naam.toLowerCase()}. Is de souffle systolisch of diastolisch?`,
        uitleg: `${regel(l)}\n\nVraag je af welke klep in die fase open moet zijn (een stenose geeft daar een geruis) en welke dicht moet zijn (een insufficiëntie geeft daar een geruis). Systole: aorta open, mitralis dicht; diastole: omgekeerd.`,
        ...mcVast([SOUF_LABEL.systolisch, SOUF_LABEL.diastolisch], SOUF_LABEL[l.timing], {
          [SOUF_LABEL.systolisch]: `Systolisch zijn aortaklepstenose en mitralisinsufficiëntie (aorta moet open, mitralis dicht). ${l.naam} valt in de diastole.`,
          [SOUF_LABEL.diastolisch]: `Diastolisch zijn aortaklepinsufficiëntie en mitralisstenose. ${l.naam} valt in de systole.`,
        }),
      })
    }
    if (vorm === 'aanklik') {
      const doelen = [
        { id: 'per-systole', label: SOUF_LABEL.systolisch, fout: 'Dit is de systole: daar hoor je een aortaklepstenose of een mitralisinsufficiëntie.' },
        { id: 'per-diastole', label: SOUF_LABEL.diastolisch, fout: 'Dit is de diastole: daar hoor je een aortaklepinsufficiëntie of een mitralisstenose.' },
      ]
      return opgave(g, {
        ...basis, vaardigheid: 'grafiek',
        vraag: `Duid op het Wiggers-diagram aan in welke periode je de souffle van een ${l.naam.toLowerCase()} hoort.`,
        beeld: { soort: 'hc-wiggers', toestand: 'normaal', ernst: 1, doelen: doelen.map((d) => d.id) },
        uitleg: regel(l),
        ...aanklik(l.timing === 'systolisch' ? 'per-systole' : 'per-diastole', doelen, rng),
      })
    }
    const timing = kies(['systolisch', 'diastolisch'] as const, rng)
    const wel = LETSELS.filter((x) => x.timing === timing && (m < 3 ? x.kern || x.z2 : true))
    const niet = LETSELS.filter((x) => x.timing !== timing && (m < 3 ? x.kern || x.z2 : true))
    if (vorm === 'welk') {
      const juist = kies(wel, rng)
      return opgave(g, {
        ...basis, vaardigheid: 'redeneren',
        vraag: `Welk klepletsel geeft een ${timing}e souffle?`,
        uitleg: `${regel(juist)}\n\n${timing === 'systolisch' ? 'Systolisch' : 'Diastolisch'}: ${wel.map((x) => x.naam.toLowerCase()).join(', ')}.`,
        ...mc(juist.naam, neem(niet, 3, rng).map((x) => ({ tekst: x.naam, fout: `${x.naam} geeft een ${x.timing}e souffle: ${x.waarom}` })), rng),
      })
    }
    const juist = kies(niet, rng)
    return opgave(g, {
      ...basis, vaardigheid: 'redeneren',
      vraag: `Wat geeft GEEN ${timing}e souffle?`,
      uitleg: `${regel(juist)} De andere opties geven wel een ${timing}e souffle.`,
      ...mc(juist.naam, neem(wel, 3, rng).map((x) => ({ tekst: x.naam, fout: `${x.naam} geeft wel een ${timing}e souffle: ${x.waarom}` })), rng),
    })
  }),
}

// ---------------------------------------------------------------------------------------------------------------
// 6. Splitsing van S2

export const S2_SPLITSING: Generator = {
  naam: 'hc-s2-splitsing', trainer: T, concept: 's2-splitsing', titel: 'Splitsing van S2 bij inspiratie',
  sectie: 'bl5-fysiologische-splitsing-van-s2',
  maak: (rng, m) => metHerkansing(() => {
    const g = S2_SPLITSING
    const basis = { sectie: g.sectie, moeilijkheid: m, vaardigheid: 'redeneren' as Vaardigheid }
    const uitleg = 'Bij inspiratie wordt de intrathoracale druk negatiever: meer bloed naar het rechterhart, het EDV van de RV stijgt, de RV-ejectie duurt langer en P2 (pulmonalisklep) komt later dan A2 (aortaklep). Zo hoor je S2 gesplitst (A2 … P2); bij expiratie valt de splitsing weg (H5). Niet verwarren met een S3.'
    const vorm = kies(m === 1 ? ['welke', 'klep'] : ['welke', 'klep', 'waarom', 'wanneer'], rng)
    if (vorm === 'welke') {
      return opgave(g, {
        ...basis, vraag: 'Welke harttoon splitst fysiologisch bij inspiratie?', uitleg,
        ...mc('S2', [
          { tekst: 'S1', fout: 'Het is S2 (sluiting van de semilunaire kleppen) die splitst, niet S1.' },
          { tekst: 'S3', fout: 'Een gesplitste S2 is geen S3: verwar ze niet (H5).' },
          { tekst: 'S4', fout: 'S4 is de atriale contractie tegen een stijve ventrikel, altijd pathologisch; die splitst niet.' },
        ], rng),
      })
    }
    if (vorm === 'klep') {
      return opgave(g, {
        ...basis, vraag: 'Welke klep sluit bij inspiratie later dan normaal, zodat S2 gesplitst klinkt?', uitleg,
        ...mc('De pulmonalisklep (P2)', [
          { tekst: 'De aortaklep (A2)', fout: 'Het rechterhart krijgt meer bloed: het is de pulmonalisklep die later sluit.' },
          { tekst: 'De mitralisklep', fout: 'De mitralisklep sluit bij S1, niet bij S2.' },
          { tekst: 'De tricuspidalisklep', fout: 'De tricuspidalisklep sluit bij S1, niet bij S2.' },
        ], rng),
      })
    }
    if (vorm === 'waarom') {
      return opgave(g, {
        ...basis, vraag: 'Waarom hoor je S2 bij inspiratie gesplitst?', uitleg,
        ...mc('Meer veneuze return naar het rechterhart: de RV-ejectie duurt langer, P2 komt later', [
          { tekst: 'Meer vulling van de LV: de aortaklep sluit later', fout: 'Het extra bloed gaat eerst naar het rechterhart; het is P2 die later komt.' },
          { tekst: 'De intrathoracale druk stijgt: de pulmonalisklep sluit vroeger', fout: 'Bij inspiratie wordt de intrathoracale druk negatiever, en P2 komt later, niet vroeger.' },
          { tekst: 'Er ontstaat een derde harttoon door de snelle vulling', fout: 'Dat is een S3; de splitsing van S2 is iets anders (H5).' },
        ], rng),
      })
    }
    const J = 'Bij inspiratie'
    return opgave(g, {
      ...basis, vraag: 'Wanneer hoor je de fysiologische splitsing van S2?', uitleg,
      ...mcVast([J, 'Bij expiratie', 'Altijd, onafhankelijk van de ademhaling'], J, {
        'Bij expiratie': 'Bij expiratie valt de splitsing net weg.',
        'Altijd, onafhankelijk van de ademhaling': 'De splitsing is fysiologisch en hangt af van de ademhaling (inspiratie).',
      }),
    })
  }),
}

// ---------------------------------------------------------------------------------------------------------------
// 7. Rekenen: EF, SV, ESV, EDV, CO uit de lus

export const REKENEN: Generator = {
  naam: 'hc-rekenen', trainer: T, concept: 'ef-sv-rekenen', titel: 'EF, SV, ESV en CO uit de lus',
  sectie: 'bl6-1-volumes-meten-co-ci-ef',
  maak: (rng, m) => metHerkansing(() => {
    const g = REKENEN
    const edv = stapjes(90, 200, 5, rng)
    const esv = stapjes(30, 150, 5, rng)
    const sv = edv - esv
    const ef = sv / edv
    eis(ef >= 0.2 && ef <= 0.75)
    const hr = stapjes(50, 110, 5, rng)
    const edp = rondAf(4 + (edv - 90) / 12 + rng() * 3, 0)
    const pDia = stapjes(60, 85, 5, rng)
    const pMax = pDia + stapjes(30, 50, 5, rng)
    const beeld: Beeld = { soort: 'hc-schema', edv, esv, edp, pDia, pMax }
    const basis = { sectie: g.sectie, moeilijkheid: m, vaardigheid: 'rekenen' as Vaardigheid }
    const vorm = kies(m === 1 ? ['sv', 'ef'] : m === 2 ? ['ef', 'co', 'sv'] : ['ef', 'co', 'esv', 'edv'], rng)
    const pct = (x: number) => rondAf(x * 100, 1)
    if (vorm === 'sv') {
      return opgave(g, {
        ...basis, beeld,
        vraag: 'Hoe groot is het slagvolume (SV) van deze lus?',
        uitleg: `SV = breedte van de lus = EDV − ESV = ${edv} − ${esv} = ${sv} ml.`,
        ...getal(sv, { eenheid: 'ml', decimalen: 0, marge: 0, margeAbs: 2, fouten: [
          { waarde: edv + esv, fout: 'SV = EDV + ESV: het SV is het verschil, niet de som.' },
          { waarde: esv, fout: 'Dat is het ESV: het volume dat achterblijft, niet wat uitgepompt wordt.' },
          { waarde: edv, fout: 'Dat is het EDV.' },
        ] }),
      })
    }
    if (vorm === 'ef') {
      return opgave(g, {
        ...basis, beeld,
        vraag: 'Bereken de ejectiefractie (EF) van deze lus, in %.',
        uitleg: `SV = EDV − ESV = ${edv} − ${esv} = ${sv} ml. EF = SV / EDV = ${sv} / ${edv} = ${nl(pct(ef), 1)} %. Normaal is EF ≥ 55 %.`,
        ...getal(pct(ef), { eenheid: '%', decimalen: 1, marge: 0, margeAbs: 1.5, fouten: [
          { waarde: pct(esv / edv), fout: 'EF = ESV / EDV: de EF is SV / EDV (het deel dat uitgepompt wordt).' },
          { waarde: pct(sv / esv), fout: 'Gedeeld door het ESV in plaats van door het EDV.' },
          { waarde: sv, fout: 'Dat is het SV in ml, niet de EF.' },
        ] }),
      })
    }
    if (vorm === 'co') {
      const co = (sv * hr) / 1000
      return opgave(g, {
        ...basis, beeld,
        vraag: `De hartfrequentie is ${hr}/min. Hoe groot is het hartdebiet (CO) in l/min?`,
        uitleg: `SV = ${edv} − ${esv} = ${sv} ml. CO = SV × HR = ${sv} ml × ${hr}/min = ${sv * hr} ml/min = ${nl(co, 2)} l/min.`,
        ...getal(rondAf(co, 2), { eenheid: 'l/min', decimalen: 2, marge: 0.03, fouten: [
          { waarde: sv * hr, fout: 'Eenheid: dat is ml/min; deel door 1000 voor l/min.' },
          { waarde: (edv * hr) / 1000, fout: 'EDV × HR: het debiet gebruikt het SV, niet het EDV.' },
          { waarde: (esv * hr) / 1000, fout: 'ESV × HR: het debiet gebruikt het SV, niet het ESV.' },
        ] }),
      })
    }
    // zonder lus, zoals de proefexamenvraag: EF en SV gegeven
    const efPct = kies([20, 25, 30, 40, 50, 60], rng)
    const sv2 = stapjes(40, 90, 5, rng)
    const edv2 = (sv2 * 100) / efPct
    eis(Number.isInteger(edv2) || Number.isInteger(edv2 * 2))
    const esv2 = edv2 - sv2
    if (vorm === 'esv') {
      return opgave(g, {
        ...basis,
        vraag: `De ejectiefractie is ${efPct} % en het slagvolume ${sv2} ml. Hoe groot is het ESV?`,
        uitleg: `EF = SV / EDV, dus EDV = SV / EF = ${sv2} / ${nl(efPct / 100)} = ${nl(edv2, 1)} ml. ESV = EDV − SV = ${nl(edv2, 1)} − ${sv2} = ${nl(esv2, 1)} ml.`,
        ...getal(esv2, { eenheid: 'ml', decimalen: 1, marge: 0.02, fouten: [
          { waarde: edv2, fout: 'Dat is het EDV (= SV / EF); trek het SV er nog af.' },
          { waarde: (sv2 * efPct) / 100, fout: 'SV × EF heeft geen betekenis: EDV = SV / EF.' },
          { waarde: sv2 / (efPct / 100) + sv2, fout: 'ESV = EDV + SV: het is EDV − SV.' },
        ] }),
      })
    }
    return opgave(g, {
      ...basis,
      vraag: `De ejectiefractie is ${efPct} % en het slagvolume ${sv2} ml. Hoe groot is het EDV?`,
      uitleg: `EF = SV / EDV, dus EDV = SV / EF = ${sv2} / ${nl(efPct / 100)} = ${nl(edv2, 1)} ml (en ESV = ${nl(esv2, 1)} ml).`,
      ...getal(edv2, { eenheid: 'ml', decimalen: 1, marge: 0.02, fouten: [
        { waarde: (sv2 * efPct) / 100, fout: 'SV × EF: het is SV / EF.' },
        { waarde: esv2, fout: 'Dat is het ESV (EDV − SV).' },
        { waarde: sv2 + efPct, fout: 'Procenten en milliliter opgeteld: EDV = SV / EF.' },
      ] }),
    })
  }),
}

// ---------------------------------------------------------------------------------------------------------------
// 8. Wat verandert er? (richting uit het model, getoetst tegen de samenvatting)

export function maakVerschuiving(vast?: ToestandId[]): Generator {
  const g: Generator = {
    naam: 'hc-verschuiving', trainer: T, concept: 'pv-verschuiving', titel: 'Wat verandert er bij …? (EDV, ESV, SV, druk)',
    sectie: 'bl6-de-regeling-vier-knoppen',
    maak: (rng, m) => metHerkansing(() => {
      const lijst = RICHTINGEN.filter((r) => !vast || vast.includes(r.toestand))
      eis(lijst.length > 0)
      const r = kies(lijst, rng)
      const t = TOESTANDEN[r.toestand]
      const OPT: Richting[] = ['stijgt', 'daalt', 'blijft gelijk']
      return opgave(g, {
        sectie: t.sectie, moeilijkheid: m, vaardigheid: 'redeneren',
        vraag: `Wat gebeurt er met ${r.grootheid} bij ${t.bij}, tegenover een normaal hart?`,
        uitleg: `${r.grootheid.charAt(0).toUpperCase()}${r.grootheid.slice(1)} ${r.richting}: ${r.waarom}`,
        ...mcVast(OPT, r.richting, Object.fromEntries(OPT.map((o) => [o, `Niet ${o}: ${r.waarom}`]))),
      })
    }),
  }
  return g
}

// ---------------------------------------------------------------------------------------------------------------
// 9. Welk kenmerk past bij …?

export function maakKenmerk(vast?: ToestandId[]): Generator {
  const g: Generator = {
    naam: 'hc-kenmerk', trainer: T, concept: 'kenmerk-toestand', titel: 'Welk kenmerk zie je bij …?',
    sectie: 'bl9-kleplijden',
    maak: (rng, m) => metHerkansing(() => {
      const w: Weergave = kies(['pv', 'wiggers'], rng)
      const lijst = (vast ?? DOELEN[w][m]).filter((t) => TOESTANDEN[t].vraagIn.includes(w) && t !== 'normaal')
      eis(lijst.length > 0)
      const doel = kies(lijst, rng)
      const c = cyclusVan(doel, 1)
      // een afleider beschrijft een toestand waarvan het kenmerk NIET in de curve van het doel zit
      const afleiders = TOESTAND_IDS.filter((t) => t !== doel && t !== 'normaal' && !pastBij(t, c, w) && !pastBij(doel, cyclusVan(t, 1), w))
      const t = TOESTANDEN[doel]
      return opgave(g, {
        sectie: t.sectie, moeilijkheid: m, vaardigheid: 'redeneren',
        vraag: `Wat zie je op ${w === 'pv' ? 'de' : 'het'} ${NAAM_W[w]} bij ${t.bij}?`,
        uitleg: `Bij ${t.bij} zie je ${t.ziet[w]}.`,
        ...mc(cap(t.ziet[w]), afleiders.map((a) => ({ tekst: cap(TOESTANDEN[a].ziet[w]), fout: `Dat past bij ${TOESTANDEN[a].naam.toLowerCase()}.` })), rng),
      })
    }),
  }
  return g
}
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)

export const GENERATOREN: Generator[] = [
  maakWelke('pv'), maakWelke('wiggers'), PV_AANDUIDEN, WIGGERS_AANDUIDEN, HARTTONEN_GEN, SOUFFLE, S2_SPLITSING, REKENEN, maakVerschuiving(), maakKenmerk(),
]

// ---------------------------------------------------------------------------------------------------------------
// ?instelling=… (van "maak een vergelijkbare vraag" bij oude examens)

const TOESTAND_INSTELLING: Record<string, ToestandId[]> = {
  aortaklepstenose: ['aortaklepstenose'],
  aortaklepinsufficientie: ['aortaklepinsufficientie'],
  mitralisstenose: ['mitralisstenose'],
  mitralisinsufficientie: ['mitralisinsufficientie'],
  mitralisklepinsufficientie: ['mitralisinsufficientie'],
  mitralisklepstenose: ['mitralisstenose'],
  preload: ['preload'],
  afterload: ['afterload'],
  contractiliteit: ['contractiliteit-op', 'contractiliteit-neer'],
  inotropie: ['contractiliteit-op', 'contractiliteit-neer'],
  restrictie: ['restrictie'],
  hypertrofie: ['restrictie'],
  carotismassage: ['bradycardie'],
  frequentie: ['bradycardie'],
}

/** Generatoren bij een instelling; `null` = onbekend (dan alles). Namen en dus kaart-id's blijven gelijk. */
export function generatorenVoor(instelling: string | null): Generator[] | null {
  if (!instelling) return null
  const s = instelling.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]/g, '')
  const t = TOESTAND_INSTELLING[s]
  if (t) {
    const uit: Generator[] = []
    if (t.some((x) => TOESTANDEN[x].vraagIn.includes('pv'))) uit.push(maakWelke('pv', t))
    if (t.some((x) => TOESTANDEN[x].vraagIn.includes('wiggers'))) uit.push(maakWelke('wiggers', t))
    if (RICHTINGEN.some((r) => t.includes(r.toestand))) uit.push(maakVerschuiving(t))
    uit.push(maakKenmerk(t))
    if (t.includes('bradycardie')) uit.push(PV_AANDUIDEN)
    return uit
  }
  const per: Record<string, Generator[]> = {
    pvlus: [GENERATOREN[0], PV_AANDUIDEN, REKENEN],
    pvloop: [GENERATOREN[0], PV_AANDUIDEN, REKENEN],
    wiggers: [GENERATOREN[1], WIGGERS_AANDUIDEN],
    souffle: [SOUFFLE],
    souffles: [SOUFFLE],
    harttonen: [HARTTONEN_GEN, S2_SPLITSING],
    s2: [S2_SPLITSING],
    splitsing: [S2_SPLITSING],
    ef: [REKENEN],
    ejectiefractie: [REKENEN],
    rekenen: [REKENEN],
  }
  return per[s] ?? null
}
