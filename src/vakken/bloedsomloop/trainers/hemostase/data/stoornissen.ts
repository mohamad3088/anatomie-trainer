// Waarheidstabel van de stoornissen (H15–H16): waar in de cascade, tromboseneiging of bloedingsneiging, en welke
// test verlengt. De test wordt afgeleid uit de knoop en TEST_MEET (cascade.ts), behalve waar de samenvatting een
// test noemt die niet uit de factoren volgt (cirrose: PT/INR; plaatjes: het aantal). `null` = niet gevraagd.
import { TEST_MEET } from './cascade'

export type Neiging = 'bloeding' | 'trombose'
export type Test = 'PT/INR' | 'aPTT' | 'beide' | 'geen van beide'

export type Stoornis = {
  id: string
  naam: string
  /** wat er mis is, kort */
  wat: string
  /** knoop in de cascade (aanklikvraag "waar zit het defect / welke factor ontbreekt") */
  knoop: string | null
  /** knopen die oplichten in de leermodus */
  treft: string[]
  neiging: Neiging | null
  /** waarom (voor de uitleg) */
  reden: string
  /** erfelijk (genetische aandoening) of verworven */
  erfelijk: boolean
  /** mag de test uit de knoop afgeleid worden? (false = niet vragen) */
  testVragen: boolean
  /** vaste test uit de samenvatting (anders afgeleid uit de knoop) */
  testVast?: Test
  sectie: string
}

const ANTI = 'bl16-de-natuurlijke-antistolling'
const AMPL = 'bl16-amplificatie'

export const STOORNISSEN: Stoornis[] = [
  { id: 'hemofilie-a', naam: 'Hemofilie A', wat: 'tekort aan factor VIII', knoop: 'viii', treft: ['viii', 'ix'], neiging: 'bloeding', erfelijk: true, testVragen: true, sectie: AMPL,
    reden: 'Hemofilie A is een tekort aan factor VIII (cofactor van IXa in de intrinsieke pathway): een ernstige bloedingsziekte, nooit trombose.' },
  { id: 'hemofilie-b', naam: 'Hemofilie B', wat: 'tekort aan factor IX', knoop: 'ix', treft: ['ix'], neiging: 'bloeding', erfelijk: true, testVragen: true, sectie: AMPL,
    reden: 'Hemofilie B is een tekort aan factor IX (intrinsieke pathway): een ernstige bloedingsziekte.' },
  { id: 'hemofilie-c', naam: 'Hemofilie C', wat: 'genetisch tekort aan factor XI', knoop: 'xi', treft: ['xi'], neiging: null, erfelijk: true, testVragen: true, sectie: 'bl16-nieuwe-ontwikkelingen-factor-xi-remmers',
    reden: 'Hemofilie C is een genetisch tekort aan factor XI: weinig spontane bloedingen, want de respons op een wonde (extrinsiek + gemeenschappelijk) blijft intact.' },
  { id: 'von-willebrand', naam: 'Ziekte van von Willebrand', wat: 'tekort aan of slecht werkende von Willebrandfactor', knoop: 'vwf', treft: ['vwf', 'plaatjes'], neiging: 'bloeding', erfelijk: true, testVragen: false, sectie: 'bl16-2-adhesie-von-willebrandfactor',
    reden: 'De ziekte van von Willebrand (vWF-tekort: geen adhesie van de plaatjes) is de frequentste erfelijke bloedingsziekte.' },
  { id: 'factor-v-leiden', naam: 'Factor V Leiden', wat: 'gemuteerde factor V die niet door aPC afgebroken kan worden (aPC-resistentie)', knoop: 'va', treft: ['va', 'pc'], neiging: 'trombose', erfelijk: true, testVragen: false, sectie: ANTI,
    reden: 'Factor V Leiden is aPC-resistent: de rem van het proteïne C-systeem werkt niet op Va. Het is de frequentste erfelijke risicofactor voor trombose.' },
  { id: 'proteine-c', naam: 'Proteïne C-tekort', wat: 'tekort aan proteïne C', knoop: 'pc', treft: ['pc', 'va', 'viii'], neiging: 'trombose', erfelijk: true, testVragen: false, sectie: ANTI,
    reden: 'Zonder (genoeg) proteïne C worden Va en VIIIa niet geïnactiveerd: verhoogde tromboseneiging.' },
  { id: 'proteine-s', naam: 'Proteïne S-tekort', wat: 'tekort aan proteïne S (cofactor van aPC)', knoop: 'pc', treft: ['pc', 'va', 'viii'], neiging: 'trombose', erfelijk: true, testVragen: false, sectie: ANTI,
    reden: 'Proteïne S is de cofactor van geactiveerd proteïne C: een tekort geeft een verhoogde tromboseneiging.' },
  { id: 'antitrombine', naam: 'Antitrombinetekort', wat: 'tekort aan antitrombine', knoop: 'at', treft: ['at', 'x', 'ii'], neiging: 'trombose', erfelijk: true, testVragen: false, sectie: ANTI,
    reden: 'Antitrombine neutraliseert vooral Xa en trombine: een tekort verhoogt het tromboserisico.' },
  { id: 'trombocytopenie', naam: 'Trombocytopenie', wat: 'te weinig bloedplaatjes', knoop: 'plaatjes', treft: ['plaatjes', 'plug'], neiging: 'bloeding', erfelijk: false, testVragen: false, sectie: 'bl15-pathologie-van-de-trombocyt',
    reden: 'Te weinig bloedplaatjes (trombocytopenie) geeft een verhoogd bloedingsrisico.' },
  { id: 'trombocytose', naam: 'Trombocytose', wat: 'te veel bloedplaatjes', knoop: 'plaatjes', treft: ['plaatjes', 'plug'], neiging: 'trombose', erfelijk: false, testVragen: false, sectie: 'bl15-pathologie-van-de-trombocyt',
    reden: 'Te veel bloedplaatjes (trombocytose, bv. bij myeloproliferatieve aandoeningen) geeft een verhoogd tromboserisico.' },
  { id: 'cirrose', naam: 'Levercirrose', wat: 'de lever maakt minder stollingsfactoren (o.a. protrombine)', knoop: null, treft: ['ii', 'tf', 'x', 'va', 'fibrine'], neiging: 'bloeding', erfelijk: false, testVragen: true, testVast: 'PT/INR', sectie: 'bl16-de-stolling-meten',
    reden: 'Bij cirrose maakt de lever minder stollingsfactoren: de stolling is verlaagd en de PT/INR verlengd (de PT meet ook de ernst van cirrose).' },
  { id: 'endotheel', naam: 'Endotheeldysfunctie', wat: 'minder NO en prostacycline door cardiovasculaire risicofactoren', knoop: null, treft: ['plaatjes', 'cox', 'p2y12'], neiging: 'trombose', erfelijk: false, testVragen: false, sectie: 'bl16-1-gezond-endotheel-houdt-de-plaatjes-rustig',
    reden: 'Risicofactoren (hypertensie, roken, hypercholesterolemie, diabetes) geven endotheeldysfunctie: minder NO en prostacycline en dus een hoger tromboserisico.' },
]

export const STOORNIS: Record<string, Stoornis> = Object.fromEntries(STOORNISSEN.map((s) => [s.id, s]))

/** Welke test verlengt bij een tekort in deze knoop? Afgeleid uit wat PT en aPTT meten. */
export function testVoorKnoop(knoop: string): Test {
  const pt = (TEST_MEET.PT as readonly string[]).includes(knoop)
  const aptt = (TEST_MEET.aPTT as readonly string[]).includes(knoop)
  return pt && aptt ? 'beide' : pt ? 'PT/INR' : aptt ? 'aPTT' : 'geen van beide'
}

export function testVoorStoornis(s: Stoornis): Test {
  if (s.testVast) return s.testVast
  if (!s.knoop) throw new Error(`stoornis ${s.id} heeft geen knoop en geen vaste test`)
  return testVoorKnoop(s.knoop)
}

/** Hypothetische tekorten van één factor (redeneren uit de tabel van de labotesten). */
export const FACTOR_TEKORTEN: { knoop: string; naam: string }[] = [
  { knoop: 'xii', naam: 'factor XII' },
  { knoop: 'xi', naam: 'factor XI' },
  { knoop: 'ix', naam: 'factor IX' },
  { knoop: 'viii', naam: 'factor VIII' },
  { knoop: 'tf', naam: 'factor VII' },
  { knoop: 'x', naam: 'factor X' },
  { knoop: 'va', naam: 'factor V' },
  { knoop: 'ii', naam: 'protrombine (factor II)' },
  { knoop: 'fibrine', naam: 'fibrinogeen' },
]
