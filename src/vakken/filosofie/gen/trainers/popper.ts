// Popper-check (fi:gen:popper, H5). Definities van H5:
//   wetenschappelijk (Popper) ⇔ falsifieerbaar: duidelijk wanneer de uitspraak onwaar zou zijn (niet: al gefalsifieerd,
//   niet: geverifieerd); falsificatie = één tegenvoorbeeld weerlegt definitief; corroboratie = een geslaagde test
//   versterkt, maar verifieert niet; ad-hochypothese = bijkomende hypothese die de theorie redt (legitiem als ze zelf
//   toetsbaar is, problematisch als ze de theorie tegen elke toetsing immuniseert). Daarnaast de vijf antwoorden op
//   het demarcatieprobleem met hun voorbeeld uit de overzichtstabel.
import type { Rng } from '../../../../lib/questions'
import type { Moeilijkheid } from '../../types'
import { kies, opties, type Situatie, type TrainerGenerator, type TrainerOptie } from './basis'

const B = {
  iv: 'H5 › IV. Pseudowetenschap = geen falsifieerbaarheid',
  zwaan: 'H5 › Het zwanenvoorbeeld',
  verif: 'H5 › Verificatie tegenover falsificatie',
  drie: 'H5 › Drie problemen met Poppers criterium',
  overzicht: 'H5 › Overzicht: vijf antwoorden op het demarcatieprobleem',
}

// ---------------------------------------------------------------- 1. wetenschappelijk volgens Popper?
export const FALSIFIEERBAAR: Situatie<{ falsifieerbaar: boolean }>[] = [
  { id: 'zwanen', uit: 'bron', bron: B.zwaan, data: { falsifieerbaar: true }, tekst: '«Alle zwanen zijn wit.» In Oceanië blijken er zwarte zwanen te leven.' },
  { id: 'aula', uit: 'bron', bron: B.verif, data: { falsifieerbaar: true }, tekst: '«Alle studenten in deze aula behoren tot de faculteit Geneeskunde.»' },
  { id: 'horoscoop', uit: 'bron', bron: B.drie, data: { falsifieerbaar: true }, tekst: 'Een horoscoop: «Je zal deze week een nieuwe liefde leren kennen.»' },
  { id: 'creationisme', uit: 'bron', bron: B.drie, data: { falsifieerbaar: true }, tekst: 'Het creationisme: alles werd een paar duizend jaar geleden geschapen. Fossielen en aardlagen spreken dat tegen.' },
  { id: 'psychoanalyse', uit: 'bron', bron: B.iv, data: { falsifieerbaar: false }, tekst: 'De psychoanalyse van Freud: wie het oedipuscomplex ontkent, verdringt het, en dat bevestigt het complex.' },
  { id: 'complot', uit: 'bron', bron: B.iv, data: { falsifieerbaar: false }, tekst: 'Een complottheorie: wie tegenargumenten geeft, is geïndoctrineerd of hoort zelf bij het complot.' },
  { id: 'statistisch', uit: 'bron', bron: B.drie, data: { falsifieerbaar: false }, tekst: 'Een biomedische voorspelling: «Ingreep X verlaagt de kans op complicatie Y met 5 %.» Of jij nu wel of geen complicatie krijgt, de uitspraak blijft voor jou staan.' },
  { id: 'telekinese', uit: 'bron', bron: B.drie, data: { falsifieerbaar: false }, tekst: 'Iemand beweert over telekinese te beschikken; als het niet lukt, komt dat «omdat er te veel kritische waarnemers zijn».' },
]
const F_OPT = {
  ja: { tekst: 'Ja: het is duidelijk wanneer de uitspraak onwaar zou zijn', sleutel: 'ja', waarom: '' },
  nee: { tekst: 'Nee: het is onduidelijk wanneer de uitspraak weerlegd zou zijn', sleutel: 'nee', waarom: '' },
  onwaar: { tekst: 'Nee: de uitspraak is onwaar of al weerlegd', sleutel: 'onwaar', waarom: 'een wetenschappelijke uitspraak moet falsifieerbaar zijn, niet gefalsifieerd: "alle zwanen zijn wit" is onwaar en toch wetenschappelijk.' },
  bevestigd: { tekst: 'Ja: de uitspraak is al vaak bevestigd', sleutel: 'bevestigd', waarom: 'bevestiging (verificatie) geeft volgens Popper hooguit waarschijnlijkheid; zijn criterium is falsifieerbaarheid, niet verifieerbaarheid.' },
} satisfies Record<string, TrainerOptie>
function falsifieerbaar(rng: Rng) {
  const s = kies(FALSIFIEERBAAR, rng)
  const f = s.data.falsifieerbaar
  const tegen = ['horoscoop', 'creationisme', 'statistisch'].includes(s.id)
  const j = f ? { ...F_OPT.ja, waarom: 'je weet wanneer ze onwaar zou zijn: dat volstaat.' } : { ...F_OPT.nee, waarom: 'niets kan haar weerleggen: ze is niet falsifieerbaar.' }
  const ander = f ? { ...F_OPT.nee, waarom: 'het is wel duidelijk wanneer ze onwaar zou zijn.' } : { ...F_OPT.ja, waarom: 'er is geen observatie die haar zou weerleggen.' }
  return {
    situatie: s.tekst,
    vraag: 'Is dit wetenschappelijk volgens Poppers criterium?',
    opties: opties(j, [ander, F_OPT.onwaar, F_OPT.bevestigd], rng),
    uitleg: `Poppers demarcatiecriterium is falsifieerbaarheid.${tegen ? ' Dit is een van zijn tegenintuïtieve gevallen (probleem 2): niet-wetenschappelijke uitspraken zijn soms wel falsifieerbaar, wetenschappelijke statistische voorspellingen soms niet.' : ''}`,
    bron: s.bron,
    tags: ['falsifieerbaarheid', 'popper'],
    controle: { vraag: 'falsifieerbaar', ...s.data },
  }
}

// ---------------------------------------------------------------- 2. welke term past?
export type Term = 'corroboratie' | 'falsificatie' | 'adhoc'
export const TERMEN: Situatie<{ term: Term }>[] = [
  { id: 'zwaan-amerika', uit: 'bron', bron: B.zwaan, data: { term: 'corroboratie' }, tekst: 'Hypothese: «Alle zwanen zijn wit.» In Noord-Amerika vind je opnieuw witte zwanen.' },
  { id: 'zwaan-oceanie', uit: 'bron', bron: B.zwaan, data: { term: 'falsificatie' }, tekst: 'Hypothese: «Alle zwanen zijn wit.» In Oceanië vind je zwarte zwanen.' },
  { id: 'aula-theologie', uit: 'bron', bron: B.verif, data: { term: 'falsificatie' }, tekst: 'Hypothese: «Alle studenten in deze aula behoren tot de faculteit Geneeskunde.» Je vindt een student van de faculteit Theologie.' },
  { id: 'aula-geneeskunde', uit: 'bron', bron: B.verif, data: { term: 'corroboratie' }, tekst: 'Hypothese: «Alle studenten in deze aula behoren tot de faculteit Geneeskunde.» De volgende student die je aanspreekt, studeert geneeskunde.' },
  { id: 'jupiter', uit: 'bron', bron: B.drie, data: { term: 'adhoc' }, tekst: 'De baan van Jupiter wijkt af van Newtons voorspelling. Men neemt aan dat een onbekend hemellichaam in de buurt de afwijking veroorzaakt.' },
  { id: 'telekinese', uit: 'bron', bron: B.drie, data: { term: 'adhoc' }, tekst: 'Wie beweert over telekinese te beschikken, zegt dat het mislukt «omdat er te veel kritische waarnemers zijn».' },
]
const T_OPT: Record<Term | 'verificatie', TrainerOptie> = {
  corroboratie: { tekst: 'Corroboratie: de hypothese doorstaat een test en wordt versterkt', sleutel: 'corroboratie', waarom: '' },
  falsificatie: { tekst: 'Falsificatie: één tegenvoorbeeld weerlegt de algemene uitspraak definitief', sleutel: 'falsificatie', waarom: '' },
  adhoc: { tekst: 'Ad-hochypothese: een bijkomende hypothese redt de theorie', sleutel: 'adhoc', waarom: '' },
  verificatie: { tekst: 'Verificatie: de algemene uitspraak is nu definitief bewezen', sleutel: 'verificatie', waarom: 'volgens Popper geeft bevestiging nooit definitieve zekerheid (eindeloos veel gevallen nodig); een geslaagde test corroboreert, hij verifieert niet.' },
}
const T_WAAROM: Record<Term, string> = {
  corroboratie: 'een nieuw bevestigend geval maakt de hypothese iets sterker, maar bewijst ze niet.',
  falsificatie: 'één tegenvoorbeeld volstaat om de algemene uitspraak definitief onwaar te maken.',
  adhoc: 'er wordt een kleine bijkomende hypothese ingevoerd om de theorie te redden.',
}
function term(rng: Rng) {
  const s = kies(TERMEN, rng)
  const j = s.data.term
  const fout = (['corroboratie', 'falsificatie', 'adhoc'] as Term[]).filter((k) => k !== j).map((k) => ({ ...T_OPT[k], waarom: `hier is het niet zo: ${T_WAAROM[j]}` }))
  const adhoc = j === 'adhoc' ? (s.id === 'jupiter' ? ' Hier is ze legitiem: de hypothese is zelf toetsbaar.' : ' Hier is ze problematisch: ze immuniseert de theorie tegen elke toetsing.') : ''
  return {
    situatie: s.tekst,
    vraag: 'Welke term van Popper past bij wat hier gebeurt?',
    opties: opties({ ...T_OPT[j], waarom: T_WAAROM[j] }, [...fout, T_OPT.verificatie], rng),
    uitleg: `Verificatie geeft hooguit waarschijnlijkheid, falsificatie meteen zekerheid.${adhoc}`,
    bron: s.bron,
    tags: j === 'adhoc' ? ['ad-hoc-hypothese', 'popper'] : [j, 'popper'],
    controle: { vraag: 'term', ...s.data },
  }
}

// ---------------------------------------------------------------- 3. de vijf antwoorden op het demarcatieprobleem
export type Antwoord = 'I' | 'II' | 'III' | 'IV' | 'V'
export const DEMARCATIE: Situatie<{ antwoord: Antwoord }>[] = [
  { id: 'creationisme', uit: 'bron', bron: B.overzicht, data: { antwoord: 'I' }, tekst: 'Het creationisme botst met fossielen en aardlagen.' },
  { id: 'religie', uit: 'bron', bron: B.overzicht, data: { antwoord: 'II' }, tekst: 'Religie en filosofie, in contrast met de natuurwetenschappen die experimenten opzetten.' },
  { id: 'radiesthesie', uit: 'bron', bron: B.overzicht, data: { antwoord: 'III' }, tekst: 'Radiësthesie (aardstralen) en wichelroedelopen: je kunt niet vaststellen of het klopt.' },
  { id: 'psychoanalyse', uit: 'bron', bron: B.overzicht, data: { antwoord: 'IV' }, tekst: 'De psychoanalyse van Freud: alles past in de theorie.' },
  { id: 'intelligent-design', uit: 'bron', bron: B.overzicht, data: { antwoord: 'V' }, tekst: 'Intelligent Design: het zweepstaartje van E. coli is "onreduceerbaar complex", dus er is een ontwerper. Er volgt geen enkel experiment.' },
]
const D_OPT: Record<Antwoord, TrainerOptie> = {
  I: { tekst: 'I. Pseudowetenschap = onjuist', sleutel: 'I', waarom: '' },
  II: { tekst: 'II. Pseudowetenschap = geen observatie', sleutel: 'II', waarom: '' },
  III: { tekst: 'III. Pseudowetenschap = geen verifieerbaarheid (Comte, Wiener Kreis)', sleutel: 'III', waarom: '' },
  IV: { tekst: 'IV. Pseudowetenschap = geen falsifieerbaarheid (Popper)', sleutel: 'IV', waarom: '' },
  V: { tekst: 'V. Pseudowetenschap = niet probleemoplossend (Kuhn)', sleutel: 'V', waarom: '' },
}
function demarcatie(rng: Rng) {
  const s = kies(DEMARCATIE, rng)
  const j = s.data.antwoord
  const naam = (a: Antwoord) => DEMARCATIE.find((x) => x.data.antwoord === a)!.id.replace(/-/g, ' ')
  const fout = (Object.keys(D_OPT) as Antwoord[]).filter((k) => k !== j).sort(() => rng() - 0.5).slice(0, 3).map((k) => ({ ...D_OPT[k], waarom: `het voorbeeld bij antwoord ${k} is ${naam(k)}.` }))
  return {
    situatie: s.tekst,
    vraag: 'Bij welk antwoord op het demarcatieprobleem staat dit voorbeeld in de les?',
    opties: opties({ ...D_OPT[j], waarom: `dit is het voorbeeld bij antwoord ${j}.` }, fout, rng),
    uitleg: 'De vijf antwoorden: I onjuist (creationisme), II geen observatie (religie, filosofie), III geen verifieerbaarheid (radiësthesie, wichelroede), IV geen falsifieerbaarheid (psychoanalyse), V niet probleemoplossend (Intelligent Design).',
    bron: s.bron,
    tags: ['demarcatieprobleem'],
    controle: { vraag: 'demarcatie', ...s.data },
  }
}

function maak(rng: Rng, m: Moeilijkheid = 2) {
  const soort = kies(m === 1 ? ['falsifieerbaar', 'term'] : ['falsifieerbaar', 'falsifieerbaar', 'term', 'term', 'demarcatie'], rng)
  const o = soort === 'falsifieerbaar' ? falsifieerbaar(rng) : soort === 'term' ? term(rng) : demarcatie(rng)
  return { kaartId: 'fi:gen:popper', label: 'Popper-check · H5', ...o }
}

export const POPPER: TrainerGenerator = {
  id: 'fi:gen:popper',
  naam: 'Popper-check',
  uitleg: 'Falsifieerbaar, gefalsifieerd, gecorroboreerd of ad hoc gered? Met de voorbeelden uit H5 (zwanen, de aula, Freud, horoscoop, Jupiter, telekinese) en de vijf antwoorden op het demarcatieprobleem.',
  hoofdstuk: 'FI5',
  bron: B.iv,
  tags: ['falsifieerbaarheid', 'popper', 'corroboratie', 'ad-hoc-hypothese', 'demarcatieprobleem'],
  maak,
}
