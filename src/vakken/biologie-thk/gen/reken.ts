// Rekentrainer (fase 3, punt 7): summatie tegen de drempel, receptorpotentiaal, CO = SV × HF, BD = CO × R,
// weerstand en diameter, Fick en BMI. Elke uitkomst wordt hier berekend; foute opties zijn benoemde rekenfouten.
import { shuffle, type Rng } from '../../../lib/questions'
import { factor, kies, nl, opgave, type Gen, type Keuze } from './basis'

export const RUST = -70
export const DREMPEL = -55
/** De drempel bereikt (≥ −55 mV) = actiepotentiaal (H4, H5: "15 mV geeft −55 mV: de drempel wordt bereikt"). */
export const geeftAP = (mv: number) => mv >= DREMPEL
const besluit = (mv: number) => (geeftAP(mv) ? 'actiepotentiaal' : 'geen actiepotentiaal')
const tussen = (rng: Rng, a: number, b: number) => a + Math.floor(rng() * (b - a + 1))

// ---------- EPSP/IPSP-summatie (H4 › Synaptische integratie) ----------
// H4 zegt "overschrijdt", H5 "bereikt": een som van precies −55 mV zou dubbelzinnig zijn, dus die komt hier niet voor.
export function summatie(rng: Rng) {
  for (;;) {
    const e = Array.from({ length: tussen(rng, 2, 3) }, () => tussen(rng, 3, 10))
    const i = Array.from({ length: tussen(rng, 1, 2) }, () => tussen(rng, 2, 8))
    const se = e.reduce((a, b) => a + b, 0)
    const si = i.reduce((a, b) => a + b, 0)
    const uit = { e, i, v: RUST + se - si, zonderI: RUST + se, iPlus: RUST + se + si }
    if (![uit.v, uit.zonderI, uit.iPlus].includes(DREMPEL)) return uit
  }
}
const summ: Gen = {
  id: 'bt:rk:summatie', herkomst: 'reken', hoofdstuk: 'BT4', klassieker: true,
  maak: (rng) => {
    const s = summatie(rng)
    const som = `${nl(RUST)} ${s.e.map((x) => `+ ${x}`).join(' ')} ${s.i.map((x) => `− ${x}`).join(' ')} = ${nl(s.v)} mV`
    return opgave({
      id: 'bt:rk:summatie', herkomst: 'reken', hoofdstuk: 'BT4', kop: 'Synaptische integratie (summatie)', soort: 'rekenen', label: 'Rekenen · summatie',
      stam: `Rustpotentiaal −70 mV, drempel −55 mV. Tegelijk komen binnen: ${s.e.map((x) => `EPSP +${x} mV`).join(', ')} en ${s.i.map((x) => `IPSP −${x} mV`).join(', ')}. Wat is de potentiaal aan de axonheuvel, en volgt er een actiepotentiaal?`,
      uitleg: `${som}. ${geeftAP(s.v) ? 'De som overschrijdt de drempel (−55 mV): actiepotentiaal.' : 'Onder de drempel (−55 mV): geen actiepotentiaal.'} Reken het altijd uit.`,
    }, [
      { tekst: `${nl(s.v)} mV: ${besluit(s.v)}`, juist: true, waarom: som },
      { tekst: `${nl(s.v)} mV: ${geeftAP(s.v) ? 'geen actiepotentiaal' : 'actiepotentiaal'}`, juist: false, waarom: `Juiste som, verkeerd besluit: een actiepotentiaal volgt alleen als de som de drempel (−55 mV) overschrijdt.` },
      { tekst: `${nl(s.zonderI)} mV: ${besluit(s.zonderI)}`, juist: false, waarom: 'De IPSP is vergeten: IPSP’s worden van de som afgetrokken.' },
      { tekst: `${nl(s.iPlus)} mV: ${besluit(s.iPlus)}`, juist: false, waarom: 'De IPSP is opgeteld in plaats van afgetrokken.' },
    ], rng)
  },
}

// ---------- receptorpotentiaal (H5 › 5.2) ----------
const receptor: Gen = {
  id: 'bt:rk:receptor', herkomst: 'reken', hoofdstuk: 'BT5',
  maak: (rng) => {
    const r = tussen(rng, 5, 30)
    const v = RUST + r
    const ap = geeftAP(v)
    const keuzes: Keuze[] = ap
      ? [
          { tekst: `Ja: ${nl(v)} mV bereikt de drempel`, juist: true, waarom: `−70 + ${r} = ${nl(v)} mV ≥ −55 mV.` },
          { tekst: `Nee: ${nl(v)} mV blijft onder de drempel`, juist: false, waarom: `${nl(v)} mV ligt op of boven −55 mV: de drempel is bereikt.` },
          { tekst: 'Nee: de membraan wordt niet positief', juist: false, waarom: 'Het gaat om het bereiken van de drempel, niet om positief worden.' },
          { tekst: 'Ja, en de actiepotentiaal is groter omdat de prikkel sterker is', juist: false, waarom: 'Een actiepotentiaal heeft altijd dezelfde amplitude; een sterkere prikkel geeft een hogere frequentie.' },
        ]
      : [
          { tekst: `Nee: ${nl(v)} mV blijft onder de drempel`, juist: true, waarom: `−70 + ${r} = ${nl(v)} mV < −55 mV.` },
          { tekst: `Ja: ${nl(v)} mV bereikt de drempel`, juist: false, waarom: `${nl(v)} mV ligt onder −55 mV.` },
          { tekst: 'Ja: elke receptorpotentiaal geeft een kleine actiepotentiaal', juist: false, waarom: 'Een receptorpotentiaal is gradueel; pas bij de drempel ontstaat er een (volledige) actiepotentiaal.' },
          { tekst: 'Ja, maar met een kleinere amplitude omdat de prikkel zwak is', juist: false, waarom: 'Een actiepotentiaal is alles-of-niets: er is er geen, of een volledige.' },
        ]
    return opgave({
      id: 'bt:rk:receptor', herkomst: 'reken', hoofdstuk: 'BT5', kop: '5.2 Van stimulus naar actiepotentiaal', soort: 'rekenen', label: 'Rekenen · receptorpotentiaal',
      stam: `Rustpotentiaal −70 mV, drempel −55 mV. Een prikkel geeft een receptorpotentiaal van ${r} mV. Ontstaan er actiepotentialen in het sensorische neuron?`,
      uitleg: `−70 + ${r} = ${nl(v)} mV: ${ap ? 'de drempel wordt bereikt' : 'onder de drempel'}. Het gaat om het bereiken van de drempel.`,
    }, keuzes, rng)
  },
}

// ---------- cardiale output (H9 › Cardiale output) ----------
const co: Gen = {
  id: 'bt:rk:co', herkomst: 'reken', hoofdstuk: 'BT9',
  maak: (rng) => {
    const sv = tussen(rng, 12, 20) * 5
    const hf = tussen(rng, 10, 19) * 5 // 50–95/min
    const c = (sv * hf) / 1000
    if (rng() < 0.5) {
      return opgave({
        id: 'bt:rk:co', herkomst: 'reken', hoofdstuk: 'BT9', kop: 'Cardiale output', soort: 'rekenen', label: 'Rekenen · cardiale output',
        stam: `Slagvolume ${sv} mL, hartfrequentie ${hf} slagen/min. Hoe groot is de cardiale output?`,
        uitleg: `CO = SV × HF = ${sv} mL × ${hf}/min = ${sv * hf} mL/min = ${nl(c, 2)} L/min.`,
      }, [
        { tekst: `${nl(c, 2)} L/min`, juist: true, waarom: `${sv} × ${hf} = ${sv * hf} mL/min = ${nl(c, 2)} L/min.` },
        { tekst: `${nl(c * 10, 1)} L/min`, juist: false, waarom: 'Fout bij het omzetten van mL naar L (gedeeld door 100 in plaats van 1000).' },
        { tekst: `${nl(c / 10, 3)} L/min`, juist: false, waarom: 'Fout bij het omzetten van mL naar L (gedeeld door 10 000 in plaats van 1000).' },
        { tekst: `${nl(c / 60, 3)} L/min`, juist: false, waarom: 'Dat is per seconde (gedeeld door 60), niet per minuut.' },
      ], rng)
    }
    return opgave({
      id: 'bt:rk:co', herkomst: 'reken', hoofdstuk: 'BT9', kop: 'Cardiale output', soort: 'rekenen', label: 'Rekenen · cardiale output',
      stam: `De cardiale output is ${nl(c, 3)} L/min bij een hartfrequentie van ${hf} slagen/min. Hoe groot is het slagvolume?`,
      uitleg: `SV = CO / HF = ${sv * hf} mL/min / ${hf}/min = ${sv} mL.`,
    }, [
      { tekst: `${sv} mL`, juist: true, waarom: `SV = CO / HF = ${sv * hf} / ${hf} = ${sv} mL.` },
      { tekst: `${nl(sv * 10)} mL`, juist: false, waarom: 'Eenheidsfout: 1 L = 1000 mL, niet 10 000.' },
      { tekst: `${nl(sv / 10, 1)} mL`, juist: false, waarom: 'Eenheidsfout: 1 L = 1000 mL, niet 100.' },
      { tekst: `${nl(c * hf, 1)} mL`, juist: false, waarom: 'Vermenigvuldigd in plaats van gedeeld: SV = CO / HF.' },
    ], rng)
  },
}

// ---------- bloeddruk (H9 › De bloeddrukformule) ----------
const FACT = [0.5, 2, 1.5, 3] as const
const bd: Gen = {
  id: 'bt:rk:bd', herkomst: 'reken', hoofdstuk: 'BT9', klassieker: true,
  maak: (rng) => {
    for (;;) {
      const a = kies(FACT, rng)
      const b = kies(FACT, rng)
      const r = a * b
      const fout = [a / b, a + b, b / a].filter((x) => Math.abs(x - r) > 1e-9)
      const vals = [...new Set(fout.map((x) => factor(x)))].filter((t) => t !== factor(r))
      if (vals.length < 3) continue
      const reden: Record<string, string> = { [factor(a / b)]: 'Gedeeld door de weerstand: BD = CO × R, niet CO / R.', [factor(b / a)]: 'Gedeeld door de cardiale output: BD = CO × R.', [factor(a + b)]: 'De factoren opgeteld in plaats van vermenigvuldigd.' }
      return opgave({
        id: 'bt:rk:bd', herkomst: 'reken', hoofdstuk: 'BT9', kop: 'De bloeddrukformule', soort: 'rekenen', label: 'Rekenen · bloeddruk',
        stam: `De cardiale output wordt ${factor(a)} en de perifere weerstand ${factor(b)}. Met welke factor verandert de bloeddruk?`,
        uitleg: `BD = CO × R: CO ${factor(a)} en R ${factor(b)} geeft BD ${factor(r)}.`,
      }, [
        { tekst: `BD ${factor(r)}`, juist: true, waarom: `BD = CO × R: ${factor(a)} en ${factor(b)} vermenigvuldigen geeft ${factor(r)}.` },
        ...vals.slice(0, 3).map((t) => ({ tekst: `BD ${t}`, juist: false, waarom: reden[t] })),
      ], rng)
    }
  },
}

// ---------- weerstand en diameter (H9 › De bloeddrukformule) ----------
const diameter: Gen = {
  id: 'bt:rk:diameter', herkomst: 'reken', hoofdstuk: 'BT9',
  maak: (rng) => {
    const f = kies([0.5, 2] as const, rng)
    const r = 1 / f ** 4
    return opgave({
      id: 'bt:rk:diameter', herkomst: 'reken', hoofdstuk: 'BT9', kop: 'De bloeddrukformule', soort: 'rekenen', label: 'Rekenen · weerstand',
      stam: `De diameter van een bloedvat wordt ${f === 2 ? 'twee keer zo groot (vasodilatatie)' : 'gehalveerd (vasoconstrictie)'}. Hoe verandert de weerstand?`,
      uitleg: `De weerstand is omgekeerd evenredig met de diameter tot de vierde macht: R ${factor(r)}.`,
    }, [
      { tekst: `R ${factor(r)}`, juist: true, waarom: `R ∝ 1/d⁴: (${factor(f).replace('× ', '')})⁴ in de noemer geeft ${factor(r)}.` },
      { tekst: `R ${factor(1 / f)}`, juist: false, waarom: 'Alsof R omgekeerd evenredig is met de diameter zelf; het is de vierde macht.' },
      { tekst: `R ${factor(1 / f ** 2)}`, juist: false, waarom: 'Kwadraat in plaats van de vierde macht.' },
      { tekst: `R ${factor(f ** 4)}`, juist: false, waarom: 'Verkeerde richting: een grotere diameter geeft een kleinere weerstand.' },
    ], rng)
  },
}

// ---------- wet van Fick (H8 › 8.1) ----------
const FICK_F = [2, 3, 0.5, 1 / 3] as const
const verandering = (x: number) => (x > 1 ? `${factor(x).replace('× ', '')} keer zo groot` : `${factor(x).replace('× ', '')} van wat ze was`)
const fick: Gen = {
  id: 'bt:rk:fick', herkomst: 'reken', hoofdstuk: 'BT8',
  maak: (rng) => {
    for (;;) {
      const welk = kies(['A', 'Δp'] as const, rng)
      const a = kies(FICK_F, rng)
      const c = kies(FICK_F, rng)
      const r = a / c
      const kandidaten: [number, string][] = [[a * c, 'De afstand staat in de noemer: S = D·A·Δp / d.'], [c / a, 'Omgekeerd: S is recht evenredig met ' + welk + ' en omgekeerd evenredig met d.'], [a, 'De verandering van de afstand is vergeten.']]
      const fout = kandidaten.filter(([x]) => factor(x) !== factor(r))
      if (new Set(fout.map(([x]) => factor(x))).size < 3) continue
      const naam = welk === 'A' ? 'de uitwisselingsoppervlakte A' : 'het drukverschil Δp'
      return opgave({
        id: 'bt:rk:fick', herkomst: 'reken', hoofdstuk: 'BT8', kop: '8.1 Principes van gasuitwisseling', soort: 'rekenen', label: 'Rekenen · wet van Fick',
        stam: `Volgens de wet van Fick (S = D·A·Δp / d): ${naam} wordt ${verandering(a)} en de diffusieafstand d wordt ${verandering(c)}. Hoe verandert de diffusiesnelheid S?`,
        uitleg: `S is recht evenredig met ${welk} en omgekeerd evenredig met d: S ${factor(a)} / ${factor(c).replace('× ', '')} = S ${factor(r)}.`,
      }, [
        { tekst: `S ${factor(r)}`, juist: true, waarom: `${factor(a)} voor ${welk}, gedeeld door ${factor(c).replace('× ', '')} voor d.` },
        ...shuffle(fout, rng).slice(0, 3).map(([x, w]) => ({ tekst: `S ${factor(x)}`, juist: false, waarom: w })),
      ], rng)
    }
  },
}

// ---------- BMI (H11 › 11.9) ----------
export const BMI_KLASSEN = [
  { naam: 'Ondergewicht', bereik: '< 18,5', past: (b: number) => b < 18.5 },
  { naam: 'Normaal gewicht', bereik: '18,5–24,9', past: (b: number) => b >= 18.5 && b < 25 },
  { naam: 'Overgewicht', bereik: '25–29,9', past: (b: number) => b >= 25 && b < 30 },
  { naam: 'Obesitas', bereik: '≥ 30', past: (b: number) => b >= 30 },
]
export const bmiVan = (kg: number, cm: number) => Math.round((kg / (cm / 100) ** 2) * 10) / 10
const bmi: Gen = {
  id: 'bt:rk:bmi', herkomst: 'reken', hoofdstuk: 'BT11',
  maak: (rng) => {
    const cm = tussen(rng, 150, 200)
    const kg = tussen(rng, 42, 130)
    const b = bmiVan(kg, cm)
    const som = `BMI = ${kg} / ${nl(cm / 100, 2)}² = ${nl(b, 1)}`
    return opgave({
      id: 'bt:rk:bmi', herkomst: 'reken', hoofdstuk: 'BT11', kop: '11.9 Voedselenergie en essentiële voedingsstoffen', soort: 'rekenen', label: 'Rekenen · BMI',
      stam: `Iemand weegt ${kg} kg en is ${nl(cm / 100, 2)} m groot. In welke klasse valt de BMI?`,
      uitleg: `${som}. BMI = gewicht (kg) / lengte (m)².`,
    }, BMI_KLASSEN.map((k) => ({ tekst: k.naam, juist: k.past(b), waarom: `${k.naam}: BMI ${k.bereik}. Hier: ${som}.` })), rng, false)
  },
}

export const REKEN: Gen[] = [summ, receptor, co, bd, diameter, fick, bmi]
