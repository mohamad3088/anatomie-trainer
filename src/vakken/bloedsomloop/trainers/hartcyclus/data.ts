// Feiten uit de samenvatting (H5, H6, H9 en Z2) als tabellen: klepmomenten, fasen, harttonen, souffles en de
// richting van de veranderingen per toestand. De richtingen worden in de test nagerekend met het model.
import type { Metingen } from './model'
import type { ToestandId } from './toestanden'

export const KLEPPEN_PV = [
  { id: 'hoek-ms', label: 'Mitralisklep sluit', vraag: 'mitralisklep sluit', hoek: 'rechtsonder', fout: 'Dit is de hoek rechtsonder: daar sluit de mitralisklep (EDV, begin van de isovolumetrische contractie).', uitleg: 'Daar eindigt de vulling (EDV) en begint de isovolumetrische contractie (S1).' },
  { id: 'hoek-ao', label: 'Aortaklep opent', vraag: 'aortaklep opent', hoek: 'rechtsboven', fout: 'Dit is de hoek rechtsboven: daar opent de aortaklep (einde isovolumetrische contractie, begin ejectie).', uitleg: 'Daar eindigt de isovolumetrische contractie: de LV-druk wordt hoger dan de aortadruk en de ejectie begint.' },
  { id: 'hoek-as', label: 'Aortaklep sluit', vraag: 'aortaklep sluit', hoek: 'linksboven', fout: 'Dit is de hoek linksboven: daar sluit de aortaklep (ESV, op de ESPVR).', uitleg: 'Daar eindigt de ejectie (ESV); dit punt ligt op de ESPVR en begint de isovolumetrische relaxatie (S2).' },
  { id: 'hoek-mo', label: 'Mitralisklep opent', vraag: 'mitralisklep opent', hoek: 'linksonder', fout: 'Dit is de hoek linksonder: daar opent de mitralisklep (einde isovolumetrische relaxatie, begin vulling).', uitleg: 'Daar eindigt de isovolumetrische relaxatie: de LV-druk zakt onder de LA-druk en de vulling begint.' },
] as const

export const FASEN_PV = [
  { id: 'zijde-vulling', label: 'Vulling', zijde: 'onderzijde (van links naar rechts)', uitleg: 'Het volume stijgt van ESV naar EDV bij een lage druk, langs de EDPVR.' },
  { id: 'zijde-ivc', label: 'Isovolumetrische contractie', zijde: 'rechterzijde (verticaal omhoog)', uitleg: 'Alle kleppen zijn dicht: de druk stijgt, het volume blijft gelijk.' },
  { id: 'zijde-ejectie', label: 'Ejectie', zijde: 'bovenzijde (van rechts naar links)', uitleg: 'Het volume daalt van EDV naar ESV; de druk stijgt eerst nog en daalt dan.' },
  { id: 'zijde-ivr', label: 'Isovolumetrische relaxatie', zijde: 'linkerzijde (verticaal omlaag)', uitleg: 'Alle kleppen zijn dicht: de druk daalt zeer snel, het volume blijft gelijk.' },
] as const

export const KLEPPEN_WIGGERS = [
  { id: 'klep-ms', label: 'Mitralisklep sluit', vraag: 'mitralisklep sluit', kruising: 'waar de LV-druk boven de LA-druk stijgt (eerste kruising van LV en LA)', toon: 'S1', fout: 'Hier sluit de mitralisklep: de LV-druk stijgt boven de LA-druk (S1).' },
  { id: 'klep-ao', label: 'Aortaklep opent', vraag: 'aortaklep opent', kruising: 'waar de LV-druk boven de aortadruk stijgt', toon: '', fout: 'Hier opent de aortaklep: de LV-druk stijgt boven de aortadruk.' },
  { id: 'klep-as', label: 'Aortaklep sluit', vraag: 'aortaklep sluit', kruising: 'aan het einde van de ejectie, waar de LV-druk onder de aortadruk zakt (met de dicrotic notch in de aortadruk)', toon: 'S2', fout: 'Hier sluit de aortaklep: einde ejectie, dicrotic notch (S2).' },
  { id: 'klep-mo', label: 'Mitralisklep opent', vraag: 'mitralisklep opent', kruising: 'waar de LV-druk onder de LA-druk zakt (tweede kruising van LV en LA)', toon: '', fout: 'Hier opent de mitralisklep: de LV-druk zakt onder de LA-druk.' },
] as const

export const FASEN_WIGGERS = [
  { id: 'fase-atriaal', label: 'Atriale contractie', wat: 'einde van de vulling, na de P-golf', uitleg: 'De atrial kick geeft een extra vulling: LA-druk, LV-druk en LV-volume stijgen licht.' },
  { id: 'fase-ivc', label: 'Isovolumetrische contractie', wat: 'van de sluiting van de mitralisklep tot de opening van de aortaklep', uitleg: 'Alle kleppen zijn dicht: de druk stijgt zeer snel, het volume blijft gelijk (QRS).' },
  { id: 'fase-ejectie', label: 'Ejectie', wat: 'zolang de aortaklep open is', uitleg: 'Eerst snelle, dan vertraagde ejectie: het LV-volume daalt. De T-golf (repolarisatie) valt pas in het laatste deel ervan.' },
  { id: 'fase-ivr', label: 'Isovolumetrische relaxatie', wat: 'van de sluiting van de aortaklep tot de opening van de mitralisklep', uitleg: 'Alle kleppen zijn dicht: de druk daalt zeer snel, het volume blijft gelijk.' },
  { id: 'fase-snel', label: 'Snelle vulling', wat: 'meteen na de opening van de mitralisklep', uitleg: 'De LV vult zich snel; LV- en LA-druk lopen parallel.' },
  { id: 'fase-diastase', label: 'Diastase', wat: 'het midden van de vulling', uitleg: 'Er stroomt nog weinig bloed van LA naar LV: het LV-volume bereikt een plateau. Bij een hogere frequentie verdwijnt eerst de diastase.' },
] as const

export const HARTTONEN = [
  { naam: 'S1', doel: 'klep-ms', wanneer: 'bij het begin van de isovolumetrische contractie', oorzaak: 'sluiting van de AV-kleppen (mitralis en tricuspidalis)', oorzaakKort: 'Sluiting van de AV-kleppen', normaal: 'S1 is normaal.' },
  { naam: 'S2', doel: 'klep-as', wanneer: 'bij het begin van de isovolumetrische relaxatie', oorzaak: 'sluiting van de semilunaire kleppen (aorta en pulmonalis)', oorzaakKort: 'Sluiting van de semilunaire kleppen', normaal: 'S2 is normaal.' },
  { naam: 'S3', doel: 'fase-snel', wanneer: 'tijdens de snelle vroege vulling', oorzaak: 'bloed dat snel de ventrikel instroomt', oorzaakKort: 'Snelle instroom in de ventrikel bij de vroege vulling', normaal: 'S3 is fysiologisch bij jongeren, pathologisch bij ouderen (diastolische dysfunctie).' },
  { naam: 'S4', doel: 'fase-atriaal', wanneer: 'aan het einde van de vulling, bij de atriale contractie', oorzaak: 'het atrium duwt bloed in een stijve ventrikel', oorzaakKort: 'Atriale contractie tegen een stijve ventrikel', normaal: 'Een duidelijk hoorbare S4 is altijd pathologisch.' },
] as const

export type Timing = 'systolisch' | 'diastolisch'
/** kern = H5 en H9; z2 = uit de uitwerking van oude examenvragen (Z2: pulmonalis en tricuspidalis). */
export const LETSELS: { naam: string; timing: Timing; waarom: string; kern: boolean; z2: boolean }[] = [
  { naam: 'Aortaklepstenose', timing: 'systolisch', kern: true, z2: false, waarom: 'tijdens de systole moet de aortaklep open zijn; door de vernauwing ontstaat turbulentie (ejectiegeruis).' },
  { naam: 'Mitralisinsufficiëntie', timing: 'systolisch', kern: true, z2: false, waarom: 'tijdens de systole moet de mitralisklep dicht zijn; het lek geeft een (holo)systolische souffle.' },
  { naam: 'Aortaklepinsufficiëntie', timing: 'diastolisch', kern: true, z2: false, waarom: 'tijdens de diastole moet de aortaklep dicht zijn; bloed vloeit terug van de aorta naar de LV.' },
  { naam: 'Mitralisstenose', timing: 'diastolisch', kern: true, z2: false, waarom: 'tijdens de diastole moet de mitralisklep open zijn; de vulling gaat door een nauwe klep.' },
  { naam: 'Pulmonalisklepinsufficiëntie', timing: 'diastolisch', kern: false, z2: true, waarom: 'zoals de aortaklep moet de pulmonalisklep in de diastole dicht zijn: terugvloei in de diastole.' },
  { naam: 'Pulmonalisklepstenose', timing: 'systolisch', kern: false, z2: true, waarom: 'zoals de aortaklep moet de pulmonalisklep in de systole open zijn: vernauwing tijdens de ejectie.' },
  { naam: 'Tricuspidalisinsufficiëntie', timing: 'systolisch', kern: false, z2: true, waarom: 'zoals de mitralisklep moet de tricuspidalisklep in de systole dicht zijn: lek tijdens de systole.' },
]

export type Richting = 'stijgt' | 'daalt' | 'blijft gelijk'
export type RichtingRegel = { toestand: ToestandId; grootheid: string; richting: Richting; waarom: string; meet: (m: Metingen) => number }

/** Richtingen die de samenvatting uitdrukkelijk noemt (H5, H6, H9, Z2); de test controleert ze met het model. */
export const RICHTINGEN: RichtingRegel[] = [
  { toestand: 'preload', grootheid: 'het EDV', richting: 'stijgt', meet: (m) => m.edv, waarom: 'meer preload schuift de rechteronderhoek naar rechts langs de EDPVR (H6).' },
  { toestand: 'preload', grootheid: 'het slagvolume', richting: 'stijgt', meet: (m) => m.sv, waarom: 'Frank-Starling: meer vulling → meer contractiekracht → groter SV; de lus wordt breder (H6).' },
  { toestand: 'afterload', grootheid: 'het ESV', richting: 'stijgt', meet: (m) => m.esv, waarom: 'de aortaklep opent later en sluit eerder: de linkerbovenhoek schuift naar rechts langs de ESPVR (H6).' },
  { toestand: 'afterload', grootheid: 'het slagvolume', richting: 'daalt', meet: (m) => m.sv, waarom: 'een hoger ESV bij hetzelfde EDV: de lus wordt hoger en smaller (H6).' },
  { toestand: 'contractiliteit-op', grootheid: 'het ESV', richting: 'daalt', meet: (m) => m.esv, waarom: 'de ESPVR wordt steiler (links en boven): bij dezelfde preload en afterload een kleiner ESV (H6).' },
  { toestand: 'contractiliteit-op', grootheid: 'het slagvolume', richting: 'stijgt', meet: (m) => m.sv, waarom: 'kleiner ESV bij hetzelfde EDV: groter SV (H6).' },
  { toestand: 'contractiliteit-neer', grootheid: 'het ESV', richting: 'stijgt', meet: (m) => m.esv, waarom: 'de ESPVR verschuift naar rechts en onder: een groter ESV (H6, HFrEF in H9).' },
  { toestand: 'contractiliteit-neer', grootheid: 'de ejectiefractie', richting: 'daalt', meet: (m) => m.ef, waarom: 'een groter ESV: minder van het EDV wordt uitgepompt (HFrEF, H9).' },
  { toestand: 'bradycardie', grootheid: 'het EDV', richting: 'stijgt', meet: (m) => m.edv, waarom: 'carotismassage verlaagt de hartfrequentie: een langere vullingstijd, dus de rechteronderhoek (mitralis sluit) ligt meer naar rechts (Z2, H6: preload = vullingsdruk + vullingstijd).' },
  { toestand: 'bradycardie', grootheid: 'de duur van de diastole', richting: 'stijgt', meet: (m) => m.diastole, waarom: 'bij een andere frequentie verandert vooral de diastole; de systole kan nauwelijks korter of langer (H5).' },
  { toestand: 'restrictie', grootheid: 'het EDV', richting: 'daalt', meet: (m) => m.edv, waarom: 'de stijve ventrikel (steilere EDPVR) vult minder: een smalle lus die naar links verschoven is (H6, Z2).' },
  { toestand: 'restrictie', grootheid: 'de einddiastolische druk', richting: 'stijgt', meet: (m) => m.edp, waarom: 'bij hetzelfde of een kleiner volume is de vullingsdruk hoger (steilere EDPVR, H6).' },
  { toestand: 'mitralisstenose', grootheid: 'het EDV', richting: 'daalt', meet: (m) => m.edv, waarom: 'een mitralisstenose verhoogt de inflowweerstand: minder preload (H6).' },
  { toestand: 'aortaklepinsufficientie', grootheid: 'de polsdruk', richting: 'stijgt', meet: (m) => m.polsdruk, waarom: 'groot totaal SV in de systole en een snel dalende aortadruk in de diastole: een grote polsdruk (H9).' },
  { toestand: 'aortaklepinsufficientie', grootheid: 'de diastolische aortadruk', richting: 'daalt', meet: (m) => m.aoDia, waarom: 'het bloed loopt in de diastole terug naar de LV (H9).' },
  { toestand: 'aortaklepinsufficientie', grootheid: 'het EDV', richting: 'stijgt', meet: (m) => m.edv, waarom: 'de LV wordt van twee kanten gevuld (LA én aorta): volumeoverbelasting (H9).' },
  { toestand: 'mitralisinsufficientie', grootheid: 'het EDV', richting: 'stijgt', meet: (m) => m.edv, waarom: 'het teruggevloeide bloed komt bij de volgende vulling terug: volumeoverbelasting (H9).' },
  { toestand: 'mitralisinsufficientie', grootheid: 'het ESV', richting: 'daalt', meet: (m) => m.esv, waarom: 'de LV kan uitpompen in het lagedruk-LA: een lagere afterload, dus een kleiner ESV (H9).' },
  { toestand: 'mitralisinsufficientie', grootheid: 'de LA-druk tijdens de systole', richting: 'stijgt', meet: (m) => m.laSysMax, waarom: 'bloed lekt in de systole terug naar het LA: een grote v-golf (H9).' },
  { toestand: 'aortaklepstenose', grootheid: 'de systolische LV-druk', richting: 'stijgt', meet: (m) => m.plvMax, waarom: 'er ontstaat een drukgradiënt over de klep: de LV moet een veel hogere druk ontwikkelen (H9).' },
]
