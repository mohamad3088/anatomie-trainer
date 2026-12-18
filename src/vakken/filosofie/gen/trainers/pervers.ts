// Pervers volgens wie? (fi:gen:pervers, H11). Definities van H11:
//   Thomas van Aquino (fysiologisch, natural law): natuurlijk = heteroseksuele geslachtsgemeenschap (geslachtsorganen
//     gericht op voortplanting); al wat daarvan afwijkt is onnatuurlijk.
//   Thomas Nagel (psychologisch): perversie = een onvolledige multi-level interpersonal awareness; blijven steken op
//     niveau 1 (fetisjisme, bestialiteit, pedofilie, narcistische praktijken) of niveau 2 (sadisme, masochisme).
//     Seks zonder geslachtsgemeenschap en homoseksualiteit zijn geen perversie; masturbatie wel (je doet het alleen).
//   Moreel (deontisch: verplicht, verboden, toelaatbaar, niet-vereist), niet-moreel (= amoreel: genot, schade) en
//     (on)natuurlijk zijn drie verschillende oordelen; niet-moreel is niet "immoreel".
import type { Rng } from '../../../../lib/questions'
import type { Moeilijkheid } from '../../types'
import { kies, opties, type Situatie, type TrainerGenerator, type TrainerOptie } from './basis'

const B = {
  thomas: 'H11 › Thomas van Aquino: een fysiologisch criterium',
  nagel: 'H11 › Thomas Nagel: een psychologisch criterium ("Sexual Perversion", 1969)',
  moreel: 'H11 › Morele vs. niet-morele evaluatie',
  natuurlijk: 'H11 › Natuurlijk vs. onnatuurlijk',
}

// ---------------------------------------------------------------- Thomas × Nagel
/** hetero = heteroseksuele geslachtsgemeenschap; niveau = hoogste niveau van awareness (null = geen andere persoon) */
export type PervData = { hetero: boolean; niveau: 1 | 2 | 3 | null }
export const thomasPervers = (d: PervData) => !d.hetero
export const nagelPervers = (d: PervData) => d.niveau !== 3

export const PERV_SITUATIES: Situatie<PervData>[] = [
  { id: 'fetisjisme', uit: 'bron', bron: B.nagel, data: { hetero: false, niveau: 1 }, tekst: 'Iemand voelt lust bij een voorwerp dat met het seksuele niet of slechts indirect verband houdt (fetisjisme).' },
  { id: 'bestialiteit', uit: 'bron', bron: B.nagel, data: { hetero: false, niveau: 1 }, tekst: 'Iemand heeft seks met een dier (bestialiteit).' },
  { id: 'homoseksualiteit', uit: 'bron', bron: B.nagel, data: { hetero: false, niveau: 3 }, tekst: 'Twee mannen hebben seks; ze zijn zich ten volle bewust van elkaars verlangen en van elkaars bewustzijn daarvan.' },
  { id: 'fellatio', uit: 'bron', bron: B.thomas, data: { hetero: false, niveau: 3 }, tekst: 'Een man en een vrouw hebben orale seks (fellatio), zonder geslachtsgemeenschap; ze zijn zich ten volle bewust van elkaars verlangen.' },
  { id: 'masturbatie', uit: 'bron', bron: B.nagel, data: { hetero: false, niveau: null }, tekst: 'Iemand masturbeert, alleen (onanie).' },
  { id: 'romeo-julia', uit: 'bron', bron: B.nagel, data: { hetero: true, niveau: 3 }, tekst: 'Een man en een vrouw hebben geslachtsgemeenschap, nadat ze zich stap voor stap bewust werden van elkaars verlangen en van elkaars bewustzijn daarvan (zoals Romeo en Julia in de cocktaillounge).' },
]
const comboT = (t: boolean, n: boolean) => `Thomas van Aquino: ${t ? 'pervers' : 'niet pervers'} · Nagel: ${n ? 'pervers' : 'niet pervers'}`
const comboS = (t: boolean, n: boolean) => `t${+t}-n${+n}`
const thomasReden = (d: PervData) => (thomasPervers(d) ? 'het wijkt af van heteroseksuele geslachtsgemeenschap gericht op voortplanting (fysiologisch criterium)' : 'het is heteroseksuele geslachtsgemeenschap, de biologische norm')
const nagelReden = (d: PervData) =>
  d.niveau === null ? 'er is geen andere persoon: de wederzijdse awareness kan niet ontstaan (zijn kritiek: ook masturbatie heet zo pervers)' : d.niveau === 3 ? 'alle niveaus van de multi-level interpersonal awareness worden bereikt' : `het blijft steken op niveau ${d.niveau}`

function thomasNagel(rng: Rng) {
  const s = kies(PERV_SITUATIES, rng)
  const t = thomasPervers(s.data)
  const n = nagelPervers(s.data)
  const fout: TrainerOptie[] = []
  for (const x of [false, true])
    for (const y of [false, true])
      if (x !== t || y !== n) fout.push({ tekst: comboT(x, y), sleutel: comboS(x, y), waarom: x !== t ? `voor Thomas is het ${t ? '' : 'niet '}pervers: ${thomasReden(s.data)}.` : `voor Nagel is het ${n ? '' : 'niet '}pervers: ${nagelReden(s.data)}.` })
  return {
    situatie: s.tekst,
    vraag: 'Is dit pervers (onnatuurlijk) volgens Thomas van Aquino en volgens Thomas Nagel?',
    opties: opties({ tekst: comboT(t, n), sleutel: comboS(t, n), waarom: `Thomas: ${thomasReden(s.data)}; Nagel: ${nagelReden(s.data)}.` }, fout, rng),
    uitleg: `Thomas van Aquino beoordeelt de daad (fysiologisch: geslachtsorganen gericht op voortplanting); Nagel het verlangen (psychologisch: multi-level interpersonal awareness). Pervers is voor beiden niet hetzelfde als immoreel.`,
    bron: s.bron,
    tags: ['thomas-van-aquino', 'nagel-perversie', 'perversie'],
    controle: { vraag: 'combo', ...s.data },
  }
}

// ---------------------------------------------------------------- niveau bij Nagel
export const NIVEAU_SITUATIES: Situatie<{ niveau: 1 | 2 | 3 }>[] = [
  { id: 'fetisjisme', uit: 'bron', bron: B.nagel, data: { niveau: 1 }, tekst: 'Fetisjisme: het verlangen richt zich op een voorwerp.' },
  { id: 'bestialiteit', uit: 'bron', bron: B.nagel, data: { niveau: 1 }, tekst: 'Bestialiteit: het verlangen richt zich op een dier.' },
  { id: 'pedofilie', uit: 'bron', bron: B.nagel, data: { niveau: 1 }, tekst: 'Pedofilie: het verlangen richt zich op een klein kind.' },
  { id: 'narcisme', uit: 'bron', bron: B.nagel, data: { niveau: 1 }, tekst: 'Narcistische praktijken: het verlangen richt zich op zichzelf.' },
  { id: 'sadisme', uit: 'bron', bron: B.nagel, data: { niveau: 2 }, tekst: 'Sadisme: de sadist blijft actief en in controle en geeft zich zelf niet over.' },
  { id: 'masochisme', uit: 'bron', bron: B.nagel, data: { niveau: 2 }, tekst: 'Masochisme: de masochist is passief tegenover de controle van de ander, niet tegenover diens verlangen.' },
  { id: 'romeo-julia', uit: 'bron', bron: B.nagel, data: { niveau: 3 }, tekst: 'Romeo en Julia: in de cocktaillounge met spiegels worden ze zich stap voor stap bewust van elkaars verlangen, tot ze elkaar rechtstreeks aankijken.' },
]
const NIVEAU_OPT: Record<string, TrainerOptie> = {
  '1': { tekst: 'Het blijft steken op niveau 1: X is zich bewust van Y, maar er is geen wederkerigheid', sleutel: '1', waarom: '' },
  '2': { tekst: 'Het blijft steken op niveau 2: X weet dat Y zich bewust is van X, maar niet verder', sleutel: '2', waarom: '' },
  '3': { tekst: 'Alle niveaus worden bereikt: geen perversie', sleutel: '3', waarom: '' },
  daad: { tekst: 'Nagel kijkt niet naar niveaus van bewustzijn maar naar het gebruik van de geslachtsorganen', sleutel: 'daad', waarom: 'dat is het fysiologische criterium van Thomas van Aquino; Nagel kijkt naar het verlangen (psychologisch).' },
}
function niveau(rng: Rng) {
  const s = kies(NIVEAU_SITUATIES, rng)
  const j = String(s.data.niveau)
  const waarom = (k: string) => (k === j ? 'zo deelt Nagel het in.' : `Nagel plaatst dit ${s.data.niveau === 3 ? 'niet bij de perversies: alle niveaus worden bereikt' : `op niveau ${s.data.niveau}`}.`)
  return {
    situatie: s.tekst,
    vraag: 'Hoe beoordeelt Thomas Nagel dit met de multi-level interpersonal awareness?',
    opties: opties({ ...NIVEAU_OPT[j], waarom: waarom(j) }, ['1', '2', '3'].filter((k) => k !== j).map((k) => ({ ...NIVEAU_OPT[k], waarom: waarom(k) })).concat(NIVEAU_OPT.daad), rng),
    uitleg: 'Niveau 1: X is zich (seksueel) bewust van Y. Niveau 2: X is zich ervan bewust dat Y zich bewust is van X. Niveau 3: X is zich ervan bewust dat Y er zich bewust van is dat X zich bewust is van Y. Perversies zijn onvolledige versies: blijven steken op niveau 1 of 2.',
    bron: s.bron,
    tags: ['nagel-perversie', 'multi-level-interpersonal-awareness'],
    controle: { vraag: 'niveau', ...s.data },
  }
}

// ---------------------------------------------------------------- welk soort oordeel?
export type Oordeel = 'moreel' | 'niet-moreel' | 'natuurlijk'
export const OORDEEL_SITUATIES: Situatie<{ oordeel: Oordeel }>[] = [
  { id: 'overspel', uit: 'bron', bron: B.moreel, data: { oordeel: 'moreel' }, tekst: '«Overspel plegen is verkeerd: je mag je partner niet bedriegen.»' },
  { id: 'toelaatbaar', uit: 'bron', bron: B.moreel, data: { oordeel: 'moreel' }, tekst: '«Seks tussen twee volwassenen die er beiden mee instemmen, is toelaatbaar.»' },
  { id: 'passioneel', uit: 'bron', bron: B.moreel, data: { oordeel: 'niet-moreel' }, tekst: '«Hun liefdesnachten als pasgehuwden zijn passioneel en plezierig.»' },
  { id: 'routine', uit: 'bron', bron: B.moreel, data: { oordeel: 'niet-moreel' }, tekst: '«Na hun jarenlange relatie is hun seks routineus en onbevredigend.»' },
  { id: 'soa', uit: 'bron', bron: B.moreel, data: { oordeel: 'niet-moreel' }, tekst: '«Bewust een soa doorgeven is schadelijk, ook al beleefden beiden er plezier aan.»' },
  { id: 'bestialiteit', uit: 'bron', bron: B.natuurlijk, data: { oordeel: 'natuurlijk' }, tekst: '«Bestialiteit is pervers.»' },
  { id: 'coprofilie', uit: 'bron', bron: B.natuurlijk, data: { oordeel: 'natuurlijk' }, tekst: '«Coprofilie is een ontaard, pervers verlangen.»' },
  { id: 'fetisjisme', uit: 'bron', bron: B.natuurlijk, data: { oordeel: 'natuurlijk' }, tekst: '«Fetisjisme wijkt af van de natuurlijke seksualiteit.»' },
]
const OORDEEL_OPT: Record<Oordeel | 'immoreel', TrainerOptie> = {
  moreel: { tekst: 'Een moreel oordeel (verplicht, verboden, toelaatbaar of niet-vereist)', sleutel: 'moreel', waarom: '' },
  'niet-moreel': { tekst: 'Een niet-moreel oordeel (aangenaam of vervelend, schadelijk of onschadelijk)', sleutel: 'niet-moreel', waarom: '' },
  natuurlijk: { tekst: 'Een oordeel over (on)natuurlijkheid: pervers of niet', sleutel: 'natuurlijk', waarom: '' },
  immoreel: { tekst: 'Een immoreel oordeel, want niet-moreel betekent immoreel', sleutel: 'immoreel', waarom: 'niet-moreel betekent amoreel (buiten het morele), niet immoreel (moreel onaanvaardbaar); de prof zag die fout vaak op het examen.' },
}
const OORDEEL_WAAROM: Record<Oordeel, string> = {
  moreel: 'het zegt of iets mag of niet mag: een deontische term.',
  'niet-moreel': 'het gaat over genot of schade, niet over wat mag (amoreel).',
  natuurlijk: 'het gaat over natuurlijk of onnatuurlijk (pervers); onnatuurlijk is niet hetzelfde als moreel slecht of niet-moreel slecht.',
}
function oordeel(rng: Rng) {
  const s = kies(OORDEEL_SITUATIES, rng)
  const j = s.data.oordeel
  const fout = (['moreel', 'niet-moreel', 'natuurlijk'] as Oordeel[]).filter((k) => k !== j).map((k) => ({ ...OORDEEL_OPT[k], waarom: `deze uitspraak is geen ${k === 'natuurlijk' ? 'oordeel over natuurlijkheid' : `${k} oordeel`}: ${OORDEEL_WAAROM[j]}` }))
  return {
    situatie: s.tekst,
    vraag: 'Welk soort oordeel is dit?',
    opties: opties({ ...OORDEEL_OPT[j], waarom: OORDEEL_WAAROM[j] }, [...fout, OORDEEL_OPT.immoreel], rng),
    uitleg: 'Moreel, niet-moreel en onnatuurlijk zijn drie verschillende oordelen: onnatuurlijk ≠ moreel slecht, en onnatuurlijk ≠ niet-moreel slecht (wie pervers seks heeft, kan er veel genot aan beleven).',
    bron: s.bron,
    tags: ['deontisch', 'perversie'],
    controle: { vraag: 'oordeel', ...s.data },
  }
}

// ---------------------------------------------------------------- de vier oordelen (tabel van H11)
export const VIER_SITUATIES: Situatie<{ moreel: boolean; nietMoreel: boolean }>[] = [
  { id: 'pasgehuwd', uit: 'bron', bron: B.moreel, data: { moreel: true, nietMoreel: true }, tekst: 'X en Y zijn pasgehuwd en beleven passioneel plezierige liefdesnachten.' },
  { id: 'routine', uit: 'bron', bron: B.moreel, data: { moreel: true, nietMoreel: false }, tekst: 'X en Y bedrijven na een jarenlange relatie enkel nog routineus de liefde.' },
  { id: 'overspel-genot', uit: 'bron', bron: B.moreel, data: { moreel: false, nietMoreel: true }, tekst: 'X pleegt overspel met Z en beiden genieten er erg van.' },
  { id: 'overspel-uitgekeken', uit: 'bron', bron: B.moreel, data: { moreel: false, nietMoreel: false }, tekst: 'X pleegt overspel met Z; na verloop van tijd raken ze op elkaar uitgekeken.' },
]
const gs = (b: boolean) => (b ? 'goed' : 'slecht')
function vier(rng: Rng) {
  const s = kies(VIER_SITUATIES, rng)
  const { moreel, nietMoreel } = s.data
  const t = (m: boolean, n: boolean) => `Moreel ${gs(m)}, niet-moreel ${gs(n)}`
  const fout: TrainerOptie[] = []
  for (const m of [true, false]) for (const n of [true, false]) if (m !== moreel || n !== nietMoreel) fout.push({ tekst: t(m, n), sleutel: `m${+m}-n${+n}`, waarom: m !== moreel ? `moreel is het ${gs(moreel)}: ${moreel ? 'er wordt niemand bedrogen' : 'bedrog vinden de meesten moreel slecht'}.` : `niet-moreel is het ${gs(nietMoreel)}: ${nietMoreel ? 'ze beleven er genot aan' : 'het genot is weg'}.` })
  return {
    situatie: s.tekst,
    vraag: 'Hoe beoordeel je dit moreel en niet-moreel (in de tabel van de les)?',
    opties: opties({ tekst: t(moreel, nietMoreel), sleutel: `m${+moreel}-n${+nietMoreel}`, waarom: 'zo staat het in de tabel van de vier oordelen.' }, fout, rng),
    uitleg: 'Een seksuele activiteit kan moreel goed of slecht zijn én niet-moreel goed of slecht: in principe vier oordelen. Alleen in het (hedonistische) utilitarisme vallen ze samen.',
    bron: s.bron,
    tags: ['deontisch'],
    controle: { vraag: 'vier', ...s.data },
  }
}

function maak(rng: Rng, m: Moeilijkheid = 2) {
  const soort = kies(m === 1 ? ['combo', 'oordeel', 'vier'] : ['combo', 'combo', 'niveau', 'niveau', 'oordeel', 'vier'], rng)
  const o = soort === 'combo' ? thomasNagel(rng) : soort === 'niveau' ? niveau(rng) : soort === 'oordeel' ? oordeel(rng) : vier(rng)
  return { kaartId: 'fi:gen:pervers', label: 'Pervers volgens wie? · H11', ...o }
}

export const PERVERS: TrainerGenerator = {
  id: 'fi:gen:pervers',
  naam: 'Pervers volgens wie?',
  uitleg: 'Thomas van Aquino (fysiologisch: gericht op voortplanting) tegenover Nagel (welk niveau van de multi-level interpersonal awareness ontbreekt), en het verschil tussen een moreel, een niet-moreel en een oordeel over (on)natuurlijkheid.',
  hoofdstuk: 'FI11',
  bron: B.natuurlijk,
  tags: ['thomas-van-aquino', 'nagel-perversie', 'perversie', 'multi-level-interpersonal-awareness'],
  maak,
}
