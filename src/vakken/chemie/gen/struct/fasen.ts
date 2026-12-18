// Generatoren op de binaire fasediagrammen (H3): gebied benoemen, samenstellingen aflezen (verbindingslijn), hefboomregel,
// afkoelverloop en microstructuur, en de klassiekers (vloeibaar Hg, minimum % Ag, eutecticum, welke stelling is fout).
// De waarheid komt uit data/struct/fasen.ts; aflezen heeft een tolerantie, dus de opties liggen ver uit elkaar.
import type { Moeilijkheid } from '../../types'
import { DIAGRAM, DIAGRAMMEN, afkoelpad, duidelijkIn, faseTekst, fracties, gebiedBij, randen, verbindingslijn, type Diagram, type Gebied, type Verbindingslijn } from '../../data/struct/fasen'
import { fmt, geheel, getalOpties, kans, kies, metBronId, neem, opgave, opties, pct, redeneringen, shuffle, type OptieIn, type Rng, type StructGenerator } from './basis'

const SECTIE = 'ch3-3-5-legeringen-fasediagrammen'
const SECTIE_AMALGAAM = 'ch3-3-6-chemie-dentaal'
const BRON_AGHG = 'Samenvatting H3, 3.5 "Intermetallische verbindingen: het Ag–Hg-diagram" (dia H3_s41–s42) en 3.6 Samenstelling en uitharding; monitoraat oef 4'

const r0 = (x: number) => Math.round(x)
const fig = (d: Diagram, data: Record<string, unknown>, alt: string) => ({ soort: 'fasediagram', data: { diagram: d.id, ...data }, alt })

/** Temperatuurstap om af te ronden: 5 °C bij kleine bereiken, 10 °C anders. */
const stapT = (d: Diagram) => (d.TMax - d.TMin <= 400 ? 5 : 10)

/** Een punt met gehele samenstelling en ronde temperatuur dat duidelijk in een gebied ligt dat aan `ok` voldoet. */
function kiesPunt(d: Diagram, rng: Rng, ok: (g: Gebied, x: number, T: number) => boolean): { x: number; T: number; g: Gebied } {
  const s = stapT(d)
  const lo = Math.max(d.TMin, 0) + s
  const Ts: number[] = []
  for (let T = lo; T <= d.TMax - s; T += s) Ts.push(T)
  for (let i = 0; i < 300; i++) {
    const x = geheel(2, 98, rng)
    const kand = Ts.filter((T) => {
      const g = gebiedBij(d, x, T)
      return g && ok(g, x, T) && duidelijkIn(d, x, T, 1.5, s)
    })
    if (kand.length) {
      const T = kies(kand, rng)
      return { x, T, g: gebiedBij(d, x, T)! }
    }
  }
  throw new Error(`geen punt gevonden in ${d.id}`)
}

const isTwee = (g: Gebied) => g.fasen.length === 2
const asTekst = (d: Diagram) => `(horizontale as: ${d.xLabel}, links zuiver ${d.links}, rechts zuiver ${d.rechts})`

// ---------------- 1. gebied benoemen ----------------

function gebiedVraag(rng: Rng, m: Moeilijkheid) {
  const d = kies(DIAGRAMMEN, rng)
  const { x, T, g } = kiesPunt(d, rng, () => true)
  // buren: gebieden net naast het punt
  const buren: Gebied[] = []
  const dT = (d.TMax - d.TMin) * 0.12
  for (const [a, b] of [[0, dT], [0, -dT], [12, 0], [-12, 0], [8, dT], [-8, -dT], [20, 0], [-20, 0]]) {
    const h = gebiedBij(d, x + a, T + b)
    if (h && h.id !== g.id && !buren.includes(h)) buren.push(h)
  }
  const rest = shuffle(d.gebieden.filter((h) => h.id !== g.id && !buren.includes(h)), rng)
  const fouten: OptieIn[] = [...buren, ...rest].map((h) => ({
    tekst: h.label,
    waarom:
      isTwee(g) && h.fasen.length === 1 && g.fasen.includes(h.fasen[0])
        ? `Het punt ligt in een tweefasengebied: ${h.label} alleen bestaat pas buiten de grens van ${g.label}.`
        : `Het gebied ${h.label} ligt elders in het diagram: bij ${T} °C en ${x} % ${d.rechts} kom je in ${g.label}.`,
    mis: isTwee(g) && h.fasen.length === 1 && g.fasen.includes(h.fasen[0]) ? 'tweefasengebied-een-fase' : undefined,
  }))
  if (d.type === 'isomorf') fouten.push({ tekst: 'α + β', waarom: `${d.naam} heeft maar één vaste fase (volledige mengbaarheid): er bestaat geen α + β-gebied.`, mis: 'legering-tussenin' })
  fouten.push({ tekst: 'α + β + L', waarom: 'Drie fasen naast elkaar kan alleen op één temperatuur (een horizontale), nooit in een gebied.' })
  const [a, b] = randen(g, x, T)
  const juistTekst = `Bij ${T} °C ligt de grens van het gebied links bij ± ${r0(a)} % en rechts bij ± ${r0(b)} % ${d.rechts}; ${x} % ligt ertussen, dus in ${g.label}.`
  const fout = fouten[0]
  return opgave({
    variant: `gebied:${d.id}:${x}:${T}`,
    hoofdstuk: 'CH3',
    sectie: d.sectie,
    vaardigheid: 'diagram',
    moeilijkheid: m,
    klassieker: d.id === 'ag-hg',
    stam: `Bekijk het fasediagram ${d.naam} ${asTekst(d)}. Een legering met ${x} massa-% ${d.rechts} wordt op ${T} °C gehouden. In welk gebied ligt dit punt?`,
    opties: opties({ tekst: g.label, waarom: isTwee(g) ? `Tweefasengebied: ${faseTekst(d, g.fasen[0])} en ${faseTekst(d, g.fasen[1])} naast elkaar.` : `Eenfasegebied: alleen ${faseTekst(d, g.fasen[0])}.` }, fouten, rng),
    stappen: [
      `Zoek ${T} °C op de temperatuuras en ${x} massa-% ${d.rechts} op de samenstellingsas.`,
      `Ga horizontaal op ${T} °C: de randen van het gebied rond het punt liggen bij ± ${r0(a)} % en ± ${r0(b)} %.`,
      isTwee(g) ? `Het punt ligt in ${g.label}: twee fasen (${g.fasen.join(' en ')}) naast elkaar, elk met hun eigen samenstelling.` : `Het punt ligt in ${g.label}: één fase met de samenstelling van de legering.`,
    ],
    redeneringen: redeneringen(
      juistTekst,
      [`${g.label}, want een legering met ${x} % ${d.rechts} is bij elke temperatuur ${g.label}.`, 'Juist antwoord, foute reden: het gebied hangt af van samenstelling én temperatuur; bij een andere temperatuur kom je in een ander gebied.'],
      [`Bij ${T} °C ligt ${x} % tussen de randen bij ± ${r0(a)} en ± ${r0(b)} %, dus ligt het punt in ${fout.tekst}.`, `Juist afgelezen, maar het verkeerde gebied benoemd: tussen die randen ligt ${g.label}.`],
      [`Ik lees ${x} af op de temperatuuras en ${T} op de samenstellingsas en kom zo in het gebied.`, 'De assen verwisseld: temperatuur staat verticaal, samenstelling horizontaal.'],
    ),
    bron: d.bron,
    figuur: fig(d, { punt: [x, T], labels: m === 1 ? false : false }, `Fasediagram ${d.naam} met een punt bij ${x} % en ${T} °C`),
  })
}

// ---------------- 2. samenstelling van een fase aflezen ----------------

function tweefasePunt(d: Diagram, rng: Rng, min = 6) {
  return kiesPunt(d, rng, (g, x, T) => {
    if (!isTwee(g)) return false
    const v = verbindingslijn(d, x, T)!
    return x - v.links.C >= min && v.rechts.C - x >= min
  })
}

const BRUIKBAAR = DIAGRAMMEN // alle diagrammen hebben tweefasengebieden

function samenstellingVraag(rng: Rng, m: Moeilijkheid) {
  const d = kies(BRUIKBAAR, rng)
  const { x, T, g } = tweefasePunt(d, rng)
  const v = verbindingslijn(d, x, T)!
  const links = kans(0.5, rng)
  const doel = links ? v.links : v.rechts
  const ander = links ? v.rechts : v.links
  const toon = (c: number) => `± ${r0(c)} massa-% ${d.rechts}`
  const o = getalOpties(
    doel.C,
    [
      { waarde: ander.C, waarom: `Dat is de samenstelling van ${faseTekst(d, ander.fase)}, aan het andere uiteinde van de verbindingslijn.` },
      { waarde: x, waarom: `Dat is de globale samenstelling van de legering. In een tweefasengebied heeft geen van beide fasen die samenstelling.`, mis: 'tweefasengebied-een-fase' },
      { waarde: 100 - doel.C, waarom: `Je las het percentage van ${d.links} af in plaats van ${d.rechts}.`, mis: 'assen-atoom-massa' },
    ],
    toon,
    6,
    [15, -15, 25, -25, 35, -35, 45, -45, 55, -55].map((k) => doel.C + k).map((w) => ({ waarde: w, waarom: 'Niet afgelezen op het snijpunt van de verbindingslijn met de grens van het gebied.' })),
    4,
    [0, 100],
  )
  const juist = o.find((x) => x.juist)!
  juist.waarom = `De verbindingslijn op ${T} °C snijdt de grens aan de kant van ${faseTekst(d, doel.fase)} bij ± ${r0(doel.C)} %.`
  return opgave({
    variant: `samenst:${d.id}:${x}:${T}:${doel.fase}`,
    hoofdstuk: 'CH3',
    sectie: d.sectie,
    vaardigheid: 'diagram',
    moeilijkheid: m,
    klassieker: d.id === 'ag-hg',
    stam: `In het fasediagram ${d.naam} ${asTekst(d)} ligt een legering met ${x} massa-% ${d.rechts} bij ${T} °C in het gebied ${g.label}. Welke samenstelling heeft ${faseTekst(d, doel.fase)}?`,
    opties: o,
    stappen: [
      `Het punt (${x} %, ${T} °C) ligt in het tweefasengebied ${g.label}.`,
      `Trek de verbindingslijn (tie line): een horizontale op ${T} °C tot aan de grenzen van het gebied.`,
      `Het linkeruiteinde (± ${r0(v.links.C)} %) geeft de samenstelling van ${faseTekst(d, v.links.fase)}, het rechteruiteinde (± ${r0(v.rechts.C)} %) die van ${faseTekst(d, v.rechts.fase)}.`,
      `Dus heeft ${faseTekst(d, doel.fase)} ± ${r0(doel.C)} massa-% ${d.rechts}.`,
    ],
    redeneringen: redeneringen(
      `Verbindingslijn op ${T} °C: ${faseTekst(d, doel.fase)} ligt aan het uiteinde bij ± ${r0(doel.C)} %, dat is haar samenstelling.`,
      [`± ${r0(doel.C)} %, want dat is de samenstelling van de legering die je moet afkoelen.`, 'Juist getal, foute reden: de globale samenstelling is ' + x + ' %; het getal komt van het uiteinde van de verbindingslijn.'],
      [`Verbindingslijn op ${T} °C getrokken; ${faseTekst(d, doel.fase)} heeft de samenstelling van het andere uiteinde, ± ${r0(ander.C)} %.`, 'Juist getekend, maar de uiteinden verwisseld: elke fase hoort bij het uiteinde aan haar eigen kant.'],
      [`De samenstelling van ${faseTekst(d, doel.fase)} volgt uit de hefboomregel: het tegenoverliggende stuk gedeeld door de totale lengte.`, 'Verwisseld principe: de hefboomregel geeft de hoeveelheid van een fase, de verbindingslijn haar samenstelling.'],
    ),
    bron: d.bron,
    figuur: fig(d, { punt: [x, T], labels: true, verbindingslijn: m === 1 }, `Fasediagram ${d.naam} met een punt in ${g.label}`),
  })
}

// ---------------- 3. hefboomregel ----------------

function hefboomVraag(rng: Rng, m: Moeilijkheid) {
  const d = kies(BRUIKBAAR, rng)
  let p: { x: number; T: number; g: Gebied } | null = null
  let v: Verbindingslijn | null = null
  for (let i = 0; i < 200; i++) {
    const q = tweefasePunt(d, rng, 3)
    const w = verbindingslijn(d, q.x, q.T)!
    const W = (w.rechts.C - q.x) / (w.rechts.C - w.links.C)
    if (W > 0.15 && W < 0.85 && Math.abs(W - 0.5) > 0.06 && Math.abs(W - q.x / 100) > 0.08) {
      p = q
      v = w
      break
    }
  }
  if (!p || !v) return samenstellingVraag(rng, m)
  const { x, T, g } = p
  const Wl = (v.rechts.C - x) / (v.rechts.C - v.links.C)
  const links = kans(0.5, rng)
  const doel = links ? v.links : v.rechts
  const W = links ? Wl : 1 - Wl
  const eigenStuk = Math.abs(x - doel.C)
  const anderStuk = Math.abs((links ? v.rechts.C : v.links.C) - x)
  const gram = kans(0.4, rng) ? kies([50, 100, 200, 250, 500], rng) : null
  const toon = gram ? (w: number) => `± ${r0(w * gram)} g` : (w: number) => `± ${pct(w)}`
  const o = getalOpties(
    W,
    [
      { waarde: 1 - W, waarom: `Stukken van de hefboom verwisseld: het stuk aan de kant van ${faseTekst(d, doel.fase)} (${r0(eigenStuk)}) hoort in de teller van de ándere fase.`, mis: 'hefboom-verwisseld' },
      { waarde: x / 100, waarom: `De globale samenstelling (${x} %) is geen fractie van een fase.`, mis: 'globale-samenstelling-is-fractie' },
      { waarde: 0.5, waarom: 'Twee fasen betekent niet half om half: de hefboomregel bepaalt de verhouding.' },
      { waarde: anderStuk / 100, waarom: 'Het stuk gedeeld door 100 in plaats van door de lengte van de hele verbindingslijn.' },
    ],
    toon,
    0.07,
    [0.2, -0.2, 0.3, -0.3, 0.15, -0.15, 0.4, -0.4, 0.5, -0.5].map((k) => W + k).map((w) => ({ waarde: w, waarom: 'Geen correcte toepassing van de hefboomregel.' })),
    4,
    [0, 1],
  )
  const formule = `W = (${r0(anderStuk)}) / (${r0(v.rechts.C)} − ${r0(v.links.C)}) = ${fmt(W, 2)}`
  o.find((q) => q.juist)!.waarom = `${formule}: het tegenoverliggende stuk gedeeld door de hele verbindingslijn.`
  const vraag = gram
    ? `Je hebt ${gram} g van een legering met ${x} massa-% ${d.rechts} bij ${T} °C (fasediagram ${d.naam}, gebied ${g.label}). Hoeveel gram is ${faseTekst(d, doel.fase)}?`
    : `Een legering met ${x} massa-% ${d.rechts} bevindt zich bij ${T} °C in het gebied ${g.label} van het fasediagram ${d.naam}. Welke massafractie is ${faseTekst(d, doel.fase)}?`
  return opgave({
    variant: `hefboom:${d.id}:${x}:${T}:${doel.fase}:${gram ?? '-'}`,
    hoofdstuk: 'CH3',
    sectie: d.sectie,
    vaardigheid: 'diagram',
    moeilijkheid: m,
    klassieker: true,
    stam: vraag,
    opties: o,
    stappen: [
      `Verbindingslijn op ${T} °C: ${faseTekst(d, v.links.fase)} ± ${r0(v.links.C)} %, ${faseTekst(d, v.rechts.fase)} ± ${r0(v.rechts.C)} %.`,
      `Hefboomregel: de fractie van een fase = het stuk aan de overkant van het punt / de hele lengte van de verbindingslijn.`,
      `Voor ${faseTekst(d, doel.fase)}: ${formule}.`,
      gram ? `Dus ± ${fmt(W, 2)} × ${gram} g = ± ${r0(W * gram)} g.` : `Dus ± ${pct(W)} ${faseTekst(d, doel.fase)}.`,
    ],
    redeneringen: redeneringen(
      `${formule}: het stuk van het punt naar de ándere fase, gedeeld door de hele verbindingslijn.`,
      [`± ${pct(W)}, want hoe dichter het punt bij ${faseTekst(d, doel.fase)} ligt, hoe kleiner haar aandeel.`, 'Juist getal, foute reden: hoe dichter het punt bij een fase ligt, hoe GROTER haar aandeel.'],
      [`W = (${r0(eigenStuk)}) / (${r0(v.rechts.C)} − ${r0(v.links.C)}): het stuk aan de kant van de fase zelf.`, 'Fout in de laatste stap: de stukken van de hefboom verwisseld.'],
      [`De fractie van ${faseTekst(d, doel.fase)} is haar samenstelling: ± ${r0(doel.C)} %.`, 'Verwisseld principe: de verbindingslijn geeft samenstellingen, de hefboomregel de hoeveelheden.'],
    ),
    bron: `${d.bron}; hefboomregel (H3 › Rekenvoorbeeld met de hefboomregel)`,
    figuur: fig(d, { punt: [x, T], labels: true, verbindingslijn: true }, `Fasediagram ${d.naam} met verbindingslijn op ${T} °C`),
  })
}

// ---------------- 4. afkoelverloop ----------------

const padTekst = (p: Gebied[]) => p.map((g) => g.label).join(' → ')

function afkoelVraag(rng: Rng, m: Moeilijkheid) {
  const d = kies(DIAGRAMMEN.filter((q) => q.id !== 'ni-cu'), rng)
  let x = 0
  let pad: Gebied[] = []
  for (let i = 0; i < 100; i++) {
    x = geheel(3, 97, rng)
    const p = padTekst(afkoelpad(d, x, (d.TMax - d.TMin) / 250).map((s) => s.gebied))
    if (p.split(' → ').length < 3 && !kans(0.2, rng)) continue
    // geen samenstelling vlak bij een verticale grens
    if ([-1.5, 1.5].some((dx) => padTekst(afkoelpad(d, x + dx, (d.TMax - d.TMin) / 250).map((s) => s.gebied)) !== p)) continue
    pad = afkoelpad(d, x, (d.TMax - d.TMin) / 250).map((s) => s.gebied)
    break
  }
  if (!pad.length) pad = afkoelpad(d, x).map((s) => s.gebied)
  const juist = padTekst(pad)
  const fouten: OptieIn[] = []
  for (const dx of shuffle([-30, -20, -12, 12, 20, 30], rng)) {
    const y = x + dx
    if (y < 1 || y > 99) continue
    fouten.push({ tekst: padTekst(afkoelpad(d, y).map((s) => s.gebied)), waarom: `Dat is het verloop bij ± ${y} % ${d.rechts}, niet bij ${x} %.` })
  }
  if (pad.length >= 3) fouten.unshift({ tekst: padTekst([pad[0], ...pad.slice(2)]), waarom: `Je slaat ${pad[1].label} over: tussen liquidus en solidus stolt de legering geleidelijk.`, mis: 'tweefasengebied-een-fase' })
  fouten.push({ tekst: padTekst([...pad].reverse()), waarom: 'Dat is de volgorde bij opwarmen, niet bij afkoelen.' })
  fouten.push({ tekst: padTekst([pad[0], pad[pad.length - 1]]), waarom: 'Een legering stolt niet in één keer (behalve bij de eutectische samenstelling): er zit een tweefasengebied tussen.' })
  fouten.push({ tekst: `${pad[0].label} → α + β`, waarom: 'Je doorloopt de gebieden op een verticale lijn bij deze samenstelling; dit verloop past daar niet.' })
  fouten.push({ tekst: `${pad[0].label} → α`, waarom: 'Je doorloopt de gebieden op een verticale lijn bij deze samenstelling; dit verloop past daar niet.' })
  const T1 = afkoelpad(d, x)[1]?.Tvan
  return opgave({
    variant: `afkoel:${d.id}:${juist}`,
    hoofdstuk: 'CH3',
    sectie: d.sectie,
    vaardigheid: 'diagram',
    moeilijkheid: m,
    stam: `Een smelt met ${x} massa-% ${d.rechts} koelt traag af van ${d.TMax} °C tot ${Math.max(d.TMin, 0)} °C (fasediagram ${d.naam}). Welke gebieden doorloopt de legering, in volgorde?`,
    opties: opties({ tekst: juist, waarom: 'Zo snijdt een verticale lijn bij deze samenstelling de gebieden van boven naar onder.' }, fouten, rng),
    stappen: [
      `Traag afkoelen = een verticale lijn naar beneden bij ${x} % ${d.rechts}.`,
      T1 !== undefined ? `Rond ${r0(T1)} °C kruis je de eerste grens: ${pad[1]?.label ?? ''} begint.` : 'Volg de lijn naar beneden.',
      `Lees elk gebied af dat je onderweg kruist: ${juist}.`,
    ],
    redeneringen: redeneringen(
      `Verticale lijn bij ${x} %: van boven naar onder kruis je ${juist}.`,
      [`${juist}, want elke legering doorloopt dezelfde gebieden in dit diagram.`, 'Juist antwoord, foute reden: welke gebieden je doorloopt, hangt sterk af van de samenstelling.'],
      [`Verticale lijn bij ${x} % correct gevolgd; maar het stollen gebeurt in één keer, dus ${padTekst([pad[0], pad[pad.length - 1]])}.`, 'Fout in de laatste stap: tussen liquidus en solidus ligt een tweefasengebied waarin de legering geleidelijk stolt.'],
      [`Afkoelen = een horizontale lijn bij de begintemperatuur volgen.`, 'Verwisseld: bij afkoelen verandert T (verticaal), de samenstelling van de legering blijft gelijk.'],
    ),
    bron: d.bron,
    figuur: fig(d, { pad: x, labels: m === 1 }, `Fasediagram ${d.naam} met een verticale afkoellijn bij ${x} %`),
  })
}

// ---------------- 5. microstructuur (eutectische diagrammen) ----------------

type Micro = 'alleenA' | 'primairA' | 'eutectisch' | 'primairB' | 'alleenB'
const microTekst = (d: Diagram, k: Micro) => {
  const e = d.eutecticum!
  return {
    alleenA: `alleen korrels van ${e.links} (geen eutectisch streepjespatroon)`,
    primairA: `druppels primair ${e.links} in een eutectisch streepjespatroon van ${e.links} en ${e.rechts}`,
    eutectisch: `alleen het eutectische streepjespatroon (lamellen ${e.links}/${e.rechts})`,
    primairB: `druppels primair ${e.rechts} in een eutectisch streepjespatroon van ${e.links} en ${e.rechts}`,
    alleenB: `alleen korrels van ${e.rechts} (geen eutectisch streepjespatroon)`,
  }[k]
}

function microVraag(rng: Rng, m: Moeilijkheid) {
  const d = kies([DIAGRAM['pb-sn'], DIAGRAM['ag-cu']], rng)
  const e = d.eutecticum!
  const soort: Micro = kies(['primairA', 'primairA', 'primairB', 'eutectisch', 'alleenA'] as Micro[], rng)
  const x =
    soort === 'eutectisch' ? e.x
    : soort === 'primairA' ? geheel(Math.ceil(e.Clinks) + 4, Math.floor(e.x) - 4, rng)
    : soort === 'primairB' ? geheel(Math.ceil(e.x) + 4, Math.floor(e.Crechts) - 3, rng)
    : geheel(2, Math.floor(e.Clinks) - 3, rng)
  const vraagFractie = (soort === 'primairA' || soort === 'primairB') && kans(0.45, rng)
  const Tonder = e.T - (d.id === 'pb-sn' ? 3 : 10)
  if (vraagFractie) {
    // fractie primaire fase net boven de eutectische temperatuur (= ook de fractie primair in de eindstructuur)
    const prim = soort === 'primairA' ? e.links : e.rechts
    const W = soort === 'primairA' ? (e.x - x) / (e.x - e.Clinks) : (x - e.x) / (e.Crechts - e.x)
    const Wtot = soort === 'primairA' ? (e.Crechts - x) / (e.Crechts - e.Clinks) : (x - e.Clinks) / (e.Crechts - e.Clinks)
    const o = getalOpties(
      W,
      [
        { waarde: Wtot, waarom: `Dat is de TOTALE fractie ${prim} onder de eutectische temperatuur (ook het ${prim} in de lamellen telt dan mee), niet de primaire.`, mis: 'fasen-vs-microstructuur' },
        { waarde: 1 - W, waarom: 'Dat is de fractie eutectische structuur (de vloeistof die net boven de eutectische temperatuur overbleef): stukken verwisseld.', mis: 'hefboom-verwisseld' },
        { waarde: x / 100, waarom: 'De globale samenstelling is geen fractie.', mis: 'globale-samenstelling-is-fractie' },
      ],
      (w) => `± ${pct(w)}`,
      0.07,
      [0.2, -0.2, 0.3, -0.3, 0.15, -0.15, 0.4, -0.4, 0.5, -0.5].map((k) => W + k).map((w) => ({ waarde: w, waarom: 'Geen correcte hefboom net boven de eutectische temperatuur.' })),
      4,
      [0, 1],
    )
    return opgave({
      variant: `micro-frac:${d.id}:${x}`,
      hoofdstuk: 'CH3',
      sectie: SECTIE,
      vaardigheid: 'diagram',
      moeilijkheid: m,
      stam: `Een legering met ${x} massa-% ${d.rechts} (fasediagram ${d.naam}) koelt traag af tot net onder ${fmt(e.T, 0)} °C. De microstructuur bestaat uit druppels primair ${prim} in een eutectisch streepjespatroon. Welke massafractie is primair ${prim}?`,
      opties: o,
      stappen: [
        `De primaire ${prim} vormt zich vóór de eutectische horizontale; net boven ${fmt(e.T, 0)} °C staat ze in evenwicht met vloeistof van de eutectische samenstelling (${fmt(e.x, 1)} %).`,
        `Hefboom net boven ${fmt(e.T, 0)} °C tussen ${fmt(soort === 'primairA' ? e.Clinks : e.x, 1)} % en ${fmt(soort === 'primairA' ? e.x : e.Crechts, 1)} %.`,
        `Fractie primair ${prim} = ${fmt(W, 2)}; die vloeistof (${pct(1 - W)}) stolt daarna in één keer tot het eutectische streepjespatroon.`,
      ],
      redeneringen: redeneringen(
        `Net boven ${fmt(e.T, 0)} °C: hefboom tussen primair ${prim} en eutectische vloeistof, W = ${fmt(W, 2)}; die vloeistof wordt het streepjespatroon.`,
        [`± ${pct(W)}, want de primaire fractie is de totale fractie ${prim} bij kamertemperatuur.`, 'Juist getal, foute reden: de totale fractie bevat ook het ' + prim + ' in de lamellen.'],
        [`Hefboom net boven ${fmt(e.T, 0)} °C juist opgesteld; het stuk aan de kant van ${prim} gaat in de teller.`, 'Fout in de laatste stap: stukken van de hefboom verwisseld.'],
        [`Hefboom net ONDER ${fmt(e.T, 0)} °C tussen ${fmt(e.Clinks, 1)} % en ${fmt(e.Crechts, 1)} %.`, 'Dat geeft de totale fracties α en β (fasen), niet de microstructuur (primair tegenover eutectisch).'],
      ),
      bron: `${d.bron}; microstructuur 50/50: 27 % primair α (H3 › Rekenvoorbeeld met de hefboomregel)`,
      figuur: { soort: 'microstructuur', data: { primair: prim, fractie: W, eutectisch: true }, alt: `Microstructuur: druppels ${prim} in een streepjespatroon` },
    })
  }
  const juist = microTekst(d, soort)
  const fouten: OptieIn[] = (['primairA', 'primairB', 'eutectisch', 'alleenA', 'alleenB'] as Micro[])
    .filter((k) => k !== soort)
    .map((k) => ({
      tekst: microTekst(d, k),
      waarom:
        k === 'eutectisch' ? `Alleen bij exact de eutectische samenstelling (${fmt(e.x, 1)} %) stolt alles in één keer tot een streepjespatroon.`
        : k === 'alleenA' || k === 'alleenB' ? `Bij ${x} % kruis je de eutectische horizontale${soort === 'alleenA' ? ' niet' : ''}: ${soort === 'alleenA' ? 'er vormt zich geen' : 'er vormt zich wel een'} eutectische structuur.`
        : `Primair ${k === 'primairA' ? e.links : e.rechts} vormt zich alleen ${k === 'primairA' ? 'links' : 'rechts'} van het eutectisch punt (${fmt(e.x, 1)} %).`,
      mis: k === 'eutectisch' || soort === 'eutectisch' ? 'fasen-vs-microstructuur' : undefined,
    }))
  return opgave({
    variant: `micro:${d.id}:${x}`,
    hoofdstuk: 'CH3',
    sectie: SECTIE,
    vaardigheid: 'diagram',
    moeilijkheid: m,
    stam: `Een smelt met ${fmt(x, 1)} massa-% ${d.rechts} koelt traag af tot ${Tonder} °C (fasediagram ${d.naam}, eutecticum bij ${fmt(e.x, 1)} % en ${fmt(e.T, 0)} °C). Welke microstructuur zie je?`,
    opties: opties({ tekst: juist, waarom: 'Volgt uit waar de samenstelling ligt tegenover het eutectisch punt en de eutectische horizontale.' }, shuffle(fouten, rng), rng),
    stappen:
      soort === 'eutectisch'
        ? [`${fmt(x, 1)} % is de eutectische samenstelling.`, `Bij ${fmt(e.T, 0)} °C gaat de vloeistof in één keer over in ${e.links} + ${e.rechts}, tegelijk en in dunne laagjes.`, 'Gevolg: alleen het eutectische streepjespatroon.']
        : soort === 'alleenA'
          ? [`${x} % ligt links van de eutectische horizontale (die begint bij ${fmt(e.Clinks, 1)} %).`, `Bij afkoelen gaat de vloeistof volledig over in ${e.links} (eenfasegebied).`, 'Er blijft geen vloeistof over om eutectisch te stollen: alleen korrels van ' + e.links + '.']
          : [`${x} % ligt ${soort === 'primairA' ? 'links' : 'rechts'} van het eutectisch punt (${fmt(e.x, 1)} %), maar boven de eutectische horizontale.`, `Eerst vormt zich primair ${soort === 'primairA' ? e.links : e.rechts} (druppels) in de vloeistof; de vloeistof schuift naar de eutectische samenstelling.`, `Bij ${fmt(e.T, 0)} °C stolt de rest in één keer als streepjespatroon rond de druppels.`],
    redeneringen: redeneringen(
      `Vergelijk ${fmt(x, 1)} % met het eutectisch punt (${fmt(e.x, 1)} %) en de uiteinden van de horizontale: dat geeft ${juist}.`,
      [`${juist}, want bij traag afkoelen ontstaat altijd deze structuur.`, 'Juist antwoord, foute reden: de microstructuur hangt af van de samenstelling tegenover het eutectisch punt.'],
      [`De samenstelling ligt ${x < e.x ? 'links' : 'rechts'} van het eutectisch punt, dus vormen zich eerst druppels van ${x < e.x ? e.rechts : e.links}.`, 'Fout in de laatste stap: links van het eutectisch punt vormt zich eerst de linkerfase, rechts de rechterfase.'],
      [`De microstructuur volgt uit de hefboomregel onder de eutectische temperatuur: daar heb je ${e.links} en ${e.rechts}.`, 'Verwisseld: de hefboom geeft de fasen (α en β), niet hoe ze gerangschikt zijn (druppels of streepjes).'],
    ),
    bron: `${d.bron}; microstructuren (monitoraat oef 5, H3 › Fasescheiding)`,
    figuur: fig(d, { pad: x, labels: true }, `Fasediagram ${d.naam} met een afkoellijn bij ${fmt(x, 1)} %`),
  })
}

// ---------------- 6. Ag–Hg: hoeveel vloeibaar Hg ----------------

function vloeibaarHg(rng: Rng, m: Moeilijkheid) {
  const d = DIAGRAM['ag-hg']
  const T = kies([0, 20, 25, 37], rng)
  const geen = kans(0.2, rng)
  const x = geen ? geheel(62, 69, rng) : geheel(73, 95, rng)
  const totaal = kies([10, 20, 50, 100], rng)
  const gHg = (x / 100) * totaal
  const gAg = totaal - gHg
  const L = geen ? 0 : (totaal * (x - 70)) / 30
  const toon = (w: number) => (w === 0 ? '0 g: er blijft geen vloeibaar kwik over' : `± ${fmt(w, w < 10 ? 1 : 0)} g`)
  const o = getalOpties(
    L,
    [
      { waarde: (totaal * (100 - x)) / 30, waarom: 'Stukken van de hefboom verwisseld: dat is de massa γ (Ag₄Hg₅).', mis: 'hefboom-verwisseld' },
      { waarde: gHg, waarom: 'Al het kwik vloeibaar: het kwik reageert juist met het zilver tot γ (Ag₄Hg₅).' },
      { waarde: 0, waarom: `Met ${fmt(100 - x, 0)} % Ag (minder dan 30 %) blijft er vloeibaar kwik over.`, mis: 'minimum-zilver' },
      { waarde: (totaal * (x - 55)) / 45, waarom: 'Gerekend met 55 atoom-% Hg voor γ; de as van het diagram staat in massa-%: γ heeft 70 massa-% Hg.', mis: 'assen-atoom-massa' },
      { waarde: (totaal * (x - 70)) / 100, waarom: 'Het stuk gedeeld door 100 in plaats van door de hele verbindingslijn (100 − 70).' },
    ],
    toon,
    Math.max(0.06 * totaal, 0.5),
    [0.3, 0.45, 0.15, 0.6, -0.15].map((k) => L + k * totaal).map((w) => ({ waarde: w, waarom: 'Geen correcte hefboom tussen γ (70 %) en vloeibaar Hg (100 %).' })),
    4,
    [0, totaal],
  )
  o.find((q) => q.juist)!.waarom = geen
    ? `${x} % Hg ligt links van 70 %: het punt ligt in β + γ, er is geen vloeistof.`
    : `Hefboom in γ + L: (${x} − 70) / (100 − 70) = ${fmt((x - 70) / 30, 2)} van ${totaal} g.`
  return opgave({
    variant: `aghg-L:${x}:${T}:${totaal}`,
    hoofdstuk: 'CH3',
    sectie: SECTIE,
    vaardigheid: 'diagram',
    moeilijkheid: m,
    klassieker: true,
    stam: `Je mengt ${fmt(gAg, 1)} g zilver met ${fmt(gHg, 1)} g kwik en wacht tot het evenwicht bereikt is bij ${T} °C. Hoeveel vloeibaar kwik blijft er volgens het Ag–Hg-fasediagram over?`,
    opties: o,
    stappen: geen
      ? [`Samenstelling: ${x} massa-% Hg.`, `Bij ${T} °C ligt ${x} % links van de γ-fase (70 % Hg): in β + γ.`, 'Geen vloeistof in dat gebied: alle kwik is gebonden.']
      : [
          `Samenstelling: ${fmt(gHg, 1)} / ${totaal} = ${x} massa-% Hg.`,
          `Bij ${T} °C ligt dat in γ + L: γ (Ag₄Hg₅) met ± 70 % Hg en vloeistof die nagenoeg zuiver Hg is (100 %).`,
          `Hefboom: fractie L = (${x} − 70) / (100 − 70) = ${fmt((x - 70) / 30, 2)}.`,
          `Dus ± ${fmt(L, 1)} g vloeibaar kwik (van de ${totaal} g).`,
        ],
    redeneringen: redeneringen(
      geen ? `${x} % Hg ligt links van γ (70 %): β + γ, geen vloeistof.` : `γ + L tussen 70 % en 100 % Hg: fractie L = (${x} − 70)/30, maal ${totaal} g = ± ${fmt(L, 1)} g.`,
      [`${toon(L)}, want kwik is bij ${T} °C vloeibaar en alleen het overschot boven het zilver blijft over.`, 'Juist getal, foute reden: het antwoord volgt uit de hefboomregel in het fasediagram, niet uit "overschot".'],
      [`Juist gebied γ + L; fractie L = (100 − ${x}) / (100 − 70).`, 'Fout in de laatste stap: de stukken van de hefboom verwisseld.'],
      [`Vloeibaar kwik = ${x} % van ${totaal} g, want de vloeistof heeft de samenstelling van de legering.`, 'Verwisseld: in een tweefasengebied heeft geen enkele fase de globale samenstelling.'],
    ),
    bron: BRON_AGHG,
    figuur: fig(d, { punt: [x, T], labels: true, verbindingslijn: !geen }, `Ag–Hg-diagram met een punt bij ${x} % Hg en ${T} °C`),
  })
}

// ---------------- 7. Ag–Hg: minimum % Ag ----------------

function minimumAg(rng: Rng, m: Moeilijkheid) {
  const vorm = kies(['getal', 'mengsel', 'mengselNiet'] as const, rng)
  const stappen = [
    'Bij lichaamstemperatuur ligt rechts van γ (Ag₄Hg₅, 70 massa-% Hg) het gebied γ + L: daar blijft vloeibaar kwik over.',
    'Links van 70 % Hg is er geen vloeistof meer (γ, β + γ …).',
    'Dus minstens 30 massa-% Ag (hoogstens 70 % Hg) om geen vloeibaar kwik over te houden.',
  ]
  const reds = redeneringen(
    'De grens γ + L | γ ligt bij 70 massa-% Hg; links daarvan geen vloeistof, dus minstens 30 % Ag.',
    ['Minstens 30 % Ag, want amalgaam bevat altijd ongeveer een derde zilver.', 'Juist getal, foute reden: het volgt uit de grens γ + L | γ in het Ag–Hg-diagram.'],
    ['De grens ligt bij 70 massa-% Hg, dus minstens 70 % Ag.', 'Fout in de laatste stap: 70 % Hg betekent 30 % Ag.'],
    ['De grens ligt bij γ = Ag₄Hg₅ met 55 atoom-% Hg: dus minstens 45 % Ag.', 'Verwisseld: de as staat in massa-%; γ heeft 70 massa-% Hg.'],
  )
  if (vorm === 'getal') {
    const fouten: OptieIn[] = shuffle(
      [
        { tekst: 'minstens 70 massa-% Ag', waarom: 'Verwisseld: de grens ligt bij 70 % Hg, dus 30 % Ag.', mis: 'min-ag-verwisseld' },
        { tekst: 'minstens 45 massa-% Ag', waarom: '55 is het atoom-% Hg van γ; de as staat in massa-%.', mis: 'assen-atoom-massa' },
        { tekst: 'minstens 40 massa-% Ag', waarom: '60 % Hg is de β-fase (Ag₅Hg₄); de grens met de vloeistof ligt bij γ (70 % Hg).' },
        { tekst: 'geen minimum: elke hoeveelheid zilver bindt het kwik', waarom: 'Met minder dan 30 % Ag ligt het mengsel in γ + L: er blijft vloeibaar kwik.', mis: 'minimum-zilver' },
      ],
      rng,
    )
    return opgave({
      variant: `minAg:getal:${fouten.map((f) => f.tekst).slice(0, 3).sort().join('|')}`,
      hoofdstuk: 'CH3',
      sectie: SECTIE_AMALGAAM,
      vaardigheid: 'diagram',
      moeilijkheid: m,
      klassieker: true,
      stam: kies(
        [
          'Hoeveel zilver moet een amalgaam minstens bevatten om bij lichaamstemperatuur geen vloeibaar kwik over te houden?',
          'Een tandarts wil geen vloeibaar kwik in de vulling. Wat is volgens het Ag–Hg-diagram het minimum massapercentage zilver?',
          'Welke ondergrens voor zilver volgt uit het Ag–Hg-fasediagram als er bij 37 °C geen vloeibaar Hg mag overblijven?',
        ],
        rng,
      ),
      opties: opties({ tekst: 'minstens 30 massa-% Ag', waarom: 'De grens γ + L | γ ligt bij 70 massa-% Hg.' }, fouten, rng),
      stappen,
      redeneringen: reds,
      bron: BRON_AGHG,
      figuur: fig(DIAGRAM['ag-hg'], { labels: true, markeerX: 70 }, 'Ag–Hg-diagram'),
    })
  }
  // mengsels: grammen Ag en Hg
  const totaal = kies([10, 20, 40], rng)
  const maak = (pctAg: number) => ({ ag: (pctAg / 100) * totaal, hg: totaal - (pctAg / 100) * totaal, pct: pctAg })
  const goed = maak(geheel(32, 48, rng))
  const slecht = neem([5, 8, 10, 12, 15, 18, 20, 22, 25, 27], 3, rng).map(maak)
  const tekst = (q: { ag: number; hg: number }) => `${fmt(q.ag, 1)} g Ag + ${fmt(q.hg, 1)} g Hg`
  const niet = vorm === 'mengselNiet'
  // "niet": welk mengsel houdt WEL vloeibaar Hg over → één slecht, drie goed
  const juistM = niet ? slecht[0] : goed
  const fout = niet ? [goed, maak(geheel(49, 51, rng)), maak(geheel(52, 60, rng))] : slecht
  const fs: OptieIn[] = fout.map((q) => ({
    tekst: tekst(q),
    waarom: niet ? `${q.pct} % Ag: minstens 30 %, dus geen vloeibaar kwik.` : `Slechts ${q.pct} % Ag (meer dan 70 % Hg): γ + L, er blijft vloeibaar kwik.`,
    mis: niet ? undefined : 'minimum-zilver',
  }))
  return opgave({
    variant: `minAg:${vorm}:${totaal}:${[juistM, ...fout].map((q) => q.pct).join(',')}`,
    hoofdstuk: 'CH3',
    sectie: SECTIE_AMALGAAM,
    vaardigheid: 'diagram',
    moeilijkheid: m,
    klassieker: true,
    stam: niet
      ? 'Welk van deze mengsels houdt bij lichaamstemperatuur WEL vloeibaar kwik over (Ag–Hg-diagram, evenwicht)?'
      : 'Welk van deze mengsels houdt bij lichaamstemperatuur GEEN vloeibaar kwik over (Ag–Hg-diagram, evenwicht)?',
    opties: opties({ tekst: tekst(juistM), waarom: `${juistM.pct} massa-% Ag: ${juistM.pct >= 30 ? 'minstens 30 %, geen vloeistof' : 'minder dan 30 %, dus γ + L met vloeibaar Hg'}.` }, fs, rng),
    stappen: [...stappen, 'Reken per mengsel het massa-% Ag uit (g Ag / totale massa) en vergelijk met 30 %.'],
    redeneringen: reds,
    bron: BRON_AGHG,
  })
}

// ---------------- 8. eutecticum ja/nee ----------------

const MET_EUT = ['pb-sn', 'ag-cu', 'ag-sn'].map((i) => DIAGRAM[i])
const ZONDER_EUT = ['cu-ni', 'si-ge', 'ag-hg'].map((i) => DIAGRAM[i])

function eutecticumVraag(rng: Rng, m: Moeilijkheid) {
  const vorm = kies(['zonder', 'met', 'waar', 'waar'] as const, rng)
  const waaromZonder = (d: Diagram) => (d.id === 'ag-hg' ? 'Ag–Hg heeft peritectische horizontalen (vorming van β en γ), geen eutecticum.' : `${d.naam} is een volledige vaste oplossing: geen eutecticum.`)
  const misZonder = (d: Diagram) => (d.id === 'ag-hg' ? 'aghg-eutecticum' : undefined)
  const stappenAlg = [
    'Een eutecticum is een punt waar een vloeistof bij één temperatuur in één keer overgaat in twee vaste fasen (L → α + β): het laagste smeltpunt.',
    'Volledig mengbare metalen (Cu–Ni, Si–Ge) hebben één vaste fase: geen eutecticum. Ag–Hg vormt intermetallische verbindingen via peritectica.',
    'Pb–Sn (61,9 %, 183 °C), Ag–Cu (71,9 % Ag, 779 °C) en Ag–Sn (96,2 % Sn, 221 °C) hebben wel een eutecticum.',
  ]
  const reds = redeneringen(
    'Eutecticum = L → twee vaste fasen tegelijk bij één temperatuur; dat bestaat alleen als de vaste metalen beperkt mengen (twee vaste fasen).',
    ['Het diagram heeft een V-vormige liquidus, dus een eutecticum; peritectica tellen ook als eutecticum.', 'Juiste vaststelling om de foute reden: een peritecticum (α + L → β) is geen eutecticum.'],
    ['Volledige mengbaarheid geeft één vaste fase; dus heeft Cu–Ni een eutecticum bij het laagste smeltpunt.', 'Fout in de laatste stap: één vaste fase betekent juist geen eutecticum.'],
    ['Een eutecticum ontstaat als de vaste fase met de vloeistof reageert tot een nieuwe vaste fase.', 'Verwisseld: dat is een peritecticum (α + L → β), zoals in Ag–Hg.'],
  )
  if (vorm === 'zonder' || vorm === 'met') {
    const juist = vorm === 'zonder' ? kies(ZONDER_EUT, rng) : kies(MET_EUT, rng)
    const fouten = (vorm === 'zonder' ? MET_EUT : ZONDER_EUT).map((d) => ({
      tekst: d.naam,
      waarom: vorm === 'zonder' ? `${d.naam} heeft wel een eutecticum (${fmt(d.eutecticum!.x, 1)} %, ${fmt(d.eutecticum!.T, 0)} °C).` : waaromZonder(d),
      mis: vorm === 'met' ? misZonder(d) : undefined,
    }))
    return opgave({
      variant: `eut:${vorm}:${juist.id}`,
      hoofdstuk: 'CH3',
      sectie: SECTIE,
      vaardigheid: 'diagram',
      moeilijkheid: m,
      klassieker: true,
      stam: vorm === 'zonder' ? 'Welk van deze binaire fasediagrammen heeft GEEN eutecticum?' : 'Welk van deze binaire fasediagrammen heeft een eutecticum?',
      opties: opties({ tekst: juist.naam, waarom: vorm === 'zonder' ? waaromZonder(juist) : `${juist.naam}: eutecticum bij ${fmt(juist.eutecticum!.x, 1)} % en ${fmt(juist.eutecticum!.T, 0)} °C.` }, fouten, rng),
      stappen: stappenAlg,
      redeneringen: reds,
      bron: 'Samenvatting H3, 3.5 Legeringen en fasediagrammen (Cu–Ni, Pb–Sn, Ag–Hg) en 3.6 (Ag–Sn); monitoraat oef 2, 3, 5',
    })
  }
  const d = kies(MET_EUT, rng)
  const e = d.eutecticum!
  const tk = (x: number, T: number) => `bij ${fmt(x, 1)} massa-% ${d.rechts} en ${fmt(T, 0)} °C`
  const fouten: OptieIn[] = [
    ...(d.peritectica ?? []).map((p) => ({ tekst: tk(d.id === 'ag-sn' && p.T === 480 ? 50 : 20, p.T), waarom: `Bij ${p.T} °C ligt een peritectische horizontale (${p.vorm}), geen eutecticum.` })),
    { tekst: tk(100 - e.x, e.T), waarom: `Gespiegeld afgelezen: dat is het % ${d.links}, niet ${d.rechts}.`, mis: 'assen-atoom-massa' },
    { tekst: tk(e.Clinks, e.T), waarom: `Bij ${fmt(e.Clinks, 1)} % begint de eutectische horizontale (maximale oplosbaarheid in ${e.links}); het eutectisch punt ligt bij ${fmt(e.x, 1)} %.` },
    { tekst: tk(50, d.punten[0].T), waarom: 'Dat is (ongeveer) het smeltpunt van een zuiver metaal, niet het laagste smeltpunt van het mengsel.' },
    { tekst: tk(e.x, d.punten[1].T), waarom: 'Juiste samenstelling, maar de temperatuur is die van een zuiver metaal: het eutecticum is juist het laagste smeltpunt.' },
  ]
  return opgave({
    variant: `eut:waar:${d.id}`,
    hoofdstuk: 'CH3',
    sectie: d.sectie,
    vaardigheid: 'diagram',
    moeilijkheid: m,
    klassieker: true,
    stam: `Waar ligt het eutectisch punt in het fasediagram ${d.naam} ${asTekst(d)}?`,
    opties: opties({ tekst: tk(e.x, e.T), waarom: `Daar komen de twee takken van de liquidus samen: het laagste smeltpunt, L → ${e.links} + ${e.rechts}.` }, fouten, rng),
    stappen: [`Zoek waar de twee takken van de liquidus elkaar raken op de horizontale lijn.`, `In ${d.naam}: ${tk(e.x, e.T)}.`, `Daar gaat de vloeistof bij één temperatuur over in ${e.links} + ${e.rechts}: het laagste smeltpunt van het systeem.`],
    redeneringen: reds,
    bron: d.bron,
    figuur: fig(d, { labels: true }, `Fasediagram ${d.naam}`),
  })
}

// ---------------- 9. welke stelling is fout ----------------

function stellingFout(rng: Rng, m: Moeilijkheid) {
  const d = kies(DIAGRAMMEN.filter((q) => q.id !== 'ni-cu'), rng)
  const { x, T, g } = tweefasePunt(d, rng, 3)
  const v = verbindingslijn(d, x, T)!
  const f = fracties(d, x, T)
  const [fa, fb] = g.fasen
  const ca = r0(v.links.C)
  const cb = r0(v.rechts.C)
  const Wa = f[fa]
  const waar: OptieIn[] = [
    { tekst: `Het punt ligt in het gebied ${g.label}.`, waarom: 'Juist afgelezen.' },
    { tekst: `${cap(faseTekst(d, fa))} heeft ongeveer ${ca} massa-% ${d.rechts}.`, waarom: 'Linkeruiteinde van de verbindingslijn.' },
    { tekst: `${cap(faseTekst(d, fb))} heeft ongeveer ${cb} massa-% ${d.rechts}.`, waarom: 'Rechteruiteinde van de verbindingslijn.' },
    { tekst: `Ongeveer ${pct(Wa)} van de massa is ${faseTekst(d, fa)}.`, waarom: 'Hefboomregel: het tegenoverliggende stuk gedeeld door de hele lijn.' },
    { tekst: d.kenmerk, waarom: 'Kenmerk van dit diagram (samenvatting).' },
  ]
  const vals: OptieIn[] = [
    { tekst: `Beide fasen hebben de samenstelling van de legering: ${x} massa-% ${d.rechts}.`, waarom: 'In een tweefasengebied heeft elke fase haar eigen samenstelling (uiteinden van de verbindingslijn).', mis: 'tweefasengebied-een-fase' },
    { tekst: `${cap(faseTekst(d, fa))} heeft ongeveer ${cb} massa-% ${d.rechts}.`, waarom: 'Uiteinden van de verbindingslijn verwisseld.' },
  ]
  if (Math.abs(Wa - 0.5) > 0.12) vals.push({ tekst: `Ongeveer ${pct(1 - Wa)} van de massa is ${faseTekst(d, fa)}.`, waarom: 'Stukken van de hefboom verwisseld.', mis: 'hefboom-verwisseld' })
  if (Math.abs(Wa - x / 100) > 0.12) vals.push({ tekst: `Ongeveer ${x} % van de massa is ${faseTekst(d, fb)}.`, waarom: 'De globale samenstelling is geen fasefractie.', mis: 'globale-samenstelling-is-fractie' })
  vals.push(
    d.eutecticum
      ? { tekst: `${d.naam} heeft geen eutecticum.`, waarom: `Wel: bij ${fmt(d.eutecticum.x, 1)} % en ${fmt(d.eutecticum.T, 0)} °C.` }
      : { tekst: `${d.naam} heeft een eutectisch punt.`, waarom: d.id === 'ag-hg' ? 'Ag–Hg heeft peritectica, geen eutecticum.' : 'Volledige vaste oplossing: geen eutecticum.', mis: d.id === 'ag-hg' ? 'aghg-eutecticum' : undefined },
  )
  const fout = kies(vals, rng)
  const drie = neem(waar, 3, rng)
  const o = opties({ tekst: fout.tekst, waarom: `Deze stelling is fout: ${fout.waarom}` }, drie.map((w) => ({ tekst: w.tekst, waarom: `Deze stelling klopt: ${w.waarom}` })), rng)
  return opgave({
    variant: `stelfout:${d.id}:${x}:${T}:${fout.tekst}:${drie.map((w) => w.tekst).sort().join('|')}`,
    hoofdstuk: 'CH3',
    sectie: d.sectie,
    vaardigheid: 'stellingen',
    moeilijkheid: m,
    klassieker: d.id === 'ag-hg',
    stam: `Een legering met ${x} massa-% ${d.rechts} bevindt zich bij ${T} °C in het fasediagram ${d.naam} ${asTekst(d)}. Welke stelling is FOUT?`,
    opties: o,
    stappen: [
      `Punt (${x} %, ${T} °C): gebied ${g.label}.`,
      `Verbindingslijn: ${faseTekst(d, fa)} ± ${ca} %, ${faseTekst(d, fb)} ± ${cb} %.`,
      `Hefboom: ${faseTekst(d, fa)} = (${cb} − ${x}) / (${cb} − ${ca}) ≈ ${pct(Wa)}.`,
      `Toets elke stelling hieraan: "${fout.tekst}" klopt niet.`,
    ],
    redeneringen: redeneringen(
      `Gebied ${g.label}, verbindingslijn ${ca}–${cb} %, ${faseTekst(d, fa)} ≈ ${pct(Wa)}: daarmee is "${fout.tekst}" fout.`,
      [`"${fout.tekst}" is fout, want in dit gebied is maar één fase stabiel.`, `Juiste keuze om de foute reden: ${g.label} is een tweefasengebied.`],
      [`Verbindingslijn juist (${ca}–${cb} %), maar ${faseTekst(d, fa)} = (${x} − ${ca}) / (${cb} − ${ca}); dus is een andere stelling fout.`, 'Fout in de laatste stap: de hefboom verkeerd om toegepast.'],
      [`De samenstelling van een fase volgt uit de hefboomregel, de hoeveelheid uit de verbindingslijn.`, 'Verwisseld: de verbindingslijn geeft samenstellingen, de hefboomregel hoeveelheden.'],
    ),
    bron: d.bron,
    figuur: fig(d, { punt: [x, T], labels: true }, `Fasediagram ${d.naam} met een punt`),
  })
}

function cap(s: string) {
  return s.charAt(0).toUpperCase() + s.slice(1)
}

export const FASE_GENERATOREN: StructGenerator[] = metBronId([
  { id: 'ch:gen:fd-gebied', titel: 'Fasediagram: benoem het gebied', hoofdstuk: 'CH3', vaardigheid: 'diagram', sectie: SECTIE, maak: gebiedVraag },
  { id: 'ch:gen:fd-samenstelling', titel: 'Fasediagram: samenstelling van een fase (verbindingslijn)', hoofdstuk: 'CH3', vaardigheid: 'diagram', sectie: SECTIE, maak: samenstellingVraag },
  { id: 'ch:gen:fd-hefboom', titel: 'Fasediagram: hefboomregel', hoofdstuk: 'CH3', vaardigheid: 'diagram', sectie: SECTIE, klassieker: true, maak: hefboomVraag },
  { id: 'ch:gen:fd-afkoelen', titel: 'Fasediagram: afkoelverloop', hoofdstuk: 'CH3', vaardigheid: 'diagram', sectie: SECTIE, maak: afkoelVraag },
  { id: 'ch:gen:fd-microstructuur', titel: 'Fasediagram: microstructuur (druppels en streepjes)', hoofdstuk: 'CH3', vaardigheid: 'diagram', sectie: SECTIE, maak: microVraag },
  { id: 'ch:gen:aghg-vloeibaar-hg', titel: 'Ag–Hg: hoeveel vloeibaar kwik?', hoofdstuk: 'CH3', vaardigheid: 'diagram', sectie: SECTIE, klassieker: true, maak: vloeibaarHg },
  { id: 'ch:gen:aghg-minimum-ag', titel: 'Ag–Hg: minimum zilver', hoofdstuk: 'CH3', vaardigheid: 'diagram', sectie: SECTIE_AMALGAAM, klassieker: true, maak: minimumAg },
  { id: 'ch:gen:fd-eutecticum', titel: 'Eutecticum of niet?', hoofdstuk: 'CH3', vaardigheid: 'diagram', sectie: SECTIE, klassieker: true, maak: eutecticumVraag },
  { id: 'ch:gen:fd-stelling-fout', titel: 'Fasediagram: welke stelling is fout?', hoofdstuk: 'CH3', vaardigheid: 'stellingen', sectie: SECTIE, maak: stellingFout },
])
