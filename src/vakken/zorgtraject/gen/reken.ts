// Rekenen en scores: alleen wat met getallen of formules in de samenvatting staat (H1, H4, H9, H10, H11, H12, H13; de 4-2-1-regel uit Z2 vraag 18).
// Weggelaten omdat de samenvatting er geen getallen of puntentabel voor geeft: de AKI-graden (1–3), de SOFA-punten per orgaan
// (de score per orgaan wordt gegeven, alleen ΔSOFA wordt gerekend), de Aldrete-punten per niveau (subscores gegeven), Lee-percentages voor 0–2 factoren.
import type { Generator, TrainerOpgave, TrainerStap } from '../types'
import { eis, geheel, kans, keuzes, kies, kop, metHerkansing, neem, nl, rondAf, schud, stap, stapjes, vasteKeuzes, type Rng } from './basis'

const KOP = {
  plasma: kop(13, 'Plasma-expanderend effect: hoeveel blijft er in het bloedvat?'),
  vocht: kop(13, 'Hoeveel vocht?'),
  kalium: kop(13, 'Kalium'),
  natrium: kop(13, 'Natrium: eigenlijk een waterprobleem'),
  ards: kop(11, 'Definitie: de Berlijndefinitie (4 criteria)'),
  sepsis: kop(12, 'Definitie (Sepsis-3, 2016)'),
  sofa: kop(12, 'De SOFA-score'),
  aki: kop(10, 'Definitie'),
  akiBeh: kop(10, 'Behandeling'),
  apfel: kop(4, 'Risico: de Apfel-score'),
  ponvBeh: kop(4, 'Profylaxe en behandeling'),
  aldrete: kop(4, 'Van de PAZA naar de afdeling: de Aldrete-score'),
  lee: kop(1, 'Patiëntgebonden risicofactoren: Lee RCRI'),
  alvarado: kop(9, 'De Alvarado-score (/10)'),
  nuchter: kop(1, 'Preoperatieve nuchterheid'),
}

const opgave = (generator: string, titel: string, casus: string, stappen: TrainerStap[], data: TrainerOpgave['data'], waarden?: TrainerOpgave['waarden']): TrainerOpgave => ({ generator, titel, casus, stappen, data, waarden })
const ml = (x: number) => `± ${nl(Math.round(x), 0)} ml`

// ---------------------------------------------------------------- plasma-expansie
export const PLASMA = {
  albumine: { naam: 'albumine 5 %', factor: 1, waar: 'blijft intravasculair' },
  nacl: { naam: 'NaCl 0,9 %', factor: 1 / 4, waar: 'verspreidt zich over de hele extracellulaire ruimte, waarvan 1/4 intravasculair' },
  plasmalyte: { naam: 'Plasmalyte', factor: 1 / 4, waar: 'verspreidt zich over de hele extracellulaire ruimte, waarvan 1/4 intravasculair' },
  hartmann: { naam: 'Hartmann', factor: 1 / 4, waar: 'verspreidt zich over de hele extracellulaire ruimte, waarvan 1/4 intravasculair' },
  glucose: { naam: 'glucose 5 %', factor: 5 / 60, waar: 'is vrij water en verspreidt zich over het totaal lichaamswater, waarvan 5/60 intravasculair' },
} as const
function plasmaExpansie(rng: Rng): TrainerOpgave {
  const sleutel = kies(Object.keys(PLASMA) as (keyof typeof PLASMA)[], rng)
  const v = PLASMA[sleutel]
  const liter = kies([0.5, 1, 1, 1.5, 2], rng)
  const ml1 = 1000 * liter
  const juist = ml1 * v.factor
  const fout = [
    { tekst: ml(ml1), waarom: 'Zo veel blijft er alleen bij isotoon albumine (blijft intravasculair).' },
    { tekst: ml(ml1 / 4), waarom: 'Dat is een isotoon kristalloïd: 1/4 van de extracellulaire ruimte is intravasculair.' },
    { tekst: ml((ml1 * 5) / 60), waarom: 'Dat is glucose 5 % (vrij water): 5/60 van het totaal lichaamswater is intravasculair.' },
    { tekst: ml(ml1 * 0.4), waarom: 'Geen van de vloeistoffen geeft 40 %: dat getal komt nergens uit de compartimenten.' },
  ]
  return opgave(
    'zt:gen:plasma-expansie',
    'Plasma-expansie',
    `Je geeft een volwassene **${nl(liter)} l ${v.naam}** IV.`,
    [
      stap({
        vraag: 'Hoeveel blijft er (in theorie) in het bloedvat: hoeveel plasma-expansie?',
        opties: keuzes(ml(juist), fout, rng, 4, 4),
        uitleg: `${v.naam[0].toUpperCase()}${v.naam.slice(1)} ${v.waar}: ${nl(liter)} l × ${sleutel === 'albumine' ? '1' : sleutel === 'glucose' ? '5/60' : '1/4'} = **${ml(juist)}**. In de praktijk is het verschil tussen colloïd en kristalloïd kleiner door het capillair lek.`,
        kop: KOP.plasma,
        valkuil: sleutel === 'plasmalyte' || sleutel === 'albumine' ? 'Oude examenvraag: 1 l Plasmalyte → ± 250 ml; 1 l albumine 5 % → ± 1 l (Z2 vraag 64).' : undefined,
      }),
      stap({
        vraag: 'Waarom?',
        opties: keuzes(
          v.waar[0].toUpperCase() + v.waar.slice(1),
          [PLASMA.albumine.waar, PLASMA.nacl.waar, PLASMA.glucose.waar, 'trekt water aan uit het interstitium en de cellen'].map((t) => t[0].toUpperCase() + t.slice(1)),
          rng,
          4,
          3,
        ),
        uitleg: 'Hoe ver kan het opgeloste deeltje zich verspreiden? Groot eiwit: niet uit het bloedvat. Natrium: de hele extracellulaire ruimte (intravasculair = 1/4). Glucose wordt gemetaboliseerd: vrij water, over het totaal lichaamswater (intravasculair = 5/60).',
        kop: KOP.plasma,
      }),
    ],
    { liter, factor: v.factor, juist, vloeistof: sleutel },
  )
}

// ---------------------------------------------------------------- onderhoudsvocht
export const onderhoud30 = (kg: number) => Math.min(100, (30 * kg) / 24)
export const regel421 = (kg: number) => 4 * Math.min(kg, 10) + 2 * Math.min(Math.max(kg - 10, 0), 10) + Math.max(kg - 20, 0)
function onderhoud(rng: Rng): TrainerOpgave {
  const kg = 5 * geheel(9, 22, rng)
  const ongeplafonneerd = (30 * kg) / 24
  const juist = onderhoud30(kg)
  const tekst = (x: number) => `± ${nl(Math.round(x), 0)} ml/u`
  return opgave(
    'zt:gen:onderhoud-30',
    'Onderhoudsvocht (30 ml/kg/dag)',
    `Een patiënt van **${kg} kg** krijgt postoperatief nog niets per os. Je start een onderhoudsinfuus volgens de vuistregel van prof. Gunst.`,
    [
      stap({
        vraag: 'Welk debiet geef je?',
        opties: keuzes(
          tekst(juist),
          [
            { tekst: tekst(ongeplafonneerd), waarom: '30 ml/kg/dag, maar zonder het maximum van 100 ml/u.' },
            { tekst: tekst(regel421(kg)), waarom: 'Dat is de 4-2-1-regel (uit een oud examen), niet de regel van H13.' },
            { tekst: tekst(100), waarom: '100 ml/u is het maximum, niet de standaard.' },
            { tekst: tekst((25 * kg) / 24), waarom: '25 ml/kg/dag is de ondergrens van de waterbehoefte.' },
            { tekst: tekst((35 * kg) / 24), waarom: '35 ml/kg/dag is de bovengrens van de waterbehoefte.' },
          ],
          rng,
          4,
          4,
        ),
        uitleg: `≈ 30 ml/kg/dag = 30 × ${kg} = ${nl(30 * kg, 0)} ml/dag ≈ ${nl(Math.round(ongeplafonneerd), 0)} ml/u${ongeplafonneerd > 100 ? ', maar **maximaal 100 ml/u**' : ''}: **${tekst(juist)}**.`,
        kop: KOP.vocht,
      }),
      stap({
        vraag: 'Wanneer geef je minder of meer dan die 30 ml/kg/dag?',
        opties: keuzes('Minder bij anurie of vochtrestrictie, meer bij extra verliezen (fistel, wondvocht)', ['Meer bij anurie, minder bij een fistel', 'Altijd precies 30 ml/kg/dag: het is een vaste regel', 'Minder bij koorts, meer bij hartfalen'], rng, 4, 4),
        uitleg: 'Onderhoudsvocht dekt de dagelijkse behoefte (urine, faeces, huid, ademhaling). Op ICU geeft men vaak minder: via de medicatie krijgt de patiënt al veel "verdoken vocht". Postoperatief afbouwen zodra hij stabiel en euvolemisch is en per os herstarten.',
        kop: KOP.vocht,
      }),
    ],
    { kg, juist },
  )
}
function onderhoud421(rng: Rng): TrainerOpgave {
  const kg = geheel(22, 110, rng)
  const juist = regel421(kg)
  const tekst = (x: number) => `${nl(Math.round(x), 0)} ml/u`
  return opgave(
    'zt:gen:onderhoud-421',
    'Onderhoudsvocht (4-2-1-regel)',
    `Oude examenvraag (6 keer gevraagd): het onderhoudsinfuus (kristalloïd) voor een patiënt van **${kg} kg** met de 4-2-1-regel.`,
    [
      stap({
        vraag: 'Hoeveel ml per uur?',
        opties: keuzes(
          tekst(juist),
          [
            { tekst: tekst(kg + 20), waarom: 'De tweede 10 kg telt 2 ml/kg/u, niet 1.' },
            { tekst: tekst(40 + 2 * (kg - 10)), waarom: 'Boven 20 kg is het 1 ml/kg/u, niet 2.' },
            { tekst: tekst(4 * kg), waarom: '4 ml/kg/u geldt alleen voor de eerste 10 kg.' },
            { tekst: tekst((30 * kg) / 24), waarom: 'Dat is ≈ 30 ml/kg/dag (prof. Gunst, H13), niet de 4-2-1-regel.' },
          ],
          rng,
          4,
          4,
        ),
        uitleg: `4 ml/kg/u voor de eerste 10 kg (40) + 2 ml/kg/u voor de volgende 10 kg (20) + 1 ml/kg/u daarboven (${kg - 20}) = **${tekst(juist)}**. De 4-2-1-regel staat niet op de dia's; prof. Gunst gebruikt ≈ 30 ml/kg/dag (dat geeft minder). Kijk welke prof de vraag stelt.`,
        kop: KOP.vocht,
        bron: 'Z2 vraag 18; H13 › Hoeveel vocht?',
      }),
    ],
    { kg, juist },
  )
}

// ---------------------------------------------------------------- basisbehoeften
export const BEHOEFTE = {
  water: { naam: 'water', per: [25, 35] as [number, number], eenheid: 'ml' },
  natrium: { naam: 'natrium', per: [1, 2] as [number, number], eenheid: 'mmol' },
  kalium: { naam: 'kalium', per: [0.5, 1] as [number, number], eenheid: 'mmol' },
  chloor: { naam: 'chloor', per: [1, 1] as [number, number], eenheid: 'mmol' },
}
const bereik = (kg: number, b: { per: [number, number]; eenheid: string }) => (b.per[0] === b.per[1] ? `${nl(kg * b.per[0], 0)} ${b.eenheid}` : `${nl(kg * b.per[0], 0)}–${nl(kg * b.per[1], 0)} ${b.eenheid}`)
function basisbehoefte(rng: Rng): TrainerOpgave {
  const kg = 5 * geheel(10, 18, rng)
  const wat = kies(Object.keys(BEHOEFTE) as (keyof typeof BEHOEFTE)[], rng)
  const b = BEHOEFTE[wat]
  const andere = (Object.keys(BEHOEFTE) as (keyof typeof BEHOEFTE)[]).filter((x) => x !== wat)
  const eenheid = (x: { per: [number, number] }) => ({ per: x.per, eenheid: b.eenheid })
  return opgave(
    'zt:gen:basisbehoefte',
    'Dagelijkse basisbehoeften',
    `Een nuchtere volwassene van **${kg} kg** krijgt alles IV.`,
    [
      stap({
        vraag: `Hoeveel ${b.naam} heeft hij per dag nodig?`,
        opties: keuzes(bereik(kg, b), [...andere.map((x) => ({ tekst: bereik(kg, eenheid(BEHOEFTE[x])), waarom: `Dat is de behoefte aan ${BEHOEFTE[x].naam}.` })), { tekst: bereik(kg, { per: [b.per[0] * 2, b.per[1] * 2], eenheid: b.eenheid }), waarom: 'Het dubbele van de behoefte.' }], rng, 4, 4),
        uitleg: `Per kg per dag: water 25–35 ml (≈ 30), natrium 1–2 mmol, kalium 0,5–1 mmol, chloor 1 mmol. Voor ${kg} kg: ${b.naam} **${bereik(kg, b)}**. De normale behoefte is **hypotoon** (meer water dan zout): daarom geeft men o.a. glucose 5 % als bron van vrij water.`,
        kop: KOP.vocht,
      }),
    ],
    { kg, wat, laag: kg * b.per[0], hoog: kg * b.per[1] },
  )
}

// ---------------------------------------------------------------- P/F en ARDS
export type ArdsErnst = 'geen' | 'mild' | 'matig' | 'ernstig'
export const ardsErnst = (pf: number): ArdsErnst => (pf > 300 ? 'geen' : pf > 200 ? 'mild' : pf > 100 ? 'matig' : 'ernstig')
const ERNST_TEKST: Record<ArdsErnst | 'formeel', string> = {
  geen: 'Geen ARDS (P/F > 300)',
  mild: 'Mild ARDS (P/F 200–300)',
  matig: 'Matig ARDS (P/F 100–200)',
  ernstig: 'Ernstig ARDS (P/F ≤ 100)',
  formeel: 'Formeel geen ARDS vast te stellen: geen CPAP/PEEP ≥ 5 cm H₂O',
}
function pf(rng: Rng): TrainerOpgave {
  const fio2 = kies([0.3, 0.4, 0.5, 0.6, 0.8, 1], rng)
  const pao2 = geheel(52, 120, rng)
  const waarde = pao2 / fio2
  eis([100, 200, 300].every((g) => Math.abs(waarde - g) >= 8))
  const spontaan = kans(0.2, rng)
  if (spontaan) eis(waarde <= 290)
  const peep = kies([5, 8, 10, 12, 14], rng)
  const ernst = ardsErnst(waarde)
  const juist = spontaan ? 'formeel' : ernst
  const trigger = kies(['een aspiratie bij de inductie', 'een pneumonie', 'een naadlek met peritonitis', 'een massieve transfusie'], rng)
  return opgave(
    'zt:gen:pf-ards',
    'P/F-ratio en ernst van ARDS',
    `Vier dagen na ${trigger} wordt de patiënt progressief hypoxisch. RX thorax: **bilaterale verdichtingen**; echo cor: normale functie, geen overvulling. ${spontaan ? 'Hij ademt **spontaan met een zuurstofmasker** (geen CPAP).' : `Hij is **beademd met een PEEP van ${peep} cm H₂O**.`} Bloedgas: PaO₂ **${pao2} mmHg** bij een FiO₂ van **${nl(fio2 * 100, 0)} %**.`,
    [
      stap({
        vraag: 'Hoeveel is de P/F-ratio (PaO₂/FiO₂)?',
        opties: keuzes(
          `± ${nl(Math.round(waarde), 0)}`,
          [
            { tekst: `± ${nl(Math.round(pao2 * fio2), 0)}`, waarom: 'Vermenigvuldigd in plaats van gedeeld.' },
            { tekst: `± ${nl(Math.round(pao2 / 0.21), 0)}`, waarom: 'Gedeeld door 0,21 (kamerlucht) in plaats van door de gegeven FiO₂.' },
            { tekst: `± ${nl(rondAf(pao2 / (fio2 * 100), 1), 1)}`, waarom: 'De FiO₂ moet als fractie (0,21–1), niet als percentage.' },
          ],
          rng,
          4,
          4,
        ),
        uitleg: `P/F = ${pao2} / ${nl(fio2, 1)} = **${nl(Math.round(waarde), 0)}**. Normaal ≈ 100 / 0,21 ≈ 476.`,
        kop: KOP.ards,
      }),
      stap({
        vraag: 'Wat besluit je volgens de Berlijndefinitie?',
        opties: vasteKeuzes([ERNST_TEKST.geen, ERNST_TEKST.mild, ERNST_TEKST.matig, ERNST_TEKST.ernstig, ERNST_TEKST.formeel], ERNST_TEKST[juist]),
        uitleg: spontaan
          ? 'Het vierde criterium is P/F ≤ 300 **bij CPAP/PEEP ≥ 5 cm H₂O**: bij een spontaan ademende patiënt zonder CPAP kan je formeel geen ARDS vaststellen, ook al zijn de andere criteria (acuut binnen 7 dagen, bilaterale verdichtingen, niet-hydrostatisch) vervuld.'
          : `Acuut (binnen 7 dagen), bilaterale verdichtingen, niet-hydrostatisch (normale echo cor) en P/F ${nl(Math.round(waarde), 0)} bij PEEP ${peep}: ${ERNST_TEKST[ernst].toLowerCase()}. Ezelsbruggetje 3-2-1: grenzen bij 300, 200, 100.`,
        kop: KOP.ards,
        rodeDraad: ernst !== 'geen' && !spontaan ? 'Behandel causaal (de trigger: hier ' + trigger + ') én supportief (longprotectieve beademing, bij matig-ernstige ARDS buiklig, restrictief vocht).' : undefined,
      }),
    ],
    { pao2, fio2, pf: waarde, spontaan, peep, ernst: juist },
  )
}

// ---------------------------------------------------------------- MAP en septische shock
export const map = (s: number, d: number) => (s + 2 * d) / 3
function mapGen(rng: Rng): TrainerOpgave {
  const s = geheel(70, 160, rng)
  const d = geheel(35, Math.min(100, s - 25), rng)
  const m = map(s, d)
  const r = (x: number) => `± ${nl(Math.round(x), 0)} mmHg`
  const sepsis = kans(0.6, rng)
  const lactaat = stapjes(0.9, 6, 0.1, rng)
  if (sepsis) eis(Math.abs(m - 65) >= 3 && Math.abs(lactaat - 2) >= 0.2)
  const stappen = [
    stap({
      vraag: `Bereken de gemiddelde arteriële druk (MAP) bij een bloeddruk van ${s}/${d} mmHg.`,
      opties: keuzes(
        r(m),
        [
          { tekst: r((s + d) / 2), waarom: 'Het gewone gemiddelde: maar de diastole duurt dubbel zo lang en telt dus dubbel.' },
          { tekst: r((2 * s + d) / 3), waarom: 'De systolische druk dubbel geteld in plaats van de diastolische.' },
          { tekst: r(s - d), waarom: 'Dat is de polsdruk.' },
        ],
        rng,
        4,
        4,
      ),
      uitleg: `MAP = (BD syst + 2 × BD diast) / 3 = (${s} + 2 × ${d}) / 3 = **${r(m)}**. De diastolische druk telt dubbel omdat de diastole gemiddeld dubbel zo lang duurt. De MAP is de perfusiedruk van de organen.`,
      kop: KOP.sepsis,
    }),
  ]
  const juist = m < 65 && lactaat > 2 ? 'Septische shock' : 'Sepsis, (nog) geen septische shock'
  if (sepsis)
    stappen.push(
      stap({
        vraag: `Deze patiënt heeft sepsis (pneumonie, ΔSOFA 3) en kreeg al voldoende vocht. Zonder vasopressoren is de bloeddruk ${s}/${d} mmHg; lactaat ${nl(lactaat, 1)} mmol/l. Wat is het?`,
        opties: vasteKeuzes(['Sepsis, (nog) geen septische shock', 'Septische shock', 'Hypovolemische shock: eerst nog meer vocht'], juist),
        uitleg: `Septische shock = sepsis + **nood aan vasopressoren om de MAP > 65 mmHg** te houden **én lactaat > 2 mmol/l**, ondanks voldoende vocht ("65 en 2"). Hier: MAP ${nl(Math.round(m), 0)}, lactaat ${nl(lactaat, 1)}. ${juist === 'Septische shock' ? 'Mortaliteit > 40 %.' : 'Sepsis alleen: mortaliteit > 10 %.'}`,
        kop: KOP.sepsis,
        rodeDraad: 'Sepsis = medische urgentie: binnen het uur culturen en breedspectrumantibiotica en de bron aanpakken (causaal), vocht en zo nodig noradrenaline (supportief).',
      }),
    )
  return opgave('zt:gen:map', 'MAP', sepsis ? 'Een patiënt op de afdeling met koorts en een pneumonie.' : 'Een patiënt op de PAZA.', stappen, { s, d, map: m, sepsis, lactaat, juist })
}

// ---------------------------------------------------------------- osmolaliteit
export const osmolaliteit = (na: number, glu: number, ureum: number) => 2 * na + glu / 18 + ureum / 6
function osmo(rng: Rng): TrainerOpgave {
  const na = geheel(124, 152, rng)
  const glu = 10 * geheel(8, 50, rng)
  const ureum = 6 * geheel(4, 30, rng)
  const o = osmolaliteit(na, glu, ureum)
  const r = (x: number) => `± ${nl(Math.round(x), 0)} mOsm/kg`
  return opgave(
    'zt:gen:osmolaliteit',
    'Berekende osmolaliteit',
    `Labo: Na⁺ **${na} meq/l**, glycemie **${glu} mg/dl**, ureum **${ureum} mg/dl**.`,
    [
      stap({
        vraag: 'Hoeveel is de berekende osmolaliteit?',
        opties: keuzes(
          r(o),
          [
            { tekst: r(2 * na + glu / 18 + ureum / 18), waarom: 'Ureum gedeeld door 18: zo verspreekt de prof zich in de opname, de dia (ureum/6) is correct.' },
            { tekst: r(na + glu / 18 + ureum / 6), waarom: 'Natrium moet × 2 (de begeleidende anionen).' },
            { tekst: r(2 * na), waarom: 'Glucose en ureum vergeten.' },
          ],
          rng,
          4,
          4,
        ),
        uitleg: `2 × Na⁺ + glycemie/18 + ureum/6 = 2 × ${na} + ${glu}/18 + ${ureum}/6 = ${2 * na} + ${nl(glu / 18)} + ${nl(ureum / 6)} = **${r(o)}**. Natrium is het belangrijkste osmol.`,
        kop: KOP.natrium,
      }),
    ],
    { na, glu, ureum, osm: o },
  )
}

// ---------------------------------------------------------------- AKI op een creatininereeks
const DAGEN = ['bij opname', 'dag 1', 'dag 2', 'dag 3']
/** Per meting: AKI volgens H10 (in tienden mg/dl, dus zonder afrondingsfouten). */
export function akiPerDag(baseline: number, reeks: number[]): { aki: boolean; procent: boolean; stijging: boolean }[] {
  const t = (x: number) => Math.round(x * 10)
  return reeks.map((v, i) => {
    const procent = 2 * t(v) >= 3 * t(baseline)
    const vorige = reeks.slice(Math.max(0, i - 2), i).map(t)
    const stijging = vorige.some((x) => t(v) - x >= 3)
    return { aki: procent || stijging, procent, stijging }
  })
}
function aki(rng: Rng): TrainerOpgave {
  const voorbeeld = kans(0.15, rng)
  const baseline = voorbeeld ? 0.6 : stapjes(0.5, 1.3, 0.1, rng)
  const reeks: number[] = []
  let v = voorbeeld ? 0.8 : rondAf(baseline + stapjes(0, 0.2, 0.1, rng), 1)
  for (let i = 0; i < 4; i++) {
    if (voorbeeld) reeks.push([0.8, 0.9, 1.0, 1.1][i])
    else {
      reeks.push(v)
      v = rondAf(v + kies([0, 0.1, 0.1, 0.2, 0.2, 0.3], rng), 1)
    }
  }
  const per = akiPerDag(baseline, reeks)
  const eerste = per.findIndex((x) => x.aki)
  const juist = eerste < 0 ? 'Geen AKI' : DAGEN[eerste][0].toUpperCase() + DAGEN[eerste].slice(1)
  const lijst = ['Bij opname', 'Dag 1', 'Dag 2', 'Dag 3', 'Geen AKI']
  const regels = reeks.map((x, i) => {
    const p = per[i]
    const pct = Math.round((100 * (x - baseline)) / baseline)
    return `- ${DAGEN[i]}: ${nl(x, 1)} mg/dl = ${pct >= 0 ? '+' : ''}${pct} % t.o.v. de baseline${p.stijging ? ', en ≥ 0,3 hoger dan een meting van ≤ 48 u eerder' : ''} → ${p.aki ? '**AKI**' : 'geen AKI'}`
  })
  return opgave(
    'zt:gen:aki',
    'AKI op een creatininereeks',
    `Baseline creatinine (maanden geleden gemeten): **${nl(baseline, 1)} mg/dl**. Daarna, telkens 24 u na elkaar: ${reeks.map((x, i) => `${DAGEN[i]} **${nl(x, 1)}**`).join(', ')} mg/dl.`,
    [
      stap({
        vraag: 'Vanaf wanneer heeft de patiënt AKI?',
        opties: vasteKeuzes(lijst, juist),
        uitleg: `AKI = creatinine **≥ 0,3 mg/dl** hoger **binnen 48 u**, of **≥ 50 %** hoger dan de eigen baseline (over 1 week).\n\n${regels.join('\n')}\n\nSchrijf je redenering erbij (oude examenvraag, Z2 vraag 77).`,
        kop: KOP.aki,
        rodeDraad: eerste >= 0 ? 'Zoek de oorzaak (pre-, intra- of postrenaal) en behandel causaal; supportief: overvulling, acidose en hyperkaliëmie opvangen, zo nodig nierfunctievervangende therapie (AEIOU).' : undefined,
      }),
    ],
    { baseline, reeks: reeks.join(';'), eerste, voorbeeld },
  )
}

// ---------------------------------------------------------------- KCl
export const MEQ_PER_G_KCL = 13
function kcl(rng: Rng): TrainerOpgave {
  const naarMeq = kans(0.5, rng)
  if (naarMeq) {
    const g = kies([1, 2, 3, 4, 5, 6], rng)
    const r = (x: number) => `${nl(x, 1)} meq K⁺`
    return opgave(
      'zt:gen:kcl',
      'KCl: gram en meq',
      `Een patiënt met hypokaliëmie krijgt **${g} g KCl** (traag IV of per os).`,
      [
        stap({
          vraag: 'Hoeveel meq kalium is dat?',
          opties: keuzes(r(g * 13), [{ tekst: r(g * 10), waarom: 'Omrekening: 1 g KCl = 13 meq, niet 10.' }, { tekst: r(rondAf(g / 13, 1)), waarom: 'Gedeeld in plaats van vermenigvuldigd.' }, { tekst: r(g * 26), waarom: 'Dubbel geteld.' }], rng, 4, 4),
          uitleg: `**1 g KCl = 13 meq K⁺** → ${g} × 13 = **${r(g * 13)}**. Kalium IV altijd traag, nooit als bolus.`,
          kop: KOP.kalium,
        }),
      ],
      { g, meq: g * 13, naarMeq: true },
    )
  }
  const meq = kies([13, 20, 26, 39, 40, 52], rng)
  const r = (x: number) => `± ${nl(x, 1)} g KCl`
  return opgave(
    'zt:gen:kcl',
    'KCl: gram en meq',
    `In het onderhoudsinfuus wil je **${meq} meq K⁺** als KCl geven.`,
    [
      stap({
        vraag: 'Hoeveel gram KCl is dat?',
        opties: keuzes(r(rondAf(meq / 13, 1)), [{ tekst: r(rondAf(meq / 10, 1)), waarom: 'Omrekening: 1 g KCl = 13 meq, niet 10.' }, { tekst: r(meq * 13), waarom: 'Vermenigvuldigd in plaats van gedeeld.' }, { tekst: r(rondAf(meq / 26, 1)), waarom: 'Gedeeld door 26: dat is 2 × 13.' }], rng, 4, 4),
        uitleg: `1 g KCl = 13 meq K⁺ → ${meq} / 13 = **${r(rondAf(meq / 13, 1))}**.`,
        kop: KOP.kalium,
      }),
    ],
    { meq, g: meq / 13, naarMeq: false },
  )
}

// ---------------------------------------------------------------- Apfel
export const APFEL_RISICO = [10, 20, 40, 60, 80]
function apfel(rng: Rng): TrainerOpgave {
  const vrouw = kans(0.55, rng)
  const roker = kans(0.3, rng)
  const ponv = kans(0.35, rng)
  const opioiden = kans(0.75, rng)
  const n = [vrouw, !roker, ponv, opioiden].filter(Boolean).length
  const leeftijd = geheel(22, 80, rng)
  const ruis = neem(['obees', 'diabetes type 2', 'hypertensie', 'COPD'], geheel(0, 2, rng), rng)
  const ingreep = kies(['een laparoscopische cholecystectomie', 'een kniearthroscopie', 'een liesbreukherstel', 'een schildklieroperatie'], rng)
  const stappen = [
    stap({
      vraag: 'Hoeveel Apfel-risicofactoren heeft deze patiënt?',
      opties: vasteKeuzes(['0', '1', '2', '3', '4'], String(n)),
      uitleg: `Vier factoren, elk 1 punt: **vrouw** (${vrouw ? 'ja' : 'nee'}), **niet-roker** (${roker ? 'nee, rookt' : 'ja'}), **voorgeschiedenis van PONV of reisziekte** (${ponv ? 'ja' : 'nee'}), **postoperatieve opioïden** (${opioiden ? 'ja' : 'nee'}) = **${n}**. Leeftijd${ruis.length ? `, ${ruis.join(', ')}` : ''} tellen niet mee.`,
      kop: KOP.apfel,
    }),
    stap({
      vraag: 'Hoe groot is het risico op PONV?',
      opties: vasteKeuzes(APFEL_RISICO.map((x) => `± ${x} %`), `± ${APFEL_RISICO[n]} %`),
      uitleg: `0 → 10 %, 1 → 20 %, 2 → 40 %, 3 → 60 %, 4 → 80 %. Met ${n} factor${n === 1 ? '' : 'en'}: **± ${APFEL_RISICO[n]} %**.`,
      kop: KOP.apfel,
    }),
  ]
  if (n >= 1)
    stappen.push(
      stap({
        vraag: 'Hoeveel profylactische anti-emetica volgens de richtlijn (5e consensus, 2025)?',
        opties: vasteKeuzes(['Geen profylaxe', '1 middel', '2 middelen', '3–4 middelen'], n <= 2 ? '2 middelen' : '3–4 middelen'),
        uitleg: '1–2 risicofactoren → 2 profylactische middelen; ≥ 3 → 3–4 middelen. Elk anti-emeticum verlaagt het risico met ongeveer 20 %, dus combineren loont (bv. dexamethason bij het begin, ondansetron op het einde). Verlaag ook het risico zelf: opioïdsparend werken, volatiele anesthetica vermijden (TIVA met propofol).',
        kop: KOP.ponvBeh,
        valkuil: ruis.includes('diabetes type 2') ? 'Dexamethason: let op bij diabetici (hyperglykemie).' : undefined,
      }),
    )
  return opgave(
    'zt:gen:apfel',
    'Apfel-score',
    `${vrouw ? 'Vrouw' : 'Man'} van ${leeftijd} jaar${ruis.length ? `, ${ruis.join(', ')}` : ''}, ${roker ? 'rookt' : 'rookt niet'}, ${ponv ? 'werd vroeger misselijk na een narcose en is snel wagenziek' : 'geen misselijkheid na vroegere narcoses, niet wagenziek'}. Gepland: ${ingreep}${opioiden ? '; postoperatief krijgt hij/zij opioïden' : '; postoperatief geen opioïden nodig'}.`,
    stappen,
    { vrouw, roker, ponv, opioiden, n },
  )
}

// ---------------------------------------------------------------- Aldrete
const ALDRETE = ['Ademhaling', 'Zuurstofsaturatie', 'Bewustzijn', 'Circulatie (bloeddruk)', 'Activiteit (ledematen bewegen)']
function aldrete(rng: Rng): TrainerOpgave {
  const punten: number[] = ALDRETE.map(() => (kans(0.75, rng) ? 2 : kans(0.75, rng) ? 1 : 0))
  const som = punten.reduce((a, b) => a + b, 0)
  eis(som >= 6)
  const naarAfdeling = som >= 9
  return opgave(
    'zt:gen:aldrete',
    'Aldrete-score',
    `Op de PAZA scoort de verpleegkundige de gemodificeerde Aldrete-score (0–2 per domein): ${ALDRETE.map((a, i) => `${a.toLowerCase()} **${punten[i]}**`).join(', ')}.`,
    [
      stap({
        vraag: 'Hoeveel is de score?',
        opties: keuzes(`${som}/10`, [`${som - 1}/10`, `${Math.min(10, som + 1)}/10`, `${som - 2}/10`, `${som + 2 > 10 ? som - 3 : som + 2}/10`], rng, 4, 4),
        uitleg: `${punten.join(' + ')} = **${som}/10**.`,
        kop: KOP.aldrete,
      }),
      stap({
        vraag: 'Mag de patiënt van de PAZA naar de gewone afdeling?',
        opties: vasteKeuzes(['Ja (score ≥ 9/10)', 'Nee, nog niet (score < 9/10)'], naarAfdeling ? 'Ja (score ≥ 9/10)' : 'Nee, nog niet (score < 9/10)'),
        uitleg: `Naar de afdeling bij een Aldrete-score van **≥ 9/10** (cursus prof. Rex, juist/fout-vraag juni 2026). Hier ${som}/10.`,
        kop: KOP.aldrete,
        valkuil: som === 8 ? 'Prof. Van de Velde noemde in het klinisch college 8 of meer; leer de waarde van prof. Rex (≥ 9).' : undefined,
      }),
    ],
    { som, naarAfdeling },
  )
}

// ---------------------------------------------------------------- Lee RCRI
const LEE_PATIENT: { tekst: string; lee: boolean; groep?: string }[] = [
  { tekst: 'een myocardinfarct drie jaar geleden', lee: true },
  { tekst: 'hartfalen', lee: true },
  { tekst: 'een TIA vorig jaar', lee: true },
  { tekst: 'insulineafhankelijke diabetes', lee: true, groep: 'diabetes' },
  { tekst: 'creatinine 2,4 mg/dl', lee: true, groep: 'nier' },
]
const NIET_LEE: { tekst: string; waarom: string; groep?: string }[] = [
  { tekst: 'leeftijd 79 jaar', waarom: 'Leeftijd zit niet in de Lee-index (examenvraag juni 2026).' },
  { tekst: 'hypertensie', waarom: 'Hypertensie is geen Lee-factor.' },
  { tekst: 'type 2-diabetes onder metformine (geen insuline)', groep: 'diabetes', waarom: 'Alleen insulineafhankelijke diabetes telt (de Amerikanen tellen ook niet-insulineafhankelijke diabetes: detail).' },
  { tekst: 'creatinine 1,4 mg/dl', groep: 'nier', waarom: 'Nierinsufficiëntie telt pas vanaf creatinine ≥ 2 mg/dl.' },
  { tekst: 'roken (30 pakjaren)', waarom: 'Roken is geen Lee-factor.' },
]
const INGREPEN = [
  { tekst: 'een open colonresectie', lee: true, waarom: 'intraperitoneaal' },
  { tekst: 'een lobectomie via thoracotomie', lee: true, waarom: 'intrathoracaal' },
  { tekst: 'een aorto-bifemorale bypass', lee: true, waarom: 'suprainguïnaal vasculair' },
  { tekst: 'een kniearthroscopie', lee: false, waarom: 'geen hoogrisicochirurgie' },
  { tekst: 'een osteosynthese van een polsfractuur', lee: false, waarom: 'geen hoogrisicochirurgie' },
]
function lee(rng: Rng): TrainerOpgave {
  const ziekten = neem(LEE_PATIENT, geheel(1, 4, rng), rng)
  // geen tegenstrijdige patiënt: wat al als Lee-factor gekozen is (diabetes, creatinine), komt niet terug als ruis
  const bezet = new Set(ziekten.map((z) => z.groep).filter(Boolean))
  const ruis = neem(NIET_LEE.filter((r) => !r.groep || !bezet.has(r.groep)), geheel(1, 2, rng), rng)
  const ingreep = kies(INGREPEN, rng)
  const n = ziekten.length + (ingreep.lee ? 1 : 0)
  eis(n >= 2)
  const stappen = [
    stap({
      vraag: 'Hoeveel factoren van de Lee Revised Cardiac Risk Index heeft deze patiënt?',
      opties: keuzes(String(n), [String(n + ruis.length), String(n - 1), String(n + 1), String(n + ruis.length + 1)], rng, 4, 4),
      uitleg: `Zes factoren: ischemisch hartlijden, hartfalen, cerebrovasculair lijden, insulineafhankelijke diabetes, nierinsufficiëntie (creatinine ≥ 2 mg/dl) en hoogrisicochirurgie (intraperitoneaal, intrathoracaal, suprainguïnaal vasculair). Hier: ${[...ziekten.map((z) => z.tekst), ...(ingreep.lee ? [`${ingreep.tekst} (${ingreep.waarom})`] : [])].join(', ')} = **${n}**. Niet: ${[...ruis.map((r) => r.tekst), ...(ingreep.lee ? [] : [`${ingreep.tekst} (${ingreep.waarom})`])].join(', ')}.`,
      kop: KOP.lee,
    }),
    stap({
      vraag: 'Welk gegeven van deze patiënt telt níet mee in de Lee-index?',
      opties: keuzes({ tekst: ruis[0].tekst[0].toUpperCase() + ruis[0].tekst.slice(1), waarom: ruis[0].waarom }, [...ziekten, ...(ingreep.lee ? [ingreep] : [])].map((z) => z.tekst[0].toUpperCase() + z.tekst.slice(1)), rng, 4, 2),
      uitleg: `${ruis[0].waarom} Ezelsbruggetje: "hart, hart, hoofd, suiker, nier + grote snede".`,
      kop: KOP.lee,
    }),
  ]
  if (n >= 3)
    stappen.push(
      stap({
        vraag: 'Wat betekent dat aantal?',
        opties: keuzes('± 15 % risico op infarct, hartstilstand of overlijden binnen 30 dagen', ['± 1 % risico: geen extra evaluatie nodig', '± 50 % risico op een perioperatief infarct', 'Een absolute contra-indicatie voor de ingreep'], rng, 4, 4),
        uitleg: 'Met ≥ 3 factoren is het risico op infarct, hartstilstand of overlijden binnen 30 dagen ongeveer 15 %. Combineer met de functionele capaciteit (haalt hij 4 MET, één verdieping trappen?).',
        kop: KOP.lee,
      }),
    )
  return opgave(
    'zt:gen:lee',
    'Lee-index',
    `Patiënt gepland voor **${ingreep.tekst}**. Voorgeschiedenis: ${schud([...ziekten.map((z) => z.tekst), ...ruis.map((r) => r.tekst)], rng).join(', ')}.`,
    stappen,
    { n, ingreepLee: ingreep.lee, ziekten: ziekten.length },
  )
}

// ---------------------------------------------------------------- Alvarado
export type AlvaradoItem = { naam: string; punten: number }
export const ALVARADO: AlvaradoItem[] = [
  { naam: 'Migratie van de pijn naar de rechter onderbuik', punten: 1 },
  { naam: 'Anorexie', punten: 1 },
  { naam: 'Nausea en braken', punten: 1 },
  { naam: 'Drukpijn rechter fossa', punten: 2 },
  { naam: 'Loslaatpijn', punten: 1 },
  { naam: 'Temperatuur ≥ 37,3 °C', punten: 1 },
  { naam: 'Leukocytose ≥ 10 000/mm³', punten: 2 },
  { naam: 'Linksverschuiving (> 75 % neutrofielen)', punten: 1 },
]
export const alvaradoBeleid = (s: number) => (s >= 9 ? 'Laparoscopie' : s >= 7 ? 'Echo of CT' : 'Observatie')
function alvarado(rng: Rng): TrainerOpgave {
  const aan = ALVARADO.map(() => kans(0.65, rng))
  const zonderLabo = kans(0.15, rng)
  if (zonderLabo) {
    aan[6] = false
    aan[7] = false
  }
  const temp = aan[5] ? kies(['37,4', '37,8', '38,2', '38,6'], rng) : kies(['36,8', '37,0', '37,2'], rng)
  const wbc = aan[6] ? kies(['11 200', '13 800', '16 500'], rng) : kies(['7 400', '8 900', '9 600'], rng)
  const neutro = aan[7] ? kies(['78', '82', '88'], rng) : kies(['60', '68', '74'], rng)
  const score = ALVARADO.reduce((s, it, i) => s + (aan[i] ? it.punten : 0), 0)
  const geslacht = kies(['Vrouw', 'Man'], rng)
  const zinnen = [
    aan[0] ? 'de pijn begon rond de navel en zakte naar rechtsonder' : 'de pijn zit van bij het begin rechtsonder',
    aan[1] ? 'geen eetlust' : 'eet normaal',
    aan[2] ? 'misselijk, braakte twee keer' : 'niet misselijk',
    aan[3] ? 'duidelijke drukpijn in de rechter fossa iliaca' : 'buik soepel, geen duidelijke drukpijn rechtsonder',
    aan[4] ? 'loslaatpijn' : 'geen loslaatpijn',
    `temperatuur ${temp} °C`,
    zonderLabo ? 'labo nog niet beschikbaar' : `leukocyten ${wbc}/mm³ met ${neutro} % neutrofielen`,
  ]
  const beleid = alvaradoBeleid(score)
  const PPV: Record<string, string> = { Laparoscopie: 'PPV 92 %', 'Echo of CT': 'PPV 73 % alleen, 100 % met een positieve CT', Observatie: score >= 5 ? 'PPV slechts 33 %' : 'NPV 85 %' }
  return opgave(
    'zt:gen:alvarado',
    'Alvarado-score',
    `${geslacht} van ${geheel(18, 45, rng)} jaar met buikpijn: ${zinnen.join('; ')}.`,
    [
      stap({
        vraag: 'Hoeveel is de Alvarado-score?',
        opties: keuzes(`${score}/10`, [`${score + 1}/10`, `${Math.max(0, score - 1)}/10`, `${score + 2}/10`, `${Math.max(0, score - 2)}/10`].filter((t) => Number(t.split('/')[0]) <= 10), rng, 4, 3),
        uitleg: `MANTRELS: ${ALVARADO.map((it, i) => `${it.naam.toLowerCase()} ${aan[i] ? it.punten : 0}`).join(', ')} = **${score}/10**. De twee dubbele items: drukpijn en leukocytose.${zonderLabo ? ' Zonder labo kom je nooit aan 9–10.' : ''}`,
        kop: KOP.alvarado,
      }),
      stap({
        vraag: 'Wat is je beleid?',
        opties: vasteKeuzes(['Observatie', 'Echo of CT', 'Laparoscopie', 'Exploratieve laparotomie'], beleid, { 'Exploratieve laparotomie': 'Een exploratieve laparotomie is nooit de eerste stap.' }),
        uitleg: `9–10: laparoscopie; 7–8: echo of CT; 5–6: (observatie); 0–4: observatie. Bij ${score}: **${beleid.toLowerCase()}** (${PPV[beleid]}). Hoe hoger de score, hoe minder je nog een extra test nodig hebt.`,
        kop: KOP.alvarado,
      }),
    ],
    { score, beleid, zonderLabo },
  )
}

// ---------------------------------------------------------------- ΔSOFA
const ORGANEN = ['CZS (GCS)', 'Respiratoir (P/F)', 'Cardiovasculair (MAP)', 'Lever (bilirubine)', 'Nier (creatinine)', 'Stolling (plaatjes)']
function sofa(rng: Rng): TrainerOpgave {
  const basis = ORGANEN.map(() => 0)
  const chronisch = kans(0.4, rng)
  if (chronisch) basis[4] = geheel(1, 2, rng)
  const nu = basis.map((b) => Math.min(4, b + (kans(0.45, rng) ? geheel(1, 2, rng) : 0)))
  const delta = nu.reduce((a, b) => a + b, 0) - basis.reduce((a, b) => a + b, 0)
  const shock = delta >= 2 && kans(0.35, rng)
  if (shock) nu[2] = Math.max(nu[2], 3)
  const d = nu.reduce((a, b) => a + b, 0) - basis.reduce((a, b) => a + b, 0)
  const lactaat = shock ? stapjes(2.6, 8, 0.1, rng) : stapjes(0.9, 1.8, 0.1, rng)
  const juist = d < 2 ? 'Infectie zonder sepsis (ΔSOFA < 2)' : shock ? 'Septische shock' : 'Sepsis'
  const totaal = nu.reduce((a, b) => a + b, 0)
  return opgave(
    'zt:gen:sofa',
    'ΔSOFA en Sepsis-3',
    `Patiënt met een **pneumonie**. ${chronisch ? `Gekende chronische nierinsufficiëntie (baseline nier-SOFA ${basis[4]}); de andere organen waren vooraf normaal (0).` : 'Vooraf geen orgaandysfunctie (baseline SOFA 0).'} ${shock ? `Ondanks voldoende vocht is **noradrenaline** nodig om de MAP > 65 mmHg te houden; lactaat **${nl(lactaat, 1)} mmol/l**.` : `Geen vasopressoren nodig; lactaat ${nl(lactaat, 1)} mmol/l.`}`,
    [
      stap({
        vraag: 'Hoeveel is de ΔSOFA?',
        opties: keuzes(String(d), [{ tekst: String(totaal), waarom: 'Dat is de SOFA van nu; de baseline moet eraf.' }, String(d + 1), String(Math.max(0, d - 1)), String(d + 2)], rng, 4, 4),
        uitleg: `SOFA nu ${nu.join(' + ')} = ${totaal}; baseline ${basis.reduce((a, b) => a + b, 0)}; **ΔSOFA = ${d}**. Het gaat om de stijging: een chronisch verhoogde score (bv. nierinsufficiëntie) telt niet als nieuwe orgaandysfunctie.`,
        kop: KOP.sofa,
      }),
      stap({
        vraag: 'Wat is het volgens Sepsis-3?',
        opties: vasteKeuzes(['Infectie zonder sepsis (ΔSOFA < 2)', 'Sepsis', 'Septische shock'], juist),
        uitleg: `Sepsis = infectie + **ΔSOFA ≥ 2** (mortaliteit > 10 %). Septische shock = sepsis + vasopressoren nodig voor een MAP > 65 mmHg **én** lactaat > 2 mmol/l ondanks voldoende vocht (mortaliteit > 40 %).`,
        kop: KOP.sepsis,
        rodeDraad: d >= 2 ? 'Sepsis = urgentie: binnen het uur culturen, breedspectrumantibiotica en broncontrole (causaal), vocht en zo nodig noradrenaline (supportief).' : undefined,
      }),
    ],
    { delta: d, totaal, shock, lactaat, chronisch },
    ORGANEN.map((o, i) => ({ naam: o, waarde: `${basis[i]} → ${nu[i]}` })),
  )
}

// ---------------------------------------------------------------- nuchterheid
export const NUCHTER_UUR = { vet: 8, licht: 6, helder: 1 } as const
const INNAME = [
  { soort: 'vet' as const, tekst: 'een hamburger met frietjes' },
  { soort: 'licht' as const, tekst: 'een toast met yoghurt' },
  { soort: 'helder' as const, tekst: 'een glas water' },
  { soort: 'helder' as const, tekst: 'een zwarte koffie' },
  { soort: 'helder' as const, tekst: 'fruitsap zonder vruchtvlees' },
]
const klok = (min: number) => `${String(Math.floor(min / 60) % 24).padStart(2, '0')}:${String(min % 60).padStart(2, '0')}`
function nuchter(rng: Rng): TrainerOpgave {
  const eerste = kies(INNAME.slice(0, 2), rng)
  const t1 = 60 * geheel(5, 8, rng) + kies([0, 30], rng)
  const metDrank = kans(0.6, rng)
  const drank = kies(INNAME.slice(2), rng)
  const t2 = t1 + 60 * geheel(1, 4, rng)
  const klaar = Math.max(t1 + 60 * NUCHTER_UUR[eerste.soort], metDrank ? t2 + 60 : 0)
  const fout = [t1 + 60, t1 + 120, t1 + 60 * (eerste.soort === 'vet' ? 6 : 8), metDrank ? t2 + 120 : t1 + 240, t1 + 60 * 4].map(klok)
  return opgave(
    'zt:gen:nuchter',
    'Nuchterheid',
    `Electieve ingreep vandaag. De patiënt at om **${klok(t1)}** ${eerste.tekst}${metDrank ? ` en dronk om **${klok(t2)}** ${drank.tekst}` : ''}.`,
    [
      stap({
        vraag: 'Vanaf hoe laat mag de anesthesie ten vroegste starten (nuchterheidsregels UZ Leuven)?',
        opties: keuzes(klok(klaar), fout, rng, 4, 4),
        uitleg: `Vetrijk voedsel **8 u**, lichtverteerbaar voedsel **6 u**, heldere dranken **1 u** vooraf. ${eerste.tekst[0].toUpperCase()}${eerste.tekst.slice(1)} om ${klok(t1)} + ${NUCHTER_UUR[eerste.soort]} u = ${klok(t1 + 60 * NUCHTER_UUR[eerste.soort])}${metDrank ? `; ${drank.tekst} om ${klok(t2)} + 1 u = ${klok(t2 + 60)}` : ''}. De laatste telt: **${klok(klaar)}**.`,
        kop: KOP.nuchter,
        valkuil: metDrank ? 'Heldere dranken mogen tot 1 u vooraf (vroeger 2 u): een patiënt die te lang niets drinkt, is gedehydrateerd en gestrest.' : undefined,
      }),
      stap({
        vraag: 'Stel dat de ingreep dringend is en niet kan wachten. Wat doe je?',
        opties: keuzes(
          'Rapid sequence induction (crush-inductie), eventueel met een antacidum of PPI vooraf',
          [
            { tekst: 'Locoregionale anesthesie: dan hoeft hij niet nuchter te zijn', waarom: 'Locoregionale anesthesie ontslaat je niet van nuchterheid: je moet altijd kunnen overschakelen op algemene anesthesie.' },
            { tekst: 'Een gewone inductie: 1 uur nuchter volstaat altijd', waarom: '1 uur geldt alleen voor heldere dranken.' },
            { tekst: 'Een maagsonde plaatsen en dan een gewone inductie', waarom: 'Bij een niet-nuchtere patiënt doe je een crush-inductie.' },
          ],
          rng,
          4,
          4,
        ),
        uitleg: 'Bij een niet-nuchtere patiënt die toch dringend geopereerd moet worden: **rapid sequence induction** (snel werkend spierrelaxans: succinylcholine of hoge dosis rocuronium). Anesthesie schakelt de beschermreflexen uit: aspiratie van zuur maagsap (syndroom van Mendelson) kan tot ARDS leiden.',
        kop: KOP.nuchter,
        rodeDraad: 'Verantwoord je keuze met voor- en nadelen bij deze patiënt: uitstel bij een urgente ingreep schaadt, maar niet nuchter = aspiratierisico.',
      }),
    ],
    { t1, soort: eerste.soort, metDrank, t2, klaar },
  )
}

export const REKEN: Generator[] = [
  { id: 'zt:gen:plasma-expansie', naam: 'Plasma-expansie per vloeistof', groep: 'reken', hoofdstuk: 13, kop: KOP.plasma.kop, vaardigheid: 'rekenen', maak: (r) => metHerkansing(() => plasmaExpansie(r)) },
  { id: 'zt:gen:onderhoud-30', naam: 'Onderhoudsvocht: 30 ml/kg/dag', groep: 'reken', hoofdstuk: 13, kop: KOP.vocht.kop, vaardigheid: 'rekenen', maak: (r) => metHerkansing(() => onderhoud(r)) },
  { id: 'zt:gen:onderhoud-421', naam: 'Onderhoudsvocht: 4-2-1-regel', groep: 'reken', hoofdstuk: 13, kop: KOP.vocht.kop, vaardigheid: 'rekenen', maak: (r) => metHerkansing(() => onderhoud421(r)) },
  { id: 'zt:gen:basisbehoefte', naam: 'Basisbehoeften water, Na, K, Cl', groep: 'reken', hoofdstuk: 13, kop: KOP.vocht.kop, vaardigheid: 'rekenen', maak: (r) => metHerkansing(() => basisbehoefte(r)) },
  { id: 'zt:gen:pf-ards', naam: 'P/F-ratio en ernst van ARDS', groep: 'reken', hoofdstuk: 11, kop: KOP.ards.kop, vaardigheid: 'classificeren', maak: (r) => metHerkansing(() => pf(r)) },
  { id: 'zt:gen:map', naam: 'MAP en septische shock', groep: 'reken', hoofdstuk: 12, kop: KOP.sepsis.kop, vaardigheid: 'rekenen', maak: (r) => metHerkansing(() => mapGen(r)) },
  { id: 'zt:gen:osmolaliteit', naam: 'Berekende osmolaliteit', groep: 'reken', hoofdstuk: 13, kop: KOP.natrium.kop, vaardigheid: 'rekenen', maak: (r) => metHerkansing(() => osmo(r)) },
  { id: 'zt:gen:aki', naam: 'AKI op een creatininereeks', groep: 'reken', hoofdstuk: 10, kop: KOP.aki.kop, vaardigheid: 'classificeren', maak: (r) => metHerkansing(() => aki(r)) },
  { id: 'zt:gen:kcl', naam: 'KCl: gram en meq', groep: 'reken', hoofdstuk: 13, kop: KOP.kalium.kop, vaardigheid: 'rekenen', maak: (r) => metHerkansing(() => kcl(r)) },
  { id: 'zt:gen:apfel', naam: 'Apfel-score en PONV-profylaxe', groep: 'reken', hoofdstuk: 4, kop: KOP.apfel.kop, vaardigheid: 'classificeren', maak: (r) => metHerkansing(() => apfel(r)) },
  { id: 'zt:gen:aldrete', naam: 'Aldrete-score', groep: 'reken', hoofdstuk: 4, kop: KOP.aldrete.kop, vaardigheid: 'classificeren', maak: (r) => metHerkansing(() => aldrete(r)) },
  { id: 'zt:gen:lee', naam: 'Lee-index', groep: 'reken', hoofdstuk: 1, kop: KOP.lee.kop, vaardigheid: 'classificeren', maak: (r) => metHerkansing(() => lee(r)) },
  { id: 'zt:gen:alvarado', naam: 'Alvarado-score', groep: 'reken', hoofdstuk: 9, kop: KOP.alvarado.kop, vaardigheid: 'classificeren', maak: (r) => metHerkansing(() => alvarado(r)) },
  { id: 'zt:gen:sofa', naam: 'ΔSOFA en Sepsis-3', groep: 'reken', hoofdstuk: 12, kop: KOP.sofa.kop, vaardigheid: 'classificeren', maak: (r) => metHerkansing(() => sofa(r)) },
  { id: 'zt:gen:nuchter', naam: 'Nuchterheidsuren', groep: 'reken', hoofdstuk: 1, kop: KOP.nuchter.kop, vaardigheid: 'rekenen', maak: (r) => metHerkansing(() => nuchter(r)) },
]
