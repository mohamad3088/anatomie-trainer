// H8 Stress. Bron: samenvatting H8 (Van Diest, les II.3 + verplichte teksten).
import { b, familie, groep } from '../helpers'
import type { Kort } from '../../types'

const LAZ = 'ps8-a1-transactioneel-model-stress'
const METEN = 'ps8-a2-stress-meten'
const FYS = 'ps8-a3-fysiologie-stress'
const DIM = 'ps8-a4-psychologische-dimensies-stress'
const ALG = 'ps8-b1-stress-gezondheid-algemene'
const ROUTE = 'ps8-b2-routes-hoe-kan'
const BUF = 'ps8-b3-buffers-hoe-beschermen'

export const FAMILIES = [
  familie('coping', LAZ, 'Vormen van coping', ['Welke vorm van coping is dit vooral?'], [
    b('probleem', 'Probleemgerichte coping', 'Het probleem zelf aanpakken.', 'Plannen, informatie zoeken, handelen aan de oorzaak.', [
      '{v} merkt dat ze achterloopt met studeren en maakt een haalbaar weekschema.',
      '{m} heeft een te hoge werkdruk en vraagt een gesprek om taken te herverdelen.',
      'Na een slechte uitslag zoekt {v} informatie over behandelopties en bereidt ze vragen voor.',
    ]),
    b('emotie', 'Emotiegerichte coping', 'De opgeroepen emoties reguleren.', 'Afstand nemen, steun voor het gevoel, afleiding, ventileren.', [
      'In de wachtweek op een biopsie gaat {m} veel wandelen en films kijken om niet te piekeren.',
      '{v} belt een vriendin om uit te huilen over een beslissing waar ze niets aan kan veranderen.',
      'Gefrustreerd na een afwijzing gaat {m} hard boksen om zijn boosheid kwijt te raken.',
    ]),
    b('betekenis', 'Betekenisgerichte coping', 'Doelen herzien en betekenis en positieve momenten zoeken wanneer de uitkomst ongunstig blijft.', 'Nieuwe doelen of zingeving bij wat niet te veranderen is.', [
      '{m}, topkok, verliest zijn smaakzin en besluit voortaan jonge koks op te leiden, wat hem opnieuw voldoening geeft.',
      '{v} met een ongeneeslijke ziekte besluit haar resterende tijd te wijden aan brieven voor haar kleinkinderen en geniet bewust van kleine dingen.',
      'Na een blijvend sportletsel herdefinieert {m} zich als trainer en ziet hij zijn ervaring als iets waardevols om door te geven.',
    ]),
  ], { klassieker: 'coping', lokazen: [['Aangeleerde hulpeloosheid', 'Dat is opgeven na oncontroleerbare ervaringen, geen manier van omgaan met de stressor.']] }),
  familie('appraisal', LAZ, 'Stappen van de appraisal', ['Welke stap uit het transactioneel model is dit?'], [
    b('primair', 'Primaire appraisal', 'Is dit relevant voor mij, en is het onschuldig, een bedreiging of een uitdaging?', 'Beoordeling van wat er op het spel staat.', [
      'Bij het zien van de e-mail vraagt {v} zich af: "Gaat dit mij iets aan, en is het erg?"',
      '{m} leest dat er een reorganisatie komt en ziet daarin vooral een kans.',
    ]),
    b('secundair', 'Secundaire appraisal', 'Heb ik de middelen en opties om ermee om te gaan?', 'Beoordeling van de eigen mogelijkheden.', [
      '{m} gaat na of hij genoeg tijd, kennis en hulp heeft om de deadline te halen.',
      '{v} vraagt zich af of ze de vaardigheden bezit om het moeilijke gesprek te voeren.',
    ]),
    b('re', 'Reappraisal', 'De situatie of uitkomst opnieuw beoordelen.', 'Een herziene inschatting nadat er iets gebeurde of gedaan werd.', [
      'Na een eerste goede oefenzitting beoordeelt {v} het examen niet langer als bedreigend.',
      'Nadat zijn eerste aanpak faalde, schat {m} de situatie opnieuw in als ernstiger dan gedacht.',
    ]),
  ], { lokazen: [['Emotiegerichte coping', 'Dat is al handelen om emoties te regelen, geen beoordeling.']] }),
  familie('meetkanaal', METEN, 'Drie kanalen om stress te meten', ['Via welk kanaal wordt stress hier gemeten?'], [
    b('verbaal', 'Verbaal (zelfrapportage)', 'Vragenlijsten over stressoren, onwelbevinden en klachten.', 'Wat iemand zelf zegt of invult.', [
      '{v} vult een vragenlijst in over hoe gespannen ze zich de voorbije maand voelde.',
      'Werknemers duiden op hun gsm aan hoeveel stress ze nu ervaren.',
    ]),
    b('fysio', 'Fysiologisch', 'Cortisol, catecholamines, hartslagvariabiliteit, bloeddruk, pCO2, spierspanning.', 'Een meting aan het lichaam.', [
      'Onderzoekers bepalen cortisol in het speeksel van studenten tijdens de blok.',
      'Een armband registreert de hartslagvariabiliteit van chirurgen tijdens de ingreep.',
    ]),
    b('gedrag', 'Gedragsmatig', 'Prestaties, fouten, ongevallen, hulpvaardigheid.', 'Wat iemand doet.', [
      'Men telt het aantal medicatiefouten op de dienst tijdens drukke weken.',
      'Na een lawaaitaak kijkt men hoeveel proefpersonen een voorbijganger helpen oprapen wat die laat vallen.',
    ]),
  ], { lokazen: [['Epidemiologisch (registers van ziekte en sterfte)', 'Registers meten gevolgen in een bevolking, niet iemands stress.']] }),
  familie('azs', FYS, 'Sympathisch en parasympathisch zenuwstelsel', ['Welke divisie wordt hier beschreven?', 'Gaat dit over het sympathische of het parasympathische zenuwstelsel?'], [
    b('sympathisch', 'Sympathisch zenuwstelsel', 'Activerend; ganglia in een streng naast de wervelkolom; postganglionair noradrenaline.', 'Fight of flight, ruime gelijktijdige activatie.', [
      'De preganglionaire en postganglionaire vezels staan in een verhouding van ongeveer 1 op 10, wat meerdere organen tegelijk beïnvloedt.',
      'Bij schrik versnelt {m}s hart door afgifte van noradrenaline aan de organen.',
      'Een deel van de vezels bezenuwt rechtstreeks het bijniermerg, dat adrenaline in het bloed brengt.',
    ]),
    b('parasympathisch', 'Parasympathisch zenuwstelsel', 'Rust en herstel; ganglia dicht bij of in het doelorgaan; postganglionair acetylcholine.', 'Kalmerend en gericht op specifieke organen.', [
      'De ganglia liggen in of vlak bij het doelorgaan en de verhouding pre- tot postganglionair is ongeveer 1 op 3.',
      'Tijdens het uitrusten na de maaltijd vertraagt {v}s hartslag door acetylcholine op de pacemaker.',
      'De nervus vagus is hiervan de belangrijkste zenuw.',
    ]),
  ], { lokazen: [['Somatisch zenuwstelsel', 'Dat stuurt de skeletspieren willekeurig aan.'], ['Enterisch zenuwstelsel', 'Dat regelt de darm lokaal.']] }),
  familie('as', FYS, 'SAM-as en HPA-as', ['Welke stressas wordt beschreven?'], [
    b('sam', 'SAM-as', 'Hypothalamus → hersenstam → sympathische zenuwen → bijniermerg → adrenaline.', 'Snel en kortdurend, eindigt in adrenaline.', [
      'Binnen seconden na een bijna-ongeval giert er adrenaline door {m}s lichaam.',
      'De route loopt via sympathische zenuwen naar het bijniermerg.',
    ]),
    b('hpa', 'HPA-as', 'Hypothalamus (CRF) → hypofyse (ACTH) → bijnierschors → cortisol.', 'Trager en langer, eindigt in cortisol.', [
      'CRF zet de hypofysevoorkwab aan tot ACTH-afgifte, waarna de bijnierschors haar hormoon vrijgeeft.',
      'Onderzoekers volgen bij mantelzorgers de weekenlange ontregeling van cortisol.',
    ]),
  ], { klassieker: 'assen', lokazen: [['HPG-as (hypofyse–gonaden)', 'Die regelt de geslachtshormonen.'], ['Parasympathische (vagale) route', 'Die remt en herstelt; het is geen activerende stressas.']] }),
  familie('cortisolmeting', FYS, 'HPA-activiteit meten', ['Welke meting past bij deze onderzoeksvraag?'], [
    b('speeksel', 'Speekselstaal', 'Cortisol op dit moment (tientallen minuten).', 'Momentopname, ook verloop over de dag.', [
      '{v} wil weten hoe cortisol bij studenten stijgt in het half uur na een mondeling examen.',
      'Men wil het dagritme van cortisol volgen met enkele eenvoudige stalen per dag.',
    ]),
    b('urine', 'Urinestaal', 'Typisch de productie over één dag.', 'Een etmaalmaat.', [
      '{m} wil de totale cortisolproductie over een volledige werkdag kennen.',
      'De onderzoekers vragen deelnemers 24 uur lang alles op te vangen.',
    ]),
    b('haar', 'Haarstaal', 'Cortisol over ongeveer drie maanden.', 'Langetermijnmaat.', [
      '{v} wil achteraf weten hoeveel cortisol iemand de voorbije drie maanden produceerde.',
      'Men onderzoekt de chronische belasting tijdens een hele examenperiode van maanden met één staal.',
    ]),
    b('dexa', 'Dexamethasontest', 'Test van de gevoeligheid van de negatieve feedback.', 'Onderzoekt of de rem op de HPA-as werkt.', [
      'Arts {m} dient een synthetisch glucocorticoïd toe en kijkt of de eigen cortisolproductie daalt.',
      '{v} wil weten of de terugkoppeling van de HPA-as nog normaal werkt.',
    ]),
  ]),
  familie('stressdimensie', DIM, 'Dimensies die stress bepalen', ['Welke psychologische dimensie van stress staat hier centraal?'], [
    b('controle', 'Controleerbaarheid', 'Kunnen ingrijpen op de stressor.', 'De mogelijkheid om iets te doen, zelfs ongebruikt.', [
      'Twee ratten krijgen identieke schokken, maar slechts één kan ze met een wieltje stoppen; de andere krijgt meer maagzweren.',
      'Proefpersonen met een knop om het lawaai uit te zetten presteren nadien beter, ook al drukken ze niet.',
    ]),
    b('voorspelbaar', 'Voorspelbaarheid', 'Weten wanneer de stressor komt.', 'Een waarschuwingssignaal vooraf.', [
      'Ratten bij wie een toon elke schok aankondigt, krijgen minder zweren dan ratten die niet gewaarschuwd worden.',
      '{v} verdraagt de verbouwingsherrie beter nu ze het exacte uurrooster van de boringen krijgt, al kan ze er niets aan veranderen.',
    ]),
    b('duur', 'Duur van de stressor', 'Acuut versus chronisch.', 'Het gaat erom hoe lang de belasting aanhoudt.', [
      'Een eenmalige presentatie ontregelt de HPA-as niet, jarenlang zorgen voor een dementerende partner wel.',
      'Bij {m} was cortisol eerst verhoogd en jaren later net abnormaal laag bij aanhoudende armoede.',
    ]),
    b('steun', 'Sociale steun', 'Hulp en verbondenheid met anderen.', 'Anderen dempen de belasting.', [
      'Twee verpleegkundigen hebben dezelfde werkdruk, maar wie op haar team kan rekenen, houdt het beter vol.',
      '{v} verwerkt haar ontslag vlotter doordat familie praktisch en emotioneel bijspringt.',
    ]),
  ]),
  familie('gas', ALG, 'General Adaptation Syndrome (Selye)', ['In welke fase van Selyes algemene adaptatiesyndroom zit deze persoon?'], [
    b('alarm', 'Alarmfase', 'De stressor wordt herkend; vecht- of vluchtreactie.', 'Eerste, onmiddellijke mobilisatie.', [
      'Het brandalarm gaat af en {m}s hart bonst en zijn spieren spannen zich.',
      '{v} hoort net dat haar afdeling morgen geïnspecteerd wordt en schiet meteen in actie met bonzend hart.',
    ]),
    b('weerstand', 'Weerstandsfase', 'Aanpassing en mobilisatie van reserves; niet eindeloos vol te houden.', 'Men houdt stand en compenseert.', [
      'Al weken draait {v} dubbele shiften en blijft ze functioneren door op haar reserves te teren.',
      '{m} past zich aan de langdurige drukte aan en houdt voorlopig stand.',
    ]),
    b('uitputting', 'Uitputtingsfase', 'Reserves op; functioneren valt weg en ziekte ontstaat.', 'Decompensatie.', [
      'Na maanden overbelasting stort {m} in en wordt ziek.',
      '{v} heeft niets meer in reserve, functioneert niet meer en ontwikkelt klachten.',
    ]),
  ], { lokazen: [['Habituatie', 'Dat is een afnemende reactie bij herhaling, geen fase van het adaptatiesyndroom.']] }),
  familie('allostase', ALG, 'Vier types allostatische belasting (McEwen)', ['Welk type allostatische belasting is dit?'], [
    b('hits', 'Herhaalde "hits"', 'Veel stressoren na elkaar, telkens met een volledige respons.', 'Opeenvolging van verschillende klappen.', [
      'In één maand krijgt {m} een inbraak, een auto-ongeval, een ontslag en een verhuis, telkens met een forse stressreactie.',
      'Spoedarts {v} krijgt de hele nacht het ene acute incident na het andere.',
    ]),
    b('adaptatie', 'Gebrek aan adaptatie', 'De respons habitueert niet bij herhaling van dezelfde stressor.', 'Telkens opnieuw even hevig op hetzelfde.', [
      '{v} geeft al haar twintigste presentatie en haar cortisol piekt nog even hoog als bij de eerste.',
      'Elke wekelijkse vergadering opnieuw reageert {m} lichamelijk alsof het de eerste keer is.',
    ]),
    b('verlengd', 'Verlengde respons', 'Het lichaam herstelt niet; de respons blijft na de stressor.', 'Niet kunnen afschakelen.', [
      'Uren na de examens die hij afnam, is de adrenaline van rijinstructeur {m} nog niet terug op het niveau van een vrije dag.',
      '{v} ligt ’s nachts nog met hartkloppingen wakker van een conflict van die ochtend.',
    ]),
    b('inadequaat', 'Inadequate respons', 'Eén systeem reageert te zwak, waardoor andere overcompenseren.', 'Te weinig respons, bv. te weinig cortisol met meer ontsteking.', [
      'Bij {v} komt er nauwelijks cortisol vrij bij stress, en ontstekingswaarden schieten omhoog.',
      'Doordat de bijnierschors te zwak antwoordt, loopt de inflammatoire reactie uit de hand.',
    ]),
  ], { klassieker: 'allostase' }),
  familie('buffer', BUF, 'Buffers tegen stress', ['Welke buffer illustreert dit?', 'Welk begrip past hierbij?'], [
    b('controlegevoel', 'Controlegevoel en zelfeffectiviteit', 'Het gevoel invloed te hebben beschermt.', 'Zelf mogen beslissen of kunnen ingrijpen.', [
      'Rusthuisbewoners die zelf voor een plant zorgen en keuzes maken, blijken actiever en leven langer.',
      '{m} voelt zich rustiger nu hij zelf zijn werkuren mag kiezen.',
    ]),
    b('integratie', 'Sociale integratie', 'Het aantal sociale rollen en banden.', 'Hoeveel netwerken en rollen iemand heeft.', [
      '{v} is dochter, vrijwilliger, koorlid en buurvrouw; het gaat om dat aantal rollen.',
      'In de Alameda-opvolging hadden mensen met de minste sociale banden een veel hoger sterfterisico.',
    ]),
    b('steun', 'Sociale steun', 'Emotionele, praktische of informatieve hulp.', 'Hulp die je ontvangt of verwacht.', [
      'Na zijn operatie brengt de buurman elke dag eten aan {m}.',
      '{v} krijgt van een collega goed advies over haar conflict.',
    ]),
    b('positief', 'Positieve emoties', 'Positief affect hangt samen met betere gezondheid en sneller herstel.', 'Vreugde, amusement, optimisme, tevredenheid.', [
      'Na een stresserende speech herstellen hart en bloeddruk sneller bij wie een grappig filmpje zag.',
      'Nonnen die op jonge leeftijd veel vreugde in hun schetsen legden, leefden langer.',
    ]),
  ]),
]

export const VRAGEN: Kort[] = [
  ['h8-01', LAZ, 'Wat is volgens Lazarus en Folkman cruciaal om te bepalen of iets stress geeft?', 'De interpretatie (appraisal) van de situatie door de persoon', 'Stress is per definitie subjectief.', 'De objectieve zwaarte van de gebeurtenis alleen', 'Dezelfde gebeurtenis werkt verschillend.', 'De hoeveelheid adrenaline vooraf', 'Dat is gevolg, geen bepalende factor.', 'De erfelijke aanleg alleen', 'Niet de kern van het model.'],
  ['h8-02', LAZ, 'Wanneer is emotiegerichte coping doorgaans de beste keuze?', 'Wanneer de situatie weinig controleerbaar is', 'Het belangrijkste is flexibiliteit.', 'Wanneer het probleem goed oplosbaar is', 'Dan past probleemgerichte coping.', 'Altijd, want ze is superieur', 'Het hangt van de situatie af.', 'Nooit, want ze is altijd schadelijk', 'Ze kan zeer adaptief zijn.', { klassieker: 'coping' }],
  ['h8-03', LAZ, 'Wat is volgens de les het belangrijkst om goed met stress om te gaan?', 'Flexibiliteit: de copingstijl afstemmen op de situatie', 'Geen stijl is altijd goed.', 'Altijd probleemgericht handelen', 'Niet bij oncontroleerbare problemen.', 'Altijd de emoties onderdrukken', 'Niet aanbevolen.', 'Stressoren volledig vermijden', 'Dat kan niet altijd.'],
  ['h8-04', METEN, 'Wat weten we over de samenhang tussen verbale, fysiologische en gedragsmatige stressmaten?', 'Ze correleren slechts zwak met elkaar.', 'Eén maat is niet "de" stress.', 'Ze correleren bijna perfect.', 'Niet zo.', 'Alleen cortisol meet echte stress.', 'Stress is heterogeen.', 'Gedragsmaten zijn altijd de beste.', 'Niet gesteld.', { klassieker: 'stressmeten' }],
  ['h8-05', METEN, 'Wat bleek in de SWEET-studie over werknemers bij wie fysiologische en zelfgerapporteerde stress slecht overeenkwamen?', 'Ze rapporteerden meer stress, slechter slapen en meer depressieve klachten.', 'Wie zijn lichaam slecht "leest", zit slechter.', 'Ze waren duidelijk gezonder.', 'Omgekeerd.', 'Ze hadden helemaal geen stressreactie.', 'Niet wat gevonden werd.', 'Ze verschilden in niets van de anderen.', 'Er was een verschil.', { type: 'onderzoek' }],
  ['h8-06', FYS, 'Waarom heeft sympathische activatie vaak effect op veel organen tegelijk?', 'Eén preganglionaire vezel schakelt over op ongeveer tien postganglionaire.', 'Verhouding 1:10.', 'De ganglia liggen in de organen zelf.', 'Dat is parasympathisch.', 'De postganglionaire transmitter is acetylcholine.', 'Sympathisch is het meestal noradrenaline.', 'Het werkt enkel via de nervus vagus.', 'De vagus is parasympathisch.'],
  ['h8-07', FYS, 'Welke eigenschap van de nervus vagus klopt?', 'Hij is voor ongeveer 80% afferent.', 'Hij brengt vooral informatie van de organen naar de hersenen.', 'Hij is de belangrijkste sympathische zenuw.', 'Parasympathisch.', 'Hij bezenuwt alleen het hart.', 'Vele organen.', 'Hij is een spinale zenuw.', 'Het is een craniale zenuw.', { klassieker: 'vagus' }],
  ['h8-08', FYS, 'Wat gebeurt er met de hartslag tijdens de uitademing bij respiratoire sinusaritmie?', 'Ze vertraagt door vagale invloed.', 'Respiratory gating: versnellen bij inademen, vertragen bij uitademen.', 'Ze versnelt door vagale invloed.', 'Omgekeerd.', 'Ze versnelt door acetylcholine.', 'Acetylcholine remt de pacemaker.', 'Ze blijft volledig constant.', 'Er is variabiliteit.', { klassieker: 'hrv' }],
  ['h8-09', FYS, 'Wanneer is de vagaal gemedieerde hartslagvariabiliteit typisch LAGER?', 'Tijdens stress, bij ziekte en op hogere leeftijd', 'Parasympathische terugtrekking.', 'Tijdens diepe rust bij jonge sporters', 'Daar is ze eerder hoog.', 'Bij trage ademhaling', 'Dan stijgt ze.', 'Bij een sterke vagale tonus', 'Dan is ze hoog.', { klassieker: 'hrv' }],
  ['h8-10', FYS, 'Iemands interbeatinterval is 0,8 seconde. Wat is de hartslag?', '75 slagen per minuut', 'HR = 60 / hartperiode in s = 60/0,8.', '48 slagen per minuut', '60 × 0,8 is niet de formule.', '80 slagen per minuut', 'Niet af te lezen uit 0,8 zonder deling.', '68 slagen per minuut', 'Rekenfout.', { type: 'rekenen' }],
  ['h8-11', FYS, 'Het intrinsieke ritme van de sinusknoop is ongeveer 110 slagen per minuut. Waarom is de rusthartslag lager?', 'Door tonische vagale remming', 'Het hart wordt voortdurend geremd door de vagus.', 'Door tonische sympathische stimulatie', 'Die versnelt.', 'Door adrenaline uit het bijniermerg', 'Die versnelt.', 'Door cortisol uit de bijnierschors', 'Niet het mechanisme.', { klassieker: 'vagus' }],
  ['h8-12', FYS, 'Welk oordeel geeft de cursus over de polyvagale theorie?', 'Ze is wetenschappelijk niet correct en ook niet nodig.', 'De basispremissen houden geen stand.', 'Ze is de best bewezen stresstheorie.', 'Integendeel.', 'Ze klopt, maar alleen voor reptielen.', 'Het reptiliaanse-brein-idee is verlaten.', 'Ze verklaart flauwvallen correct via de dorsale kern.', 'De dorsale kern beïnvloedt de hartslag amper.', { klassieker: 'pvt' }],
  ['h8-13', FYS, 'Welke bewering over de vagale kernen bij zoogdieren is juist volgens de kritiek?', 'De ventrale kern (nucleus ambiguus) kan langdurige hartslagvertraging veroorzaken; de dorsale beïnvloedt de hartslag amper.', 'De dorsale werkt vooral op maag en darmen.', 'De dorsale kern is verantwoordelijk voor dramatische hartslagvertraging.', 'Daar is geen evidentie voor.', 'Alleen zoogdieren hebben ventrale vagale controle.', 'Ook vissen en kikkers.', 'HRV meet de activiteit van het hele parasympathische systeem.', 'Hoogstens cardiale vagale controle.'],
  ['h8-14', FYS, 'In welke volgorde werkt de HPA-as?', 'CRF uit de hypothalamus → ACTH uit de hypofyse → cortisol uit de bijnierschors', 'Met negatieve terugkoppeling van cortisol.', 'ACTH uit de hypothalamus → CRF uit de hypofyse → cortisol uit het merg', 'Namen en plaatsen verwisseld.', 'CRF uit de bijnier → ACTH uit de hypofyse → adrenaline', 'Fout.', 'Cortisol uit de hypofyse → ACTH uit de bijnier', 'Fout.', { type: 'volgorde', klassieker: 'assen' }],
  ['h8-15', FYS, 'Wanneer is cortisol normaal het hoogst?', 'Kort na het ontwaken', 'Daarna daalt het tot rond middernacht.', 'Rond middernacht', 'Dan is het dieptepunt.', 'Vlak na het avondeten', 'Niet de piek.', 'Het is de hele dag constant', 'Er is een dagritme.', { klassieker: 'cortisol' }],
  ['h8-16', FYS, 'Wat is het verschil tussen de MR- en GR-receptoren voor cortisol?', 'MR reageert al op lage niveaus; GR is veel minder gevoelig en komt in actie bij stressniveaus.', 'GR 10 tot 20 keer minder gevoelig.', 'GR reageert op lage niveaus, MR op stressniveaus.', 'Omgekeerd.', 'Beide reageren even gevoelig.', 'Er is een groot verschil.', 'Alleen MR zit in de hersenen.', 'Beide zijn centraal.'],
  ['h8-17', FYS, 'Wat gebeurt er bij sensitisatie van de centrale kern van de amygdala door veel cortisol?', 'Ze blijft meer CRF aanmaken en stuurt de HPA-as nog sterker aan (positieve feedback).', 'Stressresponsen worden sterker en langer.', 'Ze remt de HPA-as sterker.', 'Omgekeerd.', 'Ze stopt de cortisolproductie meteen.', 'Niet zo.', 'Ze zet cortisol om in adrenaline.', 'Bestaat niet.'],
  ['h8-18', DIM, 'Welke rat in het klassieke controle-experiment ontwikkelt de meeste maagzweren?', 'De rat die dezelfde schokken krijgt maar er niets aan kan doen', 'De "helpless" rat.', 'De rat die de schok kan stoppen met een wieltje', 'Controle beschermt.', 'De rat die geen schokken krijgt', 'Geen stressor.', 'De rat met een waarschuwingssignaal en controle', 'Dubbel beschermd.', { type: 'onderzoek' }],
  ['h8-19', DIM, 'In de klassieke experimenten met ratten die elektrische schokken krijgen: wanneer wordt controle hebben net schadelijk?', 'Wanneer de poging tot controle zelf bestraft wordt', 'Beloning van de poging beschermt weer.', 'Wanneer er een waarschuwingssignaal is', 'Dat beschermt.', 'Wanneer de rat de controle niet gebruikt', 'Niet het punt.', 'Controle is nooit schadelijk', 'Er is die uitzondering.'],
  ['h8-20', DIM, 'Volgens Henry: wat activeert vooral de HPA-as?', 'Verlies van controle', 'Inspanning activeert vooral het sympathische systeem.', 'Inspanning met behoud van controle', 'Dat geeft vooral SNS+.', 'Ontspanning met controle', 'Dan zijn beide laag.', 'Lichamelijke rust', 'Niet de trigger.', { klassieker: 'henry' }],
  ['h8-21', DIM, 'Een kunstschaatser staat perfect voorbereid aan de start en heeft het gevoel alles in de hand te hebben, maar moet het uiterste geven. Wat verwacht je volgens Henry?', 'Sterke sympathische activatie met weinig cortisolstijging', 'Veel inspanning (SNS+), controle behouden (HPA laag).', 'Veel cortisol en weinig sympathische activatie', 'Dat past bij controleverlies zonder inspanning.', 'Beide sterk verhoogd', 'Dan is er inspanning én controleverlies.', 'Beide sterk verlaagd', 'Dat is relaxatie.', { type: 'mechanisme', klassieker: 'henry' }],
  ['h8-22', DIM, 'Welke werksituatie is volgens Karasek het meest schadelijk?', 'Hoge eisen, weinig controle en weinig steun', '"Dangerous work".', 'Hoge eisen, veel controle en veel steun', 'Draaglijker.', 'Lage eisen en veel controle', 'Weinig belasting.', 'Lage eisen en weinig controle', 'Niet het ongunstigste.', { klassieker: 'karasek' }],
  ['h8-23', DIM, 'Welk element zit NIET in het Job Demand-Control(-Support)-model?', 'Voorspelbaarheid van het werk', 'Het model: eisen, controle en steun.', 'Werkeisen', 'Kerndimensie.', 'Regelmogelijkheden (controle)', 'Kerndimensie.', 'Sociale steun', 'Derde dimensie.', { type: 'niet', klassieker: 'karasek' }],
  ['h8-24', DIM, 'Hoe evolueert de cortisolproductie bij een jarenlange chronische stressor?', 'Eerst verhoogd, later kan ze onder het normale niveau zakken', 'Hyper- en daarna hypocortisolisme.', 'Ze blijft altijd verhoogd', 'Niet altijd.', 'Ze daalt eerst en stijgt daarna', 'Omgekeerd.', 'Ze verandert niet', 'Er is ontregeling.'],
  ['h8-25', ALG, 'Wat toonde de verkoudheidsstudie van Cohen?', 'Meer psychologische stress ging samen met een grotere kans om na toediening van het virus verkouden te worden.', 'Ongeveer 25% bij lage tot 45% bij hoge stress.', 'Stress beschermt tegen verkoudheid.', 'Omgekeerd.', 'Iedereen werd even vaak ziek.', 'Er was een dosis-responspatroon.', 'Stress verlaagde de antistoffen na een griepvaccin.', 'Er werd een verkoudheidsvirus gegeven, geen vaccin.', { type: 'onderzoek', klassieker: 'cohen' }],
  ['h8-26', ALG, 'Wat betekent allostase?', 'Stabiliteit handhaven door verandering', 'Setpoints worden aangepast.', 'Altijd terugkeren naar hetzelfde vaste setpoint', 'Dat is klassieke homeostase.', 'De uitputting na stress', 'Dat is de uitputtingsfase.', 'Het ontbreken van een stressrespons', 'Niet de definitie.', { klassieker: 'allostase' }],
  ['h8-27', ALG, 'Wie heeft waarschijnlijk de MINSTE allostatische belasting?', 'Een doctoraatsstudent met één eenmalige piek en daarna volledig herstel', 'Een normale, kortdurende respons is geen belasting.', 'Een mantelzorger die jaren niet kan afschakelen', 'Verlengde respons.', 'Iemand die op elke wekelijkse vergadering even hevig blijft reageren', 'Gebrek aan adaptatie.', 'Iemand met de ene crisis na de andere', 'Herhaalde hits.', { klassieker: 'allostase' }],
  ['h8-28', ALG, 'Welke bewering over Selyes model klopt?', 'De reactie is niet-specifiek: dezelfde drie fasen bij allerlei stressoren.', 'Alarm, weerstand, uitputting.', 'Elke stressor geeft een volledig eigen patroon.', 'Het model stelt net niet-specificiteit.', 'De eerste fase is de uitputting.', 'Eerst alarm.', 'De weerstandsfase kan eindeloos duren.', 'Reserves zijn eindig.', { type: 'volgorde' }],
  ['h8-29', ROUTE, 'Wat doet acute stress met het aangeboren en verworven immuunsysteem via sympathische activiteit?', 'Meer NK-cellen en NK-activiteit, minder lymfocytproliferatie', 'Klaar voor verwonding.', 'Zowel NK-activiteit als proliferatie dalen sterk', 'Dat is bij langdurige stress.', 'Meer lymfocytproliferatie en minder NK-cellen', 'Omgekeerd.', 'Het immuunsysteem verandert niet', 'Er zijn effecten.', { klassieker: 'immuun' }],
  ['h8-30', ROUTE, 'Wat is het effect van HPA-activatie op het immuunsysteem?', 'Onderdrukking van bijna alle onderdelen', 'Cortisol is anti-inflammatoir.', 'Stimulatie van alle onderdelen', 'Omgekeerd.', 'Alleen toename van NK-cellen', 'Niet via HPA.', 'Geen enkel effect', 'Er is een groot effect.', { klassieker: 'immuun' }],
  ['h8-31', ROUTE, 'Hoe werkt het cholinerge anti-inflammatoire pad?', 'De vagus detecteert cytokines en remt via acetylcholine de cytokineproductie door macrofagen.', 'Afferent en efferent via de vagus.', 'Sympathische vezels stimuleren de cytokineproductie via noradrenaline.', 'Niet dit pad.', 'Cortisol activeert macrofagen via de hypofyse.', 'Niet dit pad.', 'De vagus verhoogt de ontsteking om het virus te doden.', 'Het pad remt.', { klassieker: 'cytokine' }],
  ['h8-32', ROUTE, 'Welke kritiek formuleert de tekst "Stressen over stress"?', 'Door stress als individueel probleem te framen, verdwijnen maatschappelijke oorzaken uit beeld.', 'Stress moet ook structureel aangepakt worden.', 'Mindfulness lost alle werkdruk op.', 'Net niet.', 'Stress bestaat niet echt.', 'Niet beweerd.', 'Alleen medicatie helpt.', 'Niet beweerd.', { klassieker: 'stressen' }],
  ['h8-33', BUF, 'Wanneer werkt sociale steun volgens de les het best?', 'Wanneer het type steun past bij de nood', 'Praktisch, emotioneel of advies.', 'Wanneer het altijd emotionele steun is', 'Niet altijd passend.', 'Wanneer men zoveel mogelijk advies geeft', 'Niet altijd.', 'Alleen als de steun betaald wordt', 'Onzin.'],
  ['h8-34', BUF, 'Wat is eenzaamheid volgens Hawkley en Cacioppo?', 'Een subjectief gevoel, dat niet samenvalt met alleen zijn', 'Je kan eenzaam zijn tussen anderen.', 'Het objectieve aantal contacten', 'Dat is eerder integratie/isolement.', 'Hetzelfde als alleen wonen', 'Niet hetzelfde.', 'Een probleem dat enkel ouderen treft', 'Ook veel jongeren.'],
  ['h8-35', BUF, 'Wat concludeerde de meta-analyse van Holt-Lunstad?', 'Sociale relaties voorspellen sterfte even sterk als gekende risicofactoren zoals roken.', 'Sterker dan obesitas of inactiviteit.', 'Sociale relaties hebben geen invloed op sterfte.', 'Wel degelijk.', 'Roken weegt tien keer zwaarder.', 'Niet de bevinding.', 'Alleen het huwelijk telt.', 'Niet de bevinding.', { type: 'onderzoek' }],
  ['h8-36', BUF, 'Waarom is de nonnenstudie methodologisch sterk?', 'De leefomstandigheden waren erg gelijk, wat verstorende variabelen beperkt.', 'En de emoties werden decennia vóór de uitkomst vastgelegd.', 'De nonnen werden gerandomiseerd tot positieve emoties.', 'Het is geen experiment.', 'De uitkomst werd vóór de blootstelling gemeten.', 'Omgekeerd.', 'Het betrof een grote steekproef uit de hele bevolking.', '180 nonnen.', { type: 'onderzoek' }],
  ['h8-37', BUF, 'Wat stelt de undoing-hypothese?', 'Positieve emoties versnellen het cardiovasculaire herstel na negatieve emoties.', 'Na positieve filmpjes het snelste herstel.', 'Positieve emoties verhinderen elke stressreactie.', 'Ze helpen bij het herstel.', 'Negatieve emoties maken positieve ongedaan.', 'Omgekeerd.', 'Stress verdwijnt door ze te onderdrukken.', 'Niet de hypothese.', { klassieker: 'undoing' }],
  ['h8-38', BUF, 'Bij welke ademfrequentie piekt de respiratoire sinusaritmie ongeveer?', '6 ademhalingen per minuut', 'Het ritme van gezamenlijk een rozenkrans bidden.', '12 ademhalingen per minuut', 'Dat is rond de gewone rustademhaling.', '20 ademhalingen per minuut', 'Snel ademen verlaagt de RSA.', '1 ademhaling per minuut', 'Niet de piek.', { klassieker: 'adem' }],
  ['h8-39', BUF, 'Welke conclusie trekt de tekst "Adem" over trager ademen?', 'Het heeft heilzame effecten, maar niet aantoonbaar door méér parasympathische activiteit.', 'Verwachtingen, aandacht en kalmerend ritme zijn aannemelijker.', 'Het werkt bewezen door activatie van het hele parasympathische systeem.', 'Die claim wordt net verworpen.', 'Het heeft geen enkel effect.', 'Meta-analyses tonen wel effecten.', 'Snel ademen veroorzaakt noodzakelijk sympathische stress.', 'Dat is de redeneerfout.', { klassieker: 'adem' }],
  ['h8-40', BUF, '"Stress versnelt de ademhaling, dus snel ademen veroorzaakt stress." Wat is hier fout?', 'Een omkering van oorzaak en gevolg', 'Zoals zelfbruiner de zon niet doet schijnen.', 'Er is niets fout aan deze redenering', 'Het is een redeneerfout.', 'Het is een voorbeeld van regressie naar het gemiddelde', 'Niet het probleem.', 'Het is een voorbeeld van het Hawthorne-effect', 'Niet het probleem.', { type: 'onderzoek', klassieker: 'adem' }],
]

export const GROEPEN = [
  groep('h8-appraisal', LAZ, 'stress en coping volgens Lazarus', [
    'Stress is een onevenwicht tussen draagkracht en belasting.',
    'In de secundaire appraisal schat men zijn middelen en opties in.',
    'Een gebeurtenis kan als bedreiging of als uitdaging beoordeeld worden.',
    'Betekenisgerichte coping levert positieve emoties op die het volhouden steunen.',
  ], [
    ['Primaire appraisal gaat over de vraag of ik de middelen heb.', 'Dat is de secundaire.'],
    ['Probleemgerichte coping is altijd beter dan emotiegerichte.', 'Het hangt van de controleerbaarheid af.'],
    ['Het model is een eenrichtingsproces zonder herbeoordeling.', 'Het is dynamisch met reappraisal.'],
    ['Alcohol drinken om spanning te dempen is probleemgerichte coping.', 'Dat is emotiegericht.'],
  ], 'coping'),
  groep('h8-fysiologie', FYS, 'de fysiologie van stress', [
    'De hypothalamus activeert het autonome en het endocriene systeem.',
    'De HPA-as werkt trager en langer dan de SAM-as.',
    'Haarcortisol geeft een beeld over ongeveer drie maanden.',
    'Bij stress daalt de hartslagvariabiliteit.',
    'Cortisol onderdrukt bij stressniveaus de immuunrespons.',
  ], [
    ['Het bijniermerg geeft cortisol af.', 'Het merg geeft adrenaline; de schors cortisol.'],
    ['Noradrenaline is de postganglionaire transmitter van het parasympathische systeem.', 'Daar is het acetylcholine.'],
    ['De vagus is vooral een efferente zenuw.', 'Ongeveer 80% is afferent.'],
    ['Cortisol bereikt zijn normale dagpiek ’s avonds.', 'Kort na het ontwaken.'],
    ['Een lage vagaal gemedieerde HRV wijst op sterke vagale controle.', 'Net niet.'],
  ]),
  groep('h8-chronisch', DIM, 'acute en chronische stress', [
    'Een acute stressor activeert SAM en HPA kortdurend en adaptief.',
    'Chronische stress kan na jaren tot te lage cortisolproductie leiden.',
    'Langdurige stress verlaagt zowel de lymfocytproliferatie als de NK-activiteit.',
    'Moderne stressoren zijn vaak chronisch en psychologisch.',
  ], [
    ['Dagelijkse ergernissen hebben geen gezondheidseffecten.', 'Ook daily hassles tellen.'],
    ['Het gevoel van controle helpt alleen als men er effectief gebruik van maakt.', 'Ook ongebruikt beschermt het.'],
    ['Een verlengde respons betekent dat het lichaam snel herstelt.', 'Het herstelt niet.'],
    ['Onvoorspelbare schokken geven minder maagzweren dan voorspelbare.', 'Omgekeerd.'],
  ]),
  groep('h8-adem', BUF, 'trage ademhaling', [
    'Ademhaling is autonoom én vrijwillig te sturen.',
    'Trager ademen verhoogt de respiratoire sinusaritmie.',
    'Meta-analyses vinden effecten van trage ademhaling op stress en gezondheid.',
    'Verwachtingen kunnen een deel van het effect verklaren.',
  ], [
    ['Een hogere RSA bewijst meer parasympathische activiteit naar alle organen.', 'Dat is nooit aangetoond.'],
    ['Het causale verband tussen HRV-stijging en de heilzame effecten is bewezen.', 'Niet aangetoond.'],
    ['Alleen trage ademritmes geven effect; gewone opgelegde ritmes nooit.', 'Studies vinden gelijkaardige effecten.'],
    ['Het boek Breath steunt vooral op grootschalig onderzoek met sceptici.', 'Het laat vooral believers aan het woord.'],
  ], 'adem'),
]
