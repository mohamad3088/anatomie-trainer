// Bloedgas en ionen (H13 › Zuur-base-evenwicht, H13 › Ionenstoornissen). Elke opgave is een realistisch arterieel bloedgas
// met ionogram; de waarheid komt uit de formules van H13:
//   pH = 6,1 + log(HCO₃⁻ / (0,03 × PaCO₂))                     (Henderson-Hasselbalch)
//   AG = (Na⁺ + K⁺) − (Cl⁻ + HCO₃⁻); normaal 7–15, verhoogd > 15–20
//   compensatie: metabole acidose ΔPaCO₂ ≈ 1,2 × ΔHCO₃⁻; metabole alkalose ΔPaCO₂ ≈ 0,6 × ΔHCO₃⁻;
//   respiratoire acidose ΔHCO₃⁻ ≈ 0,1 × ΔPaCO₂ (acuut) of 0,4 × (chronisch); respiratoire alkalose 0,2 × (acuut)
//   (referentie HCO₃⁻ 24, PaCO₂ 40, zoals in de lescasus van H13)
// De stappen volgen "Zuur-base-analyse in stappen": pH → primaire stoornis → compensatie → anion gap → oorzaak → Na⁺ en K⁺.
import type { Generator, TrainerOpgave, TrainerStap } from '../types'
import { eis, geheel, keuzes, kies, kop, metHerkansing, nl, rondAf, stap, stapjes, vasteKeuzes, type Rng } from './basis'

export const ph = (hco3: number, paco2: number) => 6.1 + Math.log10(hco3 / (0.03 * paco2))
export const anionGap = (na: number, k: number, cl: number, hco3: number) => na + k - (cl + hco3)

export type PhStatus = 'acidemie' | 'alkalemie' | 'normaal'
export const phStatus = (p: number): PhStatus => (p < 7.35 ? 'acidemie' : p > 7.45 ? 'alkalemie' : 'normaal')

/** Verwachte compensatie volgens H13. */
export const verwacht = {
  macPaco2: (hco3: number) => 40 - 1.2 * (24 - hco3),
  malkPaco2: (hco3: number) => 40 + 0.6 * (hco3 - 24),
  racidHco3: (paco2: number, chronisch: boolean) => 24 + (chronisch ? 0.4 : 0.1) * (paco2 - 40),
  ralkHco3: (paco2: number) => 24 - 0.2 * (40 - paco2),
}
/** Hoe ver mag de gemeten waarde van de verwachte liggen om nog "adequaat" te heten (eigen keuze, PROGRESS.md). */
export const MARGE = 2

export type Status = 'laag' | 'normaal' | 'hoog'
export const naStatus = (na: number): Status => (na < 135 ? 'laag' : na > 145 ? 'hoog' : 'normaal')
export const kStatus = (k: number): Status => (k < 3.5 ? 'laag' : k > 5 ? 'hoog' : 'normaal')

type Soort = 'mac-hoog' | 'mac-normaal' | 'malk' | 'racid' | 'ralk' | 'gemengd-normaal' | 'mac+racid'
type Oorzaak = { id: string; soort: Soort; label: string; casus: string; chronisch?: boolean; lactaat?: [number, number]; pao2?: [number, number]; kExtra?: number; kLaag?: [number, number] }

const LEEFTIJD = [45, 52, 58, 63, 67, 71, 74, 78, 82]
const INGREEP = ['een colonresectie', 'een gastrectomie', 'een aorto-bifemorale bypass', 'een heupprothese', 'een laparotomie voor een perforatie', 'een cholecystectomie']

const OORZAKEN: Oorzaak[] = [
  { id: 'lactaat', soort: 'mac-hoog', label: 'Lactaatacidose door shock (anaëroob metabolisme)', casus: 'BD 78/45 mmHg, pols 128/min, koude klamme extremiteiten, trage capillaire refill, oligurie.', lactaat: [4, 12], pao2: [62, 90] },
  { id: 'keto', soort: 'mac-hoog', label: 'Ketoacidose (insulinedeficiëntie)', casus: 'Gekende type 1-diabetes; sinds de ingreep geen insuline meer gekregen. Glycemie 430 mg/dl, ketonen in de urine sterk positief. Hemodynamisch stabiel.', lactaat: [0.8, 1.8] },
  { id: 'nier', soort: 'mac-hoog', label: 'Nierinsufficiëntie (verminderde zuurexcretie)', casus: 'Oligo-anurie sinds twee dagen; creatinine 6,1 mg/dl (baseline 0,9). Hemodynamisch stabiel, geen tekenen van shock.', lactaat: [0.8, 1.8], kExtra: 0.8 },
  { id: 'nacl', soort: 'mac-normaal', label: 'Hyperchloremische acidose door veel NaCl 0,9 %', casus: 'Kreeg de voorbije 24 uur 7 l NaCl 0,9 % tijdens de resuscitatie. Nu stabiel, normale diurese.', lactaat: [0.8, 1.8] },
  { id: 'fistel', soort: 'mac-normaal', label: 'Bicarbonaatverlies via een dunnedarmfistel', casus: 'Enterocutane dunnedarmfistel met een debiet van 2 l per dag. Hemodynamisch stabiel.', lactaat: [0.8, 1.8] },
  { id: 'diarree', soort: 'mac-normaal', label: 'Bicarbonaatverlies door diarree', casus: 'Al drie dagen profuse waterige diarree. Hemodynamisch stabiel, lactaat normaal.', lactaat: [0.8, 1.8] },
  { id: 'maag', soort: 'malk', label: 'Verlies van HCl via de maagsonde (braken, maagsuctie)', casus: 'Postoperatieve ileus; de maagsonde staat in suctie en brengt 2 l maagvocht per dag op.', lactaat: [0.8, 1.8], kLaag: [2.7, 3.3] },
  { id: 'diuretica', soort: 'malk', label: 'Contractie-alkalose door diuretica', casus: 'Overvuld na de ingreep; krijgt sinds drie dagen hoge doses lisdiuretica.', lactaat: [0.8, 1.8], kLaag: [2.9, 3.4] },
  { id: 'citraat', soort: 'malk', label: 'Citraat na massieve transfusie', casus: 'Massieve bloeding gisteren, opgevangen met 16 eenheden packed cells, FFP en plaatjes. Nu stabiel.', lactaat: [1, 1.9] },
  { id: 'opiaten', soort: 'racid', label: 'Hypoventilatie door centrale ademhalingsdepressie (opiaten)', casus: 'Op de PAZA na een hoge dosis morfine: suf, ademt traag en oppervlakkig (8/min).', pao2: [58, 75] },
  { id: 'amv-laag', soort: 'racid', label: 'Iatrogeen: te laag ademminuutvolume aan de beademing', casus: 'Beademd op ICU; het ademminuutvolume werd een uur geleden fors verlaagd.', pao2: [80, 110] },
  { id: 'copd', soort: 'racid', label: 'Chronische hypercapnie bij ernstige COPD', casus: 'Gekende ernstige COPD met chronische CO₂-retentie; vandaag klinisch stabiel, ademt rustig.', chronisch: true, pao2: [55, 66] },
  { id: 'pijn', soort: 'ralk', label: 'Hyperventilatie door angst en pijn', casus: 'Dag 1 na een laparotomie: hevige pijn, angstig, ademt snel (28/min).' },
  { id: 'koorts', soort: 'ralk', label: 'Hyperventilatie door koorts (beginnende sepsis)', casus: 'Koorts 39,4 °C en rillingen sinds enkele uren; BD normaal, lactaat normaal.' },
  { id: 'hypoxie', soort: 'ralk', label: 'Hyperventilatie door hypoxie', casus: 'Snelle oppervlakkige ademhaling (32/min) met een lage saturatie bij een pneumonie.', pao2: [48, 56] },
  { id: 'amv-hoog', soort: 'ralk', label: 'Iatrogeen: te hoog ademminuutvolume aan de beademing', casus: 'Beademd op ICU; ademfrequentie en teugvolume werden hoog ingesteld.', pao2: [90, 120] },
  { id: 'sepsis-mix', soort: 'gemengd-normaal', label: 'Lactaatacidose (shock) met daarbovenop een respiratoire alkalose (koorts, sepsis)', casus: 'Septische shock door een pneumonie: 39,2 °C, ademfrequentie 34/min, noradrenaline nodig voor een MAP > 65 mmHg.', lactaat: [4.5, 9], pao2: [56, 70] },
  { id: 'uitputting', soort: 'mac+racid', label: 'Lactaatacidose (shock) met een respiratoire acidose door uitputting', casus: 'Al uren in shock en tachypnoe; nu suf, de ademhaling wordt oppervlakkig en traag: hij raakt uitgeput.', lactaat: [5, 12], pao2: [52, 66] },
]

const KOP = {
  normaal: kop(13, 'Normale arteriële bloedgaswaarden'),
  stappen: kop(13, 'Zuur-base-analyse in stappen'),
  comp: kop(13, 'Compensatie'),
  ag: kop(13, 'Metabole acidose en de anion gap'),
  malk: kop(13, 'Metabole alkalose (HCO₃⁻ ↑)'),
  racid: kop(13, 'Respiratoire acidose (CO₂ ↑)'),
  ralk: kop(13, 'Respiratoire alkalose (CO₂ ↓)'),
  kalium: kop(13, 'Kalium'),
  hypoNa: kop(13, 'Hyponatriëmie (Na⁺ < 135 mmol/l)'),
  hyperNa: kop(13, 'Hypernatriëmie (Na⁺ > 145 mmol/l)'),
  shockBio: kop(12, 'Biochemische afwijkingen'),
}

const STOORNIS = {
  mac: 'Metabole acidose',
  malk: 'Metabole alkalose',
  racid: 'Respiratoire acidose',
  ralk: 'Respiratoire alkalose',
  gemengdAcid: 'Gemengd: metabole én respiratoire acidose',
  gemengdNormaal: 'Gemengde stoornis (metabole acidose + respiratoire alkalose)',
}

type Gas = { pH: number; paco2: number; hco3: number; pao2: number; na: number; k: number; cl: number; lactaat: number; ag: number }

/** Trek de gaswaarden voor een oorzaak. Gooit Opnieuw als iets niet realistisch of niet eenduidig is. */
function trekGas(o: Oorzaak, rng: Rng, k53: boolean): Gas {
  let hco3 = 24
  let paco2 = 40
  switch (o.soort) {
    case 'mac-hoog':
    case 'mac-normaal':
      hco3 = geheel(8, 17, rng)
      paco2 = Math.round(verwacht.macPaco2(hco3) + stapjes(-1.5, 1.5, 0.5, rng))
      break
    case 'malk':
      hco3 = geheel(31, 40, rng)
      paco2 = Math.round(verwacht.malkPaco2(hco3) + stapjes(-1.5, 1.5, 0.5, rng))
      break
    case 'racid':
      paco2 = geheel(58, 78, rng)
      hco3 = Math.round(verwacht.racidHco3(paco2, !!o.chronisch) + stapjes(-1, 1, 0.5, rng))
      break
    case 'ralk':
      paco2 = geheel(22, 30, rng)
      hco3 = Math.round(verwacht.ralkHco3(paco2) + stapjes(-1, 1, 0.5, rng))
      break
    case 'gemengd-normaal': {
      hco3 = geheel(9, 14, rng)
      const doel = stapjes(7.37, 7.43, 0.01, rng)
      paco2 = Math.round(hco3 / (0.03 * 10 ** (doel - 6.1)))
      eis(paco2 <= verwacht.macPaco2(hco3) - 4)
      break
    }
    case 'mac+racid':
      hco3 = geheel(10, 18, rng)
      paco2 = Math.round(verwacht.macPaco2(hco3) + geheel(6, 18, rng))
      break
  }
  const pH = rondAf(ph(hco3, paco2), 2)
  // geen waarden op een grens, zodat het antwoord eenduidig is
  eis(Math.abs(pH - 7.35) >= 0.02 && Math.abs(pH - 7.45) >= 0.02)
  eis(paco2 >= 12 && paco2 <= 85 && hco3 >= 6 && hco3 <= 42)
  if (o.soort === 'gemengd-normaal') eis(phStatus(pH) === 'normaal')
  else if (o.soort === 'mac+racid') eis(pH <= 7.3)
  else eis(phStatus(pH) !== 'normaal')
  // de primaire afwijking moet buiten de normaalwaarden liggen
  if (o.soort === 'racid') eis(paco2 > 47)
  if (o.soort === 'ralk') eis(paco2 < 33)
  if (o.soort.startsWith('mac') || o.soort === 'gemengd-normaal') eis(hco3 < 20)
  if (o.soort === 'malk') eis(hco3 > 28)

  // natrium: meestal normaal, soms hypo- of hypernatriëmie
  const r = rng()
  const na = r < 0.7 ? geheel(137, 143, rng) : r < 0.85 ? geheel(126, 132, rng) : geheel(148, 153, rng)
  // kalium: H⁺ de cel in, K⁺ eruit bij acidose (pH ↓ 0,1 → K⁺ ↑ 0,5); alkalose duwt K⁺ de cel in
  let k = o.kLaag ? stapjes(o.kLaag[0], o.kLaag[1], 0.1, rng) : stapjes(3.7, 4.4, 0.1, rng) + 0.5 * ((7.4 - pH) / 0.1) + (o.kExtra ?? 0)
  if (k53 && pH < 7.33) k = 5.3
  k = rondAf(Math.min(6.8, Math.max(2.6, k)), 1)
  eis(Math.abs(k - 3.5) >= 0.1 && Math.abs(k - 5) >= 0.1)
  // chloride volgt uit de gewenste anion gap
  const doelAg = o.soort === 'mac-hoog' || o.soort === 'gemengd-normaal' || o.soort === 'mac+racid' ? geheel(21, 32, rng) : geheel(8, 13, rng)
  const cl = Math.round(na + k - hco3 - doelAg)
  eis(cl >= 82 && cl <= 124)
  const ag = rondAf(anionGap(na, k, cl, hco3), 1)
  const lactaat = o.lactaat ? stapjes(o.lactaat[0], o.lactaat[1], 0.1, rng) : stapjes(0.7, 1.6, 0.1, rng)
  const pao2 = o.pao2 ? geheel(o.pao2[0], o.pao2[1], rng) : geheel(78, 98, rng)
  return { pH, paco2, hco3, pao2, na, k, cl, lactaat: rondAf(lactaat, 1), ag }
}

const statusTekst = { laag: 'verlaagd', normaal: 'normaal', hoog: 'verhoogd' } as const
const naNaam = { laag: 'hyponatriëmie', normaal: 'normaal', hoog: 'hypernatriëmie' } as const
const kNaam = { laag: 'hypokaliëmie', normaal: 'normaal', hoog: 'hyperkaliëmie' } as const
const naKTekst = (n: keyof typeof naNaam, k: keyof typeof kNaam) => `Na⁺ ${n === 'normaal' ? 'normaal' : `${statusTekst[n]} (${naNaam[n]})`}; K⁺ ${k === 'normaal' ? 'normaal' : `${statusTekst[k]} (${kNaam[k]})`}`

function maakOpgave(o: Oorzaak, rng: Rng): TrainerOpgave {
  const k53 = rng() < 0.2
  const g = trekGas(o, rng, k53)
  const leeftijd = kies(LEEFTIJD, rng)
  const ingreep = kies(INGREEP, rng)
  const isMac = o.soort.startsWith('mac') || o.soort === 'gemengd-normaal'
  const stappen: TrainerStap[] = []
  const status = phStatus(g.pH)

  // 1. pH
  stappen.push(
    stap({
      vraag: `De pH is ${nl(g.pH, 2, true)}. Hoe noem je dat?`,
      opties: vasteKeuzes(['Acidemie', 'Normale pH', 'Alkalemie'], status === 'acidemie' ? 'Acidemie' : status === 'alkalemie' ? 'Alkalemie' : 'Normale pH'),
      uitleg:
        status === 'normaal'
          ? `De pH ligt binnen 7,35–7,45, maar **stel niet meteen gerust**: HCO₃⁻ (${g.hco3}) én PaCO₂ (${g.paco2}) zijn allebei afwijkend. Dat wijst op een gemengde stoornis.`
          : `Normaal is 7,40 (7,35–7,45). ${status === 'acidemie' ? 'Onder 7,35 is het bloed te zuur: acidemie.' : 'Boven 7,45 is het bloed te basisch: alkalemie.'}`,
      kop: KOP.stappen,
      valkuil: status === 'normaal' ? 'Een normale pH met een afwijkend bicarbonaat én een afwijkende pCO₂ is per definitie een gemengde stoornis (H13 › Compensatie).' : undefined,
    }),
  )

  // 2. primaire stoornis
  const primair =
    o.soort === 'gemengd-normaal' ? STOORNIS.gemengdNormaal
    : o.soort === 'mac+racid' && g.paco2 > 45 ? STOORNIS.gemengdAcid
    : isMac ? STOORNIS.mac
    : o.soort === 'malk' ? STOORNIS.malk
    : o.soort === 'racid' ? STOORNIS.racid
    : STOORNIS.ralk
  const andere = [STOORNIS.mac, STOORNIS.malk, STOORNIS.racid, STOORNIS.ralk, STOORNIS.gemengdAcid, STOORNIS.gemengdNormaal].filter((x) => x !== primair)
  const voorkeur = status === 'normaal' ? ['Volledig gecompenseerde metabole acidose', 'Volledig gecompenseerde respiratoire alkalose', 'Geen zuur-basestoornis'] : status === 'acidemie' ? [STOORNIS.mac, STOORNIS.racid, STOORNIS.gemengdAcid, STOORNIS.malk] : [STOORNIS.malk, STOORNIS.ralk, STOORNIS.racid, STOORNIS.mac]
  stappen.push(
    stap({
      vraag: `PaCO₂ ${g.paco2} mmHg, HCO₃⁻ ${g.hco3} mmol/l. Wat is de primaire stoornis?`,
      opties: keuzes(primair, [...voorkeur, ...andere], rng, 4, 4),
      uitleg:
        o.soort === 'gemengd-normaal'
          ? `HCO₃⁻ ${g.hco3} (< 22) wijst op een metabole acidose, PaCO₂ ${g.paco2} (< 35) op een respiratoire alkalose. Een compensatie normaliseert de pH nooit volledig: met een normale pH zijn er dus **twee** stoornissen.`
          : primair === STOORNIS.gemengdAcid
            ? `HCO₃⁻ ${g.hco3} (< 22) én PaCO₂ ${g.paco2} (> 45) duwen de pH allebei omlaag: een metabole én een respiratoire acidose.`
            : isMac
              ? `De pH daalt en het **bicarbonaat** is primair verlaagd (${g.hco3} < 22): metabool. De lage PaCO₂ (${g.paco2}) is de compensatie (sneller ademen).`
              : o.soort === 'malk'
                ? `De pH stijgt en het **bicarbonaat** is primair verhoogd (${g.hco3} > 26): metabool. De hogere PaCO₂ is de (beperkte) compensatie.`
                : o.soort === 'racid'
                  ? `De pH daalt en de **PaCO₂** is primair verhoogd (${g.paco2} > 45): respiratoir. Het bicarbonaat stijgt (traag) als compensatie.`
                  : `De pH stijgt en de **PaCO₂** is primair verlaagd (${g.paco2} < 35): respiratoir. Het bicarbonaat daalt als compensatie.`,
      kop: KOP.stappen,
    }),
  )

  // 3. compensatie
  const notaFormules = 'De prof verwacht niet dat je de formules kent, en op ICU zijn ze niet altijd bruikbaar (geen tijd voor metabole compensatie, wij grijpen voortdurend in). Vertrekpunt HCO₃⁻ 24 en PaCO₂ 40 = het midden van de normaalwaarden, zoals in de uitgewerkte lescasus van H13 (aanvulling); de cursus noemt het niet als regel.'
  if (isMac) {
    const e = verwacht.macPaco2(g.hco3)
    const d = g.paco2 - e
    const juist = Math.abs(d) <= MARGE ? 'Adequaat: de PaCO₂ is gedaald zoals verwacht' : d > 0 ? 'Onvoldoende: PaCO₂ te hoog, er is ook een respiratoire acidose' : 'Te sterk: PaCO₂ te laag, er is ook een respiratoire alkalose'
    stappen.push(
      stap({
        vraag: `Is de respiratoire compensatie adequaat? (verwachte daling van de PaCO₂ ≈ 1,2 × daling van het HCO₃⁻)`,
        opties: vasteKeuzes(['Adequaat: de PaCO₂ is gedaald zoals verwacht', 'Onvoldoende: PaCO₂ te hoog, er is ook een respiratoire acidose', 'Te sterk: PaCO₂ te laag, er is ook een respiratoire alkalose'], juist),
        uitleg: `Daling HCO₃⁻ = 24 − ${g.hco3} = ${24 - g.hco3}; verwachte daling PaCO₂ ≈ 1,2 × ${24 - g.hco3} = ${nl(1.2 * (24 - g.hco3))}; verwachte PaCO₂ ≈ 40 − ${nl(1.2 * (24 - g.hco3))} = **${nl(e)} mmHg**. Gemeten: ${g.paco2} mmHg (${d >= 0 ? '+' : '−'}${nl(Math.abs(d))}). ${Math.abs(d) <= MARGE ? 'Dat past bij een gewone compensatie.' : d > 0 ? 'De patiënt ademt te weinig af: bv. door uitputting.' : 'De patiënt ademt meer af dan de compensatie verklaart: bv. koorts, sepsis.'} ${notaFormules}`,
        kop: KOP.comp,
        rodeDraad: d > MARGE ? 'Uitputting dreigt: supportief is mechanische beademing vaak nodig, causaal behandel je de oorzaak van de shock (H11 › 3. Hypoventilatie).' : undefined,
      }),
    )
  } else if (o.soort === 'malk') {
    const e = verwacht.malkPaco2(g.hco3)
    stappen.push(
      stap({
        vraag: 'Is de respiratoire compensatie adequaat? (verwachte stijging van de PaCO₂ ≈ 0,6 × stijging van het HCO₃⁻)',
        opties: vasteKeuzes(['Adequaat: de PaCO₂ is gestegen zoals verwacht', 'Onvoldoende: er is ook een respiratoire alkalose', 'Te sterk: er is ook een respiratoire acidose'], 'Adequaat: de PaCO₂ is gestegen zoals verwacht'),
        uitleg: `Stijging HCO₃⁻ = ${g.hco3} − 24 = ${g.hco3 - 24}; verwachte stijging PaCO₂ ≈ 0,6 × ${g.hco3 - 24} = ${nl(0.6 * (g.hco3 - 24))}; verwachte PaCO₂ ≈ **${nl(e)} mmHg**, gemeten ${g.paco2}. Adequaat. De respiratoire compensatie van een metabole alkalose is meestal beperkt: compenseren betekent minder ademen. ${notaFormules}`,
        kop: KOP.comp,
      }),
    )
  } else {
    const resp = o.soort === 'racid'
    const acuut = resp ? verwacht.racidHco3(g.paco2, false) : verwacht.ralkHco3(g.paco2)
    const chron = resp ? verwacht.racidHco3(g.paco2, true) : 24 - 0.4 * (40 - g.paco2)
    const lijst = resp
      ? ['Adequaat voor een acute stoornis (HCO₃⁻ ↑ ≈ 0,1 × ΔPaCO₂)', 'Adequaat voor een chronische stoornis (HCO₃⁻ ↑ ≈ 0,4 × ΔPaCO₂)', 'Niet passend: er is ook een metabole stoornis']
      : ['Adequaat voor een acute stoornis (HCO₃⁻ ↓ ≈ 0,2 × ΔPaCO₂)', 'Adequaat voor een chronische stoornis (HCO₃⁻ ↓ ≈ 0,4 × ΔPaCO₂)', 'Niet passend: er is ook een metabole stoornis']
    // eenduidig: de gemeten waarde ligt dicht bij precies één van beide
    const dA = Math.abs(g.hco3 - acuut)
    const dC = Math.abs(g.hco3 - chron)
    eis(Math.min(dA, dC) <= 1.5 && Math.abs(dA - dC) >= 2)
    const juist = dA < dC ? lijst[0] : lijst[1]
    eis(juist === (o.chronisch ? lijst[1] : lijst[0]))
    const delta = Math.abs(g.paco2 - 40)
    stappen.push(
      stap({
        vraag: `Hoe zit het met de metabole compensatie? (ΔPaCO₂ = ${delta} mmHg)`,
        opties: vasteKeuzes(lijst, juist),
        uitleg: `Acuut verwacht: HCO₃⁻ ≈ 24 ${resp ? '+' : '−'} ${resp ? '0,1' : '0,2'} × ${delta} = **${nl(acuut)}**; chronisch: 24 ${resp ? '+' : '−'} 0,4 × ${delta} = **${nl(chron)}**. Gemeten ${g.hco3}: ${dA < dC ? 'past bij een acute stoornis (de nier heeft nog geen tijd gehad).' : 'past bij een chronische stoornis (de nier heeft het bicarbonaat al opgedreven).'} Metabole (renale) compensatie is traag, respiratoire compensatie snel. ${notaFormules}`,
        kop: KOP.comp,
      }),
    )
  }

  // 4. anion gap (alleen bij een metabole acidose)
  if (isMac) {
    const zonderK = rondAf(g.na - g.cl - g.hco3, 1)
    const zonderHco3 = rondAf(g.na + g.k - g.cl, 1)
    const klasse = (x: number) => (x > 15 ? 'verhoogd' : 'normaal')
    const juistKlasse = klasse(g.ag)
    const fout = juistKlasse === 'verhoogd' ? 'normaal' : 'verhoogd'
    stappen.push(
      stap({
        vraag: `Bereken de anion gap (Na⁺ ${g.na}, K⁺ ${nl(g.k, 1)}, Cl⁻ ${g.cl}, HCO₃⁻ ${g.hco3}).`,
        opties: keuzes(
          `${nl(g.ag)} meq/l: ${juistKlasse}`,
          [
            { tekst: `${nl(g.ag)} meq/l: ${fout}`, waarom: 'Juiste som, verkeerde grens: normaal is 7–15, verhoogd > 15–20 meq/l.' },
            { tekst: `${nl(zonderHco3)} meq/l: verhoogd`, waarom: 'Hier is het bicarbonaat vergeten bij de anionen.' },
            { tekst: `${nl(zonderK)} meq/l: ${klasse(zonderK)}`, waarom: 'Zonder K⁺: in de les telt het kalium mee bij de kationen.' },
          ],
          rng,
          4,
          4,
        ),
        uitleg: `AG = (Na⁺ + K⁺) − (Cl⁻ + HCO₃⁻) = (${g.na} + ${nl(g.k, 1)}) − (${g.cl} + ${g.hco3}) = **${nl(g.ag)} meq/l**: ${juistKlasse === 'verhoogd' ? 'verhoogd (> 15–20): een ander anion neemt de plaats van het bicarbonaat in (lactaat, ketonen, uremie: "LUK")' : 'normaal (7–15): het chloride neemt de plaats van het bicarbonaat in (hyperchloremische acidose)'}.`,
        kop: KOP.ag,
      }),
    )
  }

  // 5. oorzaak
  const zelfde = OORZAKEN.filter((x) => x.id !== o.id && (x.soort === o.soort || (isMac && (x.soort.startsWith('mac') || x.soort === 'gemengd-normaal'))))
  const rest = OORZAKEN.filter((x) => x.id !== o.id && !zelfde.includes(x))
  const RODE: Record<string, string> = {
    lactaat: 'Shock herkennen! Causaal de oorzaak van de shock aanpakken, supportief het O₂-aanbod herstellen (vocht, vasopressoren, eventueel bloed) (H12 › Shock: algemene aanpak).',
    'sepsis-mix': 'Septische shock: causaal antibiotica en broncontrole binnen het uur, supportief vocht en noradrenaline (H12 › Behandeling van sepsis).',
    uitputting: 'Causaal de shock behandelen, supportief beademen: de uitgeputte patiënt houdt het snelle ademen niet vol (H11 › 3. Hypoventilatie).',
    nacl: 'Causaal: geen grote hoeveelheden NaCl 0,9 % meer, kies een gebalanceerde oplossing (H13 › De drie soorten infusievloeistoffen).',
    maag: 'Vervang de verliezen volgens het type verlies (maagvocht: rijk aan HCl) en corrigeer het kalium traag (H13 › Samenstelling van GI-secreties).',
    opiaten: 'Causaal de medicamenteuze oorzaak wegnemen (opiaten), supportief zo nodig beademen (H11 › 3. Hypoventilatie).',
    nier: 'AKI: causaal de oorzaak behandelen, supportief bicarbonaat, kalium verlagen en zo nodig nierfunctievervangende therapie (A en E van AEIOU) (H10 › Behandeling).',
  }
  stappen.push(
    stap({
      vraag: 'Wat is de meest waarschijnlijke oorzaak?',
      opties: keuzes(o.label, [...zelfde, ...rest].map((x) => ({ tekst: x.label, waarom: undefined })), rng, 4, 4),
      uitleg: `${o.label}. ${
        o.soort === 'mac-hoog' ? `Lactaat ${nl(g.lactaat, 1)} mmol/l (normaal < 2). De drie frequente oorzaken van een verhoogde AG op ICU: lactaat, uremie, ketonen.`
        : o.soort === 'mac-normaal' ? 'Normale AG: veel NaCl 0,9 % (154 mmol/l Cl⁻) of bicarbonaatverlies via diarree of pancreas-, gal- of dunnedarmfistels.'
        : o.soort === 'malk' ? 'Metabole alkalose perioperatief: verlies van H⁺ (braken, maagsuctie, diuretica, corticoïden), citraat na massieve transfusie, posthypercapnie.'
        : o.soort === 'racid' ? 'Respiratoire acidose = hypoventilatie: centrale ademhalingsdepressie, zwakke ademhalingsspieren, te hoge mechanische belasting, of een te laag ademminuutvolume aan de beademing.'
        : o.soort === 'ralk' ? 'Respiratoire alkalose = hyperventilatie: koorts, sepsis, angst, pijn, hypoxie, of een te hoog ademminuutvolume aan de beademing.'
        : `Lactaat ${nl(g.lactaat, 1)} mmol/l: een lactaatacidose door de shock, met daarnaast een respiratoire component.`
      }`,
      kop: o.soort === 'malk' ? KOP.malk : o.soort === 'racid' ? KOP.racid : o.soort === 'ralk' ? KOP.ralk : KOP.ag,
      rodeDraad: RODE[o.id],
    }),
  )

  // 6. Na⁺ en K⁺
  const ns = naStatus(g.na)
  const ks = kStatus(g.k)
  const alle: [Status, Status][] = (['normaal', 'laag', 'hoog'] as Status[]).flatMap((n) => (['normaal', 'laag', 'hoog'] as Status[]).map((k) => [n, k] as [Status, Status]))
  const fouten = alle
    .filter(([n, k]) => n !== ns || k !== ks)
    .sort((a, b) => Number(a[0] !== ns) + Number(a[1] !== ks) - (Number(b[0] !== ns) + Number(b[1] !== ks)))
    .map(([n, k]) => naKTekst(n, k))
  const kUitleg =
    ks === 'hoog'
      ? `K⁺ ${nl(g.k, 1)} is **verhoogd** (> 5 meq/l): ${g.pH < 7.35 ? 'past bij de acidose (pH ↓ 0,1 → K⁺ ↑ ± 0,5: H⁺ de cel in, K⁺ eruit)' : 'zoek de oorzaak'}${o.id === 'nier' ? ' en bij de verminderde renale excretie (nierfalen)' : ''}; denk ook aan weefselschade bij shock en aan een hemolytisch staal. Behandel causaal; bij een acute hyperkaliëmie de drie supportieve stappen (calcium, K⁺ naar intracellulair, K⁺ verwijderen).`
      : ks === 'laag'
        ? `K⁺ ${nl(g.k, 1)} is **verlaagd** (< 3,5 meq/l): ${o.id === 'maag' ? 'verlies via maagvocht en vooral renaal (aldosteron door volumedepletie, en de alkalose)' : o.id === 'diuretica' ? 'renaal verlies door de diuretica' : 'shift naar intracellulair bij alkalose, of verlies'}. Supplementeren per os of IV, altijd traag (1 g KCl = 13 meq K⁺).`
        : `K⁺ ${nl(g.k, 1)} ligt binnen 3,5–5 meq/l.`
  const naUitleg = ns === 'laag' ? `Na⁺ ${g.na} < 135: hyponatriëmie. Kijk naar de vullingsstatus; corrigeer traag (< 8 meq/l per 24 u).` : ns === 'hoog' ? `Na⁺ ${g.na} > 145: hypernatriëmie. Causaal + vrij water (glucose 5 %), traag (0,5 meq/u).` : `Na⁺ ${g.na} is normaal (135–145).`
  stappen.push(
    stap({
      vraag: `Beoordeel Na⁺ (${g.na} mmol/l) en K⁺ (${nl(g.k, 1)} meq/l).`,
      opties: keuzes(naKTekst(ns, ks), fouten, rng, 4, 4),
      uitleg: `${naUitleg} ${kUitleg}`,
      kop: ks !== 'normaal' ? KOP.kalium : ns === 'laag' ? KOP.hypoNa : ns === 'hoog' ? KOP.hyperNa : KOP.kalium,
      valkuil: ks === 'hoog' && g.k < 5.6 ? `K⁺ ${nl(g.k, 1)} lijkt "bijna normaal", maar het is al een hyperkaliëmie (> 5): benoem en verklaar het (examencasus juni 2026: K⁺ 5,3).` : undefined,
    }),
  )

  // een verloop van dagen in de casus ("sinds twee dagen") past niet bij een ingreep van enkele uren geleden
  const tijd = kies(/dagen/.test(o.casus) ? ['vier dagen', 'vijf dagen'] : ['6 uur', '12 uur', 'een dag', 'twee dagen', 'drie dagen'], rng)
  return {
    generator: 'zt:gen:bloedgas',
    titel: 'Bloedgas en ionen',
    casus: `**${leeftijd}-jarige patiënt**, ${tijd} na ${ingreep}. ${o.casus}`,
    waarden: [
      { naam: 'pH', waarde: nl(g.pH, 2, true), normaal: '7,35–7,45' },
      { naam: 'PaCO₂', waarde: String(g.paco2), eenheid: 'mmHg', normaal: '35–45' },
      { naam: 'PaO₂', waarde: String(g.pao2), eenheid: 'mmHg', normaal: '75–105' },
      { naam: 'HCO₃⁻', waarde: String(g.hco3), eenheid: 'mmol/l', normaal: '22–26' },
      { naam: 'Lactaat', waarde: nl(g.lactaat, 1), eenheid: 'mmol/l', normaal: '< 2' },
      { naam: 'Na⁺', waarde: String(g.na), eenheid: 'mmol/l', normaal: '135–145' },
      { naam: 'K⁺', waarde: nl(g.k, 1), eenheid: 'meq/l', normaal: '3,5–5' },
      { naam: 'Cl⁻', waarde: String(g.cl), eenheid: 'mmol/l' },
    ],
    stappen,
    data: { ...g, soort: o.soort, oorzaak: o.id, chronisch: !!o.chronisch },
  }
}

export const BLOEDGAS: Generator[] = [
  {
    id: 'zt:gen:bloedgas',
    naam: 'Bloedgas stap voor stap',
    groep: 'bloedgas',
    hoofdstuk: 13,
    kop: 'Zuur-base-analyse in stappen',
    vaardigheid: 'bloedgas',
    maak: (rng) => metHerkansing(() => maakOpgave(kies(OORZAKEN, rng), rng)),
  },
]

/** Voor de tests: een opgave voor een bepaalde oorzaak. */
export const maakBloedgasVoor = (oorzaak: string, rng: Rng) => metHerkansing(() => maakOpgave(OORZAKEN.find((o) => o.id === oorzaak)!, rng))
export const OORZAAK_IDS = OORZAKEN.map((o) => o.id)
