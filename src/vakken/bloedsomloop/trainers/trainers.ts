// Vaste gegevens van de zeven trainers (titel, route, icoon, wat er komt). Geen generatoren hier: deze lijst
// wordt ook op de startpagina gebruikt en moet licht blijven. De generatoren staan in register.ts.
import type { IcoonNaam } from '../../../components/Icoon'
import type { TrainerNaam } from './types'

export type TrainerInfo = {
  naam: TrainerNaam
  titel: string
  pad: string
  icoon: IcoonNaam
  /** één zin voor de tegel */
  kort: string
  /** wat de trainer straks doet (plaatshouder en Leren-tab) */
  komt: string[]
  /** hoofdstukken van de samenvatting */
  hoofdstukken: string[]
  /** sectie om de leerstof na te lezen */
  sectie: string
}

export const TRAINERS: TrainerInfo[] = [
  {
    naam: 'ecg', titel: 'ECG', pad: '/bloed/ecg', icoon: 'Activity', hoofdstukken: ['BL4'],
    sectie: 'bl4-elementaire-begrippen-hartvector-en-afleidingen',
    kort: 'Hartas, frequentie, intervallen en ritmes op ruitjespapier.',
    komt: ['Hartas uit de amplitudes in I, II, III, aVR, aVL en aVF', 'Frequentie bij 25 en 50 mm/s, regelmatig en onregelmatig', 'PR, QRS, QT en QTc opmeten of aanduiden', 'Ritmestoornissen, blokken, ischemie en extrasystolen herkennen'],
  },
  {
    naam: 'hartcyclus', titel: 'Wiggers en PV-lus', pad: '/bloed/hartcyclus', icoon: 'HeartPulse', hoofdstukken: ['BL5', 'BL6'],
    sectie: 'bl5-de-vier-fasen',
    kort: 'Druk en volume over één hartcyclus, klepletsels en de PV-lus.',
    komt: ['Welke grafiek past bij een klepletsel of een verandering in preload, afterload of contractiliteit?', 'Kleppen, EDV, ESV, SV, ESPVR en EDPVR aanduiden', 'Harttonen en souffles', 'EF, SV en ESV uit de lus berekenen; leermodus met schuifjes'],
  },
  {
    naam: 'functiecurves', titel: 'Functiecurves', pad: '/bloed/functiecurves', icoon: 'ChartSpline', hoofdstukken: ['BL7'],
    sectie: 'bl7-de-regeling-van-het-hartdebiet',
    kort: 'Cardiale en vasculaire functiecurve: waar ligt het nieuwe snijpunt?',
    komt: ['Interventies (bloeding, transfusie, sympathicus, inotropie, hartfalen …) en het nieuwe snijpunt', 'Wat gebeurt er met CO en RAP?', 'Tekenmodus voor de open vraag met afvinklijst'],
  },
  {
    naam: 'rekenen', titel: 'Biofysica rekenen', pad: '/bloed/rekenen', icoon: 'Calculator', hoofdstukken: ['BL10', 'BL11'],
    sectie: 'bl10-basisgrootheden-druk-debiet-weerstand',
    kort: 'Poiseuille, Reynolds, Bernoulli, Laplace en meerstappenproblemen.',
    komt: ['Enkele formules met het formularium altijd zichtbaar', 'Meerstappenproblemen met deelpunten (greffe, collateraal, stenose, coarctatie, fistel …)', 'Marge op het antwoord en de typische rekenfout bij een fout'],
  },
  {
    naam: 'pijltjes', titel: 'Pijltjes', pad: '/bloed/pijltjes', icoon: 'Workflow', hoofdstukken: ['BL7', 'BL8', 'BL9'],
    sectie: 'bl7-korte-termijn-de-baroreceptor-feedbackloop',
    kort: 'Stijgt, daalt of blijft gelijk? Bloeding, shock, rechtstaan, Valsalva …',
    komt: ['Oorzaak-gevolgnetwerk voor bloeding, shock, rechtstaan, inspanning, Valsalva, Cushing, tamponade, hartfalen', 'HR, SV, CO, MAP, SVR, RAP, polsdruk, SvO₂, hormonen en sympathicus', 'Welk mechanisme gebeurt niet?'],
  },
  {
    naam: 'hemostase', titel: 'Hemostase en bloed', pad: '/bloed/hemostase', icoon: 'TestTubes', hoofdstukken: ['BL15', 'BL16'],
    sectie: 'bl16-hemostase-tegenover-trombose',
    kort: 'Stollingscascade, antitrombotica, stollingstests en bloedgroepen.',
    komt: ['Interactieve cascade: waar grijpt een middel of tekort in?', 'Welk middel bij welke situatie, welke test verlengt', 'Bloedgroepen: van wie mag je ontvangen?', 'Plasma en serum, hematocriet, bloedvolume'],
  },
  {
    naam: 'anatomie', titel: 'Vaatboom en hart', pad: '/bloed/anatomie', icoon: 'Route', hoofdstukken: ['BL12', 'BL13', 'BL14'],
    sectie: 'bl13-overzicht',
    kort: 'Routes door de vaatboom, takken, collateralen en coronairen.',
    komt: ['Katheter- of embolusroutes van A naar B', 'Welke tak hoort niet bij …, welke arterie bevloeit …', 'Collateralen bij een afgesloten VCI of v. portae', 'Coronairen, kleppen en kamers, wandlagen en capillairtypes'],
  },
]

export const TRAINER = Object.fromEntries(TRAINERS.map((t) => [t.naam, t])) as Record<TrainerNaam, TrainerInfo>
