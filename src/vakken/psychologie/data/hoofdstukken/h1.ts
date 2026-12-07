// H1 Wat is psychologie? Bron: samenvatting H1 (Van Diest, les I.1).
import { b, familie, groep } from '../helpers'
import type { Kort } from '../../types'

const SCH = 'ps1-eerste-scholen-psychologie'
const VOOR = 'ps1-voorlopers-psychologie'
const OND = 'ps1-onderzoeksmethoden-psychologie'
const THE = 'ps1-psychotherapeutische-orientaties'
const WAT = 'ps1-wat-psychologie-is'
const BPS = 'ps1-psychologie-vandaag-biopsychosociaal-model'

export const FAMILIES = [
  familie('scholen', SCH, 'Eerste scholen', ['Bij welke stroming past dit het best?', 'Tot welke school van de psychologie hoort deze aanpak?', 'Welke stroming herken je hier?'], [
    b('structuralisme', 'Structuralisme (Wundt)', 'De elementen van het bewustzijn zoeken via analytische introspectie.', 'Heel gedetailleerd de eigen ervaring ontleden in elementaire onderdelen.', [
      'Een onderzoeker laat {v} een stuk citroen proeven en vraagt haar elke afzonderlijke gewaarwording zo fijn mogelijk te beschrijven, om zo de bouwstenen van de ervaring in kaart te brengen.',
      'In een laboratorium moet {m} na een speldenprik minutieus verslag uitbrengen: eerst druk, dan gekietel, daarna een puntvormige pijn.',
      'Een onderzoeksgroep wil een soort tabel van Mendelejev van de geest opstellen en laat getrainde deelnemers hun eigen waarneming in stukjes ontleden.',
      '{v} krijgt een toon te horen en moet niet zeggen wát ze hoort, maar uit welke elementaire gevoelens de ervaring is samengesteld.',
    ]),
    b('toegepast', 'Toegepaste psychologie (Binet)', 'Onderzoek om een praktisch probleem op te lossen, zoals de eerste intelligentietest.', 'Er is een concrete maatschappelijke vraag die opgelost moet worden.', [
      'Het stadsbestuur vraagt een onderzoeker een test te ontwerpen die voorspelt welke leerlingen baat hebben bij bijlessen.',
      'Een ministerie wil weten welke kinderen met leerachterstand extra onderwijs moeten krijgen; schedelmetingen blijken niets te voorspellen, een gedicht laten instuderen wel.',
      'Een luchtvaartmaatschappij vraagt psycholoog {m} een selectieproef te maken die voorspelt wie de pilotenopleiding zal afmaken.',
      'Een scholengroep vraagt {v} niet om een theorie over intelligentie, maar om een bruikbaar instrument dat kinderen aan de juiste klas toewijst.',
    ]),
    b('freud', 'Psychoanalytische benadering (Freud)', 'Gedrag en bewustzijn zijn oppervlakte; verdrongen vroegkinderlijke ervaringen in het onbewuste sturen.', 'Versprekingen, dromen en vrije associatie als toegang tot het onbewuste.', [
      '{v} noemt haar baas per ongeluk "papa"; haar behandelaar ziet daarin een teken van een verdrongen conflict uit haar kindertijd.',
      'Een arts laat een patiënte op de sofa alles zeggen wat in haar opkomt, om zo bij vergeten ervaringen uit haar vroege jeugd te komen.',
      '{m} vertelt een droom over een afgesloten kelder; de behandelaar zoekt de verborgen betekenis die {m} zelf niet kent.',
      'Een jonge vrouw heeft verlammingsverschijnselen zonder neurologische oorzaak; de arts vermoedt een onbewust conflict als verklaring.',
    ]),
    b('functionalisme', 'Functionalisme (James)', 'Vraagt hoe iets functioneert; pragmatisch, toegepast, bewustzijn als stroom.', 'De vraag waarvoor iets dient en hoe het in de praktijk werkt, met een dynamisch bewustzijn.', [
      'Een Amerikaanse onderzoeker vindt dat je het bewustzijn niet in stukjes kan hakken: het is een voortdurende stroom, en de vraag is waarvoor die dient.',
      'Psychologen in een Amerikaanse fabriek onderzoeken hoe licht, lawaai en loon de productiviteit beïnvloeden, omdat psychologie nuttig moet zijn.',
      'Onderzoeker {m} vraagt niet uit welke elementen aandacht bestaat, maar welk nut aandacht heeft om je aan te passen aan je omgeving.',
      'Een labo bestudeert ergonomie en onderwijsmethodes en meent dat het succes van de psychologie afhangt van de oplossingen die ze biedt.',
    ]),
    b('behaviorisme', 'Behaviorisme', 'Alleen direct observeerbaar gedrag is voorwerp van wetenschap.', 'Gedrag tellen en de omgeving manipuleren, zonder iets over de geest te zeggen.', [
      'Onderzoeker {v} weigert over "woede" te spreken; ze telt enkel hoeveel keer twee ratten vechten onder verschillende omstandigheden.',
      'Een psycholoog stelt dat introspectie waardeloos is en dat alleen gemeten reacties op prikkels meetellen.',
      'In een kooi met een hendel onderzoekt {m} hoe vaak een duif pikt, afhankelijk van wat er na het pikken gebeurt.',
      'Men laat een baby zien dat een wit konijn telkens samengaat met een luide gong en noteert enkel of het kind wegkruipt en huilt.',
    ]),
    b('cognitief', 'Cognitieve psychologie', 'De mens als informatieverwerker: input, verwerking, opslag en output.', 'Interne verwerkingsstappen modelleren naar analogie van een computer.', [
      'Onderzoeker {m} tekent een schema met pijlen: een prikkel wordt waargenomen, gecodeerd, opgeslagen en later weer opgehaald.',
      'Een psychologe vergelijkt het onthouden van telefoonnummers met de werking van een computergeheugen.',
      '{v} meet reactietijden om af te leiden hoeveel verwerkingsstappen er tussen een signaal en een antwoord zitten.',
      'Volgens deze onderzoeker is er geen mannetje in de hersenen nodig: feedbackregeling en informatieverwerking verklaren doelgericht gedrag.',
    ]),
  ]),
  familie('filosofie', VOOR, 'Voorlopers', ['Welke opvatting wordt hier verwoord?', 'Welke term past bij deze stelling?'], [
    b('rationalisme', 'Rationalisme', 'Waarheid kan je afleiden door na te denken; observatie is niet nodig.', 'Rede volstaat.', [
      '"Ik hoef niets te meten: wie helder en logisch nadenkt, komt vanzelf bij de waarheid," zegt professor {m}.',
      '{v} beweert dat je de werking van de geest vanuit je leunstoel kan achterhalen, puur door redeneren.',
      'Een denker weigert experimenten omdat zintuigen kunnen bedriegen en alleen het verstand zekerheid geeft.',
    ]),
    b('empirisme', 'Empirisme', 'Kennis komt via zintuiglijke ervaring en observatie.', 'Zonder waarneming geen kennis.', [
      '"Alles wat in het hoofd zit, is er ooit via de zintuigen binnengekomen," stelt {m}.',
      'Een filosofe vindt dat je moet kijken en meten vóór je iets over de mens kan beweren.',
      '{v} meent dat een pasgeborene niets weet en dat alle kennis door ervaring wordt opgebouwd.',
    ]),
    b('nativisme', 'Nativisme', 'Sommige kennis is aangeboren.', 'Kennis die er is vóór elke ervaring.', [
      '"Een kind komt al ter wereld met bepaalde ideeën," beweert {m}.',
      '{v} houdt vol dat het begrip oneindigheid niet geleerd wordt, maar van bij de geboorte aanwezig is.',
      'Een denker stelt dat de geest bij de geboorte geen onbeschreven blad is.',
    ]),
    b('associationisme', 'Associationisme', 'Hogere kennis ontstaat door associaties tussen eenvoudige ideeën die samen ervaren worden.', 'Wat vaak samen voorkomt, wordt mentaal gekoppeld.', [
      '{v} merkt dat ze bij "friet" meteen aan "mayonaise" denkt, omdat ze die altijd samen kreeg.',
      'Volgens {m} leert een kind wat een dokter is doordat witte jas, geur van ontsmetting en prik telkens samen voorkomen.',
      'Een filosoof verklaart ingewikkelde kennis als een netwerk van eenvoudige ideeën die door herhaald samengaan verbonden raken.',
    ]),
    b('dualisme', 'Dualistisch interactionisme (Descartes)', 'Lichaam en geest zijn verschillend, maar beïnvloeden elkaar.', 'Twee aparte dingen die op elkaar inwerken.', [
      '"Mijn geest is iets anders dan mijn lichaam, maar ergens in de hersenen geven ze signalen aan elkaar door," schrijft een denker.',
      '{m} vindt het lichaam een machine en de geest iets heel anders, die toch die machine kan sturen en er ook door geraakt wordt.',
      '{v} stelt dat ziel en lichaam gescheiden zijn, maar dat koorts je denken kan vertroebelen en je wil je arm kan bewegen.',
    ]),
  ], { buren: ['scholen'] }),
  familie('onderzoekstype', OND, 'Soorten onderzoek', ['Om welk type onderzoek gaat het?', 'Hoe noem je dit onderzoeksopzet?'], [
    b('beschrijvend', 'Beschrijvend onderzoek', 'Documenteert een situatie of persoon (observatie, vragenlijst, gevalstudie).', 'Er wordt niets gemanipuleerd en geen verband tussen variabelen berekend.', [
      'Huisarts {v} publiceert het verhaal van één patiënt met een zeldzame vorm van geheugenverlies.',
      'Een onderzoeker zit achteraan in een klas en turft hoe vaak leerlingen niet met de les bezig zijn.',
      'Een peiling vraagt 2000 Vlamingen hoeveel uur ze per nacht slapen en rapporteert het gemiddelde.',
      '{m} interviewt tien verpleegkundigen over hoe zij een nachtdienst beleven en vat hun verhalen samen.',
    ]),
    b('correlationeel', 'Correlationeel onderzoek', 'Beschrijft het lineaire verband tussen twee gemeten variabelen.', 'Twee dingen worden gemeten (niet gemanipuleerd) en men berekent hoe ze samenhangen.', [
      'Bij 800 studenten meet {v} slaapduur en examencijfer en berekent hoe sterk die twee samengaan.',
      'Een sportarts noteert van 300 lopers het aantal trainingsuren en het aantal blessures en kijkt of meer uren met meer blessures gepaard gaan.',
      '{m} bevraagt werknemers over werkdruk en rugklachten en vindt een coëfficiënt van 0,35.',
      'In een wachtzaal vult iedereen een angstvragenlijst in en wordt de hartslag gemeten; men onderzoekt of beide samen stijgen.',
    ]),
    b('experimenteel', 'Experimenteel onderzoek', 'Eén factor wordt gemanipuleerd, de rest constant gehouden; laat causale conclusies toe.', 'De onderzoeker bepaalt zelf wie welke conditie krijgt.', [
      '{v} verdeelt proefpersonen door loting: de helft krijgt een vriendelijke, de helft een norse verpleegkundige, daarna wordt de pijnscore vergeleken.',
      'Studenten worden willekeurig toegewezen aan 4 of 8 uur slaap en doen de volgende ochtend dezelfde geheugentest.',
      'Huisarts {m} laat een toevalsgetal beslissen welke patiënt een herinnerings-sms krijgt en vergelijkt de opkomst.',
      'Gezonde vrijwilligers ademen CO₂-verrijkte lucht in; bij wie door loting een empathische proefleider kreeg, meet men hoe lang ze volhouden.',
    ]),
  ], { lokazen: [['Meta-analyse', 'Die bundelt de resultaten van meerdere studies.']] }),
  familie('methodiek', OND, 'Variabelen en validiteit', ['Welk begrip wordt hier beschreven?', 'Hoe noem je dit in methodologische termen?'], [
    b('ov', 'Onafhankelijke variabele', 'De factor die de onderzoeker manipuleert.', 'Het is wat de onderzoeker zelf instelt, de vermoede oorzaak.', [
      '{v} laat de ene groep tien minuten mediteren en de andere een tijdschrift lezen, en meet daarna de pijndrempel. Het wel of niet mediteren is …',
      'Studenten krijgen door loting koffie of cafeïnevrije koffie vóór een reactietijdtaak. De soort koffie is …',
      'In een ziekenhuis ontvangt de helft van de patiënten uitleg via een filmpje en de andere helft via een folder; men test wat ze onthouden. De manier van uitleg is …',
    ]),
    b('av', 'Afhankelijke variabele', 'Wat gemeten wordt als uitkomst.', 'De uitkomst die mogelijk door de manipulatie verandert.', [
      '{v} laat de ene groep tien minuten mediteren en de andere een tijdschrift lezen, en meet daarna de pijndrempel. De pijndrempel is …',
      'Studenten krijgen door loting koffie of cafeïnevrije koffie vóór een reactietijdtaak. De reactietijd is …',
      'In een ziekenhuis ontvangt de helft een filmpje en de andere helft een folder; men telt hoeveel instructies ze een week later nog weten. Dat aantal is …',
    ]),
    b('confound', 'Storende variabele (confound)', 'Een derde factor die beide variabelen of de uitkomst beïnvloedt.', 'Een andere factor biedt een alternatieve verklaring voor het verband.', [
      'Steden met meer apotheken hebben ook meer verkeersongevallen. Het aantal inwoners speelt in beide mee; het aantal inwoners is hier …',
      'Mensen met een duurdere fiets blijken gezonder. Hun inkomen, dat zowel de fiets als de gezondheid beïnvloedt, is …',
      'In een experiment van {m} zitten toevallig alle topsporters in de groep die de nieuwe ademtraining kreeg. Sportniveau is daar …',
    ]),
    b('intern', 'Probleem met interne validiteit', 'Het experiment zelf is niet goed opgezet: iets anders dan de manipulatie kan het resultaat verklaren.', 'Binnen de studie is de oorzakelijke conclusie niet te vertrouwen.', [
      'De interventiegroep wordt altijd ’s ochtends getest en de controlegroep ’s avonds. De conclusie van {v} is daardoor wankel: het is een …',
      'Alleen wie zich vrijwillig aanmeldt krijgt de nieuwe therapie; de anderen vormen de controlegroep. Dat is een …',
      'Tijdens een pijnonderzoek bij kleuters zit bij de ene groep de ouder erbij en bij de andere niet, hoewel men alleen de afleidingsmethode wilde testen. Dat is een …',
    ]),
    b('extern', 'Probleem met externe validiteit', 'De bevinding is moeilijk te veralgemenen naar andere mensen of situaties.', 'De studie klopt op zich, maar geldt ze ook daarbuiten?', [
      'Een strak gecontroleerd pijnexperiment gebeurde alleen bij gezonde twintigers; de vraag of het ook bij bejaarde patiënten op de afdeling geldt, betreft …',
      '{m} vindt in een stil laboratorium dat mensen woordenlijsten goed onthouden; of dat ook in een drukke consultatie lukt, is onzeker. Dat is een …',
      'Een studie met proefleider in een labo wordt zonder meer toegepast op consultaties bij de longarts. Wat men hier over het hoofd ziet is een mogelijk …',
    ]),
  ], { buren: ['onderzoekstype'], geenOmgekeerd: true }),
  familie('therapie', THE, 'Therapiestromingen', ['Welke therapievorm past het best?', 'Tot welke therapeutische oriëntatie behoort deze aanpak?'], [
    b('psychoanalyse', 'Psychoanalyse / psychodynamische therapie', 'Onbewuste conflicten uit de kindertijd bewust maken.', 'Vrije associatie, droomduiding, overdracht en aandacht voor vroege relaties.', [
      'Drie keer per week ligt {v} op de sofa en zegt alles wat in haar opkomt; samen zoeken ze naar conflicten uit haar vroege jeugd.',
      'De therapeut van {m} besteedt veel aandacht aan het feit dat {m} hem begint te behandelen zoals zijn strenge vader.',
      '{v} brengt elke week haar dromen mee; achter de letterlijke droom wordt een verborgen betekenis gezocht.',
      'De behandelaar wil dat het gevecht tussen {m}s driften en zijn strenge geweten bewust wordt.',
    ]),
    b('rogers', 'Cliëntgerichte therapie (Rogers)', 'Non-directief; onvoorwaardelijke positieve aanvaarding zodat gedrag weer bij de ware identiteit past.', 'De therapeut geeft geen advies en aanvaardt onvoorwaardelijk; probleem = belemmerde zelfontplooiing.', [
      '{v} voelt zich leeg in een job die niet bij haar past. De therapeut geeft geen raad, maar luistert aanvaardend zodat ze zelf ontdekt wat ze belangrijk vindt.',
      'Wat {m} ook vertelt, zijn therapeut oordeelt niet en vertrouwt erop dat hij zichzelf kan ontplooien.',
      'De therapeut ziet de klachten van {v} als een kloof tussen hoe ze leeft en wie ze eigenlijk is, en houdt zich non-directief op.',
      '{m} vraagt: "Wat zou u doen?" De therapeut zegt niet wat hij moet doen, maar helpt hem zijn eigen waarden te verwoorden.',
    ]),
    b('exposure', 'Gedragstherapie met blootstelling (exposure)', 'Eerste golf: leerprincipes; gradueel blootstellen volgens een angsthiërarchie (extinctieleren).', 'Stapsgewijs het gevreesde opzoeken, zonder in te gaan op onbewuste of gedachten.', [
      '{v} met hondenangst bekijkt eerst een tekening, dan een filmpje, dan een hond achter glas en aait uiteindelijk een pup.',
      '{m} met smetvrees raakt volgens een opgestelde ladder steeds vuilere voorwerpen aan zonder zijn handen te wassen.',
      'Een patiënte met liftangst gaat elke week een verdieping hoger, tot de angst afneemt omdat er niets gebeurt.',
      'Een veteraan met PTSS keert stap voor stap terug naar plaatsen die hij sindsdien vermijdt.',
    ]),
    b('cognitief', 'Cognitieve therapie (herstructurering)', 'Tweede golf: niet de situatie maar de gedachten erover veroorzaken de problemen; die uitdagen en toetsen.', 'Automatische gedachten opsporen en kritisch bevragen.', [
      'Na een mislukte presentatie denkt {m} "ik ben waardeloos". De therapeut vraagt welk bewijs daarvoor is en hoe een collega dit zou zien.',
      '{v} noteert elke avond welke gedachte door haar hoofd schoot toen ze zich angstig voelde, om die daarna te toetsen.',
      '{m} is ervan overtuigd dat iedereen hem uitlacht; samen zet hij een gedragsexperiment op om dat te controleren.',
      'De therapeut van {v} werkt aan haar kernovertuiging "niemand blijft bij mij" en zoekt een realistischer alternatief.',
    ]),
    b('mindfulness', 'Mindfulness- en acceptatiegerichte benadering', 'Niet-oordelend gewaarzijn van het huidige moment; gedachten laten komen en gaan.', 'Gedachten niet veranderen, maar er niet in meegesleurd worden.', [
      '{v} oefent om de gedachte "dit gaat fout" op te merken, te benoemen en weer te laten voorbijgaan, zonder ze te weerleggen.',
      'In een groep leert {m} met zijn aandacht bij zijn ademhaling en lichaam te blijven en zonder oordeel waar te nemen wat opkomt.',
      'Een patiënte met herhaalde depressies leert piekergedachten te zien als voorbijgaande gebeurtenissen in haar hoofd.',
      'De begeleider zegt tegen {m}: "Je hoeft het gevoel niet weg te krijgen, laat het er zijn en keer terug naar nu."',
    ]),
  ]),
  familie('overdracht', THE, 'Overdracht en aanverwante begrippen', ['Welk begrip uit de therapie is dit?'], [
    b('overdracht', 'Overdracht', 'Gevoelens voor belangrijke personen uit het eigen leven worden op de therapeut gericht.', 'De cliënt richt oude gevoelens op de therapeut.', [
      '{m}, die als kind nooit erkenning kreeg van zijn vader, wordt woedend wanneer zijn therapeut een keer niet knikt.',
      '{v} begint haar therapeute te behandelen als haar overbezorgde moeder en verwijt haar bemoeizucht die eigenlijk bij thuis hoort.',
      'Een patiënt wil voortdurend de goedkeuring van zijn behandelaar, zoals hij vroeger die van zijn leraar-vader zocht.',
    ]),
    b('tegenoverdracht', 'Tegenoverdracht', 'De therapeut projecteert gevoelens uit zijn eigen verleden op de patiënt.', 'De gevoelens komen van de behandelaar.', [
      'Therapeute {v} merkt dat ze een cliënt betuttelt omdat hij haar aan haar jongere broer doet denken.',
      'Psychiater {m} raakt zonder reden geïrriteerd door een patiënte die praat zoals zijn ex.',
      'Een behandelaar wil een cliënte "redden" omdat hij vroeger zijn eigen moeder niet kon helpen.',
    ]),
    b('positieve-aanvaarding', 'Onvoorwaardelijke positieve aanvaarding', 'De therapeut aanvaardt de cliënt als waardevol mens, zonder voorwaarden.', 'Een houding van aanvaarding, uit de therapie van Rogers.', [
      '{m} biecht iets op waar hij zich diep voor schaamt; zijn therapeute blijft hem met evenveel respect bejegenen.',
      '{v} merkt dat haar therapeut haar niet minder waardeert wanneer ze een afspraak met zichzelf niet nakwam.',
      'Een begeleider laat merken dat de cliënt de moeite waard is, ongeacht wat die vertelt.',
    ]),
    b('herstructurering', 'Cognitieve herstructurering', 'Disfunctionele gedachten uitdagen en vervangen door functionelere.', 'De inhoud van een gedachte wordt bijgesteld.', [
      '{v} vervangt na oefening "als ik bloos, vindt iedereen mij belachelijk" door "de meesten merken het niet eens".',
      'De therapeut vraagt {m}: "Denken anderen dat echt? Wat pleit ertegen?"',
      'Samen maken ze van "één onvoldoende betekent dat ik nooit arts word" een genuanceerdere gedachte.',
    ]),
  ], { buren: ['therapie'] }),
]

export const VRAGEN: Kort[] = [
  ['h1-01', WAT, 'Welke uitspraak past het best bij de definitie van wetenschappelijke psychologie?', 'Ze bestudeert gedrag en leidt daaruit mentale processen af.', 'Gedrag is observeerbaar en meetbaar; mentale processen zie je niet rechtstreeks, die leid je af.', 'Ze bestudeert mentale processen rechtstreeks, omdat gedrag misleidend is.', 'Mentale processen zijn niet rechtstreeks waarneembaar.', 'Ze bestudeert uitsluitend zichtbaar gedrag en doet geen uitspraken over de geest.', 'Dat is het radicale standpunt van het behaviorisme, niet de huidige definitie.', 'Ze beschrijft gevoelens op basis van de intuïtie van de onderzoeker.', 'Dat is net wat populaire psychologie doet; wetenschap werkt systematisch en toetsbaar.'],
  ['h1-02', WAT, 'Onderzoeker Lotte bevraagt vijf vrienden uit haar studentenclub en besluit daaruit hoe geneeskundestudenten in Leuven met stress omgaan. Aan welke eis van de wetenschappelijke methode is vooral niet voldaan?', 'Systematische observatie bij een representatieve steekproef', 'Een paar toevallige kennissen vormen geen representatieve, systematisch bevraagde steekproef.', 'Toetsbaarheid van de theorie', 'Haar uitspraak is op zich toetsbaar; het probleem is hoe ze gegevens verzamelde.', 'Manipulatie van een onafhankelijke variabele', 'Voor een beschrijvende uitspraak is geen manipulatie nodig.', 'Gebruik van analytische introspectie', 'Introspectie is geen eis van wetenschappelijk onderzoek.'],
  ['h1-03', WAT, 'Een theorie stelt dat elk gedrag voortkomt uit een verlangen dat per definitie nooit kan worden waargenomen, ook niet indirect. Wat is het belangrijkste wetenschappelijke bezwaar?', 'De theorie is niet toetsbaar.', 'Een theorie die je niet kan testen, is geen wetenschappelijke theorie.', 'De theorie is te gemakkelijk te weerleggen.', 'Het is net omgekeerd: ze kan door niets weerlegd worden.', 'De theorie heeft een lage externe validiteit.', 'Externe validiteit gaat over veralgemening van onderzoeksresultaten.', 'De theorie verwart correlatie met causaliteit.', 'Er is hier geen gemeten verband.'],
  ['h1-04', WAT, 'Wat bedoelt men met de nadruk op transparantie in het huidige psychologisch onderzoek?', 'Data delen en open zijn over de aanpak, zodat anderen de conclusies kunnen controleren.', 'Transparantie: data delen en eerlijk rapporteren, ook over data van mindere kwaliteit.', 'Proefpersonen vooraf de hypothese vertellen.', 'Dat kan het resultaat net vertekenen en is niet wat bedoeld wordt.', 'Alleen resultaten publiceren die de theorie bevestigen.', 'Dat is het tegenovergestelde van transparantie.', 'Onderzoek enkel in natuurlijke omstandigheden uitvoeren.', 'De plaats van onderzoek heeft hier niets mee te maken.'],
  ['h1-05', VOOR, 'Welke ontwikkeling maakte het volgens de cursus mee mogelijk dat ook de mens voorwerp van wetenschappelijke studie werd?', 'Het heliocentrisme van Copernicus haalde de mens van zijn sokkel.', 'Als de aarde niet het middelpunt is, is ook de mens onderworpen aan natuurwetten.', 'Het dualisme van Plato scheidde geest en lichaam volledig.', 'Dat dualisme maakte de geest net onbereikbaar voor studie.', 'De Kerk stimuleerde onderzoek naar de ziel.', 'De Kerk zag kennis als van God komend en de ziel als niet aards.', 'Freud toonde het bestaan van het onbewuste aan.', 'Freud komt eeuwen later, na het ontstaan van de psychologie.'],
  ['h1-06', VOOR, 'Wat is een gevolg van Darwins evolutietheorie voor de psychologie?', 'Dieren bestuderen kan iets leren over de mens (comparatieve psychologie).', 'Als de mens uit vroegere levensvormen ontstond, zijn dierstudies relevant.', 'De geest werd als volledig losstaand van natuurwetten gezien.', 'Het omgekeerde: de mens is volledig onderworpen aan natuurwetten.', 'Introspectie werd de voorkeursmethode.', 'Darwin werkte met systematische observatie, niet met introspectie.', 'Kennis werd als aangeboren en onveranderlijk beschouwd.', 'Dat is een nativistisch standpunt, niet Darwins bijdrage.'],
  ['h1-07', VOOR, 'Plato vergeleek het geheugen met een onbeschreven blad (tabula rasa). Welke latere stroming herneemt dat idee het duidelijkst?', 'Het empirisme', 'Volgens het empirisme ontstaat de geest door zintuiglijke ervaringen op een onbeschreven blad.', 'Het nativisme', 'Nativisme zegt net dat sommige kennis aangeboren is.', 'Het rationalisme', 'Rationalisme vindt rede voldoende en benadrukt niet de ervaring.', 'De psychoanalyse', 'De psychoanalyse draait om het onbewuste en verdrongen conflicten.'],
  ['h1-08', SCH, 'Wat is de belangrijkste kritiek op de analytische introspectie van het structuralisme?', 'Ze is subjectief en onbetrouwbaar: iedereen beschrijft anders.', 'Daarom, en omdat ze tijdrovend en weinig praktisch was, verdween ze naar de achtergrond.', 'Ze bestudeerde alleen dieren.', 'Introspectie kan bij uitstek niet bij dieren.', 'Ze was te sterk gericht op praktische problemen.', 'Het omgekeerde: ze was weinig praktisch.', 'Ze ontkende het bestaan van het bewustzijn.', 'Ze zocht net de elementen van het bewustzijn.'],
  ['h1-09', SCH, 'In een callcenter stijgt de productiviteit wanneer de verlichting feller wordt, en opnieuw wanneer ze weer gedimd wordt. De medewerkers weten dat onderzoekers hen volgen. Welk effect verklaart dit het best?', 'Het Hawthorne-effect', 'Mensen presteren anders omdat ze weten dat ze bestudeerd worden en aandacht krijgen.', 'Het placebo-effect in enge zin', 'Er is geen nep-behandeling met een verwachting van werking; het gaat om het geobserveerd worden.', 'Regressie naar het gemiddelde', 'Dat treedt op wanneer men start bij een extreme waarde; daar is hier geen sprake van.', 'Extinctie', 'Extinctie is het uitdoven van een aangeleerde respons.'],
  ['h1-10', SCH, 'Wundt bestudeerde de geest om die beter te begrijpen; Binet ontwikkelde een test omdat de overheid een probleem had. Welk onderscheid illustreert dit?', 'Fundamenteel versus toegepast onderzoek', 'Fundamenteel onderzoek wil begrijpen en een theorie bouwen; toegepast onderzoek zoekt een praktische oplossing.', 'Beschrijvend versus experimenteel onderzoek', 'Het verschil zit hier in het doel, niet in het onderzoeksopzet.', 'Rationalisme versus empirisme', 'Beiden verzamelden waarnemingen.', 'Interne versus externe validiteit', 'Dat zijn kwaliteitscriteria van een experiment.'],
  ['h1-11', SCH, 'Welke uitspraak over het behaviorisme klopt?', 'Het legde de basis voor de experimentele methode met onafhankelijke en afhankelijke variabelen.', 'De grote verdienste is het belang van experiment en systematische observatie.', 'Het bestudeerde agressie door mensen hun gevoelens te laten beschrijven.', 'Behavioristen verwierpen introspectie; ze telden bv. gevechten.', 'Het ontstond samen met de computer.', 'Dat geldt voor de cognitieve psychologie.', 'Het nam aan dat de mens niet door dierproeven te begrijpen is.', 'Onder invloed van Darwin werkten ze net veel met dieren.'],
  ['h1-12', BPS, 'In de Zweedse adoptiestudie kwam 3% in aanraking met de politie zonder antisociaal gedrag bij biologische of adoptieouders, 7% met alleen biologische, 12% met alleen adoptieouders en 40% met beide. Wat besluit je?', 'Biologische en sociale factoren versterken elkaar (interactie-effect).', '40% is veel meer dan de optelsom van de afzonderlijke effecten.', 'Biologische en sociale factoren tellen gewoon op.', 'Bij optellen zou je ongeveer 19% verwachten, niet 40%.', 'Alleen de adoptieomgeving doet ertoe.', 'Ook de biologische ouders verhogen het percentage, en samen veel sterker.', 'Antisociaal gedrag is vooral genetisch bepaald.', 'Alleen biologische ouders geeft slechts 7%.', { type: 'onderzoek' }],
  ['h1-13', BPS, 'Tom reageert agressief als iemand zijn hand opsteekt, omdat hij als kind geslagen werd en dat gebaar als dreiging ziet. Op welk niveau van het biopsychosociaal model situeert deze verklaring zich vooral?', 'Psychologisch', 'Het gaat om geleerde interpretatie van de situatie.', 'Biologisch', 'Biologisch zou gaan over erfelijkheid, testosteron of hersencircuits.', 'Sociaal-cultureel', 'Sociaal-cultureel gaat over normen, conformisme en cultuur.', 'Genetisch', 'Er wordt niets over erfelijke aanleg gezegd.'],
  ['h1-14', OND, 'Het loon van vrouwen correleert positief met hun gewicht. Wat is de meest aannemelijke conclusie?', 'Een derde variabele zoals leeftijd kan beide verklaren.', 'Met de leeftijd stijgen zowel loon als gewicht; correlatie is geen causaliteit.', 'Meer wegen leidt tot een hoger loon.', 'Een correlatie laat geen causale richting toe.', 'Een hoger loon veroorzaakt gewichtstoename.', 'Ook die richting is niet aangetoond.', 'De correlatie moet berekeningsfout zijn.', 'De correlatie kan echt zijn en toch niet causaal.', { type: 'onderzoek' }],
  ['h1-15', OND, 'Welke correlatiecoëfficiënt wijst op het sterkste lineaire verband?', '−0,72', 'De sterkte is de absolute waarde; het teken geeft alleen de richting.', '+0,55', 'Zwakker in absolute waarde dan 0,72.', '0,00', 'Dat is geen lineair verband.', '+0,40', 'Zwakker dan 0,72.', { type: 'onderzoek' }],
  ['h1-16', OND, 'Een onderzoeker wil zijn experiment strakker controleren en test voortaan alleen niet-rokende mannen van 20 jaar in een geluiddichte kamer. Wat is het verwachte gevolg?', 'Hogere interne, maar lagere externe validiteit', 'Meer controle vermindert storende variabelen, maar veralgemenen wordt moeilijker.', 'Hogere interne én hogere externe validiteit', 'Ze staan in een afweging tot elkaar.', 'Lagere interne, maar hogere externe validiteit', 'Strakkere controle verhoogt net de interne validiteit.', 'Geen verandering in validiteit', 'De steekproef en omgeving zijn duidelijk veranderd.', { type: 'onderzoek' }],
  ['h1-17', OND, 'In het dyspneu-experiment kregen deelnemers een empathische of een neutrale proefleider en werd gemeten hoe lang ze CO₂-verrijkte lucht volhielden en hoe onaangenaam ze die vonden. Wat was de onafhankelijke variabele?', 'De houding van de proefleider', 'Dat is de gemanipuleerde factor.', 'De duur van het volhouden', 'Dat is een uitkomst (AV).', 'De ervaren onaangenaamheid', 'Dat is een uitkomst (AV).', 'De CO₂-concentratie', 'Die was voor iedereen dezelfde inductie en werd niet gemanipuleerd tussen de groepen.', { type: 'onderzoek' }],
  ['h1-18', THE, 'Overdracht verwijst naar het feit dat …', 'gevoelens voor belangrijke personen uit het leven van de cliënt op de therapeut gericht worden.', 'Dat is de definitie van overdracht.', 'gevoelens voor de therapeut overgedragen worden op personen uit het leven van de cliënt.', 'Dat is precies de omgekeerde richting.', 'onbewuste conflicten via dromen in het bewustzijn komen.', 'Dat is droomduiding.', 'de therapeut zijn kennis aan de cliënt overdraagt.', 'Overdracht is geen kennisoverdracht.', { klassieker: 'overdracht' }],
  ['h1-19', THE, 'Bij wie is klassieke psychoanalyse volgens de cursus het minst geschikt?', 'Iemand met een psychose', 'Bij ernstige psychopathologie en verstandelijke beperking is ze niet geschikt.', 'Iemand die al jaren dezelfde relatiepatronen herhaalt', 'Dat is net een typische reden om psychodynamisch te werken.', 'Iemand met interesse in zijn dromen', 'Droomduiding is een kerntechniek.', 'Iemand die bereid is jaren in therapie te gaan', 'Lange duur hoort bij psychoanalyse.'],
  ['h1-20', THE, 'Volgens Rogers ontstaat mentaal onwelbevinden vooral door …', 'een belemmerde zelfontplooiing: gedrag dat niet past bij de ware identiteit.', 'Rogers zag een inconsistentie tussen gedrag en identiteit als bron van lijden.', 'onbewuste seksuele conflicten uit de vroege kindertijd.', 'Dat is de visie van Freud.', 'disfunctionele automatische gedachten.', 'Dat is het cognitieve model van Beck en Ellis.', 'aangeleerde angstreacties die moeten uitdoven.', 'Dat is het gedragstherapeutische model.', { klassieker: 'rogers' }],
  ['h1-21', THE, 'Waarom zijn de effecten van cliëntgerichte therapie moeilijk te onderzoeken?', 'Er zijn geen concrete doelen of stoornisspecifieke uitkomst en ze steunt op niet-specifieke factoren.', 'Zonder duidelijk doel weet je niet wat je moet meten.', 'Patiënten vinden ze onaanvaardbaar en haken meteen af.', 'Ze is net zeer aanvaardbaar voor patiënten.', 'De therapeut geeft te veel concreet advies.', 'Ze is non-directief.', 'Ze duurt altijd meerdere jaren, meerdere keren per week.', 'Dat is typisch voor psychoanalyse.'],
  ['h1-22', THE, 'Wat is volgens de cursus het belangrijkste nadeel van cognitieve gedragstherapie?', 'Ze vraagt veel inspanning en motivatie van de patiënt.', 'Huiswerk en gemotiveerd oefenen zijn nodig.', 'Er is weinig wetenschappelijke evidentie.', 'CGT is net sterk bewezen en eerstelijnsbehandeling.', 'Ze duurt doorgaans jaren.', 'Ze is kortdurend (12 tot 16 sessies).', 'Ze richt zich op de vroege kindertijd en niet op het heden.', 'CGT focust op het hier en nu.'],
  ['h1-23', THE, 'In het ABC-model van Ellis zakt Amina voor een tussentijdse toets (A), denkt "ik kan dit nooit" (B) en stopt met studeren (C). Waar grijpt de cognitieve therapeut in de eerste plaats in?', 'Bij B: de overtuiging over de gebeurtenis', 'Niet de gebeurtenis, maar de gedachte erover leidt tot het gevolg.', 'Bij A: de toets vermijden', 'Vermijden lost niets op en is niet de kern van het cognitieve model.', 'Bij C: alleen het studiegedrag belonen', 'Dat is een zuiver gedragstherapeutische ingreep.', 'Vóór A: de jeugdherinneringen analyseren via dromen', 'Dat hoort bij psychoanalyse.'],
  ['h1-24', THE, 'Wat onderscheidt mindfulness het duidelijkst van klassieke cognitieve therapie?', 'Ze probeert gedachten niet te veranderen, maar er niet in meegesleurd te worden.', 'Niet-evaluatief waarnemen en aanvaarden staat centraal.', 'Ze gebruikt uitsluitend medicatie.', 'Mindfulness is een aandachtstraining.', 'Ze richt zich op het verleden.', 'Ze is gericht op het huidige moment.', 'Ze daagt elke gedachte logisch uit tot die verdwijnt.', 'Dat is net cognitieve herstructurering.'],
  ['h1-25', THE, 'Therapeute Nadia combineert exposure, cognitieve technieken en aandachtsoefeningen volgens wat de cliënt nodig heeft. Hoe noemt men die manier van werken?', 'Integratief of eclectisch', 'De meeste therapeuten combineren vandaag het beste van verschillende stromingen.', 'Non-directief', 'Dat betekent geen advies geven (Rogers).', 'Psychodynamisch', 'Dat gaat over onbewuste conflicten.', 'Structuralistisch', 'Dat is een vroege onderzoeksschool, geen therapie.'],
  ['h1-26', THE, 'Welk middel wordt in de cursus genoemd als voorbeeld van een geneesmiddel dat extinctieleren tijdens exposure kan versterken?', 'd-cycloserine', 'Dit antibioticum bevordert het extinctieleren tijdens blootstelling.', 'een benzodiazepine', 'Dat wordt niet als versterker van extinctieleren genoemd.', 'cortisol', 'Cortisol wordt niet als CGT-versterker genoemd.', 'nicotine', 'Heeft hier niets mee te maken.'],
  ['h1-27', THE, 'Een kind dat bij elke driftbui snoep kreeg, wordt in therapie behandeld door de driftbuien consequent te negeren en rustig spelen te belonen. Welke golf van de gedragstherapie herken je?', 'De eerste golf: toepassing van leerprincipes', 'Gedrag veranderen via de gevolgen ervan.', 'De tweede golf: cognitieve herstructurering', 'Er wordt niet aan gedachten gewerkt.', 'De derde golf: acceptatie en mindfulness', 'Geen aandachts- of acceptatietechnieken.', 'De psychodynamische benadering', 'Onbewuste conflicten komen niet aan bod.'],
]

export const GROEPEN = [
  groep('h1-psychoanalyse', THE, 'de psychoanalyse', [
    'Vrije associatie en droomduiding zijn typische technieken.',
    'Problemen gaan volgens Freud terug op onbewuste conflicten uit de kindertijd.',
    'Het Id/Es staat voor lustgedreven, onbewuste driften.',
    'Het Superego bevat geïnternaliseerde morele normen.',
    'Psychodynamische therapie is korter dan klassieke psychoanalyse en let meer op de sociale context.',
    'Er is weinig empirische evidentie voor haar werkzaamheid.',
  ], [
    ['De therapeut is non-directief en onvoorwaardelijk positief; interpreteren doet hij nooit.', 'Dat is cliëntgerichte therapie; de psychoanalyticus interpreteert wel.'],
    ['Het Ego vertegenwoordigt de dierlijke driften.', 'De driften horen bij het Id; het Ego bemiddelt.'],
    ['Ze is de eerstekeuzebehandeling bij psychose.', 'Ze is niet geschikt bij ernstige psychopathologie.'],
    ['Tegenoverdracht is de overdracht van gevoelens van de cliënt op de therapeut.', 'Tegenoverdracht komt van de therapeut.'],
    ['Ze richt zich uitsluitend op het hier en nu en niet op het verleden.', 'Het verleden en vroege relaties staan centraal.'],
  ]),
  groep('h1-cgt', THE, 'cognitieve gedragstherapie', [
    'Gedachten, gevoelens en gedrag beïnvloeden elkaar.',
    'Ze richt zich vooral op het hier en nu.',
    'Ze is kortdurend en goed onderzocht.',
    'Exposure berust op extinctieleren.',
    'Schema’s zijn kernovertuigingen over jezelf, de wereld en de toekomst.',
    'Niet de situatie op zich, maar de gedachten erover leiden tot problemen.',
  ], [
    ['Ze vraagt weinig inspanning van de patiënt.', 'Huiswerk en motivatie zijn juist nodig.'],
    ['Bij exposure begint men meteen met de meest gevreesde situatie volgens de standaardaanpak.', 'Exposure verloopt gradueel volgens een angsthiërarchie.'],
    ['Automatische gedachten zijn trage, zorgvuldig overwogen besluiten.', 'Ze zijn snel, spontaan en vaak onbewust.'],
    ['De tweede golf liet cognities buiten beschouwing.', 'De tweede golf voegde net de cognities toe.'],
    ['Exposure werkt omdat het oude angstgeheugen volledig gewist wordt.', 'Extinctie is nieuw leren; het oude spoor blijft bestaan.'],
  ]),
  groep('h1-onderzoek', OND, 'onderzoeksmethoden', [
    'Alleen experimenteel onderzoek laat zonder meer causale conclusies toe.',
    'Een correlatiecoëfficiënt ligt tussen −1 en +1.',
    'Bij een experiment manipuleer je één factor en hou je de rest zo constant mogelijk.',
    'Een gevalstudie is een vorm van beschrijvend onderzoek.',
    'Interne validiteit gaat over de vraag of er geen storende variabelen meespelen.',
    'Externe validiteit gaat over de mate waarin je kan veralgemenen.',
  ], [
    ['Een sterke correlatie bewijst dat de ene variabele de andere veroorzaakt.', 'Correlatie is geen causaliteit.'],
    ['De afhankelijke variabele is de factor die de onderzoeker manipuleert.', 'Gemanipuleerd wordt de onafhankelijke variabele.'],
    ['Een correlatie van −0,6 is zwakker dan een van +0,3.', 'De sterkte volgt uit de absolute waarde.'],
    ['Hoge interne validiteit gaat altijd samen met hoge externe validiteit.', 'Er is eerder een afweging tussen beide.'],
    ['Naturalistische observatie is een experimentele methode.', 'Ze is beschrijvend: er wordt niets gemanipuleerd.'],
  ]),
  groep('h1-geschiedenis', SCH, 'de eerste scholen van de psychologie', [
    'Wundt richtte in 1879 in Leipzig het eerste psychologische laboratorium op.',
    'Het structuralisme zocht de elementen van het bewustzijn.',
    'Het behaviorisme verwierp introspectie als onwetenschappelijk.',
    'De cognitieve psychologie ontstond mee onder invloed van de computer.',
    'Watson toonde met Little Albert dat angst aangeleerd kan worden.',
    'William James beschreef het bewustzijn als een stroom.',
  ], [
    ['Het functionalisme wilde het bewustzijn herleiden tot onveranderlijke elementen.', 'Dat was het structuralisme.'],
    ['Skinner is de grondlegger van de cliëntgerichte therapie.', 'Skinner is een behaviorist; cliëntgerichte therapie komt van Rogers.'],
    ['Freuds theorie werd opgebouwd uit grootschalige experimenten.', 'Ze steunde op individuele gevalstudies.'],
    ['Binet deed fundamenteel onderzoek zonder praktische vraag.', 'Hij deed toegepast onderzoek op vraag van de overheid.'],
    ['De cognitieve psychologie ziet de homunculus als verklaring van de vrije wil.', 'Ze maakt dat mannetje net overbodig.'],
  ]),
  groep('h1-bps', BPS, 'het biopsychosociaal model', [
    'Biologische, psychologische en sociale factoren kunnen elkaar versterken.',
    'Agressie kan zowel geleerd als biologisch mede bepaald zijn.',
    'Culturele normen bepalen mee wanneer agressie getolereerd wordt.',
    'Sociale invloeden wegen vooral zwaar bij biologisch kwetsbare personen.',
  ], [
    ['Elk gedrag heeft één oorzaak: ofwel biologisch ofwel sociaal.', 'Het model gaat uit van meerdere, interagerende factoren.'],
    ['Leren door observatie hoort bij de biologische verklaring.', 'Het is een psychologisch leerproces.'],
    ['In de adoptiestudie verklaarde de optelsom van beide risico’s het resultaat precies.', 'Het gecombineerde risico was veel groter dan de som.'],
    ['Testosteron is een voorbeeld van een sociaal-culturele factor.', 'Testosteron is een biologische factor.'],
  ]),
]
