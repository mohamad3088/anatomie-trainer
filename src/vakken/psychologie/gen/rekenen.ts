// Rekenvragen: therapietrouw, placebo-groepen, hartslag, DALY. Alle uitkomsten worden berekend.
import type { Rng } from '../../../lib/questions'
import { geheel, husselen, kies, metNamen, nl, opgave } from '../basis'
import type { Generator, Opgave, PsyVisual } from '../types'

/** Drie verschillende foute getallen, eerst de typische vergissingen. */
function getallen(juist: number, kandidaten: [number, string][], toon: (x: number) => string, rng: Rng): [string, string][] {
  const uit: [string, string][] = []
  const gezien = new Set([toon(juist)])
  const voeg = (x: number, waarom: string) => {
    const t = toon(x)
    if (x >= 0 && !gezien.has(t) && uit.length < 3) {
      gezien.add(t)
      uit.push([t, waarom])
    }
  }
  for (const [x, w] of husselen(rng, kandidaten)) voeg(x, w)
  for (let d = 1; uit.length < 3; d++) {
    voeg(juist + d * 3, 'Rekenfout: dit volgt niet uit de gegevens.')
    voeg(juist - d * 4, 'Rekenfout: dit volgt niet uit de gegevens.')
  }
  return uit
}

// ---------- therapietrouw ----------

export type Schema = { dagen: number; perDag: 1 | 2; gemist: number; verkeerd: number }
export const compliance = (s: Schema) => {
  const voorgeschreven = s.dagen * s.perDag
  const genomen = voorgeschreven - s.gemist
  const opTijd = genomen - s.verkeerd
  return { voorgeschreven, genomen, opTijd, dfc: (genomen / voorgeschreven) * 100, dic: (opTijd / voorgeschreven) * 100 }
}
const pct = (x: number) => `${Math.round(x)}%`

const MIDDELEN = ['een bloeddrukverlager', 'een cholesterolverlager', 'een antidepressivum', 'een antibioticum', 'een schildklierhormoon', 'een onderhoudspuffer', 'een anti-epilepticum', 'een bloedverdunner', 'een middel tegen botontkalking', 'een ijzersupplement']
const VENSTERS = [
  { tekst: 'tussen 18 en 21 uur', van: 18, tot: 21 },
  { tekst: 'tussen 7 en 9 uur', van: 7, tot: 9 },
  { tekst: 'tussen 12 en 14 uur', van: 12, tot: 14 },
  { tekst: 'tussen 21 en 23 uur', van: 21, tot: 23 },
]

function maakSchema(rng: Rng, kort: boolean): Schema {
  const dagen = kort ? kies(rng, [7, 10, 14]) : kies(rng, [20, 28, 30, 50, 60, 90, 100])
  const perDag: 1 | 2 = !kort && rng() < 0.25 ? 2 : 1
  const totaal = dagen * perDag
  const goedeDfc = rng() < 0.6
  const gemist = goedeDfc ? geheel(rng, 0, Math.floor(totaal * 0.07)) : geheel(rng, Math.ceil(totaal * 0.25), Math.floor(totaal * 0.45))
  const verkeerd = geheel(rng, Math.ceil(totaal * 0.2), Math.floor((totaal - gemist) * 0.7))
  return { dagen, perDag, gemist, verkeerd }
}

function innames(rng: Rng, s: Schema, van: number, tot: number) {
  const soort = husselen(rng, [...Array<string>(s.gemist).fill('gemist'), ...Array<string>(s.verkeerd).fill('verkeerd'), ...Array<string>(s.dagen - s.gemist - s.verkeerd).fill('goed')])
  return soort.map((x, i) => {
    const binnen = geheel(rng, van, tot - 1) + kies(rng, [0, 0.25, 0.5, 0.75])
    let buiten = (tot + geheel(rng, 1, 10)) % 24
    if (buiten >= van && buiten <= tot) buiten = (van + 20) % 24
    return { naam: `dag ${i + 1}`, uren: x === 'gemist' ? [] : [x === 'goed' ? binnen : buiten] }
  })
}

function therapietrouw(rng: Rng): Opgave {
  const kort = rng() < 0.4
  const s = maakSchema(rng, kort)
  const c = compliance(s)
  const middel = kies(rng, MIDDELEN)
  const v = kies(rng, VENSTERS)
  const rooster = s.perDag === 1 ? `1 keer per dag ${v.tekst}` : '2 keer per dag, telkens op een vast uur (8 en 20 uur)'
  const opdracht = metNamen(rng, `{m} moet ${s.dagen} dagen lang ${middel} nemen, ${rooster}.`)
  const verslag = kort
    ? 'De figuur toont de werkelijke innames (groene band = het afgesproken tijdvenster).'
    : `Achteraf blijkt: ${s.gemist} ${s.gemist === 1 ? 'dosis niet genomen' : 'doses niet genomen'}, ${s.verkeerd} doses op een verkeerd tijdstip en de rest zoals afgesproken.`
  const visual = kort ? ({ soort: 'innames', dagen: innames(rng, s, v.van, v.tot), venster: [v.van, v.tot] as [number, number], bijschrift: `Afgesproken: ${v.tekst}` } as const) : undefined
  const uitleg = [
    `Dose-frequency compliance = genomen doses / voorgeschreven = ${c.genomen}/${c.voorgeschreven} = ${pct(c.dfc)}.`,
    `Dose-interval compliance (strenger) = doses op het juiste tijdstip / voorgeschreven = ${c.opTijd}/${c.voorgeschreven} = ${pct(c.dic)}.`,
  ]
  const vraagSoort = kies(rng, ['dfc', 'dic', 'stelling'] as const)

  if (vraagSoort === 'stelling') {
    const goed = c.dfc >= 90
    const juist = goed ? 'Volgens dose-frequency compliance is de therapietrouw goed.' : 'Volgens dose-frequency compliance is er duidelijk partiële therapietrouw.'
    return opgave(
      'rekenen',
      `${opdracht} ${verslag}\n\nWelke stelling is correct?`,
      juist,
      [...uitleg, 'Vanaf ongeveer 90% (soms 80%) spreekt men van goede therapietrouw.'],
      [
        [goed ? 'Volgens dose-frequency compliance is er duidelijk partiële therapietrouw.' : 'Volgens dose-frequency compliance is de therapietrouw goed.', `De dose-frequency compliance is ${pct(c.dfc)}.`],
        [`De dose-frequency compliance is ${pct(c.dic)}.`, `${pct(c.dic)} is de dose-interval compliance.`],
        ['De dose-frequency compliance is hier lager dan de dose-interval compliance.', 'Dat kan nooit: dose-interval telt alleen een deel van de genomen doses.'],
      ],
      { visual },
    )
  }

  const juist = vraagSoort === 'dfc' ? c.dfc : c.dic
  const naam = vraagSoort === 'dfc' ? 'dose-frequency compliance' : 'dose-interval compliance'
  return opgave(
    'rekenen',
    `${opdracht} ${verslag}\n\nHoe groot is de ${naam}?`,
    pct(juist),
    uitleg,
    getallen(
      juist,
      [
        [vraagSoort === 'dfc' ? c.dic : c.dfc, `Dat is de ${vraagSoort === 'dfc' ? 'dose-interval' : 'dose-frequency'} compliance.`],
        [(s.gemist / c.voorgeschreven) * 100, 'Dat is het percentage gemiste doses.'],
        [(s.verkeerd / c.voorgeschreven) * 100, 'Dat is het percentage doses op het verkeerde tijdstip.'],
        [100 - (s.verkeerd / c.voorgeschreven) * 100, 'Hier zijn de gemiste doses vergeten.'],
        [(c.opTijd / c.genomen) * 100, 'Gedeeld door de genomen in plaats van door de voorgeschreven doses.'],
      ],
      pct,
      rng,
    ),
    { visual },
  )
}

// ---------- placebo-groepen ----------

export type Studie = { start: number; eind: number[]; richting: 1 | -1; namen: string[] }
/** Verbetering per arm, positief = beter. */
export const verbetering = (s: Studie) => s.eind.map((e) => (s.start - e) * s.richting)

const AANDOENINGEN = ['een opstoot van een inflammatoire darmziekte', 'chronische lage rugpijn', 'migraine', 'slapeloosheid', 'prikkelbaredarmsyndroom', 'een depressieve episode', 'angstklachten', 'kankergerelateerde vermoeidheid', 'artrosepijn', 'allergische klachten']

function maakStudie(rng: Rng, armen: 3 | 4): Studie {
  const richting: 1 | -1 = rng() < 0.8 ? 1 : -1
  for (;;) {
    const stappen = Array.from({ length: armen }, () => geheel(rng, 1, 7))
    const som = stappen.reduce((a, b) => a + b, 0)
    const start = richting === 1 ? som + geheel(rng, 1, 14) : geheel(rng, 8, 30)
    let totaal = 0
    const eind = stappen.map((d) => start - richting * (totaal += d))
    if (new Set(stappen).size >= 3) return { start, eind, richting, namen: armen === 3 ? ['Wachtlijst', 'Placebo', 'Actief product'] : ['Wachtlijst', 'Opvolggroep', 'Placebo', 'Actief product'] }
  }
}

function placebo(rng: Rng): Opgave {
  const armen = kies(rng, [3, 4] as const)
  const s = maakStudie(rng, armen)
  const v = verbetering(s)
  const [wl, p, d] = [v[0], v[v.length - 2], v[v.length - 1]]
  const fu = armen === 4 ? v[1] : null
  type Comp = { naam: string; waarde: number; hoe: string }
  const comps: Comp[] = [
    { naam: 'het intrinsiek farmacologisch effect', waarde: d - p, hoe: 'actief − placebo' },
    { naam: 'de placebo-respons (placebo-effect in brede zin)', waarde: p, hoe: 'de volledige verbetering in de placebogroep' },
    { naam: 'de respons op de actieve behandeling', waarde: d, hoe: 'de volledige verbetering in de actieve groep' },
    { naam: 'het deel door tijd, regressie, Hawthorne en co-interventie', waarde: wl, hoe: 'de verbetering op de wachtlijst' },
    ...(fu === null
      ? [{ naam: 'context, interactie, hoop en verwachting samen', waarde: p - wl, hoe: 'placebo − wachtlijst' }]
      : [
          { naam: 'het effect van context- en interactievariabelen', waarde: fu - wl, hoe: 'opvolggroep − wachtlijst' },
          { naam: 'het effect van hoop en verwachting (placebo in enge zin)', waarde: p - fu, hoe: 'placebo − opvolggroep' },
        ]),
  ]
  const doel = kies(rng, comps)
  const schaal = s.richting === 1 ? 'symptoomscore (hoger = meer klachten)' : 'functiescore (hoger = beter functioneren)'
  const visual: PsyVisual =
    rng() < 0.5
      ? { soort: 'tabel', rijen: [['Groep', 'Start', 'Einde'], ...s.namen.map((n, i) => [n, String(s.start), String(s.eind[i])])] }
      : { soort: 'staven', yLabel: `Score op het einde (start overal ${s.start})`, groepen: s.namen.map((n, i) => ({ naam: n, waarde: s.eind[i] })) }
  const toon = (x: number) => `${x} ${x === 1 ? 'punt' : 'punten'}`
  const fouten: [number, string][] = [
    ...comps.filter((c) => c !== doel).map((c): [number, string] => [c.waarde, `Dat is ${c.naam} (${c.hoe}).`]),
    ...s.eind.map((e): [number, string] => [e, 'Dat is een eindscore, geen verschil.']),
  ]
  return opgave(
    'rekenen',
    `Een fictieve gerandomiseerde studie bij ${kies(rng, AANDOENINGEN)}. Alle groepen starten gemiddeld op ${s.start}; de uitkomst is een ${schaal}.\n\nHoe groot is ${doel.naam}?`,
    toon(doel.waarde),
    [`${doel.naam[0].toUpperCase()}${doel.naam.slice(1)} = ${doel.hoe} = ${doel.waarde}.`, `Verbetering per groep: ${s.namen.map((n, i) => `${n.toLowerCase()} ${v[i]}`).join(', ')}. Trek opeenvolgende groepen van elkaar af.`],
    getallen(doel.waarde, fouten, toon, rng),
    { visual },
  )
}

// ---------- hartslag ----------

function hartslag(rng: Rng): Opgave {
  const hr = kies(rng, [40, 48, 50, 60, 64, 75, 80, 96, 100, 120, 125, 150])
  const ibi = 60 / hr
  const wie = metNamen(rng, kies(rng, ['{v} in rust', '{m} tijdens een mondeling examen', 'marathonloopster {v} bij het ontwaken', '{m} net na het traplopen', 'proefpersoon {v} in het stresslabo']))
  if (rng() < 0.5)
    return opgave(
      'rekenen',
      `Bij ${wie} is de gemiddelde tijd tussen twee R-pieken ${nl(ibi * 1000)} ms. Wat is de hartslag?`,
      `${hr} slagen per minuut`,
      [`Hartslag = 60 / hartperiode in seconden = 60 / ${nl(ibi, 3)} ≈ ${hr} bpm.`],
      getallen(hr, [[Math.round(ibi * 100), 'De interbeatinterval omrekenen is delen: 60 / IBI.'], [Math.round(hr / 2), 'Een factor twee fout.'], [Math.round(60 * ibi), 'Vermenigvuldigd in plaats van gedeeld.'], [hr + 15, 'Rekenfout.']], (x) => `${x} slagen per minuut`, rng),
    )
  const ms = Math.round(ibi * 1000)
  return opgave(
    'rekenen',
    `${wie[0].toUpperCase()}${wie.slice(1)} heeft een hartslag van ${hr} slagen per minuut. Hoe lang is gemiddeld de interbeatinterval?`,
    `${ms} ms`,
    [`IBI = 60 / hartslag = 60 / ${hr} s ≈ ${ms} ms.`],
    getallen(ms, [[hr * 10, 'De IBI is 60/HR, niet evenredig met HR.'], [ms * 2, 'Een factor twee fout.'], [Math.round(ms / 2), 'Een factor twee fout.'], [1000 - hr, 'Geen geldige berekening.']], (x) => `${x} ms`, rng),
  )
}

// ---------- DALY ----------

function daly(rng: Rng): Opgave {
  const referentie = kies(rng, [80, 82, 84, 86])
  const dood = geheel(rng, 45, 74)
  const beperking = geheel(rng, 3, 15)
  const yll = referentie - dood
  const aandoening = kies(rng, ['een hartziekte', 'COPD', 'diabetes met complicaties', 'kanker', 'een beroerte'])
  const som = yll + beperking
  const toon = (x: number) => `${x} jaar`
  return opgave(
    'rekenen',
    metNamen(rng, `Vereenvoudigd voorbeeld (zonder wegingsfactor): {m} leeft ${beperking} jaar met beperkingen door ${aandoening} en overlijdt eraan op ${dood} jaar. De referentielevensverwachting is ${referentie} jaar.\n\nHoeveel verloren gezonde levensjaren (DALY) telt dit?`),
    toon(som),
    [`DALY = YLL + YLD = (${referentie} − ${dood}) + ${beperking} = ${som}.`],
    getallen(som, [[yll, 'Alleen de jaren door vroege sterfte (YLL).'], [beperking, 'Alleen de jaren met beperking (YLD).'], [Math.abs(yll - beperking), 'Afgetrokken in plaats van opgeteld.'], [dood, 'Dat is de leeftijd bij overlijden.']], toon, rng),
  )
}

export const REKENEN: Generator[] = [
  { id: 'ps:gen:therapietrouw', titel: 'Therapietrouw berekenen', hoofdstuk: 10, type: 'rekenen', sectie: 'ps10-therapietrouw', klassieker: 'therapietrouw', maak: therapietrouw },
  { id: 'ps:gen:placebogroepen', titel: 'Placebo-groepen berekenen', hoofdstuk: 10, type: 'rekenen', sectie: 'ps10-placebo-effecten-medische-behandelingen', klassieker: 'placebo', maak: placebo },
  { id: 'ps:gen:hartslag', titel: 'Hartslag en interbeatinterval', hoofdstuk: 8, type: 'rekenen', sectie: 'ps8-a3-fysiologie-stress', maak: hartslag },
  { id: 'ps:gen:daly', titel: 'DALY', hoofdstuk: 6, type: 'rekenen', sectie: 'ps6-a-sociale-gedragsdeterminanten-gezondheid', klassieker: 'daly', maak: daly },
]
