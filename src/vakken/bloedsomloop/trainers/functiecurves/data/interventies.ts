// Interventies als parameterwijziging van de functiecurves, met sectie en uitleg uit de samenvatting (H6, H7, H9, Z2).
// `verwacht` = de richting van CO en RAP zoals de samenvatting ze geeft of zoals ze rechtstreeks uit de getekende
// verschuiving volgt; de test eist dat het model (model.ts) dezelfde richting geeft.
import type { CardiaalStand, Richting, VasculairStand } from '../model'

export type Interventie = {
  id: string
  /** korte naam in een zin ("een bloeding") */
  naam: string
  /** titel in keuzelijsten en chips */
  titel: string
  /** situatie zoals in een examenvraag */
  situatie: string
  cardiaal: CardiaalStand
  vasculair: VasculairStand
  /** waarom de cardiale curve (niet) verschuift */
  cardiaalWaarom: string
  /** waarom de vasculaire curve (niet) verschuift */
  vasculairWaarom: string
  /** CO en RAP ten opzichte van de controle (alleen als de samenvatting de richting draagt) */
  verwacht?: { co: Richting; rap: Richting }
  sectie: string
  /** vanaf welke moeilijkheid de interventie in de generatoren komt */
  niveau: 1 | 2 | 3
  /** extra uitleg (bron, examenvraag) */
  noot?: string
}

const VAS = 'bl7-de-vasculaire-functiecurve'
const SAMEN = 'bl7-cardiale-en-vasculaire-functiecurve-samen'
const HFREF = 'bl7-toepassing-hartfalen-met-verminderde-ejectiefrac'
const CARD = 'bl6-de-cardiale-functiecurve'

const geenCard = 'de contractiliteit, de afterload en de diastolische functie veranderen niet: de cardiale curve blijft liggen'
const geenVas = 'het bloedvolume, de venomotortonus en de arteriolaire tonus veranderen niet: de vasculaire curve blijft liggen'

export const INTERVENTIES: Interventie[] = [
  {
    id: 'bloeding', naam: 'een bloeding', titel: 'Bloeding',
    situatie: 'Een fietser verliest bij een ongeval veel bloed. Bekijk het directe effect van het volumeverlies (vóór de compensatie).',
    cardiaal: 'normaal', vasculair: 'links', cardiaalWaarom: geenCard,
    vasculairWaarom: 'minder bloedvolume verlaagt de MSFP: de vasculaire curve schuift parallel naar links',
    verwacht: { co: 'daalt', rap: 'daalt' }, sectie: VAS, niveau: 1,
    noot: 'H7: ↓ bloedvolume (bloeding) → curve naar links (↓ CVP, ↓ VR, ↓ MSFP). Examen 2022 (vraag 18): het nieuwe snijpunt ligt bij een lagere RAP en een lagere CO. Daarna duwt de neurohormonale activatie de vasculaire curve deels terug (venoconstrictie) en tilt ze de cardiale curve op (H9).',
  },
  {
    id: 'transfusie', naam: 'een transfusie', titel: 'Transfusie',
    situatie: 'Een patiënt krijgt een bloedtransfusie (meer bloedvolume).',
    cardiaal: 'normaal', vasculair: 'rechts', cardiaalWaarom: geenCard,
    vasculairWaarom: 'meer bloedvolume verhoogt de MSFP: de vasculaire curve schuift parallel naar rechts',
    verwacht: { co: 'stijgt', rap: 'stijgt' }, sectie: VAS, niveau: 1,
    noot: 'H7: ↑ bloedvolume (transfusie) → curve naar rechts (↑ CVP, ↑ VR, ↑ MSFP).',
  },
  {
    id: 'venoconstrictie', naam: 'venoconstrictie', titel: 'Venoconstrictie',
    situatie: 'De venen trekken samen (venoconstrictie, bv. door angiotensine II), de rest blijft gelijk.',
    cardiaal: 'normaal', vasculair: 'rechts', cardiaalWaarom: geenCard,
    vasculairWaarom: 'venoconstrictie verlaagt de veneuze compliantie en verhoogt de MSFP: de vasculaire curve schuift parallel naar rechts',
    verwacht: { co: 'stijgt', rap: 'stijgt' }, sectie: VAS, niveau: 1,
    noot: 'H7: venoconstrictie (↓ veneuze compliantie), neuraal (orthosympathicus) of hormonaal (adrenaline, angiotensine II) → curve naar rechts.',
  },
  {
    id: 'venodilatatie', naam: 'venodilatatie', titel: 'Venodilatatie',
    situatie: 'De venen zijn uitgezet (venodilatatie, bv. door een NO-donor).',
    cardiaal: 'normaal', vasculair: 'links', cardiaalWaarom: geenCard,
    vasculairWaarom: 'venodilatatie verhoogt de veneuze compliantie en verlaagt de MSFP: de vasculaire curve schuift parallel naar links',
    verwacht: { co: 'daalt', rap: 'daalt' }, sectie: VAS, niveau: 1,
    noot: 'H7 (proefexamen) en examen 2023 (vraag 19, "venen waren uitgezet"): de vasculaire curve schuift naar links, CO en RAP dalen.',
  },
  {
    id: 'rechtstaan', naam: 'rechtstaan (van liggen naar staan)', titel: 'Van liggen naar staan',
    situatie: 'Iemand komt snel recht uit de liggende houding: bloed zakt naar de benen. Bekijk het effect vóór de reflexen.',
    cardiaal: 'normaal', vasculair: 'links', cardiaalWaarom: geenCard,
    vasculairWaarom: 'bloed zakt naar de venen van de benen, het centrale volume en de MSFP dalen: de vasculaire curve schuift naar links',
    verwacht: { co: 'daalt', rap: 'daalt' }, sectie: VAS, niveau: 1,
    noot: 'H7: van liggen naar staan → curve naar links. H9: zonder compensatie zou de RAP dalen tot ± −22 mmHg; dankzij de orthostatische respons blijft ze ± +2 mmHg.',
  },
  {
    id: 'liggen', naam: 'gaan liggen (van staan naar liggen)', titel: 'Van staan naar liggen',
    situatie: 'Iemand gaat van staan naar liggen: het bloed uit de benen komt terug naar de centrale circulatie.',
    cardiaal: 'normaal', vasculair: 'rechts', cardiaalWaarom: geenCard,
    vasculairWaarom: 'het centrale volume en de MSFP stijgen: de vasculaire curve schuift naar rechts',
    verwacht: { co: 'stijgt', rap: 'stijgt' }, sectie: VAS, niveau: 1,
    noot: 'H7: van staan naar liggen, hurken en de spierpomp → curve naar rechts.',
  },
  {
    id: 'koude', naam: 'koude', titel: 'Koude',
    situatie: 'Iemand staat lang in de kou (venoconstrictie in de huid).',
    cardiaal: 'normaal', vasculair: 'rechts', cardiaalWaarom: geenCard,
    vasculairWaarom: 'de venoconstrictie in de huid duwt bloed naar de centrale circulatie: de MSFP stijgt en de vasculaire curve schuift naar rechts',
    verwacht: { co: 'stijgt', rap: 'stijgt' }, sectie: 'bl7-wat-gebeurt-er-bij-een-verhoogde-atriale-vulling', niveau: 2,
    noot: 'H7 (koude-geïnduceerde diurese): venoconstrictie in de huid → meer veneuze return en een sterkere atriale vulling. H9: koude draagt daarom niet bij tot het falen van de orthostatische respons.',
  },
  {
    id: 'positief-inotroop', naam: 'een positief inotroop middel', titel: 'Positief inotroop',
    situatie: 'Een patiënt krijgt een positief inotroop middel (bv. dobutamine); de vaten blijven gelijk.',
    cardiaal: 'hoger', vasculair: 'normaal',
    cardiaalWaarom: 'meer contractiliteit geeft meer CO bij dezelfde RAP: de cardiale curve gaat omhoog (links en boven)', vasculairWaarom: geenVas,
    verwacht: { co: 'stijgt', rap: 'daalt' }, sectie: CARD, niveau: 1,
    noot: 'H6: ↑ inotropie → curve naar links en boven. Het nieuwe snijpunt ligt hoger op dezelfde dalende vasculaire curve: meer CO bij een lagere RAP (dia 71, punt B).',
  },
  {
    id: 'negatief-inotroop', naam: 'een negatief inotroop middel', titel: 'Negatief inotroop',
    situatie: 'Een patiënt krijgt een negatief inotroop middel; de vaten blijven gelijk.',
    cardiaal: 'lager', vasculair: 'normaal',
    cardiaalWaarom: 'minder contractiliteit geeft minder CO bij dezelfde RAP: de cardiale curve zakt (rechts en onder)', vasculairWaarom: geenVas,
    verwacht: { co: 'daalt', rap: 'stijgt' }, sectie: CARD, niveau: 1,
    noot: 'H6: ↓ inotropie → curve naar rechts en onder. Het snijpunt zakt langs de vasculaire curve: minder CO bij een hogere RAP.',
  },
  {
    id: 'sympathicus', naam: 'sympathische activatie', titel: 'Sympathicus',
    situatie: 'De orthosympathicus wordt sterk geactiveerd: hogere frequentie en contractiliteit en venoconstrictie.',
    cardiaal: 'hoger', vasculair: 'rechts',
    cardiaalWaarom: 'de sympathicus verhoogt de frequentie en de contractiliteit: de cardiale curve gaat omhoog',
    vasculairWaarom: 'de orthosympathicus geeft venoconstrictie: de MSFP stijgt en de vasculaire curve schuift naar rechts',
    sectie: SAMEN, niveau: 2,
    noot: 'H7 (venoconstrictie neuraal via de orthosympathicus) en Z2 (open vraag sympathische stimulatie: zonder sympathicus is de cardiale curve lager en vlakker). De arteriolaire constrictie die de sympathicus ook geeft, laat dit model weg.',
  },
  {
    id: 'koud-zwemmen', naam: 'zwemmen in koud water', titel: 'Zwemmen in koud water',
    situatie: 'Een triatlete zwemt in het voorjaar in een nog koud meer: inspanning en koude samen.',
    cardiaal: 'hoger', vasculair: 'rechts',
    cardiaalWaarom: 'de inspanning geeft een positief inotroop effect: de cardiale curve gaat omhoog',
    vasculairWaarom: 'het koude water geeft sympathische venoconstrictie: de MSFP stijgt en de vasculaire curve schuift naar rechts',
    sectie: SAMEN, niveau: 3,
    noot: 'Examen (casus triatlete): "veneuze constrictie en positief inotroop effect" is het meest volledige antwoord; arteriolaire constrictie doet de vasculaire curve eerder draaien (omlaag).',
  },
  {
    id: 'hfref-acuut', naam: 'acuut hartfalen met verminderde ejectiefractie (HFrEF)', titel: 'HFrEF acuut',
    situatie: 'Na een groot myocardinfarct verliest de patiënt veel cardiomyocyten: acuut HFrEF, nog vóór de neurohormonale compensatie.',
    cardiaal: 'lager', vasculair: 'normaal',
    cardiaalWaarom: 'de contractiliteit daalt: de cardiale curve zakt (lager en vlakker)',
    vasculairWaarom: 'acuut verandert het bloedvolume nog niet: de vasculaire curve blijft (bijna) liggen',
    verwacht: { co: 'daalt', rap: 'stijgt' }, sectie: HFREF, niveau: 2,
    noot: 'H7 (dia 42, punt B): ↓ contractiliteit → de cardiale curve zakt: ↓ CO, ↓ MAP, bij een hogere RAP.',
  },
  {
    id: 'myocardinfarct', naam: 'een groot myocardinfarct', titel: 'Myocardinfarct',
    situatie: 'Een patiënt doet een groot myocardinfarct. Bekijk het acute effect op de functiecurves.',
    cardiaal: 'lager', vasculair: 'normaal',
    cardiaalWaarom: 'het infarct verlaagt de contractiliteit: de cardiale curve wordt lager en vlakker',
    vasculairWaarom: 'acuut verandert de vasculaire curve weinig (pas later schuift ze naar rechts door vochtretentie)',
    verwacht: { co: 'daalt', rap: 'stijgt' }, sectie: HFREF, niveau: 2,
    noot: 'Examen 2024 (open vraag): kruising B ligt bij een lagere CO en een hogere RAP; de sympathicus kan de vasculaire curve al licht naar rechts duwen, later (dagen) verder door vochtretentie.',
  },
  {
    id: 'hfref-maanden', naam: 'HFrEF na enkele maanden', titel: 'HFrEF na maanden',
    situatie: 'Een patiënt heeft al enkele maanden HFrEF (lagere ejectiefractie). RAAS, sympathicus en ADH hebben zout en water vastgehouden (hoger effectief circulerend volume).',
    cardiaal: 'lager', vasculair: 'verRechts',
    cardiaalWaarom: 'de contractiliteit blijft verlaagd: de cardiale curve ligt lager en vlakker',
    vasculairWaarom: 'de neurohormonale activatie (RAAS, sympathicus, ADH) verhoogt het bloedvolume en geeft venoconstrictie: de MSFP stijgt en de vasculaire curve schuift ver naar rechts',
    verwacht: { co: 'daalt', rap: 'stijgt' }, sectie: HFREF, niveau: 3,
    noot: 'H7 en examen 2025–2026 (open vraag): het nieuwe snijpunt heeft een iets lagere CO bij een veel hogere RAP: een gedeeltelijk gecompenseerde CO ten koste van een hoge vullingsdruk (congestie en oedeem). Examen 2023 (vraag 10): lagere EF en hoger ECV.',
  },
  {
    id: 'inspanning', naam: 'inspanning', titel: 'Inspanning',
    situatie: 'Een student fietst de Gasthuisberg op en levert een maximale inspanning.',
    cardiaal: 'veelHoger', vasculair: 'rechtsSteil',
    cardiaalWaarom: 'de sympathicus verhoogt de contractiliteit en de frequentie: de cardiale curve gaat sterk omhoog',
    vasculairWaarom: 'venoconstrictie en de spierpomp verhogen de MSFP (naar rechts) en de arteriolaire dilatatie in de spieren laat de curve omhoog draaien (steiler)',
    verwacht: { co: 'stijgt', rap: 'gelijk' }, sectie: SAMEN, niveau: 3,
    noot: 'H7 (proefexamen): de cardiale curve gaat omhoog, de vasculaire curve schuift naar rechts en draait omhoog: de CO stijgt sterk, de RAP blijft ± gelijk.',
  },
  {
    id: 'arteriolaire-dilatatie', naam: 'arteriolaire vasodilatatie', titel: 'Arteriolaire dilatatie',
    situatie: 'De arteriolen zetten uit (lagere arteriolaire tonus); bloedvolume en venen blijven gelijk.',
    cardiaal: 'normaal', vasculair: 'omhoog', cardiaalWaarom: geenCard,
    vasculairWaarom: 'meer bloed stroomt naar het veneuze compartiment: de vasculaire curve draait omhoog (steiler), de MSFP blijft ± gelijk',
    verwacht: { co: 'stijgt', rap: 'stijgt' }, sectie: VAS, niveau: 2,
    noot: 'H7: arteriolaire dilatatie → ↑ CVP, ↑ VR; de curve draait omhoog, de MSFP blijft ± gelijk (de arteriolen bevatten maar weinig bloed). In dit model telt alleen het effect op de vasculaire curve; de lagere afterload (cardiale curve omhoog) laat het weg.',
  },
  {
    id: 'arteriolaire-constrictie', naam: 'arteriolaire vasoconstrictie', titel: 'Arteriolaire constrictie',
    situatie: 'De arteriolen trekken samen (hogere arteriolaire tonus); bloedvolume en venen blijven gelijk.',
    cardiaal: 'normaal', vasculair: 'omlaag', cardiaalWaarom: geenCard,
    vasculairWaarom: 'bloed wordt aan de arteriële kant vastgehouden: de vasculaire curve draait omlaag (vlakker), de MSFP blijft ± gelijk',
    verwacht: { co: 'daalt', rap: 'daalt' }, sectie: VAS, niveau: 2,
    noot: 'H7: arteriolaire constrictie → ↓ CVP, ↓ VR; de curve draait omlaag, de MSFP blijft ± gelijk. De hogere afterload (cardiale curve omlaag) laat dit model weg.',
  },
]

export const INTERVENTIE = Object.fromEntries(INTERVENTIES.map((i) => [i.id, i])) as Record<string, Interventie>
