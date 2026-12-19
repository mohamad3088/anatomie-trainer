// Generatoren van de trainer 'pijltjes'. De waarheid komt uit het netwerk in ./model.ts (per scenario en fase de
// richting van elke variabele, met uitleg en sectie). Contract en regels: ../LEESMIJ.md.
import { eis, kies, metHerkansing, mc, neem, schud } from '../basis'
import type { Generator, Moeilijkheid, Opgave, Rng } from '../types'
import {
  ALLE_FASEN, Hoofd, PIJL, SCENARIOS, VARIABELEN, WERKWOORD, effectVan, richtingVan, scenariosVoor, zin,
  type Effect, type Fase, type FaseRef, type Richting, type Scenario, type Uitspraak, type VarId,
} from './model'

const T = 'pijltjes' as const
const RICHTINGEN: Richting[] = ['op', 'neer', 'gelijk']

/** Variabelen per moeilijkheid: basis = de kern van MAP = CO × SVR, examen = alles. */
const KERN: VarId[] = ['HR', 'SV', 'CO', 'MAP', 'SVR', 'symp', 'vagus']
const MIDDEN: VarId[] = [...KERN, 'RAP', 'PP', 'SvO2', 'VR', 'baro', 'volume', 'ADH', 'ANP', 'renine']
const toegelaten = (m: Moeilijkheid): ((v: VarId) => boolean) => (m === 1 ? (v) => KERN.includes(v) : m === 2 ? (v) => MIDDEN.includes(v) : () => true)

const kort = (v: VarId) => VARIABELEN[v].kort
const optieNaam = (r: FaseRef) => (r.scenario.fasen.length > 1 ? `${r.scenario.naam}: ${r.fase.naam}` : r.scenario.naam)
/** extra regel in de uitleg als de richting uit een formule volgt */
const metAfleiding = (x: Effect) => (x.afgeleid ? `${x.uitleg} (Volgt uit ${x.afgeleid}.)` : x.uitleg)
const beeldNetwerk = (r: FaseRef, vraag: VarId[]) => ({ soort: 'netwerk', scenario: r.scenario.id, fase: r.fase.id, vraag })

function fasenVan(pool: Scenario[] | null): FaseRef[] {
  return pool ? pool.flatMap((s) => s.fasen.map((fase) => ({ scenario: s, fase }))) : ALLE_FASEN
}

// ── 1. Combinatievraag: twee variabelen tegelijk (4 opties uit de 9 combinaties) ──
function maakRichting(pool: Scenario[] | null, rng: Rng, m: Moeilijkheid): Opgave {
  return metHerkansing(() => {
    const ref = kies(fasenVan(pool), rng)
    const mag = toegelaten(m)
    let kandidaten = ref.fase.effecten.filter((x) => mag(x.v))
    if (kandidaten.length < 2) kandidaten = ref.fase.effecten
    eis(kandidaten.length >= 2)
    const [a, b] = neem(kandidaten, 2, rng)
    const tekst = (ra: Richting, rb: Richting) => `${kort(a.v)} ${WERKWOORD[ra]}, ${kort(b.v)} ${WERKWOORD[rb]}`
    const fout = (ra: Richting, rb: Richting) =>
      [ra !== a.r ? `${kort(a.v)} ${WERKWOORD[a.r]}, niet "${WERKWOORD[ra]}": ${a.uitleg}` : '', rb !== b.r ? `${kort(b.v)} ${WERKWOORD[b.r]}, niet "${WERKWOORD[rb]}": ${b.uitleg}` : ''].filter(Boolean).join(' ')
    const alle = RICHTINGEN.flatMap((ra) => RICHTINGEN.map((rb) => [ra, rb] as const)).filter(([ra, rb]) => ra !== a.r || rb !== b.r)
    // examenniveau: eerst de bijna-juiste (één van de twee fout)
    const geordend = m === 3 ? [...schud(alle.filter(([ra, rb]) => ra === a.r || rb === b.r), rng), ...schud(alle, rng)] : schud(alle, rng)
    const antwoord = mc(tekst(a.r, b.r), geordend.map(([ra, rb]) => ({ tekst: tekst(ra, rb), fout: fout(ra, rb) })), rng)
    return {
      id: 'bl:gen:pijl-richting', trainer: T, concept: 'pijl-richting', moeilijkheid: m, vaardigheid: 'redeneren',
      vraag: `${Hoofd(ref.fase.situatie)}: wat gebeurt er met ${VARIABELEN[a.v].naam} en ${VARIABELEN[b.v].naam}, tegenover normaal?`,
      beeld: beeldNetwerk(ref, [a.v, b.v]),
      ...antwoord,
      uitleg: `${kort(a.v)} ${PIJL[a.r]}: ${metAfleiding(a)}\n\n${kort(b.v)} ${PIJL[b.r]}: ${metAfleiding(b)}`,
      sectie: a.sectie,
    }
  })
}

// ── 2. Tijdsverloop: "eerst … dan …" over twee fasen ──
type Paar = { s: Scenario; a: Fase; b: Fase; v: VarId }
function paren(pool: Scenario[] | null): Paar[] {
  return (pool ?? SCENARIOS).filter((s) => s.verloop).flatMap((s) =>
    s.fasen.flatMap((a, i) => s.fasen.slice(i + 1).flatMap((b) => a.effecten.filter((x) => effectVan(b, x.v)).map((x) => ({ s, a, b, v: x.v })))))
}
function maakVerloop(pool: Scenario[] | null, rng: Rng, m: Moeilijkheid): Opgave {
  return metHerkansing(() => {
    const lijst = paren(pool)
    eis(lijst.length > 0)
    const mag = toegelaten(m)
    const voorkeur = lijst.filter((p) => mag(p.v))
    const { s, a, b, v } = kies(voorkeur.length ? voorkeur : lijst, rng)
    const ea = effectVan(a, v)!, eb = effectVan(b, v)!
    const tekst = (ra: Richting, rb: Richting) => `${Hoofd(a.naam)}: ${WERKWOORD[ra]} · ${b.naam}: ${WERKWOORD[rb]}`
    const fout = (ra: Richting, rb: Richting) =>
      [ra !== ea.r ? `${Hoofd(a.naam)} ${WERKWOORD[ea.r]} ${kort(v)}: ${ea.uitleg}` : '', rb !== eb.r ? `${Hoofd(b.naam)} ${WERKWOORD[eb.r]} ${kort(v)}: ${eb.uitleg}` : ''].filter(Boolean).join(' ')
    const alle = RICHTINGEN.flatMap((ra) => RICHTINGEN.map((rb) => [ra, rb] as const)).filter(([ra, rb]) => ra !== ea.r || rb !== eb.r)
    // altijd de omgekeerde volgorde erbij als die bestaat (klassieke verwarring van de fasen)
    const omgekeerd = alle.filter(([ra, rb]) => ra === eb.r && rb === ea.r)
    const antwoord = mc(tekst(ea.r, eb.r), [...omgekeerd, ...schud(alle, rng)].map(([ra, rb]) => ({ tekst: tekst(ra, rb), fout: fout(ra, rb) })), rng)
    return {
      id: 'bl:gen:pijl-verloop', trainer: T, concept: 'pijl-verloop', moeilijkheid: m, vaardigheid: 'redeneren',
      vraag: `${s.naam}: wat doet ${VARIABELEN[v].naam} tegenover de normale waarde?\n\nEerst: ${a.naam}. Daarna: ${b.naam}.`,
      beeld: { ...beeldNetwerk({ scenario: s, fase: b }, [v]), eerder: a.id },
      ...antwoord,
      uitleg: `${Hoofd(a.naam)} (${PIJL[ea.r]}): ${metAfleiding(ea)}\n\n${Hoofd(b.naam)} (${PIJL[eb.r]}): ${metAfleiding(eb)}`,
      sectie: eb.sectie,
    }
  })
}

// ── 3. Welk mechanisme gebeurt NIET? ──
const tegen = (r: Richting): Richting => (r === 'op' ? 'neer' : 'op')
/** Wat gebeurt er in deze fase (pijlen + expliciete mechanismen)? */
export function welVan(f: Fase): (Uitspraak & { v?: VarId })[] {
  return [...f.effecten.map((x) => ({ tekst: Hoofd(zin(x.v, x.r)), uitleg: x.uitleg, sectie: x.sectie, v: x.v })), ...(f.wel ?? [])]
}
/** Wat gebeurt er NIET (omgekeerde pijlen, geen 'gelijk', + expliciete examenfouten)? */
export function nietVan(f: Fase): (Uitspraak & { v?: VarId })[] {
  return [
    ...f.effecten.filter((x) => x.r !== 'gelijk').map((x) => ({ tekst: Hoofd(zin(x.v, tegen(x.r))), uitleg: `Omgekeerd: ${zin(x.v, x.r)}. ${x.uitleg}`, sectie: x.sectie, v: x.v })),
    ...(f.niet ?? []),
  ]
}
function maakNiet(pool: Scenario[] | null, rng: Rng, m: Moeilijkheid): Opgave {
  return metHerkansing(() => {
    const scenarios = pool ?? SCENARIOS
    const metVraag = scenarios.filter((s) => s.nietVraag)
    // de klassieke vraag over het falen van de orthostatische respons, soms
    if (metVraag.length && rng() < (pool ? 0.4 : 0.12)) {
      const s = kies(metVraag, rng), nv = s.nietVraag!
      const juist = kies(nv.niet, rng)
      const antwoord = mc(juist.tekst, schud(nv.wel, rng).map((w) => ({ tekst: w.tekst, fout: `Dit draagt wel bij: ${w.uitleg}` })), rng)
      return {
        id: 'bl:gen:pijl-niet', trainer: T, concept: 'pijl-niet', moeilijkheid: m, vaardigheid: 'redeneren',
        vraag: nv.vraag, ...antwoord, uitleg: juist.uitleg, sectie: juist.sectie,
      }
    }
    const ref = kies(fasenVan(pool), rng)
    const mag = toegelaten(m)
    const niet = nietVan(ref.fase).filter((x) => !x.v || mag(x.v) || m === 3)
    // examenniveau: liefst een klassieke examenfout uit de samenvatting
    const expliciet = niet.filter((x) => !x.v)
    const juist = m === 3 && expliciet.length && rng() < 0.7 ? kies(expliciet, rng) : kies(niet.length ? niet : nietVan(ref.fase), rng)
    const andere = welVan(ref.fase).filter((w) => !(juist.v && w.v === juist.v))
    const voorkeur = andere.filter((w) => !w.v || mag(w.v) || m >= 2)
    const wel = voorkeur.length >= 3 ? voorkeur : andere
    eis(wel.length >= 3)
    const antwoord = mc(juist.tekst, schud(wel, rng).map((w) => ({ tekst: w.tekst, fout: `Dit gebeurt wel: ${w.uitleg}` })), rng, 4, 4)
    return {
      id: 'bl:gen:pijl-niet', trainer: T, concept: 'pijl-niet', moeilijkheid: m, vaardigheid: 'redeneren',
      vraag: `Wat gebeurt er NIET ${ref.fase.situatie}?`,
      beeld: beeldNetwerk(ref, []),
      ...antwoord, uitleg: juist.uitleg, sectie: juist.sectie,
    }
  })
}

// ── 4. Welk scenario past bij dit patroon van pijlen? ──
/** variabelen waarop twee fasen allebei een richting hebben en verschillen */
export const verschil = (a: Fase, b: Fase): VarId[] => a.effecten.filter((x) => { const r = richtingVan(b, x.v); return r !== undefined && r !== x.r }).map((x) => x.v)
function maakScenario(pool: Scenario[] | null, rng: Rng, m: Moeilijkheid): Opgave {
  return metHerkansing(() => {
    const doel = kies(fasenVan(pool), rng)
    eis(doel.fase.effecten.length >= 3)
    const andere = ALLE_FASEN.filter((r) => r.fase !== doel.fase && (m === 3 || r.scenario !== doel.scenario) && optieNaam(r) !== optieNaam(doel))
      .map((r) => ({ r, d: verschil(doel.fase, r.fase) })).filter((x) => x.d.length > 0)
    const gesorteerd = m === 3 ? [...andere].sort((x, y) => x.d.length - y.d.length).slice(0, 7) : andere
    const gekozen = neem(gesorteerd, 3, rng)
    eis(gekozen.length === 3)
    const toon = new Set<VarId>()
    for (const g of gekozen) if (!g.d.some((v) => toon.has(v))) toon.add(kies(g.d, rng))
    const aantal = m === 1 ? 3 : m === 2 ? 4 : 5
    for (const x of schud(doel.fase.effecten, rng)) if (toon.size < aantal) toon.add(x.v)
    eis(toon.size <= 6)
    // volgorde zoals in het netwerk
    const vars = doel.fase.effecten.map((x) => x.v).filter((v) => toon.has(v))
    const patroon = vars.map((v) => `${kort(v)} ${PIJL[richtingVan(doel.fase, v)!]}`).join(' · ')
    const fout = (r: FaseRef, d: VarId[]) => {
      const v = d.find((x) => toon.has(x))!
      return `${optieNaam(r)}: ${kort(v)} ${WERKWOORD[richtingVan(r.fase, v)!]} (${effectVan(r.fase, v)!.uitleg})`
    }
    const antwoord = mc(optieNaam(doel), gekozen.map((g) => ({ tekst: optieNaam(g.r), fout: fout(g.r, g.d) })), rng, 4, 4)
    return {
      id: 'bl:gen:pijl-scenario', trainer: T, concept: 'pijl-scenario', moeilijkheid: m, vaardigheid: 'redeneren',
      vraag: `Welke situatie past bij dit patroon (tegenover normaal)?\n\n${patroon}`,
      ...antwoord,
      uitleg: vars.map((v) => `${kort(v)} ${PIJL[richtingVan(doel.fase, v)!]}: ${effectVan(doel.fase, v)!.uitleg}`).join('\n'),
      sectie: doel.fase.effecten[0].sectie,
    }
  })
}

// ── 5. Keten ordenen: oorzaak → baroreceptor → … → effect ──
function maakKeten(pool: Scenario[] | null, rng: Rng, m: Moeilijkheid): Opgave {
  return metHerkansing(() => {
    const met = (pool ?? SCENARIOS).filter((s) => s.keten)
    eis(met.length > 0)
    const s = kies(met, rng), k = s.keten!
    const lengte = Math.min(k.stappen.length, m === 1 ? 4 : m === 2 ? 5 : k.stappen.length)
    const start = Math.floor(rng() * (k.stappen.length - lengte + 1))
    const stappen = k.stappen.slice(start, start + lengte).map((tekst, i) => ({ id: `s${start + i}`, tekst }))
    const juist = stappen.map((x) => x.id)
    let items = schud(stappen, rng)
    for (let i = 0; i < 5 && items.every((x, j) => x.id === juist[j]); i++) items = schud(stappen, rng)
    eis(!items.every((x, j) => x.id === juist[j]))
    return {
      id: 'bl:gen:pijl-keten', trainer: T, concept: 'pijl-keten', moeilijkheid: m, vaardigheid: 'redeneren',
      vraag: `${k.titel}: zet de stappen in de juiste volgorde, van oorzaak naar gevolg.`,
      vorm: 'volgorde', items, juist,
      uitleg: k.stappen.join(' → '),
      sectie: k.sectie,
    }
  })
}

type Maker = (pool: Scenario[] | null, rng: Rng, m: Moeilijkheid) => Opgave
const SOORTEN: { naam: string; concept: string; titel: string; sectie: string; maak: Maker; kan: (pool: Scenario[]) => boolean }[] = [
  { naam: 'pijl-richting', concept: 'pijl-richting', titel: 'Stijgt, daalt of blijft gelijk? (twee variabelen)', sectie: 'bl7-de-baroreflex-samengevat', maak: maakRichting, kan: (p) => p.length > 0 },
  { naam: 'pijl-verloop', concept: 'pijl-verloop', titel: 'Eerst … dan …: het tijdsverloop', sectie: 'bl9-compensatie-1-de-bloeddruk-herstellen-neurohormo', maak: maakVerloop, kan: (p) => paren(p).length > 0 },
  { naam: 'pijl-niet', concept: 'pijl-niet', titel: 'Welk mechanisme gebeurt NIET?', sectie: 'bl9-compensatie-1-de-bloeddruk-herstellen-neurohormo', maak: maakNiet, kan: (p) => p.length > 0 },
  { naam: 'pijl-scenario', concept: 'pijl-scenario', titel: 'Welke situatie past bij dit patroon?', sectie: 'bl9-hemodynamiek-low-output-tegenover-high-output', maak: maakScenario, kan: (p) => p.length > 0 },
  { naam: 'pijl-keten', concept: 'pijl-keten', titel: 'Keten ordenen: van oorzaak naar gevolg', sectie: 'bl7-korte-termijn-de-baroreceptor-feedbackloop', maak: maakKeten, kan: (p) => p.some((s) => s.keten) },
]

function bouw(pool: Scenario[] | null): Generator[] {
  return SOORTEN.filter((g) => !pool || g.kan(pool)).map((g) => ({
    naam: g.naam, trainer: T, concept: g.concept, titel: g.titel, sectie: g.sectie,
    maak: (rng: Rng, m: Moeilijkheid) => g.maak(pool, rng, m),
  }))
}

export const GENERATOREN: Generator[] = bouw(null)

/**
 * Generatoren beperkt tot de scenario's van een ?instelling=-waarde (zelfde namen en kaart-id's).
 * Onbekende of lege waarde → alle generatoren.
 */
export function generatorenVoor(instelling: string | null | undefined): Generator[] {
  const pool = scenariosVoor(instelling)
  return pool.length ? bouw(pool) : GENERATOREN
}
