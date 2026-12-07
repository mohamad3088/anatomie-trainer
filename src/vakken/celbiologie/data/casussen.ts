// De werkzittingen als begeleide casussen. Elke stap volgt uit de samenvatting.
export type CasusStap = { vraag: string; juist: string; fout: [string, string, string]; uitleg: string; sectie: string }
export type Casus = { id: string; wz: 1 | 2 | 3 | 4; titel: string; intro: string; noot?: string; stappen: CasusStap[] }

export const CASUSSEN: Casus[] = [
  {
    id: 'hyperkaliemie', wz: 1, titel: 'Hyperkaliëmie',
    intro: 'Een patiënt met nierfalen heeft een extracellulaire [K⁺] van 10 mM (normaal 5 mM). Intracellulair is [K⁺] 150 mM en de rustpotentiaal wordt vooral door K⁺-lekkanalen bepaald.',
    noot: 'De samenvatting werkt de casussen van werkzitting 1 niet uit; deze stappen passen de regels uit hoofdstuk 3 en 4 toe.',
    stappen: [
      { vraag: 'Wat gebeurt er met E_K?', juist: 'E_K wordt minder negatief (van ongeveer −89 naar −71 mV)', fout: ['E_K wordt negatiever', 'E_K wordt 0 mV', 'E_K verandert niet, want er zijn geen kanalen bij betrokken'], uitleg: 'E_K = 60·log([K]ₒ/[K]ᵢ). 60·log(5/150) ≈ −89 mV; 60·log(10/150) ≈ −71 mV.', sectie: 'cb3-evenwichtspotentiaal' },
      { vraag: 'Wat gebeurt er dus met de rustpotentiaal van een spiercel?', juist: 'De cel depolariseert', fout: ['De cel hyperpolariseert', 'Vm blijft gelijk dankzij de Na⁺/K⁺-pomp', 'Vm wordt gelijk aan E_Na'], uitleg: 'In rust ligt Vm dicht bij E_K, dus Vm schuift mee naar minder negatieve waarden.', sectie: 'cb3-evenwichtspotentiaal' },
      { vraag: 'Wat is het gevolg van een aanhoudende depolarisatie voor de spanningsgeschakelde Na⁺-kanalen?', juist: 'Een deel raakt geïnactiveerd en is niet beschikbaar', fout: ['Ze blijven allemaal open en geven een eindeloze actiepotentiaal', 'Ze verdwijnen uit de membraan', 'Ze worden K⁺-selectief'], uitleg: 'Een geïnactiveerd kanaal moet eerst repolariseren voor het weer kan openen. Daarom vermindert de prikkelbaarheid bij ernstige hyperkaliëmie.', sectie: 'cb3-schakelsignalen' },
      { vraag: 'De drijvende kracht voor K⁺ bij Vm = −65 mV: wat is juist in vergelijking met normaal?', juist: 'Ze blijft uitwaarts maar is kleiner', fout: ['Ze wordt inwaarts', 'Ze is groter uitwaarts', 'Ze is nul'], uitleg: 'Vm − E_K = −65 − (−71) = +6 mV, tegenover +24 mV bij E_K = −89 mV.', sectie: 'cb3-evenwichtspotentiaal' },
    ],
  },
  {
    id: 'epilepsie', wz: 1, titel: 'Epilepsie',
    intro: 'Bij een patiënt met epilepsie vuren groepen neuronen te gemakkelijk en tegelijk actiepotentialen.',
    noot: 'De samenvatting werkt de casussen van werkzitting 1 niet uit; deze stappen passen de regels uit hoofdstuk 4 toe.',
    stappen: [
      { vraag: 'Welke verandering maakt een neuron prikkelbaarder?', juist: 'Na⁺-kanalen die vertraagd inactiveren', fout: ['Meer open K⁺-lekkanalen', 'Meer actieve GABA_A-receptoren bij een lage [Cl⁻]ᵢ', 'Een V½ van de Na⁺-kanalen die naar positievere waarden schuift'], uitleg: 'Vertraagde inactivatie geeft langere en herhaalde actiepotentialen. De andere drie maken de cel minder prikkelbaar.', sectie: 'cb4-eenvoudigste-prikkelbare-cel-i' },
      { vraag: 'Welk geneesmiddel versterkt de remming via de GABA_A-receptor?', juist: 'Een barbituraat of benzodiazepine', fout: ['Aconitine', 'Een schorpioentoxine (KTX)', 'Een acetylcholinesteraseremmer'], uitleg: 'Barbituraten en benzodiazepines werken op de GABA_A-receptor.', sectie: 'cb4-gaba-a-receptor-inhibitie' },
      { vraag: 'Waarom verhoogt meer Cl⁻-conductantie de drempel?', juist: 'Er is meer inwaartse Na⁺-stroom nodig om de uitwaartse Cl⁻-stroom te overtreffen', fout: ['Cl⁻ blokkeert de Na⁺-kanalen', 'Cl⁻ verlaat de cel en depolariseert haar', 'De Na⁺/K⁺-pomp stopt'], uitleg: 'In het I-V-diagram telt de Cl⁻-stroom (door E_Cl) op bij de K⁺-stroom: het tweede nulpunt schuift naar rechts.', sectie: 'cb4-gaba-a-receptor-inhibitie' },
      { vraag: 'Een Na⁺-kanaalblokker in lage dosis als behandeling: wat doet hij met de actiepotentiaal?', juist: 'Hogere drempel en tragere stijgfase', fout: ['Lagere drempel en snellere stijgfase', 'Verlengde repolarisatie door blokkade van K⁺-kanalen', 'Geen enkel effect onder de drempel én erboven'], uitleg: 'Minder beschikbare Na⁺-kanalen verminderen de inwaartse stroom.', sectie: 'cb4-modulatie-ap-toxines-geneesmiddelen' },
    ],
  },
  {
    id: 'hyperventilatie', wz: 1, titel: 'Hyperventilatie',
    intro: 'Door een paniekaanval hyperventileert iemand: de P_CO₂ in het bloed daalt van 40 naar 20 mmHg.',
    noot: 'De samenvatting werkt de casussen van werkzitting 1 niet uit; deze stappen passen de regels uit hoofdstuk 3 toe.',
    stappen: [
      { vraag: 'Wat gebeurt er met de pH van het extracellulaire vocht en van de cel?', juist: 'Beide stijgen', fout: ['Beide dalen', 'Alleen de extracellulaire pH stijgt', 'De extracellulaire pH stijgt en de intracellulaire daalt'], uitleg: 'CO₂ diffundeert vrij door membranen: minder CO₂ aan beide kanten verhoogt beide pH-waarden (respiratoire alkalose).', sectie: 'cb3-intracellulaire-ph-regulatie' },
      { vraag: 'Wat doet de Na⁺/H⁺-wisselaar (NHE)?', juist: 'Hij wordt geremd', fout: ['Hij wordt sterker actief', 'Hij keert niet om maar pompt meer H⁺ naar buiten', 'Hij gaat HCO₃⁻ vervoeren'], uitleg: 'NHE wordt gestimuleerd door een zure pHi en geremd door een alkalische.', sectie: 'cb3-intracellulaire-ph-regulatie' },
      { vraag: 'Welke transporter helpt de pHi weer te verlagen?', juist: 'De Cl⁻/HCO₃⁻-wisselaar, die HCO₃⁻ naar buiten brengt', fout: ['De Na⁺-gekoppelde HCO₃⁻-opname', 'De Na⁺/H⁺-wisselaar', 'SERCA'], uitleg: 'HCO₃⁻ naar buiten maakt de cel zuurder; de wisselaar wordt door een alkalische pHi geactiveerd.', sectie: 'cb3-intracellulaire-ph-regulatie' },
    ],
  },
  {
    id: 'iv', wz: 2, titel: 'I-V-relaties',
    intro: 'Een cel heeft alleen lekkanalen voor K⁺ (E_K = −90 mV) en niet-selectieve kationkanalen (omkeerpotentiaal 0 mV). Beide stromen volgen de wet van Ohm: I = g·(Vm − E).',
    stappen: [
      { vraag: 'Waar snijdt de K⁺-stroom de spanningsas?', juist: 'Bij −90 mV', fout: ['Bij 0 mV', 'Bij +90 mV', 'Nergens: de stroom is altijd uitwaarts'], uitleg: 'Een stroom is nul bij de evenwichtspotentiaal van het ion.', sectie: 'cb4-werkzitting-2-i-v' },
      { vraag: 'De K⁺-conductantie is tweemaal zo groot als die van het kationkanaal. Wat is de rustpotentiaal?', juist: '−60 mV', fout: ['−45 mV', '−30 mV', '−90 mV'], uitleg: 'Vm = Σ(g·E)/Σg = (2·(−90) + 1·0)/3 = −60 mV.', sectie: 'cb4-werkzitting-2-i-v' },
      { vraag: 'Wat stelt de helling van de I-V-rechte voor?', juist: 'De conductantie', fout: ['De weerstand', 'De capaciteit', 'De evenwichtspotentiaal'], uitleg: 'I = g·(V − E): de helling is g.', sectie: 'cb4-werkzitting-2-i-v' },
      { vraag: 'Bij 0 mV: in welke richting is de totale stroom?', juist: 'Uitwaarts', fout: ['Inwaarts', 'Nul', 'Dat kan je niet bepalen'], uitleg: 'Het kationkanaal geeft bij 0 mV geen stroom; K⁺ geeft g·(0 − (−90)) > 0: uitwaarts.', sectie: 'cb4-werkzitting-2-i-v' },
    ],
  },
  {
    id: 'cftr', wz: 3, titel: 'CFTR en mucoviscidose',
    intro: 'CFTR is een Cl⁻-kanaal in de plasmamembraan van epitheelcellen. Bij mucoviscidose is het defect en wordt het slijm dik.',
    stappen: [
      { vraag: 'Waar wordt CFTR in de membraan gebracht?', juist: 'Cotranslationeel in de membraan van het ruw ER', fout: ['Posttranslationeel rechtstreeks in de plasmamembraan', 'In het Golgi', 'In een vrij vesikel in het cytosol'], uitleg: 'Membraaneiwitten van de secretorische route worden cotranslationeel in het ER ingebouwd.', sectie: 'cb6-werkzitting-3-cftr-gaucher' },
      { vraag: 'Een mutatie doet CFTR verkeerd vouwen. Wat gebeurt er?', juist: 'ERAD: afbraak door het proteasoom', fout: ['Afbraak in de peroxisomen', 'Secretie naar het lumen van de darm', 'Opslag in secretorische vesikels'], uitleg: 'Onherstelbaar misvouwde eiwitten gaan terug naar het cytosol en worden door het proteasoom afgebroken.', sectie: 'cb6-kwaliteitscontrole-er' },
      { vraag: 'Een andere mutatie zit in de fosforyleringsplaats van CFTR. Wat verwacht je?', juist: 'CFTR bereikt de membraan maar het kanaal blijft dicht', fout: ['CFTR blijft in het ER', 'Het kanaal staat permanent open', 'CFTR wordt niet getranscribeerd'], uitleg: 'Fosforylering door PKA is nodig om de openingskans te verhogen.', sectie: 'cb6-werkzitting-3-cftr-gaucher' },
      { vraag: 'Een mutatie in de N-X-S/T-sequentie van een exoplasmatische lus: wat is het directe gevolg?', juist: 'Daar kan geen N-glycosylering gebeuren, met kans op misvouwing', fout: ['Het signaalpeptide wordt niet geknipt', 'Het eiwit krijgt een KDEL-signaal', 'Er ontstaat een extra transmembraansegment'], uitleg: 'N-glycosylering gebeurt op een Asn in de context N-X-S/T.', sectie: 'cb6-werkzitting-3-cftr-gaucher' },
      { vraag: 'Choleratoxine in een gezonde darmcel doet het omgekeerde van mucoviscidose. Waarom?', juist: 'cAMP blijft hoog, PKA fosforyleert CFTR en er volgt massale Cl⁻- en watersecretie', fout: ['Het blokkeert CFTR rechtstreeks', 'Het remt adenylaatcyclase', 'Het verwijdert CFTR uit de membraan'], uitleg: 'Choleratoxine blokkeert de GTPase van Gsα.', sectie: 'cb5-toepassing-cholera' },
    ],
  },
  {
    id: 'gaucher', wz: 3, titel: 'Ziekte van Gaucher',
    intro: 'Het lysosomale enzym glucocerebrosidase breekt glucocerebroside af. Bij de ziekte van Gaucher is het deficiënt en stapelt het substraat op in macrofagen.',
    noot: 'In werkelijkheid gebruikt dit enzym vooral een andere sorteerreceptor (LIMP-2); op het examen volg je de M6P-logica uit de cursus.',
    stappen: [
      { vraag: 'Waar komt het enzym na de translatie het eerst terecht?', juist: 'In het lumen van het ruw ER', fout: ['In het cytosol', 'In de membraan van het lysosoom', 'In de matrix van het peroxisoom'], uitleg: 'Het is een oplosbaar eiwit van de secretorische route met een signaalpeptide.', sectie: 'cb6-werkzitting-3-cftr-gaucher' },
      { vraag: 'Welk signaal stuurt het in de cursus naar het lysosoom?', juist: 'Mannose-6-fosfaat', fout: ['KDEL', 'RXR', 'NPXY'], uitleg: 'De M6P-receptor in het TGN verpakt zure hydrolasen in vesikels naar het endosoom.', sectie: 'cb6-lysosomen' },
      { vraag: 'Waarom laat het enzym zijn receptor los in het endosoom?', juist: 'Door de lagere pH, gemaakt door de V-type H⁺-pomp', fout: ['Door fosforylering door PKA', 'Door een Ca²⁺-signaal', 'Door GTP-hydrolyse van dynamine'], uitleg: 'De receptor-ligandbinding is pH-afhankelijk.', sectie: 'cb6-lysosomen' },
      { vraag: 'Hoe stel je de diagnose volgens de werkzitting?', juist: 'Door de enzymactiviteit te meten', fout: ['Door de membraanpotentiaal te meten', 'Door de glycemie te meten', 'Door de CFTR-stroom te meten'], uitleg: 'Een lage glucocerebrosidase-activiteit bevestigt de ziekte.', sectie: 'cb6-werkzitting-3-cftr-gaucher' },
    ],
  },
  {
    id: 'atp13a2', wz: 4, titel: 'ATP13A2 en de ziekte van Parkinson',
    intro: 'ATP13A2 is een P5-type ATPase in endosomen en lysosomen. Een tekort kan bijdragen tot de ziekte van Parkinson.',
    noot: 'Voor werkzitting 4 stond er nog geen materiaal op Toledo. Deze casus gebruikt alleen wat de samenvatting al vermeldt; vul aan na de werkzitting.',
    stappen: [
      { vraag: 'Welke stoffen vervoert ATP13A2?', juist: 'Polyamines, van het lysosoom naar het cytosol', fout: ['Protonen het lysosoom in', 'Ca²⁺ het ER in', 'Dopamine in synaptische vesikels'], uitleg: 'P5-pompen zijn polyaminetransporters.', sectie: 'cb3-primair-actief-transport-pompen' },
      { vraag: 'Wat kenmerkt de cyclus van ATP13A2 als P-type pomp?', juist: 'Tijdelijke autofosforylering op een aspartaat', fout: ['Rotatie van een ringvormig complex zonder fosfo-tussenvorm', 'Twee ATP-bindende cassettes zonder fosforylering', 'Koppeling aan de Na⁺-gradiënt'], uitleg: 'De P in P-type staat voor de gefosforyleerde tussenvorm.', sectie: 'cb3-primair-actief-transport-pompen' },
      { vraag: 'Polyamines dragen 2 tot 4 positieve ladingen. Waarom kunnen ze niet gewoon uit het lysosoom diffunderen?', juist: 'Geladen moleculen passeren de lipidendubbellaag nauwelijks', fout: ['Ze zijn te hydrofoob', 'De V-type pomp breekt ze af', 'Het lysosoom heeft geen membraan'], uitleg: 'Daarom is een transporteiwit nodig.', sectie: 'cb3-indeling-membraantransport' },
      { vraag: 'Bij Parkinson sterven welke neuronen af, volgens de cursus?', juist: 'Dopaminerge neuronen', fout: ['Cholinerge motorneuronen', 'GABA-erge interneuronen van het ruggenmerg', 'Glutamaterge neuronen van de retina'], uitleg: 'Daarom geeft men L-DOPA, de voorloper van dopamine.', sectie: 'cb3-toepassing-opslag-neurotransmitter-synaptische' },
    ],
  },
]
