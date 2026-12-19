// Meerstappenproblemen naar de toepassingsoefeningen van prof. Claus (H11) en de oude open vragen (Z2), met wisselende
// getallen. Elke stap heeft deelpunten; op examenniveau eindigt het probleem vaak met de kwalitatieve deelvraag.
import { geheel, kies, mc, nl, Opnieuw, stapjes } from '../basis'
import type { Generator, Rng } from '../types'
import { F, getalA, maakGenerator, SECTIE, type Deel } from './hulp'
import { ETA, exponent, kritischDebiet, kritischeSnelheid, lengtePoiseuille, macht, MMHG, nlb, oppervlak, RHO, sci, straalPoiseuille, weerstand } from './model'

const PI = Math.PI
const mcDeel = (vraag: string, juist: string, fouten: { tekst: string; fout: string }[], uitleg: string, rng: Rng, punten = 1): Deel => ({
  vraag, uitleg, punten, ...mc(juist, fouten, rng),
})

// ---------------- greffe en windketel (Marfan) ----------------
const WINDKETEL = (rng: Rng) => mcDeel(
  'Wat gebeurt er met het windketeleffect en de bloeddruk door de niet-compliante greffe?',
  'Minder diastolische flow; de systolische druk en de polsdruk stijgen en het hart levert meer arbeid',
  [
    { tekst: 'Meer diastolische flow, omdat de stijve greffe het volume beter vasthoudt', fout: 'Een stijve greffe kan geen volume bufferen: er is net minder diastolische flow.' },
    { tekst: 'Een lagere polsdruk, omdat de stijve greffe de drukgolf dempt', fout: 'Demping hoort bij een vernauwing; een stijve buis zonder windketel verhoogt de polsdruk.' },
    { tekst: 'Niets: het debiet blijft gelijk, dus ook de drukken', fout: 'Het gemiddelde debiet blijft gelijk, maar het moet nu bijna helemaal in de systole: de systolische druk stijgt.' },
  ],
  'De gezonde aorta zet in de systole uit en veert in de diastole terug (windketel): zo blijft er flow in de diastole. Een niet-compliante greffe kan dat niet. Om hetzelfde debiet te halen moet er meer flow in de systole, met een hogere systolische druk en polsdruk en meer arbeid voor het hart. Dezelfde redenering geldt voor een stijve aorta bij het ouder worden.',
  rng, 2,
)

const greffe = maakGenerator('rk-greffe', 'greffe', 'Greffe in de aorta en windketel', SECTIE.toepassing, (rng, m) => {
  const f = kies([2, 2, 3], rng)
  const dg = f === 3 ? kies([0.8, 1], rng) : kies([0.8, 1, 1.2, 1.5], rng)
  const k = f ** 3
  const lmin = geheel(4, 7, rng)
  const dp = dg * f
  const Q = lmin / 6e4
  const rp = dp / 200
  const vp = Q / oppervlak(rp)
  const vg = vp * f * f
  const dPpa = 0.5 * RHO * (vg * vg - vp * vp)
  const dP = dPpa / MMHG
  const casusBasis = `Bij een patiënt met het syndroom van Marfan wordt in de proximale aorta (diameter ${nl(dg, 1)} cm) een niet-compliante greffe met een diameter van ${nl(dg, 1)} cm geplaatst. Na 6 maanden is de proximale aorta vóór de greffe gedilateerd; de vaten na de greffe zijn ongewijzigd.`
  const diam: Deel = {
    vraag: `Bereken de diameter (in cm) van de proximale aorta als de schuifspanning daar ${nl(k, 3)} keer kleiner is dan normaal, bij hetzelfde debiet.`,
    ...getalA(dp, 'cm', [
      { waarde: dg * Math.sqrt(k), fout: 'τ ∝ 1/r² gerekend; met τ = 4ηQ/(πr³) is τ ∝ 1/r³.' },
      { waarde: dg * k ** 0.25, fout: 'τ ∝ 1/r⁴ gerekend (dat is de weerstand); τ ∝ 1/r³.' },
      { waarde: dg * k, fout: 'Lineair gerekend: τ ∝ 1/r³.' },
    ]),
    uitleg: `τ = 4ηQ/(πr³): bij gelijke Q en η is τ ∝ 1/r³. ${nl(k, 3)} keer kleiner → r³ × ${nl(k, 3)} → r × ${nl(f, 1)}. Diameter = ${nl(dg, 1)} × ${nl(f, 1)} = ${nlb(dp)} cm.`,
  }
  const snel: Deel = {
    vraag: `Bereken de gemiddelde snelheid (in m/s) in de gedilateerde proximale aorta (diameter ${nlb(dp)} cm) bij een debiet van ${lmin} l/min.`,
    ...getalA(vp, 'm/s', [
      { waarde: vp / 4, fout: F.diameter },
      { waarde: vg, fout: 'Het oppervlak van de greffe gebruikt in plaats van dat van de proximale aorta.' },
      { waarde: vp * 60, fout: F.zestig },
    ]),
    uitleg: `Q = ${lmin} l/min = ${sci(Q)} m³/s; A = π·r² = π × (${nl(rp, 4)})² = ${sci(oppervlak(rp))} m².\nv = Q/A = ${nlb(vp)} m/s.`,
  }
  const druk: Deel = {
    vraag: `Hoeveel moet de druk in de proximale aorta stijgen (in mmHg) om na de greffe dezelfde perfusiedruk te houden? Gebruik Bernoulli voor de versnelling van de proximale aorta naar de greffe.`,
    ...getalA(dP, 'mmHg', [
      { waarde: dPpa, fout: F.pa },
      { waarde: dP * 2, fout: F.half },
      { waarde: (0.5 * RHO * vg * vg) / MMHG, fout: 'De snelheid in de proximale aorta vergeten (½ρv_greffe² alleen).' },
      { waarde: (0.5 * RHO * (vp * f) ** 2 - 0.5 * RHO * vp * vp) / MMHG, fout: 'De snelheid geschaald met de diameter in plaats van met het oppervlak (d²).' },
    ]),
    uitleg: `Continuïteit: de greffe heeft een ${nlb(f * f)} keer kleiner oppervlak, dus v_greffe = ${nlb(f * f)} × ${nlb(vp)} = ${nlb(vg)} m/s.\nBernoulli: ΔP = ½·ρ·(v_greffe² − v_prox²) = ½ × 1050 × (${nlb(vg * vg)} − ${nlb(vp * vp)}) = ${nlb(dPpa)} Pa = ${nlb(dP)} mmHg.`,
    punten: 2,
  }
  if (m === 1) {
    return {
      beeld: { soort: 'greffe', dg, dp, lmin },
      casus: `${casusBasis} De proximale aorta heeft nu een diameter van ${nlb(dp)} cm.`,
      delen: [snel, druk],
    }
  }
  return {
    beeld: { soort: 'greffe', dg, dp: m === 2 ? null : dp, k, lmin },
    casus: casusBasis,
    delen: m === 2 ? [diam, snel, druk] : [diam, snel, { ...druk, punten: 1 }, WINDKETEL(rng)],
  }
})

// ---------------- collateraal en bypass ----------------
const VASODILATATIE = (rng: Rng) => mcDeel(
  'De collateraal kan minder vasodilateren dan het hoofdvat. Wat gebeurt er met de verdeling van het debiet bij maximale vasodilatatie?',
  'Het totale debiet stijgt en een groter deel ervan gaat door het hoofdvat',
  [
    { tekst: 'Een groter deel gaat door de collateraal, want die heeft de kleinste weerstand', fout: 'Bij vasodilatatie daalt de weerstand van het hoofdvat het sterkst: het hoofdvat krijgt een groter deel.' },
    { tekst: 'De verdeling blijft gelijk, want beide vaten staan onder hetzelfde drukverval', fout: 'Het drukverval is gelijk, maar de weerstanden veranderen niet even sterk: Q = ΔP/R verschuift.' },
    { tekst: 'Het totale debiet daalt, want de collateraal remt het hoofdvat af', fout: 'Parallelle vaten remmen elkaar niet af: een lagere weerstand in een tak verhoogt het totale debiet.' },
  ],
  'Parallel: zelfde drukverval, Q = ΔP/R per vat. Vasodilatatie verlaagt R_A meer dan R_C: het totale debiet stijgt en een groter deel gaat door het hoofdvat; de collateraal krijgt relatief minder (in het uiterste geval een "steal").',
  rng, 2,
)

const collateraal = maakGenerator('rk-collateraal', 'collateraal', 'Collateraal en bypass', SECTIE.toepassing, (rng, m) => {
  if (m < 3) {
    const dA = kies([4, 6, 8, 10], rng)
    const f = m === 1 ? 0.5 : kies([0.5, 0.5, 0.75], rng)
    const dC = dA * f
    const deel = m === 2 && kies([true, false], rng)
    const n = deel ? kies([5, 8, 10], rng) : kies([2, 4, 8, 16], rng)
    const ratio = deel ? n - 1 : n // Q_A/Q_C
    const lr = ratio * f ** 4
    const zin = deel ? `een ${n}${n === 8 ? 'ste' : 'de'} van het totale debiet door de collateraal gaat` : `er ${n} keer minder debiet door de collateraal gaat dan door het hoofdvat`
    const casus = `Een collaterale arterie (C, diameter ${nl(dC, 1)} mm) loopt parallel met een hoofdvat (A, diameter ${dA} mm).`
    const s1: Deel = {
      vraag: `Opdat ${zin}: hoe moet de weerstand van de collateraal zich verhouden tot die van het hoofdvat (R_C/R_A)?`,
      ...getalA(ratio, undefined, [
        { waarde: 1 / ratio, fout: 'Omgekeerd: bij hetzelfde drukverval heeft het vat met minder debiet de grootste weerstand.' },
        ...(deel ? [{ waarde: n, fout: `"Een ${n}${n === 8 ? 'ste' : 'de'} van het totaal" is ${n - 1} keer minder dan door A, niet ${n} keer.` }] : []),
      ]),
      uitleg: `Parallel: zelfde drukverval, dus R_C·Q_C = R_A·Q_A en R_C/R_A = Q_A/Q_C = ${ratio}.${deel ? ` (Een ${n}${n === 8 ? 'ste' : 'de'} door C betekent ${n - 1}/${n} door A: Q_A/Q_C = ${n - 1}.)` : ''}`,
    }
    const s2: Deel = {
      vraag: `Hoe moeten de lengtes zich verhouden (l_C/l_A)?`,
      ...getalA(lr, undefined, [
        { waarde: ratio * f * f, fout: F.r2 },
        { waarde: ratio / f ** 4, fout: 'De verhouding van de stralen omgekeerd: R_C/R_A = (l_C/l_A)·(r_A/r_C)⁴.' },
        ...(deel ? [{ waarde: n * f ** 4, fout: `Q_A/Q_C = ${n} genomen in plaats van ${n - 1}.` }] : []),
      ], 3),
      uitleg: `Poiseuille: R_C/R_A = (l_C/l_A)·(r_A/r_C)⁴ = (l_C/l_A) × ${nlb(f ** -4)}.\n${ratio} = (l_C/l_A) × ${nlb(f ** -4)} → l_C/l_A = ${nlb(lr, 3)}.`,
      punten: 2,
    }
    if (m === 1) return { beeld: { soort: 'collateraal', dA, dC, n, deel }, casus, delen: [s1, s2] }
    const Qk = kritischDebiet(dA / 2000)
    const s3: Deel = {
      vraag: `Schat het kritische debiet (in ml/s) waarboven de stroming in het hoofdvat turbulent wordt (normaal bloed, Re = 2200). Is turbulentie bij een realistisch debiet mogelijk?`,
      ...getalA(Qk * 1e6, 'ml/s', [
        { waarde: Qk * 2e6, fout: 'Diameter in plaats van straal ingevuld.' },
        { waarde: Qk * 60e6, fout: 'Omgerekend naar ml/min terwijl ml/s gevraagd is.' },
      ]),
      uitleg: `Re = 2ρQ/(πrη) → Q_krit = 2200·π·r·η/(2ρ) = 2200 × π × ${nl(dA / 2000, 4)} × 0,0032 / 2100 = ${sci(Qk)} m³/s = ${nlb(Qk * 1e6)} ml/s (± ${nlb(Qk * 6e4, 2)} l/min). Dat is onrealistisch hoog voor één zo'n vat (een coronair voert ± 1–2 ml/s): geen turbulentie.`,
    }
    return { beeld: { soort: 'collateraal', dA, dC, n, deel }, casus, delen: [s1, s2, s3] }
  }
  if (kies([true, false], rng)) {
    // werkzitting 2022–2023: debiet en schuifspanning door A zijn a en b keer groter dan door C
    const dA = kies([4, 6, 8], rng)
    const lA = geheel(2, 5, rng)
    const [a, b] = kies([[2, 2], [4, 4], [8, 1], [16, 2], [3, 3]] as [number, number][], rng)
    const rr = Math.cbrt(b / a) // r_C/r_A
    const dC = dA * rr
    const lC = lA * b * rr
    const casus = `Een hoofdvat A (diameter ${dA} mm, lengte ${lA} cm) en een collateraal C staan parallel. Het debiet door A is ${a} keer groter dan door C, en de schuifspanning op de wand van A is ${b} keer groter dan in C.`
    return {
      beeld: { soort: 'collateraal', dA, lA, a, b },
      casus,
      delen: [
        {
          vraag: 'Bereken de diameter van C (in mm).',
          ...getalA(dC, 'mm', [
            ...(a !== b ? [{ waarde: dA * Math.cbrt(a / b), fout: F.omgekeerd + ' Het vat met minder debiet en minder schuifspanning is hier het smalste.' }] : []),
            { waarde: dA * (b / a) ** 0.25, fout: 'Alleen het debiet (r⁴) gebruikt; deel Q (∝ r⁴/l) door τ (∝ r/l), dan valt l weg: r³.' },
          ]),
          uitleg: `Zelfde drukverval: Q ∝ r⁴/l en τ = ΔP·r/(2l) ∝ r/l. Q_A/Q_C ÷ τ_A/τ_C = (r_A/r_C)³ = ${a}/${b} → r_C/r_A = ${nlb(rr)}; diameter C = ${nlb(dC)} mm.`,
          punten: 2,
        },
        {
          vraag: 'Bereken de lengte van C (in cm).',
          ...getalA(lC, 'cm', [
            ...(rr !== 1 ? [{ waarde: lA * b, fout: 'De straalverhouding vergeten in τ_A/τ_C = (r_A/r_C)·(l_C/l_A).' }] : []),
            { waarde: lA / b, fout: F.omgekeerd + ' Het vat met de kleinste schuifspanning is (bij gelijke straal) het langste.' },
          ]),
          uitleg: `τ_A/τ_C = (r_A/r_C)·(l_C/l_A) = ${b} → l_C = ${b} × l_A × r_C/r_A = ${b} × ${lA} × ${nlb(rr)} = ${nlb(lC)} cm.`,
          punten: 2,
        },
        VASODILATATIE(rng),
      ],
    }
  }
  // oude open vraag 2019–2020: bypass naast een 75 %-stenose
  const d = kies([4, 6], rng)
  const ls = geheel(2, 6, rng)
  const db = kies([d, 2 * d], rng)
  const k = kies([2, 4, 8, 16], rng)
  const ds = d / 2
  const lb = ((db / ds) ** 4 * ls) / k
  return {
    beeld: { soort: 'bypass', d, ls, db, k },
    casus: `Een arterie (diameter ${d} mm) heeft over ${ls} cm een oppervlaktestenose van 75 %. Men legt een bypass (diameter ${db} mm) parallel met dat stuk.`,
    delen: [
      {
        vraag: 'Wat is de diameter (in mm) in de stenose?',
        ...getalA(ds, 'mm', [
          { waarde: d * 0.25, fout: 'Oppervlaktestenose gelezen als diameterstenose: 25 % van het oppervlak = de halve diameter.' },
          { waarde: d * 0.75, fout: 'De 75 % als het overblijvende deel gelezen.' },
        ]),
        uitleg: `Er blijft 25 % = 1/4 van het oppervlak over; A ∝ d², dus de diameter halveert: ${nl(ds, 1)} mm.`,
      },
      {
        vraag: `Hoe lang (in cm) mag de bypass theoretisch zijn opdat er ${k} keer meer debiet door de bypass gaat dan door de stenose?`,
        ...getalA(lb, 'cm', [
          { waarde: ((db / ds) ** 2 * ls) / k, fout: F.r2 },
          { waarde: ((db / d) ** 4 * ls) / k, fout: 'De diameter van het gezonde vat gebruikt in plaats van die in de stenose.' },
          { waarde: (db / ds) ** 4 * ls * k, fout: F.omgekeerd + ` Meer debiet door de bypass = kleinere weerstand: Q_b/Q_s = (r_b/r_s)⁴·(l_s/l_b).` },
        ]),
        uitleg: `Parallel: zelfde drukverval, Q ∝ r⁴/l. Q_b/Q_s = (r_b/r_s)⁴ · (l_s/l_b) = ${k}.\n(${nl(db, 1)}/${nl(ds, 1)})⁴ = ${nlb((db / ds) ** 4)} → l_b = ${nlb((db / ds) ** 4)} × ${ls} / ${k} = ${nlb(lb)} cm.`,
        punten: 2,
      },
    ],
  }
})

// ---------------- stenose met turbulentie (oude open vraag 2023–2024) ----------------
const stenoseTurbulentie = maakGenerator('rk-stenose-turbulentie', 'stenose', 'Stenose met turbulentie', SECTIE.toepassing, (rng, m) => {
  const D = kies([1.6, 1.8, 2, 2.2, 2.5, 3], rng)
  const [p, f] = kies([[75, 0.5], [64, 0.6], [84, 0.4]] as [number, number][], rng)
  const ds = D * f
  const rs = ds / 200
  const vk = kritischeSnelheid(rs)
  const Qk = vk * oppervlak(rs)
  const lmin = Qk * 6e4
  const v1 = Qk / oppervlak(D / 200)
  const dPpa = 0.5 * RHO * (vk * vk - v1 * v1)
  const casus = `De aorta heeft proximaal een diameter van ${nl(D, 1)} cm en een oppervlaktestenose van ${p} %. Gebruik normaal bloed (formularium) en Re_krit = 2200.`
  const s1: Deel = {
    vraag: 'Wat is de diameter (in cm) in de stenose?',
    ...getalA(ds, 'cm', [
      { waarde: D * (1 - p / 100), fout: 'Oppervlaktestenose gelezen als diameterstenose: de diameter schaalt met de wortel van het oppervlak.' },
      { waarde: D * (p / 100), fout: `De ${p} % als het overblijvende deel gelezen.` },
    ]),
    uitleg: `Er blijft ${100 - p} % van het oppervlak over; A ∝ d², dus d = ${nl(D, 1)} × √${nl(1 - p / 100, 2)} = ${nlb(ds)} cm.`,
  }
  const s2: Deel = {
    vraag: 'Bij welke snelheid (in m/s) wordt de stroming in de stenose turbulent?',
    ...getalA(vk, 'm/s', [
      { waarde: vk / 2, fout: 'Diameter in plaats van straal ingevuld in Re = 2rvρ/η.' },
      { waarde: vk * 1000, fout: F.cP },
      { waarde: kritischeSnelheid(D / 200), fout: 'De straal vóór de stenose gebruikt in plaats van in de stenose.' },
    ]),
    uitleg: `Re = 2·r·v·ρ/η = 2200 → v = 2200 × 0,0032 / (2 × ${nl(rs, 4)} × 1050) = ${nlb(vk)} m/s.`,
  }
  const s3: Deel = {
    vraag: 'Welk debiet (in l/min) door de aorta is daarvoor nodig?',
    ...getalA(lmin, 'l/min', [
      { waarde: lmin / 60, fout: F.zestig },
      { waarde: lmin * 4, fout: 'Het oppervlak met de diameter berekend in plaats van met de straal.' },
      { waarde: lmin / (f * f), fout: 'Het oppervlak vóór de stenose gebruikt in plaats van in de stenose.' },
    ]),
    uitleg: `Q = v·A_stenose = ${nlb(vk)} × π × (${nl(rs, 4)})² = ${sci(Qk)} m³/s = ${nlb(Qk * 1e6)} ml/s = ${nlb(lmin)} l/min.`,
    punten: 2,
  }
  const s4: Deel = {
    vraag: 'Bereken het (convectieve) drukverval naar de stenose bij dit debiet (in mmHg), met Bernoulli.',
    ...getalA(dPpa / MMHG, 'mmHg', [
      { waarde: dPpa, fout: F.pa },
      { waarde: (2 * dPpa) / MMHG, fout: F.half },
      { waarde: (0.5 * RHO * vk * vk) / MMHG, fout: 'De snelheid vóór de stenose vergeten.' },
    ]),
    uitleg: `v₁ = Q/A₁ = ${sci(Qk)} / ${sci(oppervlak(D / 200))} = ${nlb(v1)} m/s.\nΔP = ½·ρ·(v₂² − v₁²) = ½ × 1050 × (${nlb(vk * vk)} − ${nlb(v1 * v1)}) = ${nlb(dPpa)} Pa = ${nlb(dPpa / MMHG)} mmHg. Door de turbulentie wordt na de stenose niet alles teruggewonnen.`,
    punten: 2,
  }
  const flow = mcDeel(
    'Is het debiet verderop in de aorta, bij dezelfde drijvende druk, lager of hoger dan zonder stenose?',
    'Lager: de stenose is een extra weerstand in serie',
    [
      { tekst: 'Hoger: het bloed stroomt sneller door de stenose', fout: 'Snelheid is geen debiet: na de stenose is de snelheid weer laag, en de totale weerstand is gestegen.' },
      { tekst: 'Gelijk: de continuïteitsvergelijking houdt het debiet constant', fout: 'Continuïteit zegt dat het debiet overal in de buis hetzelfde is, niet dat het niet daalt als de weerstand stijgt.' },
      { tekst: 'Hoger: de turbulentie duwt het bloed extra voort', fout: 'Turbulentie kost energie (wervels): de weerstand stijgt.' },
    ],
    'Bij dezelfde drijvende druk is de totale weerstand hoger, dus het debiet lager (Q = ΔP/R). Distaal is de druk lager en minder pulsatiel; ook de diastolische flow door de vernauwing verandert (H11).',
    rng, 1,
  )
  return {
    beeld: { soort: 'stenose', D, ds, p },
    casus,
    delen: m === 1 ? [s1, s2, s3] : m === 2 ? [s1, s2, s3, s4] : [s1, s2, s3, s4, flow],
  }
})

// ---------------- buis 1-2-3 met een stenose (oude open vragen 2014–2016) ----------------
const stenoseBuis = maakGenerator('rk-stenose-buis', 'stenose', 'Buis met stenose: Poiseuille en Bernoulli', SECTIE.toepassing, (rng, m) => {
  const d1 = kies([0.8, 1, 1.2, 1.5], rng)
  const ls = geheel(5, 12, rng)
  const dP = geheel(3, 8, rng)
  let ds: number, Q: number
  const bekend = m === 3 ? 'debiet' : 'diameter'
  if (bekend === 'diameter') {
    ds = kies([0.4, 0.5, 0.6], rng)
    if (ds >= d1) throw new Opnieuw()
    Q = (PI * (ds / 200) ** 4 * dP * MMHG) / (8 * ETA * (ls / 100))
  } else {
    const lmin = stapjes(2, 4, 0.5, rng)
    Q = lmin / 6e4
    ds = 200 * straalPoiseuille(dP * MMHG, Q, ETA, ls / 100)
    if (ds >= d1 * 0.85) throw new Opnieuw()
  }
  const v1 = Q / oppervlak(d1 / 200), v2 = Q / oppervlak(ds / 200)
  if (v2 > 5) throw new Opnieuw()
  const dB = (0.5 * RHO * (v2 * v2 - v1 * v1)) / MMHG
  const casus = bekend === 'diameter'
    ? `Een buis bestaat uit deel 1, 2 en 3. Deel 1 en 3 hebben een diameter van ${nl(d1, 1)} cm; deel 2 is een stenose met een diameter van ${nl(ds, 1)} cm en een lengte van ${ls} cm. P₁ − P₃ = ${dP} mmHg. Normale viscositeit en dichtheid. Neem aan dat het hele drukverval P₁ − P₃ over de Poiseuille-weerstand van de stenose valt.`
    : `Een buis bestaat uit deel 1, 2 en 3. Deel 1 en 3 hebben een diameter van ${nl(d1, 1)} cm; deel 2 is een stenose van ${ls} cm lang. Het debiet is ${nl(Q * 6e4, 1)} l/min en P₁ − P₃ = ${dP} mmHg. Normale viscositeit en dichtheid. Neem aan dat het hele drukverval over de Poiseuille-weerstand van de stenose valt.`
  const bern: Deel = {
    vraag: 'Hoeveel lager (in mmHg) is de druk in de stenose dan in deel 1 (Bernoulli)?',
    ...getalA(dB, 'mmHg', [
      { waarde: dB * MMHG, fout: F.pa },
      { waarde: dB * 2, fout: F.half },
      { waarde: (0.5 * RHO * v2 * v2) / MMHG, fout: 'De snelheid in deel 1 vergeten.' },
      { waarde: dP, fout: 'Het drukverval P₁ − P₃ overgenomen: de druk in de stenose volgt uit de versnelling (Bernoulli).' },
    ]),
    uitleg: `v₁ = Q/A₁ = ${nlb(v1)} m/s; v₂ = Q/A₂ = ${nlb(v2)} m/s.\nP₁ − P₂ = ½·ρ·(v₂² − v₁²) = ${nlb(dB * MMHG)} Pa = ${nlb(dB)} mmHg. Na de stenose wint het bloed (bij ideale stroming) die druk terug.`,
    punten: 2,
  }
  if (bekend === 'diameter') {
    const qDeel: Deel = {
      vraag: 'Bereken het debiet door de stenose (in l/min).',
      ...getalA(Q * 6e4, 'l/min', [
        { waarde: Q * 6e4 * 16, fout: F.diameter },
        { waarde: (Q * 6e4) / MMHG, fout: F.mmHg },
        { waarde: Q * 1e3, fout: F.zestig },
      ]),
      uitleg: `Q = π·r⁴·ΔP/(8·η·l) = π × (${nl(ds / 200, 4)})⁴ × ${dP * MMHG} / (8 × 0,0032 × ${nl(ls / 100, 2)}) = ${sci(Q)} m³/s = ${nlb(Q * 1e6)} ml/s = ${nlb(Q * 6e4)} l/min.`,
      punten: 2,
    }
    return { beeld: { soort: 'buis', d: [d1 * 10, ds * 10, d1 * 10], A: [d1 * d1, ds * ds, d1 * d1], dP, ls, lmin: Q * 6e4 }, casus, delen: m === 1 ? [qDeel] : [qDeel, bern] }
  }
  const rs = ds / 200
  return {
    beeld: { soort: 'buis', d: [d1 * 10, ds * 10, d1 * 10], A: [d1 * d1, ds * ds, d1 * d1], dP, ls, lmin: Q * 6e4 },
    casus,
    delen: [
      {
        vraag: 'Bereken de straal van de stenose (in mm).',
        ...getalA(rs * 1000, 'mm', [
          { waarde: rs * 2000, fout: 'Diameter gegeven in plaats van straal.' },
          { waarde: rs * 1000 * MMHG ** 0.25, fout: F.mmHg },
          { waarde: rs * 1000 * 60 ** 0.25, fout: F.zestig },
        ]),
        uitleg: `r⁴ = 8·η·l·Q/(π·ΔP) = 8 × 0,0032 × ${nl(ls / 100, 2)} × ${sci(Q)} / (π × ${dP * MMHG}) = ${sci(rs ** 4)} m⁴ → r = ${nlb(rs * 1000)} mm.`,
        punten: 2,
      },
      {
        vraag: 'Hoe groot is de doorsnede van de stenose (in cm²)?',
        ...getalA(oppervlak(rs) * 1e4, 'cm²', [
          { waarde: oppervlak(2 * rs) * 1e4, fout: 'Het oppervlak met de diameter berekend.' },
          { waarde: 2 * PI * rs * 1e4 * 100, fout: 'De omtrek (2πr) berekend in plaats van het oppervlak.' },
        ]),
        uitleg: `A = π·r² = π × (${nl(rs * 100, 3)} cm)² = ${nlb(oppervlak(rs) * 1e4)} cm².`,
      },
      bern,
    ],
  }
})

// ---------------- coarctatie (werkzitting probleem 1 en toepassingsprobleem 3) ----------------
type Plaats = 'distaal' | 'boog' | 'subclavia'
const PLAATS_TEKST: Record<Plaats, string> = {
  distaal: 'Een coarctatio distaal van de a. subclavia sinistra',
  boog: 'Een coarctatio op de aortaboog tussen de truncus brachiocephalicus en de a. subclavia sinistra',
  subclavia: 'Een stenose van de a. subclavia sinistra zelf (geen coarctatio)',
}
const PATROON: Record<Plaats, [boolean, boolean, boolean]> = { distaal: [true, true, false], boog: [true, false, false], subclavia: [true, false, true] }
function plaatsFout(optie: Plaats, echt: Plaats): string {
  const [, l, b] = PATROON[optie]
  const [, lE, bE] = PATROON[echt]
  if (l !== lE) return `Dan zou de druk in de linkerarm ${l ? 'hoog' : 'laag'} zijn (de a. subclavia sinistra ligt ${l ? 'vóór' : 'achter'} de vernauwing).`
  if (b !== bE) return `Dan zou de druk in het been ${b ? 'normaal (hoog)' : 'laag'} zijn: ${b ? 'een stenose van de a. subclavia laat de aorta vrij' : 'een coarctatio vernauwt de aorta naar de benen'}.`
  return 'Past niet bij het drukpatroon.'
}

const coarctatie = maakGenerator('rk-coarctatie', 'coarctatie', 'Coarctatie: drukval en wanddikte', SECTIE.toepassing, (rng, m) => {
  const r = kies([2.5, 3, 3.5, 4], rng)
  const l = geheel(4, 12, rng)
  const lmin = geheel(4, 7, rng)
  const Pp = geheel(18, 26, rng) * 5
  const R = weerstand(ETA, l / 100, r / 1000)
  const Q = lmin / 6e4
  const dPpa = R * Q
  const dP = dPpa / MMHG
  if (dP < 2 || dP > 40) throw new Opnieuw()
  const Pd = Pp - dP
  const k = exponent(R)
  const s = 10 ** k
  const casus = `De aorta descendens heeft een lange vernauwing (coarctatio) met een straal van ${nl(r / 10, 2)} cm over ${l} cm. Het debiet is ${lmin} l/min, de druk proximaal ${Pp} mmHg. Neem aan dat er geen extra wrijving is en dat de druk zich na de vernauwing herstelt (alleen de Poiseuille-weerstand telt).`
  const sR: Deel = {
    vraag: `Bereken de weerstand van het vernauwde stuk (in ${macht(k)} Pa·s/m³).`,
    ...getalA(R / s, `· ${macht(k)} Pa·s/m³`, [
      { waarde: (R * (r / 1000) ** 2) / s, fout: F.r2 },
      { waarde: weerstand(ETA, l, r / 1000) / s, fout: F.cm },
      { waarde: weerstand(ETA, l / 100, r / 500) / s, fout: 'De straal verdubbeld (als diameter ingevuld).' },
    ]),
    uitleg: `R = 8·η·l/(π·r⁴) = 8 × 0,0032 × ${nl(l / 100, 2)} / (π × (${sci(r / 1000)})⁴) = ${sci(R)} Pa·s/m³.`,
  }
  const sdP: Deel = {
    vraag: 'Hoe groot is de drukval over de vernauwing (in mmHg)?',
    ...getalA(dP, 'mmHg', [
      { waarde: dPpa, fout: F.pa },
      { waarde: dP * 60, fout: F.zestig },
    ]),
    uitleg: `Q = ${lmin} l/min = ${sci(Q)} m³/s. ΔP = R·Q = ${sci(R)} × ${sci(Q)} = ${nlb(dPpa)} Pa = ${nlb(dP)} mmHg.`,
    punten: 2,
  }
  const sPd: Deel = {
    vraag: 'Wat is de druk distaal van de vernauwing (in mmHg)?',
    ...getalA(Pd, 'mmHg', [{ waarde: Pp + dP, fout: 'De drukval opgeteld in plaats van afgetrokken.' }]),
    uitleg: `P_distaal = ${Pp} − ${nlb(dP)} = ${nlb(Pd)} mmHg.`,
  }
  const sW: Deel = {
    vraag: 'Hoe moeten de wanddiktes distaal en proximaal zich verhouden (d_distaal/d_proximaal) voor dezelfde wandspanning, bij dezelfde straal (externe druk 0)?',
    ...getalA(Pd / Pp, undefined, [
      { waarde: Pp / Pd, fout: F.omgekeerd + ' Distaal is de druk lager, dus mag de wand dunner zijn.' },
      { waarde: (Pd / Pp) ** 2, fout: 'Kwadratisch gerekend: σ = P·r/d is lineair in P.' },
    ], 3),
    uitleg: `Laplace: σ = P·r/d. Gelijke σ en r: P_dist/d_dist = P_prox/d_prox → d_dist/d_prox = P_dist/P_prox = ${nlb(Pd)}/${Pp} = ${nlb(Pd / Pp, 3)}. De distale wand mag iets dunner zijn.`,
    punten: 2,
  }
  if (m === 1) return { beeld: { soort: 'coarctatie', r, l, lmin, Pp }, casus, delen: [sR, sdP] }
  if (m === 2) return { beeld: { soort: 'coarctatie', r, l, lmin, Pp }, casus, delen: [sR, sdP, sPd, sW] }
  const echt = kies(['distaal', 'boog', 'subclavia'] as Plaats[], rng)
  const hoog = `${geheel(29, 34, rng) * 5}/${geheel(19, 21, rng) * 5}`
  const laag = `${geheel(21, 25, rng) * 5}/${geheel(14, 17, rng) * 5}`
  const [, lH, bH] = PATROON[echt]
  const loc = mcDeel(
    `Een man van 20 jaar heeft een bloeddruk van ${hoog} mmHg aan de rechterarm, ${lH ? hoog : laag} mmHg aan de linkerarm en ${bH ? `${hoog} mmHg (normaal hoog)` : `${laag} mmHg`} aan het bovenbeen (liggend gemeten). Waar ligt de vernauwing het waarschijnlijkst?`,
    PLAATS_TEKST[echt],
    (Object.keys(PLAATS_TEKST) as Plaats[]).filter((p) => p !== echt).map((p) => ({ tekst: PLAATS_TEKST[p], fout: plaatsFout(p, echt) })),
    'Vóór een vernauwing is de druk hoog (compensatie, zodat de drukval erna het debiet op peil houdt), erachter laag. Coarctatio distaal van de a. subclavia sinistra: beide armen hoog, benen laag. Op de boog tussen de truncus brachiocephalicus en de a. subclavia sinistra: rechterarm hoog, linkerarm en benen laag. Stenose van de a. subclavia sinistra: alleen de linkerarm laag, het been normaal. Daarom meet je links, rechts en aan het been.',
    rng, 2,
  )
  return { beeld: { soort: 'coarctatie', r, l, lmin, Pp }, sectie: SECTIE.toepassing, casus, delen: [loc, sR, sdP, sW] }
})

// ---------------- dialysefistel (toepassingsprobleem 4) ----------------
const COLLAGEEN = (rng: Rng) => mcDeel(
  'Wat als de vene meer collageen bevat?',
  'Ze is stijver: ze dilateert minder, de spanningskracht P·r stijgt minder en de schuifspanning blijft hoger',
  [
    { tekst: 'Ze dilateert meer, want collageen is rekbaar', fout: 'Collageen is stijf (hoge modulus van Young); elastine is het rekbare deel.' },
    { tekst: 'De schuifspanning daalt sterker, want de vene wordt wijder', fout: 'Een stijvere vene wordt net minder wijd: bij gelijk debiet blijft τ ∝ 1/r³ hoger.' },
    { tekst: 'Geen verschil: alleen de druk bepaalt hoe ver de vene uitzet', fout: 'Hoe ver een vat uitzet hangt ook af van de wand (elastische curve, H11).' },
  ],
  'Meer collageen = stijvere wand (hogere modulus van Young). Bij dezelfde druk zet de vene minder uit: de straal blijft kleiner, de spanningskracht T = P·r stijgt minder en de schuifspanning (τ ∝ 1/r³ bij gelijk debiet) blijft hoger.',
  rng, 1,
)

const dialyse = maakGenerator('rk-dialyse', 'dialyse', 'Dialysefistel: lengte van de greffe', SECTIE.toepassing, (rng, m) => {
  const d0 = kies([3, 4, 5], rng)
  const P0 = kies([8, 10, 12], rng)
  const dg = kies([2, 2.5, 3], rng)
  const Qml = geheel(4, 15, rng) * 10
  const Q = Qml / 6e4 / 1000
  if (m === 1) {
    const lcm = geheel(5, 15, rng)
    const Pa = geheel(95, 115, rng)
    const dP = (weerstand(ETA, lcm / 100, dg / 2000) * Q) / MMHG
    const Pv = Pa - dP
    if (dP > 30 || Pv < 50) throw new Opnieuw()
    const T = Pv * (d0 / 2)
    const T0 = P0 * (d0 / 2)
    return {
      beeld: { soort: 'dialyse', d0, P0, dg, lcm, Pa, Qml },
      casus: `Voor hemodialyse legt men een kunstgreffe (lengte ${lcm} cm, diameter ${nl(dg, 1)} mm) tussen de a. brachialis (${Pa} mmHg) en de v. basilica (diameter ${d0} mm, normaal ${P0} mmHg). Het debiet door de greffe is ${Qml} ml/min (η = 0,0032 Pa·s).`,
      delen: [
        {
          vraag: 'Bereken de drukval over de greffe (in mmHg).',
          ...getalA(dP, 'mmHg', [
            { waarde: dP * MMHG, fout: F.pa },
            { waarde: dP / 16, fout: F.diameter },
            { waarde: dP * 60, fout: F.zestig },
          ]),
          uitleg: `R = 8·η·l/(π·r⁴) = ${sci(weerstand(ETA, lcm / 100, dg / 2000))} Pa·s/m³; Q = ${sci(Q)} m³/s. ΔP = R·Q = ${nlb(dP * MMHG)} Pa = ${nlb(dP)} mmHg.`,
          punten: 2,
        },
        {
          vraag: 'Wat is de druk in de vene na het plaatsen van de greffe (in mmHg)?',
          ...getalA(Pv, 'mmHg', [{ waarde: P0 + dP, fout: 'De drukval bij de normale veneuze druk opgeteld; de vene krijgt de arteriële druk min de drukval over de greffe.' }]),
          uitleg: `P_vene = P_arterie − ΔP_greffe = ${Pa} − ${nlb(dP)} = ${nlb(Pv)} mmHg.`,
        },
        {
          vraag: 'Bereken de spanningskracht T = P·r in de vene (in mmHg·mm), zolang ze nog niet gedilateerd is.',
          ...getalA(T, 'mmHg·mm', [{ waarde: Pv * d0, fout: F.diameter }, { waarde: T0, fout: 'De normale veneuze druk gebruikt.' }]),
          uitleg: `T = P·r = ${nlb(Pv)} × ${nl(d0 / 2, 1)} = ${nlb(T)} mmHg·mm, tegenover normaal ${nl(T0, 1)} mmHg·mm: ${nlb(T / T0)} keer meer. De vene zal dus dilateren (en dan stijgt T nog verder).`,
          punten: 2,
        },
      ],
    }
  }
  const d1 = kies([12, 14, 16, 18, 20], rng)
  const k = kies([20, 25, 30, 40, 50], rng)
  const Pv = (k * P0 * d0) / d1
  if (Pv < 60 || Pv > 115) throw new Opnieuw()
  const Pa = Math.round(Pv + geheel(3, 12, rng))
  const dP = Pa - Pv
  const L = lengtePoiseuille(dP * MMHG, Q, ETA, dg / 2000)
  const lcm = L * 100
  if (lcm < 2 || lcm > 60) throw new Opnieuw()
  const T0 = P0 * (d0 / 2)
  const casus = `Voor hemodialyse legt men een kunstgreffe (diameter ${nl(dg, 1)} mm) tussen de a. brachialis (${Pa} mmHg) en de v. basilica (diameter ${d0} mm, normaal ${P0} mmHg). Na het plaatsen is de vene gedilateerd tot ${d1} mm en is de spanningskracht (T = P·r) in de vene ${k} keer groter dan normaal. Het debiet door de greffe is ${Qml} ml/min (η = 0,0032 Pa·s).`
  const sT0: Deel = {
    vraag: 'Bereken de normale spanningskracht in de v. basilica (in mmHg·mm).',
    ...getalA(T0, 'mmHg·mm', [{ waarde: P0 * d0, fout: F.diameter }]),
    uitleg: `T = P·r = ${P0} × ${nl(d0 / 2, 1)} = ${nl(T0, 1)} mmHg·mm.`,
  }
  const sPv: Deel = {
    vraag: 'Wat is de druk in de gedilateerde vene (in mmHg)?',
    ...getalA(Pv, 'mmHg', [
      { waarde: k * P0, fout: 'De straalverandering vergeten: T = P·r, en de straal is ook groter geworden.' },
      { waarde: (k * P0 * d0) / (d1 / 2), fout: 'Straal en diameter door elkaar gebruikt.' },
    ]),
    uitleg: `T_na = ${k} × ${nl(T0, 1)} = ${nlb(k * T0)} mmHg·mm = P × ${nl(d1 / 2, 1)} mm → P = ${nlb(Pv)} mmHg.`,
    punten: 2,
  }
  const sdP: Deel = {
    vraag: 'Hoe groot is de drukval over de greffe (in mmHg)?',
    ...getalA(dP, 'mmHg', [{ waarde: Pa - P0, fout: 'De normale veneuze druk gebruikt in plaats van de druk in de gedilateerde vene.' }], 3),
    uitleg: `ΔP = ${Pa} − ${nlb(Pv)} = ${nlb(dP)} mmHg = ${nlb(dP * MMHG)} Pa.`,
  }
  const sL: Deel = {
    vraag: 'Hoe lang is de greffe (in cm)?',
    ...getalA(lcm, 'cm', [
      { waarde: lcm * 16, fout: F.diameter },
      { waarde: lcm / MMHG, fout: F.mmHg },
      { waarde: lcm / 60, fout: F.zestig },
    ]),
    uitleg: `Poiseuille: l = ΔP·π·r⁴/(8·η·Q) = ${nlb(dP * MMHG)} × π × (${sci(dg / 2000)})⁴ / (8 × 0,0032 × ${sci(Q)}) = ${nlb(L)} m = ${nlb(lcm)} cm.`,
    punten: 2,
  }
  return {
    beeld: { soort: 'dialyse', d0, P0, dg, d1, k, Pa, Qml },
    casus,
    delen: m === 2 ? [sPv, sdP, sL] : [sT0, sPv, sdP, { ...sL, punten: 1 }, COLLAGEEN(rng)],
  }
})

// ---------------- SVR uit Laplace in aorta en vena cava (2025–2026 OV2) ----------------
const svrLaplace = maakGenerator('rk-svr-laplace', 'svr', 'SVR uit Laplace in aorta en vena cava', SECTIE.aortaVc, (rng, m) => {
  const dA = kies([20, 22, 24, 26, 28], rng)
  const wA = kies([1.5, 2, 2.5], rng)
  const MAP = kies([85, 90, 95, 100, 105], rng)
  const dV = kies([24, 26, 28, 30, 32, 34], rng)
  const wV = kies([1, 1.5, 2], rng)
  const k = kies([8, 10, 12, 15], rng)
  const co = kies([4, 4.5, 5, 5.5, 6, 7], rng)
  const soort = m === 3 ? kies(['T', 'sigma'] as const, rng) : 'T'
  const TA = MAP * (dA / 2)
  const sA = TA / wA
  const PV = soort === 'T' ? TA / k / (dV / 2) : ((sA / k) * wV) / (dV / 2)
  const PVander = soort === 'T' ? ((sA / k) * wV) / (dV / 2) : TA / k / (dV / 2)
  if (PV < 2 || PV > 15) throw new Opnieuw()
  const R = (MAP - PV) / co
  const naam = soort === 'T' ? 'spanningskracht T = P·r' : 'wandspanning σ = P·r/w'
  const casus = `Het hartdebiet is ${nl(co, 1)} l/min. Aorta: diameter ${dA} mm, wanddikte ${nl(wA, 1)} mm, gemiddelde druk ${MAP} mmHg. Vena cava: diameter ${dV} mm, wanddikte ${nl(wV, 1)} mm; de ${naam} in de vena cava is ${k} keer kleiner dan in de aorta.`
  const s1: Deel = soort === 'T'
    ? {
      vraag: 'Bereken de spanningskracht in de aorta (in mmHg·mm).',
      ...getalA(TA, 'mmHg·mm', [{ waarde: MAP * dA, fout: F.diameter }, { waarde: sA, fout: 'Gedeeld door de wanddikte: dat is de wandspanning σ, niet de spanningskracht T.' }]),
      uitleg: `Laplace (cilinder): T = P·r = ${MAP} × ${nl(dA / 2, 1)} = ${nlb(TA)} mmHg·mm.`,
    }
    : {
      vraag: 'Bereken de wandspanning in de aorta (σ = P·r/w, in mmHg).',
      ...getalA(sA, 'mmHg', [{ waarde: (MAP * dA) / wA, fout: F.diameter }, { waarde: TA, fout: 'De wanddikte vergeten: σ = P·r/w.' }, { waarde: sA / 2, fout: 'De bolvorm σ = P·r/(2w) gebruikt; voor een vat (cilinder) is σ = P·r/w.' }]),
      uitleg: `σ = P·r/w = ${MAP} × ${nl(dA / 2, 1)} / ${nl(wA, 1)} = ${nlb(sA)} mmHg.`,
    }
  const s2: Deel = {
    vraag: 'Bereken de druk in de vena cava (in mmHg).',
    ...getalA(PV, 'mmHg', [
      { waarde: PVander, fout: soort === 'T' ? 'De wanddikte gebruikt: hier is de spanningskracht T = P·r gegeven, die hangt niet af van w.' : 'De wanddikte vergeten: gegeven is de wandspanning σ = P·r/w.' },
      { waarde: PV * k, fout: `De factor ${k} vergeten.` },
      { waarde: PV * 2, fout: 'In de aorta de straal en in de vena cava de diameter gebruikt (of omgekeerd).' },
    ]),
    uitleg: soort === 'T'
      ? `T_vc = ${nlb(TA)}/${k} = ${nlb(TA / k)} mmHg·mm = P_vc × ${nl(dV / 2, 1)} mm → P_vc = ${nlb(PV)} mmHg.`
      : `σ_vc = ${nlb(sA)}/${k} = ${nlb(sA / k)} mmHg = P_vc × ${nl(dV / 2, 1)}/${nl(wV, 1)} → P_vc = ${nlb(PV)} mmHg.`,
    punten: 2,
  }
  const s3: Deel = {
    vraag: 'Bereken de systeemvasculaire weerstand (in mmHg·min/l).',
    ...getalA(R, 'mmHg·min/l', [
      { waarde: MAP / co, fout: 'De druk in de vena cava niet afgetrokken: de drukval loopt van de aorta tot de vena cava.' },
      { waarde: (MAP - PV) * co, fout: 'Vermenigvuldigd met het hartdebiet in plaats van gedeeld.' },
      { waarde: (MAP - PVander) / co, fout: soort === 'T' ? 'Met de wanddikte gerekend (zie stap 2).' : 'Zonder wanddikte gerekend (zie stap 2).' },
    ]),
    uitleg: `SVR = ΔP/CO = (${MAP} − ${nlb(PV)}) / ${nl(co, 1)} = ${nlb(R)} mmHg·min/l (≈ ${sci((R * MMHG * 60) / 1e-3, 2)} Pa·s/m³).${soort === 'T' ? ' De wanddikte heb je voor de spanningskracht niet nodig.' : ''}`,
    punten: 2,
  }
  const coarc = mcDeel(
    'Wat gebeurt er met de SVR bij een coarctatio aortae?',
    'Ze stijgt: de vernauwing is een extra weerstand in serie',
    [
      { tekst: 'Ze daalt: de vernauwing staat parallel met de rest', fout: 'De coarctatio ligt in de aorta, in serie met alle vaatbedden erachter.' },
      { tekst: 'Ze blijft gelijk: alleen de druk distaal daalt', fout: 'Weerstanden in serie tellen op: de totale weerstand stijgt.' },
      { tekst: 'Ze daalt, omdat de druk vóór de vernauwing stijgt', fout: 'Een hogere druk is geen lagere weerstand; R = ΔP/Q.' },
    ],
    'Een coarctatie is een extra weerstand in serie; weerstanden in serie tellen op, dus de totale SVR stijgt. Proximaal (armen, hoofd) stijgt de druk, distaal daalt hij; de afterload van de LV stijgt.',
    rng, 1,
  )
  return {
    beeld: { soort: 'svr', dA, wA, MAP, dV, wV, k, co, t: soort },
    sectie: SECTIE.aortaVc,
    casus,
    delen: m === 1 ? [s1, s2, s3] : m === 2 ? [s1, s2, s3] : [s1, s2, s3, coarc],
  }
})

// ---------------- debiet door een coronair (2025–2026 D2-OV2) ----------------
const coronair = maakGenerator('rk-coronair', 'coronair', 'Debiet door een coronair', SECTIE.stresstest, (rng, m) => {
  const d = kies([3, 3.5, 4, 4.5, 5], rng)
  const l = kies([3, 4, 5, 6], rng)
  const dP = stapjes(0.3, 1, 0.1, rng)
  const r = d / 2000
  const R = weerstand(ETA, l / 100, r)
  const Q = (dP * MMHG) / R
  const Qmin = Q * 6e7
  const k = exponent(R)
  const s = 10 ** k
  const casus = `Een coronaire arterie heeft een diameter van ${nl(d, 1)} mm en een lengte van ${l} cm; de drukval erover is ${nl(dP, 1)} mmHg (η = 0,0032 Pa·s, laminaire stroming).`
  const sR: Deel = {
    vraag: `Bereken de weerstand van het segment (in ${macht(k)} Pa·s/m³).`,
    ...getalA(R / s, `· ${macht(k)} Pa·s/m³`, [
      { waarde: weerstand(ETA, l / 100, d / 1000) / s, fout: F.diameter },
      { waarde: (R * r * r) / s, fout: F.r2 },
      { waarde: weerstand(ETA, l, r) / s, fout: F.cm },
    ]),
    uitleg: `R = 8·η·l/(π·r⁴) = 8 × 0,0032 × ${nl(l / 100, 2)} / (π × (${sci(r)})⁴) = ${sci(R)} Pa·s/m³.`,
  }
  const sQ: Deel = {
    vraag: 'Bereken het debiet (in ml/min).',
    ...getalA(Qmin, 'ml/min', [
      { waarde: Qmin * 16, fout: F.diameter },
      { waarde: Qmin / MMHG, fout: F.mmHg },
      { waarde: Qmin / 60, fout: 'In ml/s gelaten in plaats van × 60 naar ml/min.' },
    ]),
    uitleg: `ΔP = ${nl(dP, 1)} × 133 = ${nlb(dP * MMHG)} Pa. Q = ΔP/R = π·r⁴·ΔP/(8·η·l) = ${sci(Q)} m³/s = ${nlb(Q * 1e6)} ml/s = ${nlb(Qmin)} ml/min.`,
    punten: 2,
  }
  if (m === 1) return { beeld: { soort: 'coronair', d, l, dP }, casus, delen: [sQ] }
  if (m === 2) return { beeld: { soort: 'coronair', d, l, dP }, casus, delen: [sR, sQ] }
  const mcq = kies([true, false], rng)
    ? mcDeel(
      'Wat gebeurt er met het coronaire debiet als de weefselweerstand in het hart toeneemt (bv. compressie van de intramurale vaten)?',
      'Het debiet daalt: de weefselweerstand staat in serie met de arterie, dus de totale weerstand stijgt',
      [
        { tekst: 'Het debiet stijgt, omdat de drukval over de arterie groter wordt', fout: 'Bij minder debiet daalt de drukval over de arterie juist (ΔP = R·Q).' },
        { tekst: 'Geen effect: alleen de epicardiale arterie bepaalt het debiet', fout: 'De weerstand van het weefsel (arteriolen) is net de grootste in de reeks.' },
        { tekst: 'De druk distaal in de arterie daalt sterk', fout: 'Bij minder debiet valt er minder druk over de arterie: de distale druk stijgt eerder.' },
      ],
      'Weefsel en arterie staan in serie: de totale weerstand stijgt, het debiet daalt en de drukval over de epicardiale arterie wordt kleiner (H8, H10, H11).',
      rng, 1,
    )
    : mcDeel(
      'Wat gebeurt er bij ernstige atherosclerose van deze coronair?',
      'De weerstand stijgt sterk (1/r⁴) en de druk distaal daalt; in rust compenseren de arteriolen door te dilateren, bij inspanning schiet het debiet tekort',
      [
        { tekst: 'De druk distaal stijgt, omdat het bloed sneller door de vernauwing gaat', fout: 'Over een vernauwing gaat druk verloren (Poiseuille, turbulentie): de distale druk daalt.' },
        { tekst: 'Het rustdebiet daalt meteen evenredig met r⁴', fout: 'In rust houdt autoregulatie (dilatatie van de arteriolen erachter) het debiet op peil.' },
        { tekst: 'Alleen de weerstand stijgt; de drukval over de coronair blijft gelijk', fout: 'ΔP = R·Q: bij een hogere weerstand en hetzelfde debiet stijgt de drukval.' },
      ],
      'Een kleinere straal verhoogt de weerstand met 1/r⁴; de drukval stijgt (ook kwadratisch met het debiet, en door turbulentie) en de distale druk daalt. In rust dilateren de arteriolen erachter, maar de flowreserve is dan opgebruikt: bij inspanning ischemie (stresstest, H11).',
      rng, 1,
    )
  return { beeld: { soort: 'coronair', d, l, dP }, casus, delen: [sR, sQ, mcq] }
})

export const MEERSTAP: Generator[] = [greffe, collateraal, stenoseTurbulentie, stenoseBuis, coarctatie, dialyse, svrLaplace, coronair]
