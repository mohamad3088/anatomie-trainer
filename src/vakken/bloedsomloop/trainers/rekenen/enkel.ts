// Generatoren met één formule (H1, H2, H6, H10, H11). Elke opgave geeft haar gegevens mee in `beeld.g`
// (zodat de test het antwoord los van deze code kan herrekenen) en elke typische rekenfout als `fouten`.
import { geheel, kans, kies, nl, Opnieuw, schud, stapjes } from '../basis'
import type { Generator } from '../types'
import { F, getalA, maakGenerator, SECTIE } from './hulp'
import {
  continuiteit, debietPoiseuille, ETA, exponent, fickCO, hydroMmHg, lengtePoiseuille, macht, map, MMHG, m3sNaarMlMin, nlb,
  oppervlak, parallel, RE_KRIT, reynolds, RHO, sci, serie, snelheidUitDrukwinst, stenoseFactor, straalPoiseuille, svr, weerstand,
} from './model'

const PI = Math.PI

// ---------------- Poiseuille: debiet ----------------
const poiseuilleDebiet = maakGenerator('rk-poiseuille-debiet', 'poiseuille', 'Poiseuille: debiet', SECTIE.poiseuille, (rng, m) => {
  const d = kies([2, 3, 4, 5, 6, 8], rng)
  const l = geheel(2, 12, rng)
  const dP = m === 1 ? kies([0.5, 1, 2, 3, 4, 5], rng) : stapjes(0.3, 6, 0.1, rng)
  const etaCP = m === 1 ? 3.2 : kies([3.2, 3.2, 2.5, 4, 5], rng)
  const eenheid = m === 1 ? 'ml/min' : kies(['ml/min', 'ml/s'], rng)
  const r = d / 2000, L = l / 100, eta = etaCP / 1000, P = dP * MMHG
  const Q = debietPoiseuille(P, r, eta, L)
  const naar = (q: number) => (eenheid === 'ml/min' ? m3sNaarMlMin(q) : q * 1e6)
  const juist = naar(Q)
  const etaTekst = m === 3 ? `${nl(etaCP / 100, 4)} P (poise)` : `${nl(etaCP, 1)} cP`
  return {
    beeld: { soort: 'vat', d, l, dP, etaCP, eenheid },
    delen: [{
      vraag: `Een vat met een diameter van ${nl(d)} mm en een lengte van ${l} cm heeft een drukval van ${nl(dP, 1)} mmHg. De viscositeit is ${etaTekst}. Bereken het debiet (laminaire, constante stroming) in ${eenheid}.`,
      ...getalA(juist, eenheid, [
        { waarde: naar(debietPoiseuille(P, d / 1000, eta, L)), fout: F.diameter },
        { waarde: naar(Q / r ** 2), fout: F.r2 },
        { waarde: naar(Q / MMHG), fout: F.mmHg },
        { waarde: eenheid === 'ml/min' ? juist / 60 : juist * 60, fout: F.zestig },
        { waarde: juist / 1000, fout: m === 3 ? F.poise : F.cP },
        { waarde: juist / 100, fout: F.cm },
      ]),
      uitleg: `Poiseuille: Q = π·r⁴·ΔP / (8·η·l).\n` +
        `r = ${nl(d / 2, 2)} mm = ${sci(r)} m; l = ${nl(L, 2)} m; ΔP = ${nl(dP, 1)} × 133 = ${nlb(P)} Pa; η = ${sci(eta)} Pa·s.\n` +
        `Q = π × (${sci(r)})⁴ × ${nlb(P)} / (8 × ${sci(eta)} × ${nl(L, 2)}) = ${sci(Q)} m³/s = ${nlb(Q * 1e6)} ml/s = ${nlb(m3sNaarMlMin(Q))} ml/min.\n\n` +
        `Let op de r⁴: de straal is de helft van de diameter, en een kleine fout in r wordt 16 keer zo groot bij een factor 2.`,
    }],
  }
})

// ---------------- Poiseuille: weerstand of drukval ----------------
const poiseuilleWeerstand = maakGenerator('rk-poiseuille-weerstand', 'poiseuille', 'Poiseuille: weerstand en drukval', SECTIE.poiseuille, (rng, m) => {
  const d = kies([2, 3, 4, 5, 6], rng)
  const l = geheel(2, 10, rng)
  const r = d / 2000, L = l / 100
  const R = weerstand(ETA, L, r)
  if (m < 3) {
    const k = exponent(R)
    const s = 10 ** k
    const eenheid = `· ${macht(k)} Pa·s/m³`
    return {
      beeld: { soort: 'vat', d, l, etaCP: 3.2 },
      delen: [{
        vraag: `Bereken de Poiseuille-weerstand van een vat met een diameter van ${nl(d)} mm en een lengte van ${l} cm (normaal bloed, η = 0,0032 Pa·s). Geef R in ${macht(k)} Pa·s/m³.`,
        ...getalA(R / s, eenheid, [
          { waarde: weerstand(ETA, L, d / 1000) / s, fout: F.diameter },
          { waarde: (R * r * r) / s, fout: F.r2 },
          { waarde: weerstand(ETA, l, r) / s, fout: F.cm },
          { waarde: weerstand(3.2, L, r) / s, fout: F.cP },
        ]),
        uitleg: `R = 8·η·l / (π·r⁴) = 8 × 0,0032 × ${nl(L, 2)} / (π × (${sci(r)})⁴) = ${sci(R)} Pa·s/m³.\n\nDe straal staat tot de vierde macht in de noemer: halveer r en R wordt 16 keer groter.`,
      }],
    }
  }
  const Qml = kies([60, 80, 100, 120, 150, 200], rng)
  const Q = Qml / 60e6
  const dP = (R * Q) / MMHG
  return {
    beeld: { soort: 'vat', d, l, etaCP: 3.2, Qml },
    delen: [{
      vraag: `Een coronair segment heeft een diameter van ${nl(d)} mm en een lengte van ${l} cm (η = 0,0032 Pa·s). Hoe groot is de drukval over dit segment (in mmHg) bij een debiet van ${Qml} ml/min?`,
      ...getalA(dP, 'mmHg', [
        { waarde: dP * MMHG, fout: F.pa },
        { waarde: dP * 60, fout: F.zestig },
        { waarde: dP / 16, fout: F.diameter },
      ]),
      uitleg: `R = 8·η·l / (π·r⁴) = ${sci(R)} Pa·s/m³; Q = ${Qml} ml/min = ${sci(Q)} m³/s.\nΔP = R·Q = ${nlb(R * Q)} Pa = ${nlb(dP)} mmHg.\n\nZo zie je dat een gezonde coronair (zoals in de werkzitting: 4 mm, 4 cm, 120 ml/min → ± 0,3 mmHg) bijna geen druk kost.`,
    }],
  }
})

// ---------------- Poiseuille: verhoudingen ----------------
const FACTOR_TEKST: [number, string][] = [[0.5, 'halveert'], [2, 'verdubbelt'], [1 / 3, 'wordt 3 keer kleiner'], [3, 'wordt 3 keer groter']]
const poiseuilleVerhouding = maakGenerator('rk-poiseuille-verhouding', 'poiseuille', 'Poiseuille: met welke factor?', SECTIE.poiseuille, (rng, m) => {
  if (m === 1) {
    const [f, t] = kies(FACTOR_TEKST, rng)
    return {
      beeld: { soort: 'geen', f },
      delen: [{
        vraag: `De straal van een arteriool ${t}; lengte en viscositeit blijven gelijk. Met welke factor wordt de weerstand vermenigvuldigd?`,
        ...getalA(f ** -4, undefined, [
          { waarde: f ** -2, fout: F.r2 },
          { waarde: 1 / f, fout: 'Weerstand evenredig met 1/r gerekend in plaats van 1/r⁴.' },
          { waarde: f ** 4, fout: 'Debiet en weerstand verwisseld: de weerstand is omgekeerd evenredig met r⁴.' },
        ], 4),
        uitleg: `R = 8ηl/(πr⁴): R ∝ 1/r⁴. Factor = (${nl(f, 3)})⁻⁴ = ${nlb(f ** -4, 4)}.`,
      }],
    }
  }
  if (m === 2) {
    const p = kies([-30, -20, -10, 10, 20, 30], rng)
    const f = 1 + p / 100
    return {
      beeld: { soort: 'geen', p },
      delen: [{
        vraag: `Door ${p < 0 ? 'vasoconstrictie' : 'vasodilatatie'} ${p < 0 ? 'daalt' : 'stijgt'} de straal van een vat met ${Math.abs(p)} %. De drukval blijft gelijk. Met welke factor wordt het debiet vermenigvuldigd?`,
        ...getalA(f ** 4, undefined, [
          { waarde: f ** 2, fout: F.r2 },
          { waarde: f ** -4, fout: 'Weerstand berekend in plaats van debiet: bij gelijke drukval is Q ∝ r⁴.' },
          { waarde: f, fout: 'Debiet evenredig met r gerekend in plaats van r⁴.' },
        ], 3),
        uitleg: `Q = πr⁴ΔP/(8ηl): bij gelijke ΔP, l en η is Q ∝ r⁴. Factor = ${nl(f, 2)}⁴ = ${nlb(f ** 4)}.`,
      }],
    }
  }
  const f = kies([0.5, 0.8, 0.9, 1.2, 2], rng)
  const a = kies([1, 0.5, 2], rng)
  const b = kies([1, 1.5, 0.75, 2], rng)
  const gevraagd = kies(['debiet', 'drukval'] as const, rng)
  const juist = gevraagd === 'debiet' ? f ** 4 / (a * b) : (a * b) / f ** 4
  const delen: string[] = [`de straal wordt ${nl(f, 2)} keer de oorspronkelijke`]
  if (a !== 1) delen.push(`de lengte wordt ${nl(a, 2)} keer zo groot`)
  if (b !== 1) delen.push(`de viscositeit wordt ${nl(b, 2)} keer zo groot${b > 1 ? ' (polycytemie)' : ' (anemie)'}`)
  return {
    beeld: { soort: 'geen', f, a, b, gevraagd },
    delen: [{
      vraag: `In een vat verandert het volgende: ${delen.join('; ')}. ${gevraagd === 'debiet' ? 'De drukval blijft gelijk. Met welke factor wordt het debiet vermenigvuldigd?' : 'Het debiet blijft gelijk. Met welke factor wordt de drukval vermenigvuldigd?'}`,
      ...getalA(juist, undefined, [
        { waarde: gevraagd === 'debiet' ? f ** 2 / (a * b) : (a * b) / f ** 2, fout: F.r2 },
        { waarde: 1 / juist, fout: 'Debiet en drukval verwisseld (omgekeerde factor).' },
        { waarde: gevraagd === 'debiet' ? f ** 4 * a * b : (a * b) ** -1 / f ** 4, fout: 'Lengte en viscositeit in de verkeerde richting: R ∝ η·l.' },
      ], 3),
      uitleg: `R = 8ηl/(πr⁴) verandert met de factor η·l/r⁴ = ${nl(b, 2)} × ${nl(a, 2)} / ${nl(f, 2)}⁴ = ${nlb((a * b) / f ** 4)}.\n${gevraagd === 'debiet' ? 'Bij gelijke drukval is Q = ΔP/R: het debiet verandert met de omgekeerde factor' : 'Bij gelijk debiet is ΔP = R·Q: de drukval verandert met dezelfde factor'} = ${nlb(juist)}.`,
    }],
  }
})

// ---------------- Poiseuille: straal of lengte ----------------
const poiseuilleStraal = maakGenerator('rk-poiseuille-straal', 'poiseuille', 'Poiseuille: diameter of lengte', SECTIE.poiseuille, (rng, m) => {
  const Qml = kies([30, 50, 60, 80, 100, 120, 150], rng)
  const Q = Qml / 60e6
  if (m < 3) {
    const l = geheel(3, 12, rng)
    const dWaar = stapjes(1.5, 5, 0.5, rng)
    const dP = Math.round((weerstand(ETA, l / 100, dWaar / 2000) * Q) / MMHG * 10) / 10
    if (dP < 0.2) throw new Opnieuw()
    const r = straalPoiseuille(dP * MMHG, Q, ETA, l / 100)
    const d = 2000 * r
    return {
      beeld: { soort: 'vat', l, dP, Qml, etaCP: 3.2 },
      delen: [{
        vraag: `Een greffe van ${l} cm moet ${Qml} ml/min doorlaten met een drukval van ${nl(dP, 1)} mmHg (η = 0,0032 Pa·s, laminaire stroming). Welke diameter (in mm) moet de greffe hebben?`,
        ...getalA(d, 'mm', [
          { waarde: d / 2, fout: F.straalGegeven },
          { waarde: d * MMHG ** 0.25, fout: F.mmHg },
          { waarde: d * 60 ** 0.25, fout: F.zestig },
          { waarde: 2000 * Math.sqrt((8 * ETA * (l / 100) * Q) / (PI * dP * MMHG)), fout: F.r2 },
        ]),
        uitleg: `Uit Poiseuille: r⁴ = 8·η·l·Q / (π·ΔP).\nQ = ${Qml} ml/min = ${sci(Q)} m³/s; ΔP = ${nl(dP, 1)} × 133 = ${nlb(dP * MMHG)} Pa; l = ${nl(l / 100, 2)} m.\nr⁴ = ${sci(r ** 4)} m⁴ → r = ${sci(r)} m = ${nlb(r * 1000)} mm → diameter ${nlb(d)} mm.`,
      }],
    }
  }
  const dg = kies([2, 2.5, 3, 4], rng)
  const dP = geheel(3, 12, rng)
  const L = lengtePoiseuille(dP * MMHG, Q, ETA, dg / 2000)
  const lcm = L * 100
  if (lcm < 1 || lcm > 150) throw new Opnieuw()
  return {
    beeld: { soort: 'vat', d: dg, dP, Qml, etaCP: 3.2 },
    delen: [{
      vraag: `Een greffe met een diameter van ${nl(dg, 1)} mm moet bij een debiet van ${Qml} ml/min een drukval van ${dP} mmHg geven (η = 0,0032 Pa·s). Hoe lang (in cm) moet de greffe zijn?`,
      ...getalA(lcm, 'cm', [
        { waarde: lcm * 16, fout: F.diameter },
        { waarde: lcm / MMHG, fout: F.mmHg },
        { waarde: lcm / 60, fout: F.zestig },
      ]),
      uitleg: `l = ΔP·π·r⁴ / (8·η·Q) = ${nlb(dP * MMHG)} × π × (${sci(dg / 2000)})⁴ / (8 × 0,0032 × ${sci(Q)}) = ${nlb(L)} m = ${nlb(lcm)} cm.`,
    }],
  }
})

// ---------------- serie en parallel ----------------
const seriePar = maakGenerator('rk-serie-parallel', 'serie-parallel', 'Weerstanden in serie en parallel', SECTIE.serie, (rng, m) => {
  if (m === 1) {
    const R1 = geheel(4, 40, rng), R2 = geheel(4, 40, rng)
    const hoe = kies(['serie', 'parallel'] as const, rng)
    const juist = hoe === 'serie' ? serie(R1, R2) : parallel(R1, R2)
    return {
      beeld: { soort: 'geen', R1, R2, hoe },
      delen: [{
        vraag: `Twee vaatbedden met een weerstand van ${R1} en ${R2} mmHg·min/l staan ${hoe === 'serie' ? 'in serie (het bloed gaat eerst door het ene, dan door het andere)' : 'parallel (elk krijgt zijn eigen tak uit de aorta)'}. Hoe groot is de totale weerstand?`,
        ...getalA(juist, 'mmHg·min/l', [
          { waarde: hoe === 'serie' ? parallel(R1, R2) : serie(R1, R2), fout: hoe === 'serie' ? 'Parallel gerekend: in serie tel je de weerstanden gewoon op.' : 'In serie gerekend: parallel tel je de omgekeerden op.' },
          { waarde: (R1 + R2) / 2, fout: 'Het gemiddelde genomen in plaats van de regel voor serie of parallel.' },
        ]),
        uitleg: hoe === 'serie'
          ? `In serie is het debiet gelijk en tellen de drukvallen op: R_tot = R₁ + R₂ = ${R1} + ${R2} = ${R1 + R2}.`
          : `Parallel is de drukval gelijk en tellen de debieten op: 1/R_tot = 1/${R1} + 1/${R2} → R_tot = ${nlb(juist)}. Parallel is de totale weerstand altijd kleiner dan elk afzonderlijk.`,
      }],
    }
  }
  if (m === 2) {
    const n = kies([2, 2, 3, 4], rng)
    const wat = kies(['straal', 'oppervlak'] as const, rng)
    const f = wat === 'straal' ? 0.5 : Math.SQRT1_2
    const juist = f ** -4 / n
    return {
      beeld: { soort: 'geen', n, wat },
      delen: [{
        vraag: `Een vat splitst in ${n} takken met dezelfde lengte, elk met ${wat === 'straal' ? 'de halve straal' : 'het halve doorsnedeoppervlak'} van het oorspronkelijke vat. Hoeveel keer is de totale weerstand van de ${n} takken samen groter dan die van het oorspronkelijke vat (even lang)?`,
        ...getalA(juist, 'keer', [
          { waarde: f ** -4, fout: `Niet gedeeld door ${n}: parallelle takken samen hebben een kleinere weerstand dan één tak.` },
          { waarde: f ** -2 / n, fout: F.r2 },
          { waarde: f ** -4 * n, fout: 'De takken in serie gerekend in plaats van parallel.' },
          ...(wat === 'oppervlak' ? [{ waarde: 16 / n, fout: 'Half oppervlak gelezen als halve straal: dan is r = r₀/√2, niet r₀/2.' }] : []),
        ]),
        uitleg: `Elke tak heeft r = ${wat === 'straal' ? 'r₀/2' : 'r₀/√2'}, dus R_tak = R₀ × ${wat === 'straal' ? '2⁴ = 16' : '(√2)⁴ = 4'} (R ∝ 1/r⁴). ${n} gelijke takken parallel: R_tot = R_tak/${n} = ${nlb(juist)} × R₀.`,
      }],
    }
  }
  const R1 = geheel(2, 10, rng), R2 = geheel(10, 40, rng), R3 = geheel(10, 40, rng)
  const juist = R1 + parallel(R2, R3)
  return {
    beeld: { soort: 'geen', R1, R2, R3 },
    delen: [{
      vraag: `Het bloed gaat eerst door een arterie (R₁ = ${R1} mmHg·min/l) en splitst dan in twee parallelle vaatbedden (R₂ = ${R2} en R₃ = ${R3} mmHg·min/l), die daarna weer samenkomen. Hoe groot is de totale weerstand?`,
      ...getalA(juist, 'mmHg·min/l', [
        { waarde: R1 + R2 + R3, fout: 'Alles in serie opgeteld: R₂ en R₃ staan parallel.' },
        { waarde: parallel(R1, R2, R3), fout: 'Alles parallel gerekend: R₁ staat in serie met de twee bedden.' },
        { waarde: parallel(R2, R3), fout: 'R₁ vergeten.' },
      ]),
      uitleg: `R₂ ∥ R₃ = 1/(1/${R2} + 1/${R3}) = ${nlb(parallel(R2, R3))}; in serie met R₁: R_tot = ${R1} + ${nlb(parallel(R2, R3))} = ${nlb(juist)} mmHg·min/l.`,
    }],
  }
})

// ---------------- Reynolds ----------------
const reynoldsGen = maakGenerator('rk-reynolds', 'reynolds', 'Reynolds en kritisch debiet', SECTIE.reynolds, (rng, m) => {
  if (m === 1) {
    const d = stapjes(1, 3.5, 0.5, rng)
    const v = geheel(2, 12, rng) * 5
    const etaCP = kies([3.2, 3.5, 3.2, 2.5], rng)
    const re = reynolds(d / 200, v / 100, RHO, etaCP / 1000)
    return {
      beeld: { soort: 'vat', d: d * 10, v, etaCP },
      delen: [{
        vraag: `In een vat met een diameter van ${nl(d, 1)} cm stroomt het bloed gemiddeld ${v} cm/s (ρ = 1050 kg/m³, η = ${nl(etaCP, 1)} cP). Bereken het Reynoldsgetal.`,
        ...getalA(re, undefined, [
          { waarde: re * 2, fout: 'Diameter in plaats van straal ingevuld in Re = 2rvρ/η (dan tel je de diameter dubbel).' },
          { waarde: re / 1000, fout: F.cP },
          { waarde: re * 1e4, fout: 'Centimeter niet omgezet naar meter (straal en snelheid).' },
        ]),
        uitleg: `Re = 2·r·v·ρ/η = 2 × ${nl(d / 200, 4)} × ${nl(v / 100, 2)} × 1050 / ${nl(etaCP / 1000, 4)} = ${nlb(re, 4)}.\n${re > RE_KRIT ? 'Boven 2200: turbulente stroming (geruis bij auscultatie).' : 'Onder 2200: laminaire stroming.'}`,
      }],
    }
  }
  const d = kies([4, 5, 6, 8, 10, 15, 20, 25], rng)
  const r = d / 2000
  const vk = (RE_KRIT * ETA) / (2 * r * RHO)
  if (m === 2) {
    return {
      beeld: { soort: 'vat', d },
      delen: [{
        vraag: `Bij welke gemiddelde snelheid (in cm/s) wordt de stroming in een vat met een diameter van ${d} mm turbulent? Gebruik normaal bloed (formularium) en de kritische waarde Re = 2200.`,
        ...getalA(vk * 100, 'cm/s', [
          { waarde: (vk * 100) / 2, fout: 'Diameter in plaats van straal ingevuld in Re = 2rvρ/η.' },
          { waarde: vk * 100 * 1000, fout: 'Viscositeit in cP ingevuld in plaats van in Pa·s.' },
          { waarde: vk, fout: 'Het resultaat in m/s gelaten in plaats van omgezet naar cm/s.' },
        ]),
        uitleg: `Re = 2rvρ/η = 2200 → v = 2200·η/(2·r·ρ) = 2200 × 0,0032 / (2 × ${nl(r, 4)} × 1050) = ${nlb(vk)} m/s = ${nlb(vk * 100)} cm/s.`,
      }],
    }
  }
  const Qk = RE_KRIT * PI * r * ETA / (2 * RHO)
  const lmin = Qk * 6e4
  return {
    beeld: { soort: 'vat', d },
    delen: [{
      vraag: `Schat het kritische debiet (in l/min) waarboven de stroming in een vat met een diameter van ${d} mm turbulent wordt (normaal bloed, Re = 2200).`,
      ...getalA(lmin, 'l/min', [
        { waarde: lmin * 2, fout: 'Diameter in plaats van straal ingevuld.' },
        { waarde: lmin / 60, fout: F.zestig },
        { waarde: lmin * 4, fout: 'Het oppervlak met de diameter berekend (A = πd² in plaats van πr²).' },
      ]),
      uitleg: `Met v = Q/(πr²) wordt Re = 2ρQ/(πrη), dus Q_krit = Re·π·r·η/(2ρ) = 2200 × π × ${nl(r, 4)} × 0,0032 / (2 × 1050) = ${sci(Qk)} m³/s = ${nlb(Qk * 1e6)} ml/s = ${nlb(lmin)} l/min.\nVoor kleine vaten is dat onrealistisch hoog: turbulentie ontstaat in grote vaten en bij vernauwingen.`,
    }],
  }
})

// ---------------- continuïteit ----------------
const continuiteitGen = maakGenerator('rk-continuiteit', 'continuiteit', 'Continuïteit: snelheid en oppervlak', SECTIE.continuiteit, (rng, m) => {
  if (m === 1) {
    const d1 = geheel(10, 30, rng), d2 = Math.round(d1 * kies([0.4, 0.5, 0.6, 0.7], rng))
    if (d2 >= d1) throw new Opnieuw()
    const v1 = geheel(10, 40, rng)
    const v2 = continuiteit(v1, d1 * d1, d2 * d2)
    return {
      beeld: { soort: 'buis', A: [d1 * d1, d2 * d2], d: [d1, d2], v1 },
      delen: [{
        vraag: `Bloed stroomt met ${v1} cm/s door een vat met een diameter van ${d1} mm, dat vernauwt tot ${d2} mm. Hoe snel (in cm/s) stroomt het in de vernauwing?`,
        ...getalA(v2, 'cm/s', [
          { waarde: (v1 * d1) / d2, fout: 'De diameterverhouding niet gekwadrateerd: het oppervlak schaalt met d².' },
          { waarde: (v1 * d2 * d2) / (d1 * d1), fout: F.omgekeerd + ' In een vernauwing gaat het bloed sneller.' },
        ]),
        uitleg: `v₁·A₁ = v₂·A₂ → v₂ = v₁ × (d₁/d₂)² = ${v1} × (${d1}/${d2})² = ${nlb(v2)} cm/s.`,
      }],
    }
  }
  if (m === 2) {
    const p = kies([50, 60, 75, 80, 90], rng)
    const v1 = stapjes(0.2, 1, 0.1, rng)
    const v2 = v1 / (1 - p / 100)
    return {
      beeld: { soort: 'buis', A: [100, 100 - p, 100], d: [10, 10 * Math.sqrt(1 - p / 100), 10], v1, p },
      delen: [{
        vraag: `Een arterie heeft een oppervlaktestenose van ${p} %. Vóór de stenose is de snelheid ${nl(v1, 1)} m/s. Hoe groot is de snelheid in de stenose (in m/s)?`,
        ...getalA(v2, 'm/s', [
          { waarde: v1 * (1 - p / 100), fout: F.omgekeerd + ' In de vernauwing is de snelheid groter.' },
          { waarde: v1 / (1 - p / 100) ** 2, fout: 'Oppervlaktestenose gelezen als diameterstenose (dan nog eens kwadrateren).' },
          { waarde: v1 / (p / 100), fout: `Gedeeld door ${p} % in plaats van door het overblijvende oppervlak (${100 - p} %).` },
        ]),
        uitleg: `Bij ${p} % oppervlaktestenose blijft ${100 - p} % van het oppervlak over. Continuïteit: v₂ = v₁ × A₁/A₂ = ${nl(v1, 1)} / ${nl(1 - p / 100, 2)} = ${nlb(v2)} m/s.`,
      }],
    }
  }
  const d = stapjes(1.8, 2.4, 0.1, rng)
  const v1 = stapjes(0.8, 1.2, 0.1, rng)
  const v2 = stapjes(3, 5.5, 0.5, rng)
  const A = oppervlak(d / 2) * v1 / v2
  return {
    beeld: { soort: 'geen', d, v1, v2 },
    delen: [{
      vraag: `Bij een aortaklepstenose meet men met Doppler een snelheid van ${nl(v1, 1)} m/s in de uitstroombaan (LVOT, diameter ${nl(d, 1)} cm) en ${nl(v2, 1)} m/s in de klep. Bereken het klepoppervlak (AVA) in cm².`,
      ...getalA(A, 'cm²', [
        { waarde: A * 4, fout: 'Het LVOT-oppervlak met de diameter berekend in plaats van met de straal.' },
        { waarde: (oppervlak(d / 2) * v2) / v1, fout: F.omgekeerd + ' Waar het bloed sneller gaat, is het oppervlak kleiner.' },
      ]),
      uitleg: `A_LVOT = π × (${nl(d / 2, 2)})² = ${nlb(oppervlak(d / 2))} cm². Continuïteit: AVA = A_LVOT × v_LVOT/v_klep = ${nlb(oppervlak(d / 2))} × ${nl(v1, 1)}/${nl(v2, 1)} = ${nlb(A)} cm².\n${A < 1 ? 'Onder 1 cm²: een ernstige stenose (H9).' : 'Boven 1 cm²: niet in het ernstige gebied (H9: ernstig bij AVA < 1 cm²).'}`,
    }],
  }
})

// ---------------- Bernoulli: druk in een vernauwing ----------------
const bernoulliGen = maakGenerator('rk-bernoulli', 'bernoulli', 'Bernoulli: druk in een vernauwing', SECTIE.bernoulli, (rng, m) => {
  if (m < 3) {
    const d1 = stapjes(1, 2.5, 0.5, rng)
    const f = kies([0.4, 0.5, 0.6, 0.7], rng)
    const d2 = Math.round(d1 * f * 100) / 100
    const lmin = m === 1 ? kies([3, 4, 5, 6], rng) : stapjes(1.5, 6, 0.5, rng)
    const Q = lmin / 6e4
    const v1 = Q / oppervlak(d1 / 200), v2 = Q / oppervlak(d2 / 200)
    const dP = (0.5 * RHO * (v2 * v2 - v1 * v1)) / MMHG
    if (dP < 0.5 || dP > 80) throw new Opnieuw()
    const vLin = v1 * (d1 / d2)
    return {
      beeld: { soort: 'buis', d: [d1 * 10, d2 * 10, d1 * 10], A: [d1 * d1, d2 * d2, d1 * d1], lmin },
      delen: [{
        vraag: `Door een horizontaal vat met een diameter van ${nl(d1, 1)} cm stroomt ${nl(lmin, 1)} l/min. Het vat vernauwt tot ${nl(d2, 2)} cm. Hoeveel lager (in mmHg) is de druk in de vernauwing, bij ideale stroming (Bernoulli)?`,
        ...getalA(dP, 'mmHg', [
          { waarde: dP * MMHG, fout: F.pa },
          { waarde: dP * 2, fout: F.half },
          { waarde: (0.5 * RHO * (vLin * vLin - v1 * v1)) / MMHG, fout: 'Snelheid geschaald met de diameter in plaats van met het oppervlak (d²).' },
          { waarde: (0.5 * RHO * v2 * v2) / MMHG, fout: 'De snelheid vóór de vernauwing (v₁) vergeten.' },
          { waarde: dP / 16, fout: F.diameter },
          { waarde: dP * 3600, fout: F.zestig },
        ]),
        uitleg: `Q = ${nl(lmin, 1)} l/min = ${sci(Q)} m³/s.\nv₁ = Q/A₁ = ${nlb(v1)} m/s; v₂ = Q/A₂ = ${nlb(v2)} m/s (continuïteit).\nP₁ − P₂ = ½·ρ·(v₂² − v₁²) = ½ × 1050 × (${nlb(v2 * v2)} − ${nlb(v1 * v1)}) = ${nlb(dP * MMHG)} Pa = ${nlb(dP)} mmHg.\n\nWaar de snelheid hoger is, is de druk lager.`,
      }],
    }
  }
  const A1 = geheel(2, 6, rng)
  const n = kies([3, 4, 5, 6], rng)
  const A3 = A1 * n
  const dP = geheel(6, 30, rng) * 10
  const v1 = snelheidUitDrukwinst(dP, A1, A3)
  return {
    beeld: { soort: 'buis', A: [A1, A1 / 2, A3], d: [Math.sqrt(A1), Math.sqrt(A1 / 2), Math.sqrt(A3)], dP },
    delen: [{
      vraag: `Een horizontale buis heeft een stuk 1 (oppervlak ${A1} · 10⁻⁴ m²), een smaller stuk 2 en een breder stuk 3 (oppervlak ${A3} · 10⁻⁴ m²). Het drukverschil P₃ − P₁ is ${dP} Pa. Bereken de snelheid in stuk 1 (in m/s), bij ideale stroming.`,
      ...getalA(v1, 'm/s', [
        { waarde: v1 * Math.SQRT2, fout: F.half },
        { waarde: Math.sqrt(dP / (0.5 * RHO * (1 - A1 / A3))), fout: 'De oppervlakteverhouding niet gekwadrateerd: v₃ = v₁·A₁/A₃, dus v₃² = v₁²·(A₁/A₃)².' },
        { waarde: Math.sqrt(dP / (0.5 * RHO)), fout: 'De snelheid in stuk 3 vergeten.' },
      ]),
      uitleg: `Continuïteit: v₃ = v₁·A₁/A₃ = v₁/${n}. Bernoulli: P₃ − P₁ = ½·ρ·(v₁² − v₃²) = ½ × 1050 × v₁² × (1 − 1/${n * n}).\nv₁ = √(${dP} / (525 × ${nl(1 - 1 / (n * n), 4)})) = ${nlb(v1)} m/s. Stuk 2 heb je niet nodig.`,
    }],
  }
})

// ---------------- Bernoulli: volgorde van de drukken ----------------
const SUB = ['₁', '₂', '₃', '₄']
const bernoulliVolgorde = maakGenerator('rk-bernoulli-volgorde', 'bernoulli', 'Bernoulli: volgorde van de drukken', SECTIE.bernoulli, (rng, m) => {
  const n = m === 3 ? 4 : 3
  const opp = schud([1, 2, 3, 4, 5, 6, 8], rng).slice(0, n)
  const items = opp.map((a, i) => ({ id: `p${i + 1}`, tekst: `P${SUB[i]} (A${SUB[i]} = ${a} cm²)` }))
  const juist = [...items].map((it, i) => ({ id: it.id, a: opp[i] })).sort((x, y) => y.a - x.a).map((x) => x.id)
  return {
    vaardigheid: 'redeneren',
    beeld: { soort: 'buis', A: opp, d: opp.map((a) => Math.sqrt(a)) },
    delen: [{
      vraag: `Bloed stroomt ideaal (zonder wrijving) door een horizontale arterie met ${n} stukken met een verschillend doorsnedeoppervlak (zie figuur). Zet de drukken van hoog naar laag.`,
      vorm: 'volgorde',
      items: schud(items, rng),
      juist,
      uitleg: `Continuïteit: hoe groter het oppervlak, hoe lager de snelheid. Bernoulli (zelfde hoogte): P + ½ρv² = constant, dus de laagste snelheid geeft de hoogste druk.\nDe volgorde van de drukken is dus de volgorde van de oppervlakken: ${juist.map((id) => items.find((i) => i.id === id)!.tekst.split(' ')[0]).join(' > ')}.`,
    }],
  }
})

// ---------------- hydrostatische druk ----------------
const hydrostatischGen = maakGenerator('rk-hydrostatisch', 'hydrostatisch', 'Hydrostatische druk (0,77 mmHg/cm)', SECTIE.hydro, (rng, m) => {
  if (m === 1) {
    const MAP = geheel(85, 100, rng)
    const h = geheel(100, 130, rng)
    const juist = MAP + hydroMmHg(h)
    return {
      beeld: { soort: 'geen', MAP, h },
      delen: [{
        vraag: `Bij een rechtstaande persoon is de gemiddelde arteriële druk op harthoogte ${MAP} mmHg. De voeten liggen ${h} cm onder het hart. Schat de gemiddelde arteriële druk in de voeten (wrijvingsverlies verwaarloosd).`,
        ...getalA(juist, 'mmHg', [
          { waarde: MAP - hydroMmHg(h), fout: 'Verkeerd teken: onder het hart komt de hydrostatische druk erbij.' },
          { waarde: MAP + h, fout: 'De hoogte in cm gebruikt als mmHg: 1 cm bloed is maar ± 0,77 mmHg.' },
        ]),
        uitleg: `Een bloedkolom van 1 cm geeft ± 0,77 mmHg (ρ·g·h = 1050 × 9,8 × 0,01 ≈ 103 Pa). ${h} cm × 0,77 = ${nlb(hydroMmHg(h))} mmHg.\nP_voet = ${MAP} + ${nlb(hydroMmHg(h))} = ${nlb(juist)} mmHg. Ook de veneuze druk in de voet stijgt evenveel: het drukverschil arterie-vene verandert nauwelijks.`,
      }],
    }
  }
  if (m === 2) {
    const P = geheel(90, 100, rng)
    const verlies = geheel(3, 8, rng)
    const h = geheel(30, 45, rng)
    const juist = P - verlies - hydroMmHg(h)
    return {
      beeld: { soort: 'geen', P, verlies, h },
      sectie: SECTIE.hydro,
      delen: [{
        vraag: `Liggend is de druk op harthoogte ${P} mmHg en ter hoogte van het hoofd ${verlies} mmHg lager (door de weerstand). De persoon gaat rechtstaan; het hoofd komt ${h} cm boven het hart. Schat de arteriële druk ter hoogte van het hoofd.`,
        ...getalA(juist, 'mmHg', [
          { waarde: P - verlies + hydroMmHg(h), fout: 'Verkeerd teken: boven het hart gaat de hydrostatische druk eraf.' },
          { waarde: P - hydroMmHg(h), fout: `Het wrijvingsverlies van ${verlies} mmHg vergeten.` },
          { waarde: P - verlies - h, fout: 'De hoogte in cm gebruikt als mmHg (1 cm bloed ≈ 0,77 mmHg).' },
        ]),
        uitleg: `Liggend: ${P} − ${verlies} = ${P - verlies} mmHg in het hoofd. Rechtstaand komt er een hydrostatische daling bij: ${h} × 0,77 = ${nlb(hydroMmHg(h))} mmHg.\nP_hoofd = ${P - verlies} − ${nlb(hydroMmHg(h))} = ${nlb(juist)} mmHg.`,
      }],
    }
  }
  const h = geheel(3, 15, rng)
  const juist = hydroMmHg(h)
  return {
    beeld: { soort: 'geen', h },
    sectie: SECTIE.cvd,
    delen: [{
      vraag: `Bij een patiënt valt de v. jugularis externa net plat op ${h} cm boven het rechteratrium. Schat de druk in het rechteratrium (in mmHg).`,
      ...getalA(juist, 'mmHg', [
        { waarde: h, fout: 'De hoogte in cm gebruikt als mmHg (1 cm bloed ≈ 0,77 mmHg).' },
        { waarde: (RHO * 9.8 * h) / 100, fout: 'ρ·g·h in Pa gelaten (niet gedeeld door 133).' },
      ]),
      uitleg: `Waar de vene collabeert, is de druk erin 0 (gelijk aan de luchtdruk). De druk in het rechteratrium is dan het gewicht van de bloedkolom erboven: ρ·g·h = ${h} × 0,77 = ${nlb(juist)} mmHg. Een hoog gevulde halsvene wijst op een verhoogde centraal veneuze druk.`,
    }],
  }
})

// ---------------- Laplace ----------------
const laplaceGen = maakGenerator('rk-laplace', 'laplace', 'Laplace: spanningskracht en wandspanning', SECTIE.laplace, (rng, m) => {
  if (m === 1) {
    const vat = kies([{ naam: 'aorta', P: [80, 130], d: [20, 30] }, { naam: 'v. cava', P: [4, 12], d: [24, 34] }, { naam: 'a. femoralis', P: [80, 120], d: [6, 10] }], rng)
    const P = geheel(vat.P[0], vat.P[1], rng)
    const d = geheel(vat.d[0], vat.d[1], rng)
    const T = P * MMHG * (d / 2000)
    return {
      beeld: { soort: 'laplace', P, d },
      delen: [{
        vraag: `De transmurale druk in de ${vat.naam} is ${P} mmHg; de diameter is ${d} mm. Bereken de spanningskracht in de wand (T = P·r) in N/m.`,
        ...getalA(T, 'N/m', [
          { waarde: T * 2, fout: F.diameter },
          { waarde: T / MMHG, fout: F.mmHg },
          { waarde: T * 1000, fout: F.mm },
        ]),
        uitleg: `T = P·r = ${P} × 133 Pa × ${nl(d / 2000, 4)} m = ${nlb(T)} N/m (Pa·m).\nBij dezelfde druk heeft een groter vat een grotere spanningskracht.`,
      }],
    }
  }
  if (m === 2) {
    const P = geheel(10, 40, rng)
    const d = kies([10, 20, 30, 40], rng)
    const w = kies([1, 2, 3, 4], rng)
    const sigma = (P * MMHG * (d / 2)) / w
    return {
      beeld: { soort: 'laplace', P, d: d / 1000, w: w / 1000 },
      delen: [{
        vraag: `Een klein vat heeft een transmurale druk van ${P} mmHg, een diameter van ${nl(d / 1000, 3)} mm en een wanddikte van ${nl(w / 1000, 3)} mm. Bereken de wandspanning σ = P·r/w (cilinder) in N/m².`,
        ...getalA(sigma, 'N/m²', [
          { waarde: sigma * 2, fout: F.diameter },
          { waarde: sigma / 2, fout: 'De bolvorm uit het formularium (σ = P·r/(2w)) gebruikt; voor een bloedvat (cilinder) is σ = P·r/w.' },
          { waarde: sigma / MMHG, fout: F.mmHg },
        ]),
        uitleg: `σ = P·r/w = ${nlb(P * MMHG)} Pa × ${sci(d / 2e6)} m / ${sci(w / 1e6)} m = ${nlb(sigma)} N/m².\nZo kunnen capillairen met één cellaag de druk weerstaan: hun straal is heel klein.`,
      }],
    }
  }
  const d1 = geheel(25, 35, rng)
  const f = kies([1.5, 2], rng)
  const d2 = d1 * f
  const w1 = kies([1.5, 2, 2.5], rng)
  const w2 = w1 * f
  return {
    beeld: { soort: 'laplace', d: d1, d2, w: w1 },
    delen: [{
      vraag: `Een aorta met een diameter van ${d1} mm en een wanddikte van ${nl(w1, 1)} mm zet uit tot een aneurysma van ${nl(d2, 1)} mm. Hoe dik (in mm) zou de wand moeten zijn om bij dezelfde druk dezelfde wandspanning te houden?`,
      ...getalA(w2, 'mm', [
        { waarde: w1 * f * f, fout: 'Kwadratisch geschaald: σ = P·r/w is lineair in r.' },
        { waarde: w1 / f, fout: F.omgekeerd + ' Een grotere straal vraagt een dikkere wand.' },
      ]),
      uitleg: `σ = P·r/w. Gelijke P en σ: w ∝ r, dus w₂ = ${nl(w1, 1)} × ${nl(d2, 1)}/${d1} = ${nlb(w2)} mm.\nIn werkelijkheid wordt de wand van een aneurysma eerder dunner: de wandspanning stijgt, het vat zet verder uit en kan scheuren.`,
    }],
  }
})

// ---------------- schuifspanning ----------------
const schuifGen = maakGenerator('rk-schuifspanning', 'schuifspanning', 'Schuifspanning op de wand', SECTIE.schuif, (rng, m) => {
  if (m === 1) {
    const Qml = geheel(1, 10, rng)
    const d = kies([2, 3, 4, 5, 6, 8], rng)
    const r = d / 2000
    const tau = (4 * ETA * (Qml * 1e-6)) / (PI * r ** 3)
    return {
      beeld: { soort: 'vat', d, Qs: Qml },
      delen: [{
        vraag: `Door een vat met een diameter van ${d} mm stroomt ${Qml} ml/s normaal bloed (η = 0,0032 Pa·s). Bereken de schuifspanning op de wand (τ = 4ηQ/(πr³)) in Pa.`,
        ...getalA(tau, 'Pa', [
          { waarde: tau / 8, fout: F.diameter },
          { waarde: tau / r, fout: 'r⁴ in plaats van r³ gebruikt.' },
          { waarde: tau * 1000, fout: F.cP },
        ]),
        uitleg: `τ = 4·η·Q/(π·r³) = 4 × 0,0032 × ${sci(Qml * 1e-6)} / (π × (${sci(r)})³) = ${nlb(tau)} Pa.\nHet endotheel voelt deze schuifspanning: bij een hoge τ zet het NO vrij en dilateert het vat.`,
      }],
    }
  }
  if (m === 2) {
    const dP = stapjes(0.5, 5, 0.5, rng)
    const d = kies([2, 3, 4, 5, 6], rng)
    const l = geheel(2, 10, rng)
    const tau = (dP * MMHG * (d / 2000)) / (2 * (l / 100))
    return {
      beeld: { soort: 'vat', d, l, dP },
      delen: [{
        vraag: `Over een vat met een diameter van ${d} mm en een lengte van ${l} cm valt ${nl(dP, 1)} mmHg. Bereken de schuifspanning op de wand (τ = ΔP·r/(2l)) in Pa.`,
        ...getalA(tau, 'Pa', [
          { waarde: tau * 2, fout: F.diameter },
          { waarde: tau / MMHG, fout: F.mmHg },
          { waarde: tau / 10, fout: 'Straal in mm en lengte in cm door elkaar gebruikt (niet allebei in meter).' },
        ]),
        uitleg: `τ = ΔP·r/(2l) = ${nlb(dP * MMHG)} × ${nl(d / 2000, 4)} / (2 × ${nl(l / 100, 2)}) = ${nlb(tau)} Pa.\nBij een gegeven perfusiedruk hangt τ niet af van de viscositeit.`,
      }],
    }
  }
  if (kans(0.5, rng)) {
    const f = kies([1.5, 2, 3, 0.5], rng)
    return {
      beeld: { soort: 'geen', f },
      delen: [{
        vraag: `De straal van een vat wordt ${nl(f, 1)} keer de oorspronkelijke; het debiet en de viscositeit blijven gelijk. Met welke factor wordt de schuifspanning op de wand vermenigvuldigd?`,
        ...getalA(f ** -3, undefined, [
          { waarde: f ** -4, fout: 'r⁴ gebruikt (dat is de weerstand); bij gelijk debiet is τ ∝ 1/r³.' },
          { waarde: f ** -2, fout: 'τ ∝ 1/r² gerekend in plaats van 1/r³.' },
          { waarde: f ** 3, fout: F.omgekeerd },
        ], 3),
        uitleg: `τ = 4ηQ/(πr³): bij gelijke Q en η is τ ∝ 1/r³. Factor = ${nl(f, 1)}⁻³ = ${nlb(f ** -3)}.`,
      }],
    }
  }
  const k = kies([8, 27, 64, 3.375], rng)
  return {
    beeld: { soort: 'geen', k },
    delen: [{
      vraag: `Bij hetzelfde debiet is de schuifspanning in een gedilateerd vat ${nl(k, 3)} keer kleiner dan normaal. Hoeveel keer groter is de diameter geworden?`,
      ...getalA(Math.cbrt(k), 'keer', [
        { waarde: Math.sqrt(k), fout: 'τ ∝ 1/r² gerekend in plaats van 1/r³.' },
        { waarde: k ** 0.25, fout: 'τ ∝ 1/r⁴ gerekend (dat is de weerstand).' },
        { waarde: k, fout: 'Lineair gerekend: τ ∝ 1/r³.' },
      ]),
      uitleg: `τ = 4ηQ/(πr³): bij gelijke Q is τ ∝ 1/r³. ${nl(k, 3)} keer kleiner → r³ × ${nl(k, 3)} → r × ∛${nl(k, 3)} = ${nlb(Math.cbrt(k))}. Dat is de greffe-oefening van prof. Claus (8 keer kleiner → diameter × 2).`,
    }],
  }
})

// ---------------- Fick ----------------
const fickGen = maakGenerator('rk-fick', 'fick', 'Fick: hartdebiet', SECTIE.fick, (rng, m) => {
  const vo2 = geheel(20, 35, rng) * 10
  const ca = geheel(17, 21, rng)
  const cv = ca - geheel(3, 9, rng)
  const co = fickCO(vo2, ca, cv)
  if (m < 3) {
    const tekst = m === 1
      ? `het O₂-gehalte is ${ca} ml/dl in arterieel bloed en ${cv} ml/dl in gemengd veneus bloed`
      : `in de a. pulmonalis is het O₂-gehalte ${cv} ml/100 ml en in de v. pulmonalis ${ca} ml/100 ml`
    return {
      beeld: { soort: 'geen', vo2, ca, cv },
      delen: [{
        vraag: `Het O₂-verbruik is ${vo2} ml/min; ${tekst}. Bereken het hartdebiet volgens Fick (in l/min).`,
        ...getalA(co, 'l/min', [
          { waarde: co * 10, fout: F.dl },
          { waarde: vo2 / (ca * 10), fout: 'Gedeeld door het arteriële gehalte in plaats van door het arterioveneuze verschil.' },
          { waarde: vo2 / (cv * 10), fout: 'Gedeeld door het veneuze gehalte in plaats van door het arterioveneuze verschil.' },
        ]),
        uitleg: `Fick: CO = V̇O₂ / (CaO₂ − CvO₂).${m === 2 ? ' De a. pulmonalis bevat veneus bloed, de v. pulmonalis arterieel bloed.' : ''}\nCaO₂ − CvO₂ = ${ca} − ${cv} = ${ca - cv} ml/dl = ${(ca - cv) * 10} ml/l.\nCO = ${vo2} / ${(ca - cv) * 10} = ${nlb(co)} l/min.`,
      }],
    }
  }
  const CO = stapjes(3, 8, 0.5, rng)
  const juist = CO * (ca - cv) * 10
  return {
    beeld: { soort: 'geen', CO, ca, cv },
    delen: [{
      vraag: `Het hartdebiet is ${nl(CO, 1)} l/min, het arteriële O₂-gehalte ${ca} ml/dl en het gemengd veneuze ${cv} ml/dl. Hoeveel O₂ (in ml/min) verbruikt het lichaam?`,
      ...getalA(juist, 'ml/min', [
        { waarde: juist / 10, fout: F.dl },
        { waarde: CO * ca * 10, fout: 'Het arteriële gehalte gebruikt in plaats van het arterioveneuze verschil.' },
      ]),
      uitleg: `V̇O₂ = CO × (CaO₂ − CvO₂) = ${nl(CO, 1)} l/min × ${(ca - cv) * 10} ml/l = ${nlb(juist)} ml/min.`,
    }],
  }
})

// ---------------- MAP en SVR ----------------
const mapSvr = maakGenerator('rk-map-svr', 'map-svr', 'MAP en SVR', SECTIE.svr, (rng, m) => {
  const sbp = geheel(10, 17, rng) * 10
  const dbp = geheel(6, 10, rng) * 10
  if (sbp - dbp < 30) throw new Opnieuw()
  const MAP = map(sbp, dbp)
  if (m === 1) {
    return {
      sectie: SECTIE.map,
      beeld: { soort: 'geen', sbp, dbp },
      delen: [{
        vraag: `De bloeddruk is ${sbp}/${dbp} mmHg. Schat de gemiddelde arteriële druk (MAP).`,
        ...getalA(MAP, 'mmHg', [
          { waarde: (sbp + dbp) / 2, fout: 'Het gewone gemiddelde genomen: de diastole duurt langer en weegt zwaarder.' },
          { waarde: (2 * sbp) / 3 + dbp / 3, fout: 'De gewichten omgewisseld: ⅓ systolisch + ⅔ diastolisch.' },
        ]),
        uitleg: `MAP ≈ ⅓·SBP + ⅔·DBP = ${nlb(sbp / 3)} + ${nlb((2 * dbp) / 3)} = ${nlb(MAP)} mmHg (niet ${nl((sbp + dbp) / 2)}).`,
      }],
    }
  }
  const cvp = geheel(2, 8, rng)
  const co = stapjes(3, 8, 0.5, rng)
  const R = svr(MAP, cvp, co)
  if (m === 2) {
    return {
      beeld: { soort: 'geen', sbp, dbp, cvp, co },
      delen: [{
        vraag: `Bloeddruk ${sbp}/${dbp} mmHg, centraal veneuze druk ${cvp} mmHg, hartdebiet ${nl(co, 1)} l/min. Bereken de systeemvasculaire weerstand (SVR) in mmHg·min/l.`,
        ...getalA(R, 'mmHg·min/l', [
          { waarde: svr((sbp + dbp) / 2, cvp, co), fout: 'De MAP als gewoon gemiddelde genomen (⅓ SBP + ⅔ DBP).' },
          { waarde: MAP / co, fout: 'De CVD niet afgetrokken: de drukval loopt van de aorta tot het rechteratrium.' },
          { waarde: (MAP - cvp) * co, fout: 'Vermenigvuldigd met de CO in plaats van gedeeld.' },
        ]),
        uitleg: `MAP ≈ ⅓·${sbp} + ⅔·${dbp} = ${nlb(MAP)} mmHg.\nSVR = (MAP − CVD)/CO = (${nlb(MAP)} − ${cvp}) / ${nl(co, 1)} = ${nlb(R)} mmHg·min/l.`,
      }],
    }
  }
  const Rsi = (MAP - cvp) * MMHG / (co / 6e4)
  return {
    beeld: { soort: 'geen', sbp, dbp, cvp, co },
    delen: [{
      vraag: `Bloeddruk ${sbp}/${dbp} mmHg, centraal veneuze druk ${cvp} mmHg, hartdebiet ${nl(co, 1)} l/min. Bereken de SVR in SI-eenheden (in 10⁸ Pa·s/m³).`,
      ...getalA(Rsi / 1e8, '· 10⁸ Pa·s/m³', [
        { waarde: Rsi / 1e8 / 60, fout: F.zestig },
        { waarde: Rsi / 1e8 / MMHG, fout: F.mmHg },
        { waarde: Rsi / 1e8 / 1000, fout: 'Liter niet omgezet naar m³ (1 l = 10⁻³ m³).' },
      ]),
      uitleg: `MAP ≈ ${nlb(MAP)} mmHg; ΔP = ${nlb(MAP - cvp)} mmHg = ${nlb((MAP - cvp) * MMHG)} Pa.\nCO = ${nl(co, 1)} l/min = ${sci(co / 6e4)} m³/s.\nSVR = ${nlb((MAP - cvp) * MMHG)} / ${sci(co / 6e4)} = ${sci(Rsi)} Pa·s/m³ (= ${nlb(R)} mmHg·min/l).`,
    }],
  }
})

// ---------------- EF, SV en CO ----------------
const efGen = maakGenerator('rk-ef', 'ef', 'Ejectiefractie en slagvolume', SECTIE.ef, (rng, m) => {
  if (m === 1) {
    const edv = geheel(10, 20, rng) * 10
    const esv = geheel(3, Math.floor(edv / 10) - 3, rng) * 10
    const ef = ((edv - esv) / edv) * 100
    return {
      beeld: { soort: 'geen', edv, esv },
      delen: [{
        vraag: `Het einddiastolisch volume is ${edv} ml en het eindsystolisch volume ${esv} ml. Bereken de ejectiefractie (in %).`,
        ...getalA(ef, '%', [
          { waarde: edv - esv, fout: 'Dat is het slagvolume (in ml), niet de ejectiefractie.' },
          { waarde: (esv / edv) * 100, fout: 'ESV/EDV berekend: de EF is SV/EDV.' },
          { waarde: ((edv - esv) / esv) * 100, fout: 'Gedeeld door het ESV in plaats van door het EDV.' },
        ]),
        uitleg: `SV = EDV − ESV = ${edv - esv} ml; EF = SV/EDV = ${edv - esv}/${edv} = ${nlb(ef)} %. Normaal is EF ≥ 55 %.`,
      }],
    }
  }
  if (m === 2) {
    const ef = kies([20, 25, 30, 40, 50, 60], rng)
    const sv = geheel(4, 10, rng) * 10
    const edv = sv / (ef / 100)
    const esv = edv - sv
    return {
      beeld: { soort: 'geen', ef, sv },
      delen: [{
        vraag: `De ejectiefractie is ${ef} % en het slagvolume ${sv} ml. Hoe groot is het eindsystolisch volume (in ml)?`,
        ...getalA(esv, 'ml', [
          { waarde: edv, fout: 'Dat is het EDV; het ESV is EDV − SV.' },
          { waarde: sv * (1 - ef / 100), fout: 'SV × (1 − EF) gerekend: eerst EDV = SV/EF.' },
        ]),
        uitleg: `EF = SV/EDV → EDV = ${sv}/${nl(ef / 100, 2)} = ${nlb(edv)} ml; ESV = EDV − SV = ${nlb(esv)} ml.`,
      }],
    }
  }
  const hr = geheel(5, 12, rng) * 10
  const edv = geheel(10, 18, rng) * 10
  const esv = geheel(4, 9, rng) * 10
  if (esv >= edv - 20) throw new Opnieuw()
  const co = (hr * (edv - esv)) / 1000
  return {
    sectie: SECTIE.co,
    beeld: { soort: 'geen', hr, edv, esv },
    delen: [{
      vraag: `Hartfrequentie ${hr}/min, EDV ${edv} ml, ESV ${esv} ml. Bereken het hartdebiet (in l/min).`,
      ...getalA(co, 'l/min', [
        { waarde: (hr * edv) / 1000, fout: 'Het EDV gebruikt in plaats van het slagvolume (EDV − ESV).' },
        { waarde: co * 1000, fout: 'ml/min niet omgezet naar l/min.' },
      ]),
      uitleg: `SV = ${edv} − ${esv} = ${edv - esv} ml; CO = HR × SV = ${hr} × ${edv - esv} ml = ${hr * (edv - esv)} ml/min = ${nlb(co)} l/min.`,
    }],
  }
})

// ---------------- stenose: kwadratische drukval ----------------
const stenoseDrukval = maakGenerator('rk-stenose-drukval', 'stenose', 'Stenose: kwadratische drukval', SECTIE.stenose, (rng, m) => {
  if (m === 1) {
    const X = geheel(4, 15, rng)
    const k = kies([2, 3, 4, 1.5], rng)
    return {
      beeld: { soort: 'geen', X, k },
      delen: [{
        vraag: `Over een ernstige stenose valt in rust ${X} mmHg. Bij inspanning wordt het debiet ${nl(k, 1)} keer groter. Hoe groot wordt de drukval, als de kwadratische term (B·Q²) overheerst?`,
        ...getalA(X * k * k, 'mmHg', [
          { waarde: X * k, fout: 'Lineair gerekend (Poiseuille): over een ernstige stenose stijgt de drukval met Q².' },
          { waarde: X * k ** 4, fout: 'Met de vierde macht gerekend: r⁴ hoort bij de straal, niet bij het debiet.' },
        ]),
        uitleg: `ΔP = A·Q + B·Q². Overheerst de kwadratische term, dan is ΔP ∝ Q²: ${X} × ${nl(k, 1)}² = ${nlb(X * k * k)} mmHg.\nDaarom valt een stenose in rust vaak niet op, maar bij inspanning wel (stresstest).`,
      }],
    }
  }
  const p = kies([50, 75, 80, 90], rng)
  const F1 = stenoseFactor(p / 100)
  if (m === 2) {
    const ratio = 1 / (1 - p / 100)
    return {
      beeld: { soort: 'geen', p },
      delen: [{
        vraag: `De drukval over een stenose stijgt met (A₀/A₁ − 1)² (A₀ = oppervlak van het normale vat, A₁ = oppervlak in de stenose). Bereken die factor voor een oppervlaktestenose van ${p} %.`,
        ...getalA(F1, undefined, [
          { waarde: ratio ** 2, fout: 'De −1 vergeten: (A₀/A₁ − 1)².' },
          { waarde: ratio - 1, fout: 'Niet gekwadrateerd.' },
          { waarde: (1 / (p / 100) - 1) ** 2, fout: `A₁ gelezen als ${p} % in plaats van het overblijvende ${100 - p} %.` },
        ]),
        uitleg: `Bij ${p} % oppervlaktestenose blijft ${100 - p} % over: A₀/A₁ = ${nlb(ratio)}. (A₀/A₁ − 1)² = (${nlb(ratio)} − 1)² = ${nlb(F1)}.`,
      }],
    }
  }
  const q = kies([75, 80, 90].filter((x) => x > p), rng)
  if (q === undefined) throw new Opnieuw()
  const F2 = stenoseFactor(q / 100)
  return {
    beeld: { soort: 'geen', p, q },
    delen: [{
      vraag: `Bij hetzelfde debiet: hoeveel keer groter is de drukval over een ${q} %-oppervlaktestenose dan over een ${p} %-oppervlaktestenose? Gebruik (A₀/A₁ − 1)².`,
      ...getalA(F2 / F1, 'keer', [
        { waarde: (1 / (1 - q / 100)) ** 2 / (1 / (1 - p / 100)) ** 2, fout: 'De −1 vergeten in (A₀/A₁ − 1)².' },
        { waarde: (1 / (1 - q / 100) - 1) / (1 / (1 - p / 100) - 1), fout: 'Niet gekwadrateerd.' },
        { waarde: q / p, fout: 'De percentages gedeeld in plaats van de factor te gebruiken.' },
      ]),
      uitleg: `${p} %: A₀/A₁ = ${nlb(1 / (1 - p / 100))} → factor ${nlb(F1)}. ${q} %: A₀/A₁ = ${nlb(1 / (1 - q / 100))} → factor ${nlb(F2)}. Verhouding ${nlb(F2)}/${nlb(F1)} = ${nlb(F2 / F1)}.`,
    }],
  }
})

export const ENKEL: Generator[] = [
  poiseuilleDebiet, poiseuilleWeerstand, poiseuilleVerhouding, poiseuilleStraal, seriePar, reynoldsGen, continuiteitGen,
  bernoulliGen, bernoulliVolgorde, hydrostatischGen, laplaceGen, schuifGen, fickGen, mapSvr, efGen, stenoseDrukval,
]
