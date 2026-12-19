// Het oorzaak-gevolgnetwerk van de pijltjestrainer: per scenario en per fase welke variabele stijgt, daalt of
// ongeveer gelijk blijft, met per pijl de oorzaak (waar de pijl vandaan komt), een korte uitleg en de sectie van de
// samenvatting (H5–H9, H2). Alleen richtingen die de samenvatting geeft of die er rechtstreeks uit volgen
// (MAP = CO × SVR, CO = HR × SV, polsdruk volgt het SV). Twijfels staan in TWIJFELS.md en worden niet gevraagd.

export type Richting = 'op' | 'neer' | 'gelijk'

export const VARIABELEN = {
  HR: { kort: 'HR', naam: 'de hartfrequentie (HR)' },
  SV: { kort: 'SV', naam: 'het slagvolume (SV)' },
  CO: { kort: 'CO', naam: 'het hartdebiet (CO)' },
  MAP: { kort: 'MAP', naam: 'de bloeddruk (MAP)' },
  SVR: { kort: 'SVR', naam: 'de systemische vaatweerstand (SVR)' },
  RAP: { kort: 'RAP', naam: 'de rechteratriumdruk (RAP)' },
  PP: { kort: 'Polsdruk', naam: 'de polsdruk' },
  SvO2: { kort: 'SvO₂', naam: 'de gemengd veneuze saturatie (SvO₂)' },
  ADH: { kort: 'ADH', naam: 'de ADH-vrijstelling (vasopressine)' },
  ANP: { kort: 'ANP', naam: 'de ANP-vrijstelling' },
  renine: { kort: 'Renine', naam: 'de reninevrijstelling (RAAS)' },
  symp: { kort: 'Sympathicus', naam: 'de orthosympathische activiteit' },
  vagus: { kort: 'Vagus', naam: 'de vagale (parasympathische) activiteit' },
  baro: { kort: 'Baroreceptoren', naam: 'de vuurfrequentie van de baroreceptoren' },
  VR: { kort: 'Veneuze return', naam: 'de veneuze return' },
  volume: { kort: 'Bloedvolume', naam: 'het bloedvolume' },
  sys: { kort: 'Systolisch', naam: 'de systolische druk' },
  dia: { kort: 'Diastolisch', naam: 'de diastolische druk' },
  sysInsp: { kort: 'Systolisch bij inspiratie', naam: 'de systolische druk tijdens de inspiratie' },
  hersen: { kort: 'Hersenflow', naam: 'de hersendoorbloeding' },
  coronair: { kort: 'Coronaire flow', naam: 'de coronaire flow' },
  darm: { kort: 'Darmflow', naam: 'de darmdoorbloeding' },
  huid: { kort: 'Huidflow', naam: 'de huiddoorbloeding' },
  spier: { kort: 'Spierflow', naam: 'de doorbloeding van de skeletspieren' },
  diurese: { kort: 'Diurese', naam: 'de diurese (urinedebiet)' },
} as const

export type VarId = keyof typeof VARIABELEN
export const VAR_IDS = Object.keys(VARIABELEN) as VarId[]

/** Oorzaak van een pijl: een andere variabele of de uitlokkende oorzaak van het scenario. */
export type Bron = VarId | 'oorzaak'

/** Eén pijl in het netwerk: variabele `v` gaat in richting `r`, door `door`. */
export type Effect = {
  v: VarId
  r: Richting
  door: Bron[]
  uitleg: string
  sectie: string
  /** de richting volgt rechtstreeks uit een formule (niet letterlijk in de samenvatting) */
  afgeleid?: 'MAP = CO × SVR' | 'CO = HR × SV' | 'polsdruk volgt het SV' | 'polsdruk = systolisch − diastolisch'
}

/** Een uitspraak die wel of niet gebeurt (voor "welk mechanisme gebeurt NIET?"). */
export type Uitspraak = { tekst: string; uitleg: string; sectie: string }

export type Fase = {
  id: string
  /** korte naam, bv. "Fase I" of "na compensatie" */
  naam: string
  /** volledige situatie voor in de vraag, bv. "tijdens fase I van de Valsalva-manoeuvre" */
  situatie: string
  effecten: Effect[]
  /** mechanismen die gebeuren (naast de pijlen) */
  wel?: Uitspraak[]
  /** mechanismen die NIET gebeuren (uit de samenvatting, vaak een klassieke examenfout) */
  niet?: Uitspraak[]
}

export type Keten = { titel: string; stappen: string[]; sectie: string }

export type Scenario = {
  id: string
  naam: string
  /** label van de oorzaakknoop in het netwerk */
  oorzaak: string
  /** waarden van ?instelling= die naar dit scenario wijzen */
  sleutels: string[]
  /** groep voor ?instelling=shock */
  shock?: boolean
  /** de fasen volgen elkaar in de tijd op (voor "eerst … dan …") */
  verloop?: boolean
  fasen: Fase[]
  keten?: Keten
  /** NIET-vraag met een eigen vraagzin (bv. "wat draagt niet bij tot het falen van …?") */
  nietVraag?: { vraag: string; niet: Uitspraak[]; wel: Uitspraak[] }
}

// secties (samenvatting.json)
const S = {
  bloedProbleem: 'bl9-het-probleem-2',
  bloedComp1: 'bl9-compensatie-1-de-bloeddruk-herstellen-neurohormo',
  bloedComp2: 'bl9-compensatie-2-het-intravasculaire-volume-herstel',
  shockTypes: 'bl9-vier-types-circulatoire-shock',
  shockHemo: 'bl9-hemodynamiek-low-output-tegenover-high-output',
  shockDo2: 'bl9-do2-en-vo2',
  shockAbcd: 'bl9-klinische-presentatie-abcd',
  orthoProbleem: 'bl9-het-probleem',
  orthoRespons: 'bl9-de-orthostatische-respons-vier-mechanismen',
  orthoFaalt: 'bl9-als-de-respons-faalt',
  stress: 'bl9-de-fight-or-flight-respons',
  vasovagaal: 'bl9-de-vasovagale-syncope',
  inspanning: 'bl9-de-cardiovasculaire-respons',
  inspanningType: 'bl9-bloeddruk-en-het-type-inspanning',
  hfCirkel: 'bl9-hfref-de-neurohormonale-vicieuze-cirkel',
  hfDyspnee: 'bl9-waarom-geeft-hartfalen-dyspnee',
  valsalva: 'bl9-de-valsalva-manoeuvre',
  hartLong: 'bl9-hart-longinteractie-en-de-valsalva-manoeuvre',
  systeem: 'bl9-controlesystemen-werken-samen',
  cushing: 'bl8-de-cushing-reflex',
  huid: 'bl8-de-huid',
  darm: 'bl8-inspanning-bloeding-en-shock',
  atriaal: 'bl7-wat-gebeurt-er-bij-een-verhoogde-atriale-vulling',
  baroreflex: 'bl7-de-baroreflex-samengevat',
  coVolume: 'bl7-hartdebiet-en-effectief-circulerend-volume-zijn',
  vasculair: 'bl7-de-vasculaire-functiecurve',
  samen: 'bl7-cardiale-en-vasculaire-functiecurve-samen',
  hfref: 'bl7-toepassing-hartfalen-met-verminderde-ejectiefrac',
  svo2: 'bl6-4-flow-meten',
  tamponade: 'bl6-diastolische-functie',
  polsdruk: 'bl5-vier-parameters-van-de-bloeddruk',
  raas: 'bl2-extrinsiek-2-hormonen-raas-en-avp',
} as const

const e = (v: VarId, r: Richting, door: Bron[], uitleg: string, sectie: string, afgeleid?: Effect['afgeleid']): Effect => ({ v, r, door, uitleg, sectie, ...(afgeleid ? { afgeleid } : {}) })
const u = (tekst: string, uitleg: string, sectie: string): Uitspraak => ({ tekst, uitleg, sectie })

export const SCENARIOS: Scenario[] = [
  {
    id: 'bloeding',
    verloop: true,
    naam: 'Bloeding',
    oorzaak: 'Bloedverlies',
    sleutels: ['bloeding', 'bloedverlies', 'hemorragie'],
    fasen: [
      {
        id: 'vroeg',
        naam: 'meteen na het bloedverlies',
        situatie: 'meteen na een bloeding, vóór de compensatie',
        effecten: [
          e('volume', 'neer', ['oorzaak'], 'Bloedverlies doet het (centraal) bloedvolume dalen.', S.bloedProbleem),
          e('VR', 'neer', ['volume'], 'Minder centraal bloedvolume geeft minder veneuze return (de vasculaire curve schuift naar links).', S.bloedProbleem),
          e('RAP', 'neer', ['VR'], 'De vullingsdruk daalt: ↓ bloedvolume → ↓ CVP en een lagere RAP (vasculaire curve naar links).', S.vasculair),
          e('SV', 'neer', ['VR'], 'Minder preload → minder slagvolume (Frank-Starling).', S.bloedProbleem),
          e('CO', 'neer', ['SV'], 'Een kleiner SV geeft een lager hartdebiet.', S.bloedProbleem),
          e('MAP', 'neer', ['CO'], '↓ CO → ↓ MAP (MAP = CO × SVR, de SVR is nog niet aangepast).', S.bloedProbleem),
          e('PP', 'neer', ['SV'], 'De polsdruk hangt af van het SV: een kleiner SV geeft een kleinere polsdruk.', S.polsdruk, 'polsdruk volgt het SV'),
          e('baro', 'neer', ['MAP'], 'Een lagere druk rekt de wand minder uit: de hogedrukbaroreceptoren vuren minder.', S.baroreflex),
          e('SvO2', 'neer', ['CO'], 'Bij een gelijk O₂-verbruik betekent een lager hartdebiet een lagere SvO₂ (elk treintje moet meer afladen).', S.svo2),
        ],
      },
      {
        id: 'gecompenseerd',
        naam: 'na compensatie (tot ± 20% verlies)',
        situatie: 'bij een gecompenseerde bloeding (tot ± 20% bloedverlies), na de neurohormonale compensatie',
        effecten: [
          e('volume', 'neer', ['oorzaak'], 'Het bloedvolume blijft lager dan normaal (het volume wordt pas over uren tot dagen hersteld).', S.bloedProbleem),
          e('symp', 'op', ['baro'], 'Orthosympathische activatie +++ via de hogedrukbaroreceptoren die minder vuren.', S.bloedComp1),
          e('vagus', 'neer', ['baro'], 'Bloeddruk daalt → de medulla verhoogt de ortho en verlaagt de para.', S.baroreflex),
          e('HR', 'op', ['symp'], 'De sympathicus geeft een tachycardie (en meer contractiliteit).', S.bloedComp1),
          e('SVR', 'op', ['symp'], 'Arteriolaire vasoconstrictie (sympathicus, angiotensine II, ADH): de SVR is hoger dan normaal.', S.bloedComp1),
          e('CO', 'neer', ['SV', 'HR'], 'Netto is de CO wel nog lager dan normaal.', S.bloedComp1),
          e('SV', 'neer', ['VR'], 'De CO is lager terwijl de HR hoger is: het SV is dus kleiner (CO = HR × SV).', S.bloedComp1, 'CO = HR × SV'),
          e('MAP', 'gelijk', ['CO', 'SVR'], 'De MAP kan behouden blijven tot ± 20% bloedverlies: een lagere CO maal een hogere SVR.', S.bloedComp1),
          e('RAP', 'neer', ['VR'], 'De venoconstrictie duwt de vasculaire curve maar deels terug: de vullingsdruk blijft lager.', S.bloedComp1),
          e('PP', 'neer', ['SV'], 'Kleiner SV → kleine polsdruk, met een snelle pols.', S.bloedProbleem),
          e('ADH', 'op', ['baro'], 'De lagedrukreceptoren in de atria vuren minder: meer ADH (vasopressine).', S.bloedComp1),
          e('ANP', 'neer', ['VR'], 'Minder gevulde atria: minder ANP.', S.bloedComp1),
          e('renine', 'op', ['symp'], 'Hypotensie en hypovolemie: de nier zet renine vrij (RAAS ↑, angiotensine II en aldosteron ↑).', S.raas),
          e('diurese', 'neer', ['symp', 'ADH', 'renine'], 'Renale vasoconstrictie, ↓ GFR, ADH en RAAS: minder urine (Na⁺- en waterretentie).', S.bloedComp2),
          e('huid', 'neer', ['symp'], 'Arteriolaire vasoconstrictie in de huid (en venoconstrictie van het huidreservoir): de patiënt ziet bleek.', S.bloedComp1),
          e('darm', 'neer', ['symp'], 'De splanchnische doorbloeding kan tot ± 25% van de rustwaarde dalen.', S.darm),
          e('SvO2', 'neer', ['CO'], 'De CO blijft lager: de weefsels extraheren meer O₂, de SvO₂ daalt.', S.svo2),
        ],
        wel: [
          u('Arteriolaire vasoconstrictie in huid, darm en spieren', 'Via de sympathicus (niet in hersenen en hart: autoregulatie).', S.bloedComp1),
          u('Venoconstrictie die de veneuze reservoirs mobiliseert', 'De huid en de splanchnische vaten worden leeggeknepen.', S.bloedComp1),
          u('Transcapillary refill: water van het interstitium naar de capillairen', 'P_c daalt door de arteriolaire constrictie: absorptie, met hemodilutie.', S.bloedComp2),
          u('Meer vasopressine (ADH)', 'Via de lagedrukreceptoren en de baroreceptoren.', S.bloedComp1),
          u('Activatie van het RAAS', 'Meer angiotensine II en aldosteron.', S.bloedComp1),
          u('Een lager hematocriet door hemodilutie', 'De transcapillary refill verdunt het bloed.', S.bloedComp2),
          u('Dorst', 'Meer drinken vult het ECF weer aan.', S.bloedComp2),
        ],
        niet: [
          u('Arteriële vasodilatatie', 'Het lichaam knijpt de arteriolen net dicht (vasoconstrictie); vasodilatatie is geen compensatie.', S.bloedComp1),
          u('Remming van het RAAS', 'Het RAAS wordt net geactiveerd.', S.bloedComp1),
          u('Een betere leverperfusie', 'De splanchnische (en lever)doorbloeding daalt door de vasoconstrictie.', S.bloedComp1),
          u('Meer natriuretische peptiden (ANP)', 'Minder gevulde atria geven minder ANP.', S.bloedComp1),
          u('Bradycardie', 'De baroreflex geeft een tachycardie.', S.bloedComp1),
        ],
      },
    ],
    keten: {
      titel: 'Bloeding en de baroreflex',
      sectie: S.bloedComp1,
      stappen: ['Bloedverlies', 'Minder veneuze return en preload', 'Kleiner slagvolume en hartdebiet', 'De MAP daalt', 'De baroreceptoren vuren minder', 'Meer orthosympathicus vanuit de medulla', 'Tachycardie en vasoconstrictie: de MAP herstelt'],
    },
  },
  {
    id: 'hypovolemisch',
    naam: 'Hypovolemische shock',
    oorzaak: 'Groot volumeverlies (> 30%)',
    sleutels: ['hypovolemisch', 'hypovolemie', 'hypovolemische-shock'],
    shock: true,
    fasen: [
      {
        id: 'shock',
        naam: 'shock',
        situatie: 'bij een hypovolemische shock (bv. > 30% bloedverlies)',
        effecten: [
          e('volume', 'neer', ['oorzaak'], '↓ ECF en bloedvolume (hemorragisch of niet-hemorragisch verlies).', S.shockTypes),
          e('RAP', 'neer', ['volume'], '↓ bloedvolume → ↓ CVP → ↓ veneuze return.', S.shockHemo),
          e('SV', 'neer', ['volume'], '↓ preload → ↓ SV.', S.shockHemo),
          e('CO', 'neer', ['SV'], 'Low-output shock: ↓ SV → ↓ CO.', S.shockHemo),
          e('MAP', 'neer', ['CO'], 'Meestal < 90 mmHg systolisch (MAP < 70).', S.bloedProbleem),
          e('symp', 'op', ['baro'], 'Compensatie: ↑↑ orthosympathicus.', S.shockHemo),
          e('HR', 'op', ['symp'], 'Tachycardie: een snelle, zwakke pols.', S.bloedProbleem),
          e('SVR', 'op', ['symp'], 'Low-output shock: de SVR stijgt als compensatie (koude, bleke huid).', S.shockHemo),
          e('PP', 'neer', ['SV'], 'Een kleine polsdruk (snelle, zwakke pols).', S.bloedProbleem),
          e('SvO2', 'neer', ['CO'], 'Compensatie: ↑ O₂-extractie, dus ↓ SvO₂.', S.shockHemo),
          e('ADH', 'op', ['baro'], 'Compensatie via de minder gevulde atria en de lage druk: ↑ ADH.', S.shockHemo),
          e('renine', 'op', ['symp'], 'Compensatie: RAAS.', S.shockHemo),
          e('ANP', 'neer', ['RAP'], 'Minder gevulde atria geven minder ANP.', S.bloedComp1),
          e('diurese', 'neer', ['ADH', 'renine'], 'Water- en zoutretentie: oligurie (< 25 ml/u).', S.shockHemo),
        ],
      },
    ],
  },
  {
    id: 'cardiogeen',
    naam: 'Cardiogene shock',
    oorzaak: 'Falende pomp (groot infarct)',
    sleutels: ['cardiogeen', 'cardiogene-shock'],
    shock: true,
    fasen: [
      {
        id: 'shock',
        naam: 'shock',
        situatie: 'bij een cardiogene shock na een groot myocardinfarct (↓ contractiliteit)',
        effecten: [
          e('SV', 'neer', ['oorzaak'], 'Een falende pomp: ↓ contractiliteit → ↓ SV.', S.shockTypes),
          e('CO', 'neer', ['SV'], 'Low-output shock: ↓ CO door een falende pomp.', S.shockHemo),
          e('MAP', 'neer', ['CO'], 'Shock: de MAP is meestal gedaald.', S.shockAbcd),
          e('symp', 'op', ['baro'], 'Compensatie: ↑↑ orthosympathicus.', S.shockHemo),
          e('HR', 'op', ['symp'], 'Compensatie: ↑ HR (tachycardie).', S.shockHemo),
          e('SVR', 'op', ['symp'], 'Low-output shock: ↑ SVR als compensatie (koude huid).', S.shockHemo),
          e('SvO2', 'neer', ['CO'], 'Lagere CO en ↑ O₂-extractie: ↓ SvO₂.', S.shockHemo),
          e('ADH', 'op', ['baro'], 'Compensatie: ADH.', S.shockHemo),
          e('renine', 'op', ['symp'], 'Compensatie: RAAS.', S.shockHemo),
          e('diurese', 'neer', ['ADH', 'renine'], 'Water- en zoutretentie: oligurie.', S.shockHemo),
        ],
      },
    ],
  },
  {
    id: 'septisch',
    naam: 'Septische (distributieve) shock',
    oorzaak: 'Sepsis: endotoxines en cytokines',
    sleutels: ['septisch', 'sepsis', 'septische-shock', 'distributief', 'distributieve-shock', 'anafylaxie'],
    shock: true,
    fasen: [
      {
        id: 'shock',
        naam: 'shock',
        situatie: 'bij een septische (distributieve) shock',
        effecten: [
          e('SVR', 'neer', ['oorzaak'], 'Het primaire probleem: wijdverspreide vasodilatatie, ↓↓ SVR.', S.shockTypes),
          e('MAP', 'neer', ['SVR'], 'Shock: de MAP is gedaald (bv. 62 mmHg bij een CO van 7,7 l/min).', S.shockTypes),
          e('symp', 'op', ['baro'], 'Compensatie: ↑↑ orthosympathicus.', S.shockHemo),
          e('HR', 'op', ['symp'], 'Compensatie: tachycardie.', S.shockHemo),
          e('CO', 'op', ['HR'], 'High-output shock: het hart compenseert met een hoog debiet.', S.shockHemo),
          e('SvO2', 'op', ['oorzaak'], 'Inefficiënt O₂-gebruik door de weefsels: lage O₂-extractie, hoge SvO₂.', S.shockDo2),
          e('ADH', 'op', ['baro'], 'Compensatie: ADH.', S.shockHemo),
          e('renine', 'op', ['symp'], 'Compensatie: RAAS.', S.shockHemo),
          e('diurese', 'neer', ['ADH', 'renine'], 'Water- en zoutretentie: oligurie.', S.shockHemo),
        ],
        wel: [
          u('Een warme huid met een snelle capillaire refill', 'De kraantjes staan open: high-output shock.', S.shockHemo),
          u('Een hoge SvO₂ (lage O₂-extractie)', 'Inefficiënt O₂-gebruik door de weefsels.', S.shockDo2),
          u('Microcirculatoire dysfunctie met een verhoogde permeabiliteit', 'Gestoorde O₂-extractie, heterogene flow, coagulatie, ↑ permeabiliteit.', S.shockHemo),
        ],
        niet: [
          u('Een stijging van de SVR als primair mechanisme', 'Het primaire probleem is net een daling van de SVR.', S.shockTypes),
          u('Een koude, bleke huid met een trage capillaire refill', 'Dat is een low-output shock; bij een distributieve shock is de huid warm.', S.shockHemo),
        ],
      },
    ],
    keten: {
      titel: 'Septische shock',
      sectie: S.shockHemo,
      stappen: ['Endotoxines en cytokines', 'Wijdverspreide vasodilatatie', 'De SVR daalt sterk', 'De MAP daalt', 'Orthosympathische compensatie', 'Tachycardie en een hoog hartdebiet'],
    },
  },
  {
    id: 'obstructief',
    naam: 'Obstructieve shock (longembool)',
    oorzaak: 'Longembool (↑ afterload)',
    sleutels: ['obstructief', 'obstructieve-shock', 'longembool'],
    shock: true,
    fasen: [
      {
        id: 'shock',
        naam: 'shock',
        situatie: 'bij een obstructieve shock door een longembool',
        effecten: [
          e('CO', 'neer', ['oorzaak'], 'Een mechanische belemmering (↑ afterload bij een longembool) → ↓ CO.', S.shockTypes),
          e('MAP', 'neer', ['CO'], 'Shock: de MAP is meestal gedaald.', S.shockAbcd),
          e('symp', 'op', ['baro'], 'Compensatie: ↑↑ orthosympathicus.', S.shockHemo),
          e('HR', 'op', ['symp'], 'Compensatie: tachycardie.', S.shockHemo),
          e('SV', 'neer', ['oorzaak'], 'De CO daalt ondanks een hogere HR: het SV is kleiner (CO = HR × SV).', S.shockHemo, 'CO = HR × SV'),
          e('SVR', 'op', ['symp'], 'Low-output shock: ↑ SVR als compensatie.', S.shockHemo),
          e('SvO2', 'neer', ['CO'], '↑ O₂-extractie: ↓ SvO₂.', S.shockHemo),
          e('ADH', 'op', ['baro'], 'Compensatie: ADH.', S.shockHemo),
          e('renine', 'op', ['symp'], 'Compensatie: RAAS.', S.shockHemo),
        ],
      },
    ],
  },
  {
    id: 'tamponade',
    naam: 'Pericardtamponade',
    oorzaak: 'Pericardeffusie onder druk',
    sleutels: ['tamponade', 'pericardtamponade', 'harttamponade'],
    shock: true,
    fasen: [
      {
        id: 'tamponade',
        naam: 'tamponade',
        situatie: 'bij een pericardtamponade',
        effecten: [
          e('SV', 'neer', ['oorzaak'], 'De ventrikels kunnen nauwelijks vullen: ↓ preload → ↓↓ SV.', S.tamponade),
          e('HR', 'op', ['symp'], 'De HR stijgt als compensatie, maar onvoldoende.', S.tamponade),
          e('CO', 'neer', ['SV'], 'De CO daalt sterk → shock (obstructief: ↓ preload).', S.tamponade),
          e('MAP', 'neer', ['CO'], 'Obstructieve shock: de MAP daalt.', S.shockAbcd),
          e('symp', 'op', ['baro'], 'Compensatie: ↑↑ orthosympathicus.', S.shockHemo),
          e('SVR', 'op', ['symp'], 'Obstructieve shock is een low-output shock: ↑ SVR als compensatie.', S.shockHemo),
          e('PP', 'neer', ['SV'], 'De polsdruk hangt af van het SV: kleiner SV, kleinere polsdruk.', S.polsdruk, 'polsdruk volgt het SV'),
          e('sysInsp', 'neer', ['SV'], 'Pulsus paradoxus: de volle RV duwt het septum naar links, de systolische druk daalt > 10 mmHg bij inspiratie.', S.hartLong),
          e('SvO2', 'neer', ['CO'], 'Lagere CO: ↓ SvO₂.', S.svo2),
        ],
        wel: [
          u('Een gestoorde diastolische vulling (↓ preload)', 'De pericardiale EDPVR stijgt zo steil dat de ventrikels nauwelijks vullen.', S.tamponade),
          u('Een smalle PV-lus die naar links schuift', 'Klein SV.', S.tamponade),
          u('Pulsus paradoxus', 'Daling van de systolische druk > 10 mmHg bij inspiratie.', S.hartLong),
          u('Een compenserende tachycardie', 'De HR stijgt, maar onvoldoende.', S.tamponade),
        ],
        niet: [
          u('Een hogere afterload als oorzaak van de lage CO', 'Bij tamponade is het probleem een ↓ preload (gestoorde vulling); ↑ afterload is de longembool.', S.shockTypes),
          u('Een bradycardie die de CO doet dalen', 'De HR stijgt net als compensatie.', S.tamponade),
        ],
      },
    ],
    keten: {
      titel: 'Tamponade',
      sectie: S.tamponade,
      stappen: ['Vocht in de pericardholte', 'De druk in het pericard stijgt in de diastole', 'De ventrikels vullen nauwelijks (↓ preload)', 'Het slagvolume daalt sterk', 'Het hartdebiet daalt ondanks tachycardie', 'Obstructieve shock'],
    },
  },
  {
    id: 'rechtstaan',
    verloop: true,
    naam: 'Rechtstaan (orthostase)',
    oorzaak: 'Van liggen naar staan',
    sleutels: ['rechtstaan', 'orthostase', 'orthostatisch', 'orthostatische-hypotensie', 'staan'],
    fasen: [
      {
        id: 'moment',
        naam: 'eerste moment',
        situatie: 'op het moment van rechtstaan, vóór de reflexen werken',
        effecten: [
          e('VR', 'neer', ['oorzaak'], 'De zwaartekracht duwt bloed naar de venen van de benen (pooling): minder veneuze return.', S.orthoProbleem),
          e('SV', 'neer', ['VR'], 'Bij een daling van de veneuze return dalen het EDV en het SV.', S.coVolume),
          e('CO', 'neer', ['SV'], '↓ veneuze return → ↓ CO.', S.orthoRespons),
          e('MAP', 'neer', ['CO'], '↓ CO → ↓ bloeddruk.', S.orthoRespons),
          e('baro', 'neer', ['MAP'], 'De hogedrukbaroreceptoren vuren minder.', S.orthoRespons),
        ],
      },
      {
        id: 'respons',
        naam: 'na de orthostatische respons',
        situatie: 'na het rechtstaan, met een normale orthostatische respons',
        effecten: [
          e('symp', 'op', ['baro'], 'Autonome reflex: minder vuren van de baroreceptoren → meer orthosympathicus.', S.orthoRespons),
          e('HR', 'op', ['symp'], '↑ HR en contractiliteit.', S.orthoRespons),
          e('SVR', 'op', ['symp'], '↑ perifere weerstand (en ↑ veneuze tonus).', S.orthoRespons),
          e('MAP', 'gelijk', ['HR', 'SVR'], 'De baroreflex houdt de bloeddruk (ongeveer) gelijk, met een stijgende HR.', S.orthoRespons),
        ],
        wel: [
          u('Een groot centraal bloedvolume dat als buffer dient', 'Het hart pompt eerst nog ± 500 ml uit het centrale compartiment.', S.orthoRespons),
          u('De spierpomp en de veneuze kleppen in de benen', 'Verhoogde spiertonus en kleppen.', S.orthoRespons),
          u('Een hogere veneuze tonus (venoconstrictie)', 'Autonome reflex.', S.orthoRespons),
          u('Een hogere hartfrequentie en contractiliteit', 'Autonome reflex.', S.orthoRespons),
          u('Een hogere perifere weerstand', 'Autonome reflex.', S.orthoRespons),
        ],
        niet: [
          u('Een daling van de veneuze tonus', 'De reflex verhoogt de veneuze tonus (venoconstrictie).', S.orthoRespons),
          u('Een reflexbradycardie', 'De HR stijgt: de baroreceptoren vuren minder.', S.orthoRespons),
        ],
      },
    ],
    nietVraag: {
      vraag: 'Iemand komt recht uit een liggende houding en wordt duizelig. Wat draagt NIET bij tot het falen van de orthostatische respons?',
      niet: [u('Koude', 'Koude geeft net vasoconstrictie in de huid en helpt de orthostatische respons eerder (klassieke examenvraag).', S.orthoFaalt)],
      wel: [
        u('Warmte en zon (open huidarteriolen)', 'Lage weerstand in de huid: het bloed gaat sneller naar de benen.', S.orthoFaalt),
        u('Deshydratatie (zweten, braken, diarree)', 'Hypovolemie.', S.orthoFaalt),
        u('Een α₁-blokker (bv. bij een vergrote prostaat)', 'Dysfunctie van de autonome respons.', S.orthoFaalt),
        u('Diabetes of de ziekte van Parkinson', 'Autonome dysfunctie.', S.orthoFaalt),
        u('Een verminderde abdominale tonus', 'Minder steun voor de buikvaten.', S.orthoFaalt),
        u('Zwangerschap', 'Hemodynamische veranderingen, minder abdominale tonus.', S.orthoFaalt),
      ],
    },
    keten: {
      titel: 'De orthostatische respons',
      sectie: S.orthoRespons,
      stappen: ['Rechtstaan: bloed zakt naar de benen', 'Minder veneuze return', 'Het hartdebiet daalt', 'De bloeddruk daalt', 'De hogedrukbaroreceptoren vuren minder', 'Meer HR, contractiliteit, weerstand en veneuze tonus'],
    },
  },
  {
    id: 'inspanning',
    naam: 'Inspanning',
    oorzaak: 'Spierarbeid',
    sleutels: ['inspanning', 'sport', 'fietsen', 'lopen', 'isometrisch'],
    fasen: [
      {
        id: 'dynamisch',
        naam: 'dynamische inspanning',
        situatie: 'tijdens een zware dynamische inspanning (lopen, fietsen)',
        effecten: [
          e('symp', 'op', ['oorzaak'], 'Orthosympathische activatie: eerst centraal (anticipatie), dan de exercise pressor reflex.', S.inspanning),
          e('HR', 'op', ['symp'], 'De HR stijgt ± 3 keer.', S.inspanning),
          e('VR', 'op', ['oorzaak'], 'De spierpomp verhoogt de veneuze return.', S.inspanning),
          e('SV', 'op', ['VR', 'symp'], '↑ EDV (Frank-Starling) en ↑ contractiliteit: het SV stijgt 1,3 à 1,5 keer.', S.inspanning),
          e('CO', 'op', ['HR', 'SV'], 'De CO stijgt 4 tot 5 keer (5 → 25 l/min).', S.inspanning),
          e('SVR', 'neer', ['oorzaak'], 'Metabole vasodilatatie (adenosine, CO₂, H⁺, K⁺) in de actieve spieren: ↓ SVR.', S.inspanning),
          e('MAP', 'op', ['CO', 'SVR'], 'Netto stijgen de CO en de bloeddruk.', S.inspanning),
          e('sys', 'op', ['SV'], 'De systolische druk stijgt tot 150–170 mmHg.', S.inspanningType),
          e('dia', 'gelijk', ['SVR'], 'De diastolische druk verandert nauwelijks (de spiervaten staan open).', S.inspanningType),
          e('PP', 'op', ['sys', 'dia'], 'Systolisch stijgt, diastolisch blijft: de polsdruk wordt groter.', S.inspanningType, 'polsdruk = systolisch − diastolisch'),
          e('RAP', 'gelijk', ['VR', 'SV'], 'Cardiale curve omhoog en vasculaire curve naar rechts en steiler: de CO stijgt sterk, de RAP blijft ± gelijk.', S.samen),
          e('SvO2', 'neer', ['oorzaak'], 'Een hoger O₂-verbruik geeft een hogere O₂-extractie: lage SvO₂.', S.shockDo2),
          e('spier', 'op', ['SVR'], 'De flow gaat naar de actieve spieren.', S.inspanning),
          e('coronair', 'op', ['oorzaak'], 'De coronaire flow stijgt (niet: daalt).', S.inspanning),
          e('hersen', 'gelijk', ['oorzaak'], 'De hersenen houden hun flow ± constant (autoregulatie).', S.inspanning),
          e('huid', 'op', ['oorzaak'], 'Thermoregulatie: cutane vasodilatatie en zweten.', S.inspanning),
          e('darm', 'neer', ['symp'], 'Darm en nieren krijgen minder (sympathische vasoconstrictie).', S.inspanning),
        ],
        wel: [
          u('Vasodilatatie in de actieve spier door adrenaline via β₂', 'Hormonale component.', S.inspanning),
          u('Een hogere O₂-extractie in de actieve spier', 'Meer O₂-vraag.', S.inspanning),
          u('Capillaire recrutering in de actieve spier', 'Meer open capillairen.', S.inspanning),
          u('Vasodilatatie door adenosine en K⁺', 'Metabole component.', S.inspanning),
        ],
        niet: [
          u('Vasoconstrictie in de actieve spier door shear-stress-geïnduceerde NO', 'NO geeft net vasodilatatie (klassieke examenvraag).', S.inspanning),
        ],
      },
      {
        id: 'isometrisch',
        naam: 'isometrische inspanning',
        situatie: 'tijdens een zware isometrische (statische) inspanning, zoals gewichtheffen',
        effecten: [
          e('SVR', 'op', ['oorzaak'], 'De spieren drukken hun eigen vaten dicht: ↑↑ SVR.', S.inspanningType),
          e('MAP', 'op', ['SVR'], 'De MAP stijgt veel sterker dan bij dynamische inspanning.', S.inspanningType),
          e('sys', 'op', ['SVR'], 'De systolische druk kan boven 250 mmHg gaan.', S.inspanningType),
          e('dia', 'op', ['SVR'], 'De diastolische druk kan tot 180 mmHg stijgen.', S.inspanningType),
        ],
      },
    ],
  },
  {
    id: 'valsalva',
    verloop: true,
    naam: 'Valsalva-manoeuvre',
    oorzaak: 'Persen tegen gesloten glottis',
    sleutels: ['valsalva', 'valsalva-manoeuvre', 'persen'],
    fasen: [
      {
        id: 'I',
        naam: 'fase I',
        situatie: 'in fase I van de Valsalva-manoeuvre (begin van het persen)',
        effecten: [
          e('SV', 'op', ['oorzaak'], 'De stijgende intrathoracale druk duwt de grote venen en de longcirculatie leeg: ↑ preload LV → ↑ SV.', S.valsalva),
          e('CO', 'op', ['SV'], '↑ SV → ↑ CO.', S.valsalva),
          e('MAP', 'op', ['CO'], 'De bloeddruk stijgt.', S.valsalva),
          e('baro', 'op', ['MAP'], 'Een hogere druk: de baroreceptoren vuren meer.', S.baroreflex),
          e('vagus', 'op', ['baro'], 'De medulla verhoogt de para.', S.baroreflex),
          e('HR', 'neer', ['vagus'], 'Reflexbradycardie.', S.valsalva),
        ],
      },
      {
        id: 'II',
        naam: 'fase II',
        situatie: 'in fase II van de Valsalva-manoeuvre (aanhoudend persen)',
        effecten: [
          e('VR', 'neer', ['oorzaak'], 'De thoracale v. cava wordt samengedrukt: ↓ veneuze return.', S.valsalva),
          e('CO', 'neer', ['VR'], '↓ veneuze return → ↓ CO.', S.valsalva),
          e('SV', 'neer', ['VR'], 'De CO daalt terwijl de HR stijgt: het SV daalt (CO = HR × SV).', S.valsalva, 'CO = HR × SV'),
          e('MAP', 'neer', ['CO'], 'De bloeddruk daalt.', S.valsalva),
          e('HR', 'op', ['baro'], 'Reflextachycardie.', S.valsalva),
        ],
      },
      {
        id: 'III',
        naam: 'fase III',
        situatie: 'in fase III van de Valsalva-manoeuvre (loslaten)',
        effecten: [
          e('MAP', 'neer', ['oorzaak'], 'De compressie van de aorta valt plots weg: een kleine dip.', S.valsalva),
          e('HR', 'op', ['baro'], 'Tachycardie.', S.valsalva),
        ],
      },
      {
        id: 'IV',
        naam: 'fase IV',
        situatie: 'in fase IV van de Valsalva-manoeuvre (herstel)',
        effecten: [
          e('VR', 'op', ['oorzaak'], 'De veneuze return komt terug.', S.valsalva),
          e('CO', 'op', ['VR'], 'De veneuze return komt terug: ↑ CO.', S.valsalva),
          e('SVR', 'op', ['symp'], 'Het vaatbed is nog vernauwd.', S.valsalva),
          e('MAP', 'op', ['CO', 'SVR'], 'Overshoot van de bloeddruk: meer CO in een nog vernauwd vaatbed.', S.valsalva),
          e('baro', 'op', ['MAP'], 'Een hogere druk: de baroreceptoren vuren meer.', S.baroreflex),
          e('vagus', 'op', ['baro'], 'Sterke vagale prikkel (gebruikt om een AVNRT te stoppen).', S.valsalva),
          e('HR', 'neer', ['vagus'], 'Reflexbradycardie.', S.valsalva),
        ],
      },
    ],
    keten: {
      titel: 'Valsalva fase II',
      sectie: S.valsalva,
      stappen: ['Persen tegen een gesloten glottis', 'De intrathoracale druk stijgt', 'De thoracale v. cava wordt samengedrukt', 'Minder veneuze return en hartdebiet', 'De bloeddruk daalt', 'Reflextachycardie'],
    },
  },
  {
    id: 'cushing',
    naam: 'Cushing-reflex',
    oorzaak: 'Sterk verhoogde ICP',
    sleutels: ['cushing', 'cushingreflex', 'cushing-reflex', 'icp', 'inklemming'],
    fasen: [
      {
        id: 'reflex',
        naam: 'reflex',
        situatie: 'bij de Cushing-reflex (sterk verhoogde intracraniële druk)',
        effecten: [
          e('symp', 'op', ['oorzaak'], 'Het samengedrukte, ischemische vasomotorisch centrum verhoogt de orthosympathische vasoconstrictoractiviteit.', S.cushing),
          e('SVR', 'op', ['symp'], '↑ sympathische vasoconstrictie → ↑ SVR.', S.cushing),
          e('MAP', 'op', ['SVR'], 'Sterk stijgende bloeddruk, zodat MAP − ICP weer volstaat.', S.cushing),
          e('baro', 'op', ['MAP'], 'De baroreflex reageert op de hoge druk.', S.cushing),
          e('vagus', 'op', ['baro'], '↑ vagale activiteit naar het hart.', S.cushing),
          e('HR', 'neer', ['vagus'], 'Bradycardie (triade van Cushing: hypertensie, bradycardie, onregelmatige ademhaling).', S.cushing),
        ],
        wel: [
          u('Hypertensie', 'Triade van Cushing.', S.cushing),
          u('Bradycardie via de baroreflex', 'Triade van Cushing.', S.cushing),
          u('Een onregelmatig ademhalingspatroon', 'Triade van Cushing.', S.cushing),
          u('Sympathische vasoconstrictie', 'Vanuit het ischemische vasomotorisch centrum.', S.cushing),
        ],
        niet: [
          u('Een tachycardie', 'De baroreflex remt het hart: bradycardie.', S.cushing),
          u('Een daling van de ICP door de reflex', 'De reflex verlaagt de ICP niet; hij verhoogt de bloeddruk om de perfusie te herstellen.', S.cushing),
          u('Een hersendoorbloeding die boven normaal stijgt', 'De reflex herstelt de perfusie, hij verhoogt ze niet boven normaal.', S.cushing),
        ],
      },
    ],
    keten: {
      titel: 'Cushing-reflex',
      sectie: S.cushing,
      stappen: ['De ICP stijgt sterk', 'Het vasomotorisch centrum wordt samengedrukt en ischemisch', 'Meer sympathische vasoconstrictie', 'De bloeddruk stijgt sterk', 'De baroreceptoren vuren meer', 'Meer vagale activiteit: bradycardie'],
    },
  },
  {
    id: 'hartfalen',
    verloop: true,
    naam: 'Hartfalen (HFrEF)',
    oorzaak: 'Verlies van contractiliteit (groot infarct)',
    sleutels: ['hartfalen', 'hfref', 'myocardinfarct', 'infarct'],
    fasen: [
      {
        id: 'acuut',
        naam: 'acuut',
        situatie: 'meteen na een groot myocardinfarct met verlies van contractiliteit (HFrEF, acuut)',
        effecten: [
          e('SV', 'neer', ['oorzaak'], '↓ contractiliteit: kleiner slagvolume.', S.hfref),
          e('CO', 'neer', ['SV'], 'De cardiale curve zakt: ↓ CO.', S.hfref),
          e('MAP', 'neer', ['CO'], '↓ CO → ↓ MAP.', S.hfref),
          e('RAP', 'op', ['oorzaak'], 'De cardiale curve zakt langs dezelfde vasculaire curve: het snijpunt schuift naar rechts-onder (hogere RAP).', S.samen),
          e('baro', 'neer', ['MAP'], 'Een lagere druk: de baroreceptoren vuren minder.', S.baroreflex),
          e('SvO2', 'neer', ['CO'], 'Een lagere CO geeft een lagere SvO₂.', S.svo2),
        ],
      },
      {
        id: 'chronisch',
        naam: 'na maanden',
        situatie: 'bij HFrEF na enkele maanden (neurohormonale activatie)',
        effecten: [
          e('symp', 'op', ['baro'], 'Neurohormonale activatie: ↑ orthosympathicus.', S.hfref),
          e('renine', 'op', ['symp'], 'RAAS: ↑ angiotensine II en aldosteron.', S.hfref),
          e('ADH', 'op', ['baro'], '↑ vasopressine/ADH.', S.hfref),
          e('volume', 'op', ['renine', 'ADH'], 'Zout- en waterretentie: ↑ bloedvolume.', S.hfref),
          e('diurese', 'neer', ['renine', 'ADH'], 'Zout- en waterretentie.', S.hfCirkel),
          e('SVR', 'op', ['symp', 'renine'], '↑ SVR (meer afterload, de cardiale curve zakt nog wat verder).', S.hfref),
          e('RAP', 'op', ['volume'], 'De vasculaire curve schuift naar rechts: een veel hogere RAP (congestie).', S.hfDyspnee),
          e('CO', 'neer', ['SV'], 'Een gedeeltelijk gecompenseerde CO: iets lager dan normaal.', S.hfDyspnee),
        ],
        wel: [
          u('De vasculaire functiecurve schuift naar rechts', 'Meer bloedvolume en venoconstrictie.', S.hfref),
          u('Venoconstrictie', 'Neurohormonale activatie.', S.hfref),
          u('Zout- en waterretentie door RAAS en ADH', 'Meer bloedvolume.', S.hfref),
          u('Congestie en oedeem door hoge vullingsdrukken', 'Starling: ↑ P_c.', S.hfCirkel),
        ],
        niet: [
          u('De vasculaire functiecurve schuift naar links', 'Ze schuift naar rechts (meer volume, venoconstrictie).', S.hfref),
          u('Het bloedvolume daalt', 'Het bloedvolume stijgt door zout- en waterretentie.', S.hfref),
        ],
      },
    ],
    keten: {
      titel: 'HFrEF: de neurohormonale vicieuze cirkel',
      sectie: S.hfCirkel,
      stappen: ['Minder contractiliteit', 'Het hartdebiet daalt', 'De MAP daalt', 'Neurohormonale activatie (sympathicus, RAAS, ADH)', 'Meer bloedvolume en venoconstrictie', 'Hogere vullingsdrukken: congestie en oedeem'],
    },
  },
  {
    id: 'koude',
    naam: 'Koude',
    oorzaak: 'Koude omgeving',
    sleutels: ['koude', 'kou', 'koude-diurese'],
    fasen: [
      {
        id: 'koude',
        naam: 'koude',
        situatie: 'bij een verblijf in de koude (koude-geïnduceerde diurese)',
        effecten: [
          e('huid', 'neer', ['oorzaak'], '↓ kerntemperatuur → ↑ sympathische tonus naar de huid: vasoconstrictie, de AV-anastomosen sluiten.', S.huid),
          e('VR', 'op', ['huid'], 'De venoconstrictie in de huid duwt bloed naar de centrale circulatie: meer veneuze return en atriale vulling.', S.atriaal),
          e('HR', 'op', ['VR'], 'Bainbridge-reflex: ↑ atriale vulling → ↑ HR.', S.atriaal),
          e('ADH', 'neer', ['VR'], 'Via de hypothalamus: minder ADH.', S.atriaal),
          e('ANP', 'op', ['VR'], 'De gerekte atria zetten meer ANP vrij.', S.atriaal),
          e('diurese', 'op', ['ADH', 'ANP'], 'Koude-geïnduceerde diurese.', S.atriaal),
        ],
        wel: [
          u('Venoconstrictie in de huid', 'Bloed naar de centrale circulatie.', S.atriaal),
          u('Meer ANP', 'Meer atriale vulling.', S.atriaal),
          u('De arterioveneuze anastomosen sluiten', 'Sympathische vasoconstrictie spaart warmte.', S.huid),
          u('Bainbridge-reflex (↑ HR)', 'Meer atriale vulling.', S.atriaal),
        ],
        niet: [
          u('Meer ADH-vrijstelling', 'De sterkere atriale vulling remt de ADH-vrijstelling.', S.atriaal),
          u('De arterioveneuze anastomosen gaan open', 'Ze sluiten (sympathische vasoconstrictie).', S.huid),
        ],
      },
    ],
    keten: {
      titel: 'Koude-geïnduceerde diurese',
      sectie: S.atriaal,
      stappen: ['Koude omgeving', 'Venoconstrictie in de huid', 'Meer bloed in de centrale circulatie', 'Sterkere atriale vulling', 'Meer ANP en minder ADH', 'Meer diurese'],
    },
  },
  {
    id: 'vasovagaal',
    naam: 'Vasovagale syncope',
    oorzaak: 'Angst, pijn, bloed zien',
    sleutels: ['vasovagaal', 'vasovagale-syncope', 'syncope', 'flauwvallen'],
    fasen: [
      {
        id: 'syncope',
        naam: 'syncope',
        situatie: 'tijdens een vasovagale syncope',
        effecten: [
          e('symp', 'neer', ['oorzaak'], '↓↓ orthosympathische activatie (vasodepressie).', S.vasovagaal),
          e('vagus', 'op', ['oorzaak'], '↑↑ vagale activatie (cardio-inhibitie).', S.vasovagaal),
          e('SVR', 'neer', ['symp'], 'Verlies van vasoconstrictie: ↓ SVR.', S.vasovagaal),
          e('HR', 'neer', ['vagus'], '↓ HR (soms asystolie): de pols is meestal traag.', S.vasovagaal),
          e('SV', 'neer', ['vagus', 'symp'], '↓ SV (veneuze pooling).', S.vasovagaal),
          e('CO', 'neer', ['HR', 'SV'], '↓ HR en ↓ SV → ↓ CO.', S.vasovagaal),
          e('MAP', 'neer', ['CO', 'SVR'], 'MAP = ↓ CO × ↓ SVR: de bloeddruk zakt.', S.vasovagaal),
          e('hersen', 'neer', ['MAP'], 'Cerebrale hypoperfusie → voorbijgaand bewustzijnsverlies.', S.vasovagaal),
        ],
        wel: [
          u('Vasodepressie met veneuze pooling', '↓↓ ortho.', S.vasovagaal),
          u('Cardio-inhibitie met een trage pols', '↑↑ vagus.', S.vasovagaal),
          u('Hyperventilatie met cerebrale vasoconstrictie', '↓ pCO₂.', S.vasovagaal),
        ],
        niet: [
          u('Een snelle pols door sympathische activatie', 'Dat is de fight-or-flight-respons; bij de vasovagale syncope is de pols traag.', S.vasovagaal),
        ],
      },
      {
        id: 'herstel',
        naam: 'na het herstel',
        situatie: 'na het herstel van een vasovagale syncope',
        effecten: [
          e('ADH', 'op', ['oorzaak'], 'Na het herstel: een lage urineproductie door AVP/ADH.', S.vasovagaal),
          e('diurese', 'neer', ['ADH'], 'Een lage urineproductie.', S.vasovagaal),
        ],
      },
    ],
    keten: {
      titel: 'Vasovagale syncope',
      sectie: S.vasovagaal,
      stappen: ['Trigger: angst, pijn of bloed zien', 'Minder ortho en veel meer vagus vanuit het CZS', 'Lagere SVR en trage hartslag', 'De bloeddruk zakt (↓ CO × ↓ SVR)', 'Cerebrale hypoperfusie', 'Voorbijgaand bewustzijnsverlies'],
    },
  },
  {
    id: 'stress',
    naam: 'Fight-or-flight',
    oorzaak: 'Gevaar of anticipatie',
    sleutels: ['stress', 'fight-or-flight', 'emotie', 'angst'],
    fasen: [
      {
        id: 'stress',
        naam: 'fight-or-flight',
        situatie: 'bij een fight-or-flight-respons (acuut gevaar)',
        effecten: [
          e('symp', 'op', ['oorzaak'], 'Sterke orthosympathische activatie vanuit cortex en hypothalamus.', S.stress),
          e('HR', 'op', ['symp'], 'β₁: ↑ HR en contractiliteit.', S.stress),
          e('MAP', 'op', ['symp'], 'Netto stijgt de bloeddruk.', S.stress),
          e('spier', 'op', ['symp'], 'β₂ (adrenaline) en sympathisch-cholinerge vezels: meer bloed naar de skeletspieren.', S.stress),
          e('darm', 'neer', ['symp'], 'α₁: vasoconstrictie in huid, darm en nier.', S.stress),
          e('huid', 'neer', ['symp'], 'α₁: vasoconstrictie in huid, darm en nier.', S.stress),
          e('ADH', 'op', ['oorzaak'], 'Endocriene respons: AVP (ADH) en CRH.', S.stress),
        ],
      },
    ],
  },
  {
    id: 'noradrenaline',
    naam: 'Noradrenaline-infuus',
    oorzaak: 'Noradrenaline (α₁ > β₁)',
    sleutels: ['noradrenaline', 'norepinefrine', 'vasopressor'],
    fasen: [
      {
        id: 'infuus',
        naam: 'infuus',
        situatie: 'bij een noradrenaline-infuus bij iemand met normale baroreceptoren',
        effecten: [
          e('SVR', 'op', ['oorzaak'], 'α₁: vasoconstrictie → ↑ SVR.', S.systeem),
          e('MAP', 'op', ['SVR'], 'Vasoconstrictie → ↑ bloeddruk.', S.systeem),
          e('baro', 'op', ['MAP'], 'De bloeddrukstijging activeert de baroreflex.', S.systeem),
          e('vagus', 'op', ['baro'], 'Bloeddruk stijgt → ↓ ortho, ↑ para naar het hart.', S.baroreflex),
          e('HR', 'neer', ['vagus'], 'In werkelijkheid daalt de HR vaak: de baroreflex haalt ze naar beneden (ondanks β₁).', S.systeem),
        ],
        niet: [
          u('Een duidelijke tachycardie door β₁', 'De baroreflex overheerst: de HR daalt vaak (behalve bij septische shock en chronische hypertensie).', S.systeem),
        ],
      },
    ],
  },
]

export const SCENARIO = Object.fromEntries(SCENARIOS.map((s) => [s.id, s])) as Record<string, Scenario>

/** Alle fasen met hun scenario. */
export type FaseRef = { scenario: Scenario; fase: Fase }
export const ALLE_FASEN: FaseRef[] = SCENARIOS.flatMap((s) => s.fasen.map((f) => ({ scenario: s, fase: f })))

export const effectVan = (f: Fase, v: VarId) => f.effecten.find((x) => x.v === v)
export const richtingVan = (f: Fase, v: VarId): Richting | undefined => effectVan(f, v)?.r

export const WERKWOORD: Record<Richting, string> = { op: 'stijgt', neer: 'daalt', gelijk: 'blijft ongeveer gelijk' }
export const PIJL: Record<Richting, string> = { op: '↑', neer: '↓', gelijk: '=' }

/** Hoofdletter aan het begin. */
export const Hoofd = (t: string) => t.charAt(0).toUpperCase() + t.slice(1)
/** "de hartfrequentie (HR) stijgt" */
export const zin = (v: VarId, r: Richting) => `${VARIABELEN[v].naam} ${WERKWOORD[r]}`

/**
 * Product-regel: wat moet een product A × B doen als A en B deze richting hebben?
 * undefined = niet te bepalen (tegengestelde richtingen).
 */
export function product(a: Richting, b: Richting): Richting | undefined {
  if (a === 'gelijk') return b
  if (b === 'gelijk') return a
  return a === b ? a : undefined
}

/** Tegenstrijdigheden met MAP = CO × SVR en CO = HR × SV binnen één fase (lege lijst = in orde). */
export function tegenstrijdig(f: Fase): string[] {
  const fout: string[] = []
  const regel = (y: VarId, a: VarId, b: VarId) => {
    const ry = richtingVan(f, y), ra = richtingVan(f, a), rb = richtingVan(f, b)
    if (!ry || !ra || !rb) return
    const p = product(ra, rb)
    if (p && p !== ry) fout.push(`${y} = ${a} × ${b}: ${a} ${ra}, ${b} ${rb}, maar ${y} ${ry}`)
    // ook terugrekenen: y en a gekend → b
    if (ry !== 'gelijk' && ra === 'gelijk' && rb !== ry) fout.push(`${y} ${ry} met ${a} gelijk vraagt ${b} ${ry}`)
  }
  regel('MAP', 'CO', 'SVR')
  regel('CO', 'HR', 'SV')
  return fout
}

// ── netwerk voor de tekening ──
/** Vaste plaats van de kernknopen in de SVG (viewBox 0 0 500 370). Andere variabelen komen in een lijst eronder. */
export const KNOPEN: Partial<Record<VarId | 'oorzaak', { x: number; y: number }>> = {
  oorzaak: { x: 250, y: 24 },
  volume: { x: 50, y: 88 },
  ANP: { x: 150, y: 88 },
  ADH: { x: 250, y: 88 },
  baro: { x: 380, y: 88 },
  VR: { x: 50, y: 152 },
  renine: { x: 170, y: 152 },
  symp: { x: 300, y: 152 },
  vagus: { x: 420, y: 152 },
  RAP: { x: 50, y: 216 },
  SV: { x: 170, y: 216 },
  HR: { x: 290, y: 216 },
  SVR: { x: 410, y: 216 },
  PP: { x: 120, y: 280 },
  CO: { x: 270, y: 280 },
  SvO2: { x: 160, y: 344 },
  MAP: { x: 350, y: 344 },
}
export const IN_NETWERK = (v: VarId) => v in KNOPEN

/** De pijlen van een fase (van oorzaak naar gevolg), in de volgorde van de effecten. */
export function pijlenVan(f: Fase): { van: Bron; naar: VarId; stap: number }[] {
  return f.effecten.flatMap((x, stap) => x.door.map((van) => ({ van, naar: x.v, stap })))
}

/** Scenario's die bij een ?instelling=-waarde horen (leeg = alles). */
export function scenariosVoor(instelling: string | null | undefined): Scenario[] {
  const s = (instelling ?? '').trim().toLowerCase()
  if (!s) return []
  if (s === 'shock') return SCENARIOS.filter((x) => x.shock)
  return SCENARIOS.filter((x) => x.id === s || x.sleutels.includes(s))
}
export const INSTELLINGEN = ['shock', ...SCENARIOS.flatMap((s) => [s.id, ...s.sleutels])]
