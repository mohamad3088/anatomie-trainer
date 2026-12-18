// Benoemde misvattingen: die van de vragenbank (MISVATTINGEN*.json, geïmporteerd) plus een paar rekenfouten die
// alleen de generatoren gebruiken. Elke foute optie van een generator verwijst naar een id uit deze lijst
// (de test controleert dat); het rapport telt ze.
import { MISVATTINGEN_BANK, type Misvatting } from './bank'

const EXTRA: Misvatting[] = [
  { id: 'rekenfout-factor', naam: 'Rekenfout met een factor (10ⁿ, 2, ½ …)', uitleg: 'Het resultaat verschilt een vaste factor van het juiste: kijk eenheden, coëfficiënten en machten na.', hoofdstuk: 'alle', bron: 'generator' },
  { id: 'zwak-als-sterk', naam: 'Een zwak zuur als sterk zuur rekenen', uitleg: 'Een zwak zuur dissocieert maar gedeeltelijk: [H₃O⁺] is veel kleiner dan C_a. Gebruik K_a (geval 3 of 5), niet pH = −log C_a.', hoofdstuk: 'CH7', bron: 'H7 › 7.5 Enkelvoudige zuren' },
  { id: 'ph-poh-verward', naam: 'pH en pOH verwisseld', uitleg: 'Bij een base reken je eerst [OH⁻] en dus de pOH uit; de pH is pK_w − pOH (14 − pOH bij 25 °C).', hoofdstuk: 'CH7', bron: 'H7 › 7.2 De zuurtegraad in waterige oplossingen' },
  { id: 'wortel-vergeten', naam: 'De vierkantswortel vergeten', uitleg: 'Bij een zeer zwak zuur is [H₃O⁺] = √(K_a C_a): pH = ½(pK_a + pC_a), niet pK_a + pC_a.', hoofdstuk: 'CH7', bron: 'H7 › 7.5 Enkelvoudige zuren' },
  { id: 'kelvin-vergeten', naam: 'Temperatuur in °C in plaats van in kelvin', uitleg: 'In K = e^(−ΔG°/RT) en in de formule voor K bij een andere temperatuur staat T altijd in kelvin.', hoofdstuk: 'CH6', bron: 'H6 › 6.2 Principes' },
  { id: 'kj-j-verward', naam: 'kJ en J door elkaar', uitleg: 'R = 8,314 J/(mol·K): zet ΔG° of ΔH° eerst om naar J/mol.', hoofdstuk: 'CH6', bron: 'H6 › 6.5 De reactie Gibbs vrije energie ΔG°' },
  { id: 'teken-dg-vergeten', naam: 'Het minteken in K = e^(−ΔG°/RT) vergeten', uitleg: 'Een negatieve ΔG° geeft K > 1 (producten), een positieve K < 1. Zonder minteken krijg je 1/K.', hoofdstuk: 'CH6', bron: 'H6 › 6.5 De reactie Gibbs vrije energie ΔG°' },
  { id: 'log-ln-verward', naam: 'ln en log verward', uitleg: 'K = e^(−ΔG°/RT) gebruikt de natuurlijke logaritme; met 10^(…) krijg je een andere K.', hoofdstuk: 'CH6', bron: 'H6 › 6.5 De reactie Gibbs vrije energie ΔG°' },
  { id: 'omzetting-is-k', naam: 'Omzettingsgraad en K verward', uitleg: 'Voor A ⇌ B is K = [B]/[A] = α/(1 − α), dus α = K/(1 + K): de fractie omgezet is geen K.', hoofdstuk: 'CH6', bron: 'H6 › 6.5 De reactie Gibbs vrije energie ΔG°' },
  { id: 't-verandert-k-niet', naam: 'Een temperatuurverandering laat K ongemoeid', uitleg: 'Alleen de temperatuur verandert K zelf: opwarmen bevordert de endotherme richting (K stijgt bij een endotherme reactie, daalt bij een exotherme).', hoofdstuk: 'CH6', bron: 'H6 › 6.6 Chemische evenwichten beïnvloeden' },
  { id: 'verkeerde-tabel', naam: 'Een tabelwaarde uit een andere tabel gebruikt', uitleg: 'De bindingsenergieën van het formularium (H6: C–C 347, C=C 611 kJ/mol) verschillen van die op de H4-dia’s (ethaan 376, etheen 728): gebruik de tabel die bij de vraag hoort.', hoofdstuk: 'CH6', bron: 'formularium p. 8; H4 › 4.3 Koolstofverbindingen' },
  { id: 'verstoring-zonder-effect', naam: 'Denken dat een verstoring de ligging niet verandert', uitleg: 'Een reagens of product toevoegen of wegnemen (of een stof die ermee reageert) verschuift het evenwicht volgens Le Châtelier; alleen een katalysator, een vaste stof of een inerte stof laten de ligging ongemoeid.', hoofdstuk: 'CH6', bron: 'H6 › 6.6 Chemische evenwichten beïnvloeden' },
  { id: 'verdunning-vergeten', naam: 'De verdunning door het toegevoegde volume vergeten', uitleg: 'Meng je twee oplossingen (titrant bij analiet, twee zoutoplossingen), dan deel je de hoeveelheden door het totale volume.', hoofdstuk: 'CH7', bron: 'H7 › 7.8 Titraties; H8 › 8.4 Neerslagvorming' },
  { id: 'formule-verwisseld', naam: 'Een formule gebruikt die bij een andere situatie hoort', uitleg: 'Elke formule hoort bij een situatie en een aanname: kijk welke grootheden gegeven zijn en wat er verwaarloosd mag worden.', hoofdstuk: 'alle', bron: 'formulekaarten' },
]

export const MISVATTINGEN: Misvatting[] = [...MISVATTINGEN_BANK, ...EXTRA.filter((e) => !MISVATTINGEN_BANK.some((m) => m.id === e.id))]
export const MISVATTING = new Map(MISVATTINGEN.map((m) => [m.id, m]))
export const misvattingNaam = (id: string) => MISVATTING.get(id)?.naam ?? id
