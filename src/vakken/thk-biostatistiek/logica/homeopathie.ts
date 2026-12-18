// De homeopathietest (H4, Verbeke): "ontwerp het experiment". De simulatie gaat uit van wat H4 zegt: homeopathie heeft
// GEEN effect. Wat er toch als effect uitkomt, komt uit een ontbrekend ingrediënt (natuurlijke verbetering en
// placebo-effect zonder controlegroep, ongelijke groepen zonder randomisatie, verwachting zonder blindering) of uit
// toeval. Alleen ingrediënten die H4 noemt; "vooraf vastgelegde hypothese" staat niet in H4 en is weggelaten.
// De getallen van de simulatie (kansen op verbetering) zijn eigen keuzes ter illustratie, geen leerstof.
import { maakRng, seedVan } from './basis'

export type Blindering = 'geen' | 'enkel' | 'dubbel'
export type Ontwerp = { controle: boolean; randomisatie: boolean; blindering: Blindering; uitkomst: 'subjectief' | 'objectief'; herhaling: boolean }
export const GOED: Ontwerp = { controle: true, randomisatie: true, blindering: 'dubbel', uitkomst: 'objectief', herhaling: true }
export const SLECHT: Ontwerp = { controle: false, randomisatie: false, blindering: 'geen', uitkomst: 'subjectief', herhaling: false }

/** aantal patiënten per groep (zoals de 20 + 20 buisjes van de finale test) */
export const PER_GROEP = 20
// kansen ter illustratie (geen leerstof)
const NATUURLIJK = 0.4 // vanzelf beter (natuurlijke verbetering)
const PLACEBO = 0.15 // erbij voor wie denkt een middel te krijgen
const SELECTIE = 0.15 // arts kiest: wie er beter aan toe is, krijgt homeopathie
const VERWACHTING = { subjectief: 0.15, objectief: 0.02 } // beoordelaar die weet wie wat kreeg

/** Kans op "verbeterd" per groep volgens het ontwerp (homeopathie zelf voegt niets toe). */
export function kansen(o: Ontwerp) {
  const arts = o.blindering !== 'dubbel' // in "enkel" is alleen de patiënt geblindeerd
  const patient = o.blindering !== 'geen'
  let behandeld = NATUURLIJK + PLACEBO
  let controle = NATUURLIJK + (patient ? PLACEBO : 0) // wie weet dat hij placebo krijgt, heeft geen placebo-effect
  if (!o.randomisatie) {
    behandeld += SELECTIE
    controle -= SELECTIE / 2
  }
  if (arts) behandeld += VERWACHTING[o.uitkomst]
  return { behandeld: Math.min(0.95, behandeld), controle: o.controle ? Math.max(0.05, controle) : null }
}
/** De ingebouwde vertekening in procentpunten (0 bij een goed ontwerp). */
export const vertekening = (o: Ontwerp) => {
  const k = kansen(o)
  return k.controle === null ? null : k.behandeld - k.controle
}

const lnFac: number[] = [0]
for (let i = 1; i <= 400; i++) lnFac[i] = lnFac[i - 1] + Math.log(i)
const lnC = (n: number, k: number) => lnFac[n] - lnFac[k] - lnFac[n - k]
/** Eenzijdige Fisher-toets: kans op a of meer "verbeterd" in groep 1 als er geen verschil is (randtotalen vast).
 *  Zelfde redenering als H4 › Hoe lees je het resultaat?: "11 of meer van de 20 juist" → 37 %. */
export function fisherEenzijdig(a: number, b: number, c: number, d: number): number {
  const r1 = a + b
  const k = a + c
  const N = a + b + c + d
  let p = 0
  for (let x = a; x <= Math.min(r1, k); x++) if (k - x <= N - r1) p += Math.exp(lnC(r1, x) + lnC(N - r1, k - x) - lnC(N, k))
  return Math.min(1, p)
}

export type Resultaat = { behandeldBeter: number; controleBeter: number | null; p: number | null }
function voerEenUit(o: Ontwerp, rng: () => number): Resultaat {
  const k = kansen(o)
  const tel = (p: number) => Array.from({ length: PER_GROEP }, () => rng() < p).filter(Boolean).length
  const behandeldBeter = tel(k.behandeld)
  if (k.controle === null) return { behandeldBeter, controleBeter: null, p: null }
  const controleBeter = tel(k.controle)
  return { behandeldBeter, controleBeter, p: fisherEenzijdig(behandeldBeter, PER_GROEP - behandeldBeter, controleBeter, PER_GROEP - controleBeter) }
}

export const seedVoor = (o: Ontwerp, poging: number) => seedVan(`${JSON.stringify(o)}#${poging}`)
/** Voer het experiment uit (deterministisch: zelfde ontwerp en poging = zelfde uitkomst). Met herhaling: twee
 *  onafhankelijke uitvoeringen (zoals de twee labo's van de finale test). */
export function voerUit(o: Ontwerp, poging: number): Resultaat[] {
  const rng = maakRng(seedVoor(o, poging))
  return Array.from({ length: o.herhaling ? 2 : 1 }, () => voerEenUit(o, rng))
}

export type Probleem = { ingredient: string; wat: string; citaat: string; sectie: string; kop: string }
/** Per ontbrekend ingrediënt wat er misloopt, met een letterlijk citaat uit H4 (getest in logica.test.ts). */
export function problemen(o: Ontwerp): Probleem[] {
  const uit: Probleem[] = []
  if (!o.controle)
    uit.push({
      ingredient: 'Geen controlegroep',
      wat: 'Je ziet alleen hoeveel behandelde patiënten verbeteren. Natuurlijke verbetering en het placebo-effect lijken dan een effect van homeopathie, zoals bij de paarden van de dierenarts.',
      citaat: 'je moet aantonen dat je behandeling het beter doet dan niets doen',
      sectie: 'tbs4-controlegroep-placebo-effect',
      kop: 'De controlegroep en het placebo-effect',
    })
  if (o.controle && !o.randomisatie)
    uit.push({
      ingredient: 'Geen randomisatie',
      wat: 'De arts kiest zelf wie homeopathie krijgt en geeft ze aan wie er beter aan toe is. De groepen zijn niet gelijk: het verschil komt van de patiënten, niet van het middel.',
      citaat: 'dan weet je achteraf niet of een verschil aan de behandeling of aan het geslacht of de leeftijd ligt',
      sectie: 'tbs4-randomisatie',
      kop: 'Randomisatie',
    })
  if (o.controle && o.blindering === 'geen')
    uit.push({
      ingredient: 'Patiënt niet geblindeerd',
      wat: 'Wie weet dat hij placebo krijgt, heeft geen placebo-effect en rapporteert zijn klachten anders. De controlegroep doet het daardoor slechter.',
      citaat: 'wie weet dat hij placebo kreeg, interpreteert zijn gevoel anders',
      sectie: 'tbs4-blindering',
      kop: 'Blindering',
    })
  if (o.blindering !== 'dubbel')
    uit.push({
      ingredient: o.blindering === 'enkel' ? 'Arts niet geblindeerd (enkelblind)' : 'Arts niet geblindeerd',
      wat: 'Wie de uitkomst beoordeelt en weet wie homeopathie kreeg, ziet daar sneller verbetering, vaak onbewust.',
      citaat: 'wie gelooft in behandeling A, ziet sneller verbetering bij patiënten die A kregen',
      sectie: 'tbs4-blindering',
      kop: 'Blindering',
    })
  if (o.blindering !== 'dubbel' && o.uitkomst === 'subjectief')
    uit.push({
      ingredient: 'Subjectieve uitkomst zonder volledige blindering',
      wat: 'Hoe subjectiever de uitkomst, hoe groter het verwachtingseffect.',
      citaat: 'Blindering is des te belangrijker hoe subjectiever de uitkomst',
      sectie: 'tbs4-blindering',
      kop: 'Blindering',
    })
  if (!o.herhaling)
    uit.push({
      ingredient: 'Geen herhaling',
      wat: 'Eén uitvoering kan net de uitzonderlijke zijn. In de finale test maten twee labo\'s dezelfde stalen, en zelfs die gaven niet hetzelfde.',
      citaat: 'Overinterpreteer een experiment dus nooit.',
      sectie: 'tbs4-finale-test-blindering-praktijk',
      kop: 'De finale test: blindering in de praktijk',
    })
  return uit
}

/** Interpretatie zoals H4 › Hoe lees je het resultaat?: p klein → H₀ verwerpen; p groot → geen evidentie. */
export function lees(p: number): { klein: boolean; tekst: string } {
  return p < 0.05
    ? { klein: true, tekst: 'De kans op dit resultaat als homeopathie = placebo is klein: je verwerpt de nulhypothese en gelooft in een effect. Sterke evidentie, maar geen bewijs.' }
    : { klein: false, tekst: 'Dit resultaat kan perfect toeval zijn: er is geen evidentie dat er een verschil is. Dat is iets anders dan "bewezen dat er geen verschil is".' }
}
