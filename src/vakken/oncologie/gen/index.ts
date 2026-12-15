// Generatoren van Oncologie: de waarheid zit in code (formules uit de samenvatting), nooit in een taalmodel.
// Elke generator geeft precies 5 verschillende opties met 1 juiste; foute opties komen uit benoemde denkfouten.
// Een generator toevoegen: (rng) => Opgave, registreren in GENERATOREN; de test over 300 seeds neemt hem mee. Id nooit hernoemen.
import { shuffle, type Rng } from '../../../lib/questions'
import type { GenOptie, Generator, Opgave } from '../types'

const pick = <T,>(l: readonly T[], rng: Rng) => l[Math.floor(rng() * l.length)]
const int = (a: number, b: number, rng: Rng) => a + Math.floor(rng() * (b - a + 1))
export const fmt = (x: number, d = 1) => x.toFixed(d).replace('.', ',').replace(/,0+$/, '')

/** 1 juiste + minstens 4 verschillende foute opties (de eerste 4 unieke worden genomen), geschud. */
function vijf(juist: GenOptie, fouten: GenOptie[], rng: Rng): GenOptie[] {
  const gezien = new Set([juist.tekst])
  const uniek = fouten.filter((f) => !gezien.has(f.tekst) && (gezien.add(f.tekst), true)).slice(0, 4)
  if (uniek.length < 4) throw new Error(`te weinig verschillende foute opties bij "${juist.tekst}"`)
  return shuffle([{ ...juist, juist: true }, ...uniek], rng)
}

// ---------- EQD2 ----------
export const eqd2 = (D: number, d: number, ab: number) => (D * (d + ab)) / (2 + ab)

const eqd2Rekenen: Generator = {
  id: 'on:gen:eqd2', titel: 'EQD2 berekenen', hoofdstuk: 7, sectie: 'on7-lineair-kwadratisch-model-alfa', soort: 'reken',
  maak(rng) {
    const ab = pick([3, 10, 2, 1.5], rng)
    const d = pick([3, 4, 5, 6, 8, 10], rng)
    const n = pick([5, 8, 10, 12, 15, 20], rng)
    const D = d * n
    const goed = eqd2(D, d, ab)
    const andere = ab === 10 ? 3 : 10
    const f = (x: number) => `${fmt(x, 1)} Gy`
    const opties = vijf(
      { tekst: f(goed), waarom: `EQD2 = D · (d + α/β) / (2 + α/β) = ${D} · (${d} + ${fmt(ab)}) / (2 + ${fmt(ab)}) = ${f(goed)}.` },
      [
        { tekst: f(D), waarom: 'Dit is de fysische dosis; EQD2 corrigeert voor de fractiegrootte (de biologische dosis is anders).' },
        { tekst: f(eqd2(D, d, andere)), waarom: `Gerekend met α/β ${andere} in plaats van ${fmt(ab)}.` },
        { tekst: f((D * (2 + ab)) / (d + ab)), waarom: 'Teller en noemer van de formule omgewisseld.' },
        { tekst: f((D * d) / 2), waarom: 'α/β vergeten: zo reken je niet.' },
        { tekst: f(D + (d - 2) * n), waarom: 'Een optelsom op de dosis; het lineair-kwadratisch model werkt vermenigvuldigend.' },
        { tekst: f(D / (d / 2)), waarom: 'De dosis gewoon delen door de verhouding van de fractiegrootte negeert α/β.' },
      ],
      rng,
    )
    return {
      vraag: `Een schema geeft ${D} Gy in ${n} fracties van ${d} Gy. Wat is de EQD2 (equivalente dosis in fracties van 2 Gy) voor een weefsel met α/β = ${fmt(ab)} Gy?`,
      uitleg: ['EQD2 = D · (d + α/β) / (2 + α/β), met D de totale dosis en d de dosis per fractie.', 'Voorbeeld uit de les: 50 Gy in 5 × 10 Gy geeft 83 Gy (α/β 10) en 130 Gy (α/β 3).'],
      opties, meta: { D, d, ab, goed },
    }
  },
}

const fractieKeuze: Generator = {
  id: 'on:gen:schemakeuze', titel: 'Hypo- of hyperfractionatie kiezen (α/β)', hoofdstuk: 7, sectie: 'on7-lineair-kwadratisch-model-alfa', soort: 'situatie',
  maak(rng) {
    const casus = pick([
      { tumor: 'prostaatkanker (α/β ± 1,5)', t: 1.5, g: 'het omliggende late weefsel (α/β ± 3)', gn: 3 },
      { tumor: 'borstkanker (α/β ± 3–4, hier 3,5)', t: 3.5, g: 'het omliggende late weefsel (α/β ± 3)', gn: 3 },
      { tumor: 'hoofd-halskanker (α/β ± 10)', t: 10, g: 'het late gezonde weefsel (α/β ± 3)', gn: 3 },
    ], rng)
    // relatieve winst voor de tumor ten opzichte van het gezonde weefsel bij gelijke EQD2 in het gezonde weefsel
    const ratio = (d: number) => ((d + casus.t) * (2 + casus.gn)) / ((2 + casus.t) * (d + casus.gn))
    const ds = [1.2, 2, 3, 4, 6]
    const beste = casus.t < casus.gn ? 6 : 1.2
    const opties = ds.map((d) => ({ tekst: `${fmt(d)} Gy per fractie`, juist: d === beste, waarom: d === beste ? `Dit schema geeft de tumor het meest ten opzichte van het gezonde weefsel (verhouding ${fmt(ratio(d), 2)}).` : `Verhouding tumor/gezond ${fmt(ratio(d), 2)}: minder gunstig dan bij ${fmt(beste)} Gy.` }))
    return {
      vraag: `Bij ${casus.tumor} ligt ${casus.g} in het bestralingsveld. Welke fractiegrootte (bij een vergelijkbare totale biologische belasting) is het meest in het voordeel van de tumor?`,
      uitleg: ['Lage α/β-tumor (prostaat) met gezond weefsel met hogere α/β: grote fracties zijn in het voordeel van de tumor.', 'Hoge α/β-tumor (hoofd-hals) naast gezond weefsel met lage α/β: veel kleine fracties sparen het gezonde weefsel.'],
      opties, meta: { t: casus.t, g: casus.gn, beste },
    }
  },
}

// ---------- RECIST ----------
export type Respons = 'CR' | 'PR' | 'SD' | 'PD'
export function recist(basis: number, nadir: number, nu: number, nieuw: boolean): Respons {
  if (nieuw) return 'PD'
  if (nu === 0) return 'CR'
  if (nu > nadir * 1.2) return 'PD'
  if (nu <= basis * 0.7) return 'PR'
  return 'SD'
}
const RESPONS_TEKST: Record<Respons | 'PSEUDO', string> = { CR: 'Complete respons (CR)', PR: 'Partiële respons (PR)', SD: 'Stabiele ziekte (SD)', PD: 'Ziekteprogressie (PD)', PSEUDO: 'Pseudoprogressie' }

const recistGen: Generator = {
  id: 'on:gen:recist', titel: 'RECIST-respons bepalen', hoofdstuk: 8, sectie: 'on8-beoordeling-respons-recist-1', soort: 'studie',
  maak(rng) {
    const basis = int(60, 140, rng)
    const type = pick(['CR', 'PR', 'SD', 'PD-groei', 'PD-nieuw', 'PD-nadir'] as const, rng)
    let nadir = basis, nu = basis, nieuw = false
    if (type === 'CR') { nadir = nu = 0 }
    else if (type === 'PR') { nu = nadir = Math.round(basis * pick([0.45, 0.55, 0.6, 0.65], rng)) }
    else if (type === 'SD') { nu = nadir = Math.round(basis * pick([0.75, 0.85, 0.95, 1.05, 1.12], rng)) }
    else if (type === 'PD-groei') { nadir = basis; nu = Math.round(basis * pick([1.3, 1.4, 1.5], rng)) }
    else if (type === 'PD-nieuw') { nu = nadir = Math.round(basis * pick([0.5, 0.6, 0.9], rng)); nieuw = true }
    else { nadir = Math.round(basis * 0.5); nu = Math.round(nadir * pick([1.35, 1.5, 1.7], rng)) }
    const goed = recist(basis, nadir, nu, nieuw)
    const volgorde: (Respons | 'PSEUDO')[] = ['CR', 'PR', 'SD', 'PD', 'PSEUDO']
    const uitleg: Record<string, string> = {
      CR: 'CR = alle tumor verdwenen.', PR: 'PR = SLD ≥ 30 % kleiner dan op de baselinescan, zonder nieuwe letsels.',
      SD: 'SD = niets van PR of PD.', PD: 'PD = SLD > 20 % groter dan het nadir (kleinste meting) of nieuwe letsels.',
      PSEUDO: 'Pseudoprogressie is een beeld dat tijdelijk slechter lijkt en achteraf verbetert; RECIST benoemt de respons op basis van de SLD en nieuwe letsels.',
    }
    const opties = volgorde.map((k) => ({ tekst: RESPONS_TEKST[k], juist: k === goed, waarom: k === goed ? `${uitleg[k]} Hier: baseline ${basis} mm, nadir ${nadir} mm, nu ${nu} mm${nieuw ? ', nieuw letsel' : ''}.` : uitleg[k] }))
    return {
      vraag: `Een patiënt heeft op de baselinescan een som van de langste diameters (SLD) van ${basis} mm. Het nadir (kleinste SLD tot nu) is ${nadir} mm; op de huidige scan is de SLD ${nu} mm${nieuw ? ' en is er een nieuw letsel zichtbaar' : ', zonder nieuwe letsels'}. Wat is de respons volgens RECIST 1.1?`,
      uitleg: ['Nieuwe letsels = PD. PR = SLD ≥ 30 % kleiner dan baseline. PD = SLD > 20 % groter dan het nadir.'],
      opties, meta: { basis, nadir, nu, nieuw, goed },
    }
  },
}

const rrCbr: Generator = {
  id: 'on:gen:rr-cbr', titel: 'Response rate en clinical benefit rate', hoofdstuk: 8, sectie: 'on8-beoordeling-respons-recist-1', soort: 'reken',
  maak(rng) {
    const CR = int(0, 5, rng), PR = int(4, 25, rng), SD = int(8, 30, rng), PD = int(6, 30, rng)
    const N = CR + PR + SD + PD
    const vraagRR = rng() < 0.5
    const pct = (x: number) => `${fmt((100 * x) / N)} %`
    const rr = CR + PR, cbr = CR + PR + SD
    const goed = vraagRR ? rr : cbr
    const opties = vijf(
      { tekst: pct(goed), waarom: vraagRR ? `RR = (CR + PR) / totaal = ${rr}/${N}.` : `CBR = (CR + PR + SD) / totaal = ${cbr}/${N}.` },
      [
        { tekst: pct(vraagRR ? cbr : rr), waarom: vraagRR ? 'Dit is de CBR: SD telt wel mee bij CBR, niet bij RR.' : 'Dit is de RR: SD telt bij de CBR wel mee.' },
        { tekst: pct(PR), waarom: 'Alleen de partiële responsen; CR hoort ook bij de respons.' },
        { tekst: pct(SD + PR), waarom: 'CR vergeten en SD ten onrechte bij de respons gerekend.' },
        { tekst: pct(PD), waarom: 'Dit is het aandeel met progressie.' },
        { tekst: pct(CR), waarom: 'Alleen de complete responsen.' },
      ],
      rng,
    )
    return {
      vraag: `In een studie met ${N} evalueerbare patiënten zijn er ${CR} CR, ${PR} PR, ${SD} SD en ${PD} PD. Wat is de ${vraagRR ? 'response rate (RR)' : 'clinical benefit rate (CBR)'}?`,
      uitleg: ['RR = (CR + PR) / (CR + PR + SD + PD); CBR = (CR + PR + SD) / (CR + PR + SD + PD).'],
      opties, meta: { CR, PR, SD, PD, vraagRR, goed: (100 * goed) / N },
    }
  },
}

// ---------- screening: sensitiviteit en specificiteit ----------
const sensSpec: Generator = {
  id: 'on:gen:sens-spec', titel: 'Sensitiviteit en specificiteit uit een 2×2-tabel', hoofdstuk: 2, sectie: 'on2-wat-is-goede-screeningstest', soort: 'reken',
  maak(rng) {
    const tp = int(40, 95, rng), fn = int(5, 40, rng), fp = int(10, 80, rng), tn = int(100, 400, rng)
    const vraagSens = rng() < 0.5
    const p = (a: number, b: number) => `${fmt((100 * a) / (a + b))} %`
    const goed = vraagSens ? p(tp, fn) : p(tn, fp)
    const opties = vijf(
      { tekst: goed, waarom: vraagSens ? 'Sensitiviteit = TP / (TP + FN): het aandeel zieken dat de test vindt.' : 'Specificiteit = TN / (TN + FP): het aandeel gezonden dat de test als negatief herkent.' },
      [
        { tekst: vraagSens ? p(tn, fp) : p(tp, fn), waarom: vraagSens ? 'Dit is de specificiteit.' : 'Dit is de sensitiviteit.' },
        { tekst: p(tp, fp), waarom: 'Dit is de positief voorspellende waarde (TP / (TP + FP)).' },
        { tekst: p(tn, fn), waarom: 'Dit is de negatief voorspellende waarde (TN / (TN + FN)).' },
        { tekst: `${fmt((100 * (tp + tn)) / (tp + fn + fp + tn))} %`, waarom: 'Dit is de nauwkeurigheid (alle juiste uitkomsten op het totaal), geen van beide maten.' },
        { tekst: p(fn, tp), waarom: 'Dit is het aandeel vals-negatieven bij de zieken, niet de sensitiviteit.' },
      ],
      rng,
    )
    return {
      vraag: `Een screeningstest geeft deze resultaten (zieken volgens de gouden standaard: ${tp + fn}; gezonden: ${fp + tn}). Wat is de ${vraagSens ? 'sensitiviteit' : 'specificiteit'}?`,
      uitleg: ['Sensitiviteit = weinig vals-negatieven; specificiteit = weinig vals-positieven.'],
      visual: { soort: 'kruistabel', a: tp, b: fp, c: fn, d: tn, rijen: ['Test positief', 'Test negatief'], kolommen: ['Ziek', 'Gezond'] },
      opties, meta: { tp, fp, fn, tn, vraagSens },
    }
  },
}

const preventie: Generator = {
  id: 'on:gen:preventieniveau', titel: 'Preventieniveau classificeren', hoofdstuk: 2, sectie: 'on2-secundaire-preventie-screening', soort: 'situatie',
  maak(rng) {
    const casussen: [string, 'p' | 's'][] = [
      ['Een tienermeisje krijgt een HPV-vaccin.', 'p'], ['Een rookster stopt met roken.', 'p'], ['Een man gebruikt dagelijks zonnecrème en vermijdt de middagzon.', 'p'],
      ['Een vrouw van 40 laat een baarmoederhalsuitstrijkje nemen in het kader van de bevolkingsscreening.', 's'], ['Een vrouw van 55 laat een screeningsmammografie nemen.', 's'],
      ['Iemand krijgt dermatologisch onderzoek met de ABCD-regel om een vroeg melanoom op te sporen.', 's'], ['Een jongen krijgt voorlichting en een HPV-vaccin op school.', 'p'],
    ]
    const [tekst, goed] = pick(casussen, rng)
    const L = [
      { k: 'p', t: 'Primaire preventie', w: 'Primaire preventie = oorzakelijke factoren vermijden zodat de ziekte niet ontstaat (vaccinatie, niet roken, UV-bescherming).' },
      { k: 's', t: 'Secundaire preventie', w: 'Secundaire preventie = screening: kanker in een vroegtijdig stadium vinden.' },
      { k: 'd', t: 'Geen preventie: diagnostiek bij klachten', w: 'Dit gebeurt zonder klachten bij een gezond persoon, dus geen diagnostiek bij klachten.' },
      { k: 'b', t: 'Behandeling met curatief doel', w: 'Er is geen aangetoonde ziekte die behandeld wordt.' },
      { k: 'g', t: 'Gradering van de tumor', w: 'Gradering beschrijft de differentiatie van een bestaande tumor in het pathologieverslag.' },
    ]
    return {
      vraag: `${tekst} Welk soort preventie is dit?`,
      uitleg: ['Primaire preventie vermijdt de oorzaak; secundaire preventie (screening) vindt de ziekte vroeg.'],
      opties: L.map((x) => ({ tekst: x.t, juist: x.k === goed, waarom: x.k === goed ? x.w : x.w })),
    }
  },
}

const resectie: Generator = {
  id: 'on:gen:r-classificatie', titel: 'R0, R1 of R2 uit een verslag', hoofdstuk: 6, sectie: 'on6-snederanden-r-classificatie', soort: 'casus',
  maak(rng) {
    const orgaan = pick(['een colonresectie', 'een mastectomie', 'een pancreasresectie', 'een slokdarmresectie', 'een sarcoomresectie'], rng)
    const gevallen: [string, 'R0' | 'R1' | 'R2'][] = [
      ['Op de snederanden is geen tumor aanwezig; alle snederanden zijn vrij.', 'R0'],
      ['Onder de microscoop zijn tumorcellen aanwezig op de snederand.', 'R1'],
      ['De chirurg laat bewust macroscopisch zichtbaar tumorweefsel achter.', 'R2'],
      ['Het pathologieverslag meldt een positieve snederand met microscopisch residu.', 'R1'],
      ['Alle marges zijn tumorvrij; er is een curatieve, complete resectie.', 'R0'],
    ]
    const [tekst, goed] = pick(gevallen, rng)
    const w: Record<string, string> = { R0: 'R0 = geen residuele tumor: curatieve, complete resectie, vrije snederanden.', R1: 'R1 = microscopisch residuele tumor.', R2: 'R2 = macroscopisch residuele tumor.' }
    const opties: GenOptie[] = [
      ...(['R0', 'R1', 'R2'] as const).map((k) => ({ tekst: k, juist: k === goed, waarom: w[k] })),
      { tekst: 'pT0 (geen tumor in het stuk)', waarom: 'pT0 beschrijft de primaire tumor in het stuk, niet de resterende tumor in het wondbed.' },
      { tekst: 'M1 (metastase op afstand)', waarom: 'M1 gaat over metastasen op afstand, niet over de snederanden.' },
    ]
    return { vraag: `Na ${orgaan} luidt de bevinding: "${tekst}" Welke R-classificatie hoort hierbij?`, uitleg: [w[goed]], opties, meta: { goed } }
  },
}

const ratioGen: Generator = {
  id: 'on:gen:incidentie-mortaliteit', titel: 'Incidentie en mortaliteit interpreteren', hoofdstuk: 1, sectie: 'on1-incidentie-versus-mortaliteit-hoe', soort: 'casus',
  maak(rng) {
    const laag = rng() < 0.5
    const inc = int(40, 140, rng)
    const mort = laag ? Math.round(inc * pick([0.1, 0.15, 0.2], rng)) : Math.round(inc * pick([0.9, 0.95, 1], rng))
    const opties = vijf(
      laag
        ? { tekst: 'Relatief goed behandelbaar of traag: veel diagnoses, weinig sterfgevallen.', waarom: 'Hoge incidentie met lage mortaliteit (zoals prostaat en borst) wijst op een goed behandelbare of trage tumor.' }
        : { tekst: 'Zeer agressief: bijna iedereen die de diagnose krijgt, overlijdt eraan.', waarom: 'Mortaliteit dicht bij de incidentie (zoals pancreas) wijst op een zeer agressieve tumor.' },
      [
        laag
          ? { tekst: 'Zeer agressief: bijna iedereen die de diagnose krijgt, overlijdt eraan.', waarom: 'Dat past bij een mortaliteit die dicht bij de incidentie ligt.' }
          : { tekst: 'Relatief goed behandelbaar of traag: veel diagnoses, weinig sterfgevallen.', waarom: 'Dat past bij een lage mortaliteit ten opzichte van de incidentie.' },
        { tekst: 'Er is niets af te leiden: incidentie en mortaliteit zeggen niets over elkaar.', waarom: 'Pas de verhouding van beide vertelt hoe gevaarlijk een tumor is.' },
        { tekst: 'De prevalentie is noodzakelijk gelijk aan de incidentie.', waarom: 'Prevalentie (patiënten nu) hangt af van de overleving en is iets anders dan incidentie.' },
        { tekst: 'De mortaliteit meet het aantal patiënten dat op dit moment met de ziekte leeft.', waarom: 'Dat is de prevalentie; mortaliteit zijn overlijdens per 100.000 per jaar.' },
        { tekst: 'De incidentie is het aantal overlijdens per 100.000 per jaar.', waarom: 'Dat is de mortaliteit; incidentie zijn nieuwe diagnoses.' },
      ],
      rng,
    )
    return { vraag: `Voor een tumor is de incidentie ${inc} en de mortaliteit ${mort} per 100.000 personen per jaar. Wat besluit je?`, uitleg: ['Vergelijk incidentie en mortaliteit: pas de verhouding zegt iets over de agressiviteit.'], opties, meta: { inc, mort, laag } }
  },
}

const oncogen: Generator = {
  id: 'on:gen:oncogen-suppressor', titel: 'Oncogen of tumorsuppressor', hoofdstuk: 3, sectie: 'on3-hallmark-2-ontsnappen-aan', soort: 'mechanisme',
  maak(rng) {
    const gevallen: [string, 'onco' | 'supp'][] = [
      ['Eén gemuteerd allel volstaat om de celgroei permanent aan te zetten (het gaspedaal blijft ingedrukt).', 'onco'],
      ['Beide allelen moeten uitvallen om de rem op de celdeling te verliezen (tenzij al een defect allel geërfd is).', 'supp'],
      ['De mutatie geeft een overactief eiwit dat groeisignalen doorgeeft zonder dat er een signaal is.', 'onco'],
      ['Door een mutatie valt een rem op de celcyclus weg (verlies van functie).', 'supp'],
    ]
    const [tekst, goed] = pick(gevallen, rng)
    const w = { onco: 'Een oncogen: één gemuteerd allel is genoeg (gaspedaal).', supp: 'Een tumorsuppressorgen: valt doorgaans langs beide kanten uit (rem), tenzij je al een defect allel erft.' }
    const opties: GenOptie[] = [
      { tekst: 'Een oncogen', juist: goed === 'onco', waarom: goed === 'onco' ? w.onco : 'Een oncogen is een gaspedaal dat aanstaat; één allel volstaat.' },
      { tekst: 'Een tumorsuppressorgen', juist: goed === 'supp', waarom: goed === 'supp' ? w.supp : 'Een tumorsuppressor is een rem die langs beide kanten moet uitvallen.' },
      { tekst: 'Een faciliterend genoom-instabiliteitsgen', waarom: 'Genomische instabiliteit is een faciliterend kenmerk, geen type gen in deze tegenstelling.' },
      { tekst: 'Een passagiermutatie zonder effect', waarom: 'Het beschreven mechanisme heeft wel een effect op de celgroei.' },
      { tekst: 'Een gen dat alleen na bestraling actief wordt', waarom: 'Dat past niet bij de beschrijving.' },
    ]
    return { vraag: `Welk soort gen past bij deze beschrijving? ${tekst}`, uitleg: [w[goed]], opties, meta: { goed } }
  },
}

// ---------- figuurvragen met eigen SVG ----------
const overlevingFig: Generator = {
  id: 'on:gen:fig-overleving', titel: 'Celoverlevingscurve (figuur)', hoofdstuk: 7, sectie: 'on7-lineair-kwadratisch-model-alfa', soort: 'figuur',
  maak(rng) {
    const hoogeLinks = rng() < 0.5
    const reeksen = [{ naam: 'Curve A', ab: hoogeLinks ? 10 : 3, kleur: 0 }, { naam: 'Curve B', ab: hoogeLinks ? 3 : 10, kleur: 1 }]
    const goed = hoogeLinks ? 'Curve B' : 'Curve A'
    const opties: GenOptie[] = [
      { tekst: 'Curve A', juist: goed === 'Curve A', waarom: goed === 'Curve A' ? 'Sterk gekromd = lage α/β (± 3): laat reagerend weefsel, sterk gevoelig voor fractiegrootte.' : 'Vooral lineair = hoge α/β (± 10): weinig afbuiging.' },
      { tekst: 'Curve B', juist: goed === 'Curve B', waarom: goed === 'Curve B' ? 'Sterk gekromd = lage α/β (± 3): laat reagerend weefsel, sterk gevoelig voor fractiegrootte.' : 'Vooral lineair = hoge α/β (± 10): weinig afbuiging.' },
      { tekst: 'Beide curven hebben dezelfde α/β', waarom: 'De curven hebben een verschillende kromming.' },
      { tekst: 'Geen van beide: een lage α/β geeft een rechte lijn', waarom: 'Een lage α/β geeft juist een sterk gekromde curve.' },
      { tekst: 'Dat is niet af te lezen uit een celoverlevingscurve', waarom: 'De kromming van de curve beschrijft de α/β-ratio.' },
    ]
    return { vraag: 'Twee celoverlevingscurven (overlevende fractie in functie van de dosis, logaritmische schaal). Welke curve hoort bij een weefsel of tumor met een lage α/β-ratio (± 3)?', uitleg: ['Hoge α/β: vooral lineair, weinig afbuiging. Lage α/β: sterk gekromd.'], visual: { soort: 'overleving', reeksen, dosisMax: 10 }, opties }
  },
}

const waterfallFig: Generator = {
  id: 'on:gen:fig-waterfall', titel: 'Waterfallplot (RECIST, figuur)', hoofdstuk: 8, sectie: 'on8-beoordeling-respons-recist-1', soort: 'figuur',
  maak(rng) {
    const n = int(10, 14, rng)
    const staven = Array.from({ length: n }, () => {
      const pct = pick([-80, -60, -45, -40, -35, -10, -5, 5, 10, 15, 30, 40, 55], rng)
      return { pct: pct + int(-2, 2, rng), nieuw: rng() < 0.12 }
    }).sort((a, b) => a.pct - b.pct)
    const pr = staven.filter((s) => !s.nieuw && s.pct <= -30).length
    const opties = vijf(
      { tekst: String(pr), waarom: 'PR = afname van de SLD met minstens 30 % zonder nieuwe letsels.' },
      [pr + 1, pr + 2, Math.max(0, pr - 1), pr + 3, pr + 4, Math.max(0, pr - 2)].map((x) => ({ tekst: String(x), waarom: 'Verkeerd geteld: let op de grens van −30 % en op staven met een nieuw letsel (die zijn PD).' })),
      rng,
    )
    return { vraag: `In een waterfallplot toont elke staaf de procentuele verandering van de SLD ten opzichte van baseline voor één patiënt (stippellijnen bij −30 % en +20 %; een ster = nieuw letsel). Hoeveel van de ${n} patiënten hebben een partiële respons?`, uitleg: ['PR: SLD ≥ 30 % kleiner, zonder nieuwe letsels. Nieuwe letsels = PD, ook als de staaf diep onder de nul zakt.'], visual: { soort: 'waterfall', staven }, opties, meta: { pr } }
  },
}

/** Botsen twee getallen (zelfde afgeronde percentage), dan trekken we nieuwe getallen. */
const metHerkansing = (g: Generator): Generator => ({ ...g, maak: (rng) => { for (let i = 0; i < 50; i++) { try { return g.maak(rng) } catch { /* nieuwe getallen */ } } return g.maak(rng) } })
export const GENERATOREN: Generator[] = [eqd2Rekenen, fractieKeuze, recistGen, rrCbr, sensSpec, preventie, resectie, ratioGen, oncogen, overlevingFig, waterfallFig].map(metHerkansing)
export type { Opgave }
