// H10 Psychologie in de medische praktijk. Bron: samenvatting H10 (Vandenberghe, lessen 17/11, 24/11, 1/12).
import { b, familie, groep } from '../helpers'
import type { Kort } from '../../types'

const G3 = 'ps10-inleiding-3-g-s'
const TT = 'ps10-therapietrouw'
const CHRON = 'ps10-kracht-psyche-chronisch-ziek'
const MB = 'ps10-kracht-psyche-mind-body'
const PIJN = 'ps10-pijn'
const PLAC = 'ps10-placebo-effecten-medische-behandelingen'
const COMM = 'ps10-kracht-arts-patientcommunicatie-relatie'
const MODEL = 'ps10-modellen-voor-gespreksvoering-twee'
const SIT = 'ps10-arts-patientcommunicatie-specifieke-situaties'

export const FAMILIES = [
  familie('multifactor', G3, 'Voorbeschikkende, uitlokkende en onderhoudende factoren', ['Welke rol speelt deze factor in het multifactorieel model?'], [
    b('voorbeschikkend', 'Voorbeschikkende factor', 'Verhoogt vooraf de kwetsbaarheid.', 'Was er al lang vóór de episode.', [
      'De 89-jarige {m} die verward raakt, had al jaren weinig lichamelijke reserves.',
      'Bij {v}, die na een operatie een delier krijgt, bestond al beginnende dementie.',
      '{m}s slechte gehoor en zicht maakten hem al langer vatbaar voor verwardheid.',
    ]),
    b('uitlokkend', 'Uitlokkende factor', 'Zet de episode in gang; bij delier per definitie een lichamelijke ontregeling.', 'Wat de episode doet starten.', [
      'Twee dagen na de start van een urineweginfectie wordt {v} plots gedesoriënteerd.',
      'Kort na een heupoperatie ziet {m} dingen die er niet zijn.',
      'Een nieuw geneesmiddel ontregelt {v} en zij herkent haar dochter niet meer.',
    ]),
    b('onderhoudend', 'Onderhoudende factor', 'Houdt de toestand in stand of verergert ze.', 'Maakt dat het blijft duren.', [
      'De verwardheid van {m} houdt aan doordat hij nauwelijks slaapt op de drukke zaal.',
      'Voortdurend van onderzoek naar onderzoek gereden worden rekt {v}s delier.',
      '{m} ligt al dagen met onbehandelde pijn en immobiel in bed, en de verwardheid blijft.',
    ]),
  ], { klassieker: 'delier', lokazen: [['Beschermende factor', 'Die verlaagt juist de kans op het probleem.']] }),
  familie('complex', G3, 'Eigenschappen van complexe systemen', ['Welke eigenschap van een complex systeem illustreert dit?'], [
    b('emergentie', 'Emergentie', 'Het geheel heeft eigenschappen die meer zijn dan de som van de delen.', 'Iets nieuws ontstaat uit het samenspel.', [
      'Uit miljarden neuronen die elk niets voelen, ontstaat bewustzijn.',
      'Gedachten en gevoelens zijn niet terug te vinden in één afzonderlijke hersencel.',
    ]),
    b('nietlineair', 'Niet-lineariteit', 'Een kleine oorzaak kan een groot gevolg hebben, en omgekeerd.', 'Gevolg niet evenredig met de oorzaak.', [
      'Een banale blaasontsteking volstaat om een zeer kwetsbare bejaarde volledig te ontregelen.',
      'Een minieme dosisverhoging geeft bij {m} een enorme reactie.',
    ]),
    b('stochastisch', 'Stochasticiteit', 'Toeval en onzekerheid: de uitkomst is niet exact te voorspellen.', 'Niet deterministisch.', [
      'Twee patiënten met identieke gegevens kennen door toeval een verschillend verloop dat niemand kon voorspellen.',
      'De arts kan alleen kansen geven, geen zekerheid over wie ziek wordt.',
    ]),
    b('feedback', 'Feedbackloops', 'De uitkomst werkt terug op het proces.', 'Terugkoppeling, remmend of versterkend.', [
      'Angst geeft hartkloppingen, die de angst verder opjagen.',
      'Cortisol remt via de hersenen zijn eigen verdere aanmaak.',
    ]),
  ]),
  familie('hersteltype', G3, 'Vormen van herstel', ['Over welke vorm van herstel gaat het?'], [
    b('klinisch', 'Klinisch herstel', 'Vermindering van symptomen.', 'Minder klachten.', [
      'Door de medicatie hoort {m} geen stemmen meer.',
      'Na de behandeling zijn {v}s depressieve symptomen verdwenen op de vragenlijst.',
    ]),
    b('functioneel', 'Functioneel herstel', 'Weer de eigen rollen kunnen opnemen.', 'Werken, zorgen, studeren.', [
      '{v} gaat weer halftijds werken en haalt zelf de kinderen af.',
      '{m} kan zijn huishouden weer zelfstandig runnen.',
    ]),
    b('maatschappelijk', 'Maatschappelijk herstel', 'Een positie in de samenleving innemen en uit isolement treden.', 'Weer meedoen in de samenleving.', [
      'Na jaren alleen thuis wordt {m} actief in een buurtvereniging en telt hij weer mee.',
      '{v} treedt uit haar isolement en krijgt een erkende plek in de gemeenschap.',
    ]),
    b('persoonlijk', 'Persoonlijk herstel', 'Een eigen proces naar een betekenisvol, hoopvol leven, ook met blijvende klachten.', 'Nieuwe zin en hoop ondanks symptomen.', [
      '"Ik hoor de stemmen nog, maar mijn leven heeft weer zin en ik durf te hopen," zegt {m}.',
      '{v} is niet genezen, maar heeft nieuwe doelen gevonden en is tevreden met wie ze nu is.',
    ]),
  ], { klassieker: 'herstel' }),
  familie('ttmeting', TT, 'Therapietrouw meten', ['Welke meetmethode voor therapietrouw wordt gebruikt?'], [
    b('anamnese', 'Navraag bij de patiënt', 'Eenvoudig, maar vertekend door geheugen en sociale wenselijkheid.', 'Gewoon vragen.', [
      'Dokter {v} vraagt op de consultatie of het innemen gelukt is.',
      '{m} vertelt uit het hoofd hoe vaak hij de voorbije maand een pil vergat.',
    ]),
    b('tellen', 'Pillen of voorschriften tellen', 'Nagaan hoeveel er over is of hoe snel een nieuwe doos gehaald wordt.', 'Rekenen met dozen en voorschriften.', [
      'De apotheker merkt dat een doos van 100 dagelijkse tabletten pas na vijf maanden vernieuwd wordt.',
      'Arts {m} telt de resterende tabletten in het doosje dat {v} meebrengt.',
    ]),
    b('spiegel', 'Bloedspiegel', 'De concentratie van het geneesmiddel meten.', 'Een bloedafname.', [
      'Men bepaalt in het bloed van {m} de concentratie van zijn anti-epilepticum.',
      'Er wordt niets van het voorgeschreven middel in {v}s serum teruggevonden.',
    ]),
    b('mems', 'MEMS', 'Doosje met chip dat elke opening registreert.', 'Elektronische registratie van het openen.', [
      'Het medicatiedoosje van {v} legt elk tijdstip vast waarop het deksel opengaat.',
      'De onderzoekers lezen uit een chip in de dop af wanneer {m} het flesje opende.',
    ]),
    b('dagboek', 'Dagboek', 'De patiënt noteert zelf elke inname.', 'Zelfregistratie op papier of app.', [
      '{v} kruist elke avond in een boekje aan of ze haar pil nam.',
      '{m} noteert zijn innames met uur in een schriftje voor de volgende controle.',
    ]),
  ]),
  familie('ttreden', TT, 'Redenen voor therapieontrouw', ['Is dit intentionele of niet-intentionele therapieontrouw, en hoe heet het probleem?', 'Hoe benoem je dit probleem met therapietrouw?'], [
    b('onintentioneel', 'Niet-intentionele ontrouw', 'Vergeten of niet begrepen.', 'Geen bewuste beslissing.', [
      '{m} wil zijn pillen nemen maar vergeet ze geregeld bij een drukke ochtend.',
      '{v} dacht dat ze de puffer alleen bij benauwdheid moest gebruiken, omdat de uitleg onduidelijk was.',
    ]),
    b('intentioneel', 'Intentionele ontrouw', 'Bewust anders beslissen door opvattingen, bijwerkingen of zich beter voelen.', 'Een eigen keuze.', [
      'Na het lezen van de bijsluiter besluit {m} de tabletten niet te nemen.',
      '{v} stopt haar antibiotica na vijf dagen omdat ze zich beter voelt.',
    ]),
    b('holiday', 'Drug holiday', 'Tijdelijk bewust onderbreken.', 'Een geplande pauze, vaak verzwegen.', [
      '{m} slaat elk weekend zijn antidepressivum over wegens seksuele bijwerkingen.',
      '{v} neemt tijdens haar vakantie twee weken bewust niets en begint daarna weer.',
    ]),
    b('dropout', 'Drop-out', 'Voortijdig stoppen met de deelname of behandeling.', 'Helemaal afhaken.', [
      'Halverwege de studie komt {m} niet meer opdagen en doet niet meer mee.',
      '{v} haakt na enkele weken volledig af uit het onderzoekstraject.',
    ]),
    b('bijnemen', 'Bijnemen van andere middelen', 'Op eigen houtje extra producten die kunnen interageren.', 'Er komt iets bij.', [
      '{v} slikt naast haar antidepressivum op eigen initiatief sint-janskruid van de drogist.',
      '{m} voegt zonder overleg een kruidenpreparaat toe aan zijn voorgeschreven behandeling.',
    ]),
  ]),
  familie('ttdeterminant', TT, 'Determinanten van therapietrouw', ['Tot welke groep determinanten van therapietrouw behoort dit?'], [
    b('ziekte', 'Ziektegebonden', 'Aard en voelbaarheid van de ziekte.', 'Veel of weinig symptomen.', [
      'Hoge bloeddruk voel je niet, en daarom wordt de pil snel vergeten.',
      '{m} neemt zijn antibiotica trouw zolang de longontsteking hem ziek maakt.',
    ]),
    b('behandeling', 'Behandelingsgebonden', 'Aantal innames, complexiteit en bijwerkingen.', 'Het schema of het middel zelf.', [
      '{v} moet vier keer per dag iets nemen, soms voor en soms na het eten, en raakt de draad kwijt.',
      '{m} wordt van zijn tabletten zo duizelig dat hij ze vermijdt.',
    ]),
    b('patient', 'Patiëntgebonden', 'Overtuigingen, depressie, sociale steun.', 'Kenmerken van de persoon en diens omgeving.', [
      '{v} is ervan overtuigd dat medicijnen haar lichaam vergiftigen.',
      'Sinds zijn depressie komt {m} nergens meer toe, ook niet tot zijn medicatie.',
      '{v} woont geïsoleerd en niemand helpt haar de pillendoos klaar te zetten.',
    ]),
    b('zorg', 'Hulpverleningsgebonden', 'Alliantie, communicatie, consultduur.', 'Wat de arts of het systeem doet.', [
      'Het consult duurt drie minuten en niemand gaat na of {m} de uitleg begreep.',
      '{v} vertrouwt haar arts niet, die bij elk bezoek gehaast een nieuw voorschrift schrijft.',
    ]),
  ]),
  familie('chronischfen', CHRON, 'Reacties en fenomenen bij chronische ziekte', ['Welk fenomeen wordt beschreven?'], [
    b('ontkenning', 'Ontkenning', 'Een bedreigende realiteit tijdelijk niet toelaten of minimaliseren.', 'Doen alsof het niet zo erg is.', [
      'Na het slechtnieuwsgesprek over uitgezaaide kanker zegt {m} thuis dat hij die kanker wel even klein krijgt.',
      '{v} praat over haar ernstige diagnose alsof het om een voorbijgaand kwaaltje gaat.',
    ]),
    b('parentificatie', 'Parentificatie', 'Een kind neemt een ouderrol op.', 'Rolomkering tussen kind en ouder.', [
      'De twaalfjarige dochter van een vader met MS kookt, doet de was en brengt haar broertje naar school.',
      'Een jongen van tien houdt in de gaten of zijn zieke moeder haar medicatie neemt en troost haar elke avond.',
    ]),
    b('groei', 'Positieve (posttraumatische) groei', 'Positieve veranderingen in relaties, zelfbeeld of levensfilosofie door de beproeving.', 'Ook iets gewonnen.', [
      'Na zijn kankerdiagnose herschikt {m} zijn prioriteiten en zegt hij nu bewuster te leven.',
      '{v} vertelt dat haar ziekte haar vriendschappen heeft verdiept en haar sterker heeft gemaakt.',
    ]),
    b('hulpeloos', 'Aangeleerde hulpeloosheid', 'Na herhaald controleverlies niets meer proberen.', 'Opgeven omdat niets lijkt te helpen.', [
      'Na vele opstoten die niets leken te kunnen tegenhouden, probeert {m} geen enkel advies meer.',
      '{v} laat alles gebeuren: "Wat ik ook doe, het maakt toch niets uit."',
    ]),
    b('burden', 'Burden of care', 'De belasting en verminderde levenskwaliteit van naasten die zorgen.', 'De omgeving lijdt mee.', [
      'De echtgenoot van een zwaar zieke patiënte raakt uitgeput en scoort zelf lager op levenskwaliteit dan zij.',
      'De zorg, de kosten en de herverdeling van taken wegen zwaar op het hele gezin van {m}.',
    ]),
  ]),
  familie('interventie', CHRON, 'Psychologische interventies bij chronische ziekte', ['Welke interventie is dit?'], [
    b('expressief', 'Expressief schrijven', 'Schrijven over gedachten en gevoelens rond wat stresseerde.', 'Niet zakelijk maar doorvoeld schrijven.', [
      '{m} schrijft enkele avonden na elkaar op wat de diagnose met hem doet, zonder het iemand te tonen.',
      'Deelnemers noteren hun diepste gevoelens over een moeilijke periode.',
    ]),
    b('psychoeducatie', 'Psycho-educatie', 'Uitleggen hoe de psyche op de ziekte reageert en dat dat normaal is.', 'Informatie over psychische reacties.', [
      'De verpleegkundige legt uit dat sombere gevoelens na een kankerdiagnose normaal zijn en nog geen depressie betekenen.',
      '{v} krijgt uitleg over welke emotionele golven ze de komende maanden kan verwachten.',
    ]),
    b('psychotherapie', 'Psychotherapie', 'Behandeling met de ambitie verandering teweeg te brengen.', 'Gericht op verandering.', [
      '{m} volgt een gestructureerd traject om vastgeroeste denkpatronen over zijn ziekte te veranderen.',
      '{v} werkt met een therapeut aan een andere manier van omgaan met haar angsten.',
    ]),
    b('lotgenoten', 'Lotgenotencontact', 'Steun en uitwisseling met mensen met dezelfde aandoening.', 'Mensen die hetzelfde meemaken.', [
      '{v} gaat maandelijks naar een zelfhulpgroep voor mensen met haar ziekte.',
      '{m} wisselt ervaringen uit met anderen die ook een stoma hebben.',
    ]),
  ]),
  familie('studiedesign', MB, 'Onderzoeksdesigns', ['Welk onderzoeksdesign is dit?'], [
    b('casecontrol', 'Case-controlstudie', 'Mensen met en zonder de uitkomst worden vergeleken op eerdere factoren.', 'Vertrekt van de uitkomst.', [
      'Men vergelijkt mensen met een eerste infarct met mensen zonder infarct en vraagt naar hun stress en rookgedrag.',
      'Onderzoekers zoeken bij patiënten met longkanker en bij controles na wat ze in het verleden aten.',
    ]),
    b('prospectief', 'Prospectieve (longitudinale) studie', 'Eerst de factor meten, daarna opvolgen wie de uitkomst krijgt.', 'Vooruit in de tijd, minstens twee metingen.', [
      'Bij opname meet men wie depressief is en volgt men vijf jaar wie aan het hart overlijdt.',
      'Aspirant-taxichauffeurs worden gescand bij de start van hun opleiding en opnieuw na vier jaar.',
    ]),
    b('crosssectioneel', 'Cross-sectionele studie', 'Alles op één moment gemeten.', 'Eén meting per persoon.', [
      'Men scant eenmalig de hippocampus van depressieve en niet-depressieve personen.',
      'In één bevraging noteren onderzoekers bij studenten zowel stress als klachten.',
    ]),
    b('rct', 'Gerandomiseerde gecontroleerde studie', 'Toeval verdeelt deelnemers over een interventie en controle.', 'Loting en controlegroep.', [
      'Een computer loot of patiënten het nieuwe middel of een placebo krijgen.',
      'Deelnemers worden willekeurig toegewezen aan spoeling, debridement of een schijnoperatie.',
    ]),
    b('metaanalyse', 'Meta-analyse', 'Resultaten van meerdere studies statistisch samenvoegen.', 'Een studie over studies.', [
      'De auteurs bundelen de cijfers van 63 studies over therapietrouw tot één effectschatting.',
      'Men berekent uit tientallen bestaande onderzoeken samen een globale odds ratio.',
    ]),
  ], { klassieker: 'design' }),
  familie('hartweg', MB, 'Hoe de psyche het hart raakt', ['Welk mechanisme of beeld wordt beschreven?'], [
    b('takotsubo', 'Takotsubo-cardiomyopathie', 'Acute stresscardiomyopathie door een catecholaminestorm, zonder verstopte kransslagader.', 'Infarctbeeld zonder obstructie na hevige emotie.', [
      'Uren na het plotse overlijden van haar man krijgt {v} pijn op de borst; de kransslagaders zijn open maar de hartpunt bolt uit.',
      'Na het zien van een zwaar ongeval zakt {m}s pompfunctie, zonder enige coronaire vernauwing.',
    ]),
    b('infarct', 'Myocardinfarct door een klonter', 'Een kransslagader raakt verstopt, meestal door een klonter op een plaque.', 'Obstructie en ischemie.', [
      'Bij {m} toont het onderzoek een klonter die een vernauwde kransslagader volledig afsluit.',
      '{v}s hartspier achter een verstopte coronair krijgt geen zuurstof meer.',
    ]),
    b('ritme', 'Lage hartritmevariabiliteit met ritmestoornissen', 'Chronische stress maakt het hartritme eentoniger en verhoogt de kans op ritmestoornissen.', 'Minder variatie tussen de slagen.', [
      'Op het ECG van de depressieve infarctpatiënt {m} zijn de RR-intervallen opvallend gelijk.',
      '{v} heeft na haar infarct weinig variatie tussen opeenvolgende slagen, met een verhoogd risico op ritmeproblemen.',
    ]),
    b('athero', 'Atherosclerose door langdurig cortisol', 'Via de HPA-as: vetopstapeling, insulineresistentie en buikvet.', 'Trage opbouw van aderverkalking.', [
      'Jarenlange stress bevordert bij {m} vetafzetting onder het endotheel en insulineresistentie.',
      'Bij {v} gaat langdurig verhoogd cortisol samen met buikvet en toenemende aderverkalking.',
    ]),
  ]),
  familie('stateTrait', MB, 'State en trait', ['Gaat het hier om een state- of een trait-verklaring, of om iets anders?'], [
    b('state', 'State (gevolg van de toestand)', 'De huidige toestand veroorzaakt het verschil en kan weer herstellen.', 'Verandert mee met de toestand.', [
      'Bij herhaalde scans krimpt de hippocampus tijdens de depressie en neemt hij na herstel weer toe.',
      'Onderzoekers besluiten dat langdurig cortisol bij {m} de neuroplasticiteit heeft verminderd.',
    ]),
    b('trait', 'Trait (voorafbestaande kwetsbaarheid)', 'Het kenmerk bestond al en maakt vatbaarder.', 'Was er vóór de ziekte.', [
      'Mensen met een kleinere hippocampus vóór er enige klacht was, ontwikkelen later vaker een depressie.',
      'Het kleinere volume blijkt al aanwezig voor de stressperiode en verklaart de gevoeligheid van {v}.',
    ]),
    b('geenconclusie', 'Niet te beslissen met dit design', 'Een eenmalige meting toont alleen een verschil, geen verandering of oorzaak.', 'Cross-sectioneel.', [
      'Eén scan toont dat depressieve mensen gemiddeld een kleinere hippocampus hebben dan anderen.',
      'In een eenmalige meting hangt het hippocampusvolume van {m}s groep samen met depressie.',
    ]),
  ], { klassieker: 'state-trait', lokazen: [['Toeval, want hersenvolume kan niet veranderen', 'Hersenvolume kan wel degelijk veranderen.']] }),
  familie('pijnsysteem', PIJN, 'Mediaal en lateraal pijnsysteem', ['Welk pijnsysteem draagt dit vooral?'], [
    b('lateraal', 'Lateraal pijnsysteem', 'Via laterale thalamuskernen naar S1/S2: waar, hoe sterk, welk soort.', 'Sensorisch-discriminatief.', [
      '{m} kan precies aanwijzen dat de prik in zijn linkerwijsvinger zit.',
      '{v} beschrijft de pijn als scherp, brandend en van intensiteit zes.',
    ]),
    b('mediaal', 'Mediaal pijnsysteem', 'Via mediale thalamuskernen naar ACC en insula: hoe onaangenaam en wat doen.', 'Affectief-motivationeel.', [
      '{v} vindt de zeurende buikpijn vooral ondraaglijk en wil eraan ontsnappen.',
      '{m} zegt niet goed te weten waar het zit, maar het maakt hem wanhopig.',
    ]),
  ], { lokazen: [['Dalend antinociceptief systeem', 'Dat remt van bovenaf de doorgifte in de dorsale hoorn; het verwerkt de pijn niet.'], ['Autonoom zenuwstelsel', 'Dat regelt organen, niet de beleving of lokalisatie van pijn.']] }),
  familie('bloed', PIJN, 'Ziekterespons en cytokines', ['Welk begrip hoort hierbij?'], [
    b('sickness', 'Sickness behaviour', 'Cluster van moeheid, minder eetlust, slaapstoornis, terugtrekking en meer pijn door cytokines.', 'Het griepgevoel.', [
      'Met een zware infectie ligt {m} lusteloos in bed, eet niet, wil niemand zien en heeft overal pijn.',
      '{v} met een opstoot van haar auto-immuunziekte voelt zich loom, somber en kan zich niet concentreren.',
    ]),
    b('anhedonie', 'Anhedonie', 'Niet meer kunnen genieten.', 'Niets doet nog plezier.', [
      '{v} merkt dat haar lievelingsmuziek haar niets meer doet.',
      'Zelfs het bezoek van zijn kleinkinderen geeft {m} geen plezier meer.',
    ]),
    b('hyperalgesie', 'Hyperalgesie', 'Verhoogde pijngevoeligheid.', 'Dezelfde prikkel doet meer pijn.', [
      'Tijdens de griep doet zelfs een lichte aanraking {m} pijn.',
      '{v} ervaart een gewone bloedafname nu als veel pijnlijker dan anders.',
    ]),
    b('analgesie', 'Stress-analgesie', 'Hoge arousal remt tijdelijk de pijn.', 'Midden in de actie voelt men het niet.', [
      'Een voetballer speelt de finale uit en merkt pas in de kleedkamer dat zijn teen gebroken is.',
      'Op de vlucht voor de brand voelt {v} haar snijwonde niet.',
    ]),
  ]),
  familie('placebocomp', PLAC, 'Componenten van de placebo-respons', ['Welke component verklaart deze verbetering (of vertekening)?'], [
    b('spontaan', 'Spontane verbetering', 'Natuurlijk verloop van de aandoening.', 'De tijd doet het werk.', [
      'Een verkoudheid is na een week over, wat men ook slikte.',
      '{m}s acute lage rugpijn trekt vanzelf weg in enkele weken.',
    ]),
    b('regressie', 'Regressie naar het gemiddelde', 'Wie op een piek instroomt, wordt bij een volgende meting gemiddeld beter gemeten.', 'Statistisch fenomeen bij schommelende klachten.', [
      '{v} meldt zich bij de studie op haar slechtste week van het jaar; de volgende meting valt op een gewone week en lijkt dus beter.',
      'Alleen wie bij screening uitzonderlijk hoog scoorde werd ingesloten, en de groep scoort later gemiddeld lager zonder enige behandeling.',
    ]),
    b('hawthorne', 'Hawthorne-effect', 'Gedrag verandert doordat men geobserveerd wordt.', 'Meten verandert het gedrag.', [
      'Sinds {m} weet dat zijn stappen worden opgevolgd, wandelt hij meer, nog vóór er een behandeling is.',
      'Deelnemers doen hun oefeningen trouwer omdat er een controle in de studie volgt.',
    ]),
    b('interactie', 'Interactievariabelen', 'Aandacht, empathie en contact met de zorgverlener.', 'Niet-specifieke factoren in de relatie.', [
      'De warme, wekelijkse gesprekken met de studiearts doen {v} goed, los van de capsule.',
      '{m} voelt zich beter doordat iemand eindelijk met aandacht naar hem luistert.',
    ]),
    b('context', 'Contextvariabelen', 'De omgeving en het ritueel van de behandeling.', 'Operatiezaal, apparatuur, steriliteit.', [
      'De indrukwekkende operatiezaal en de anesthesie maken op {m} grote indruk.',
      'Het hoogtechnologische toestel in een witte ruimte versterkt het gevoel behandeld te worden.',
    ]),
    b('verwachting', 'Hoop en verwachting (placebo in enge zin)', 'Het brein anticipeert op verbetering.', 'Geloven dat het zal werken.', [
      '{v} is ervan overtuigd het nieuwe wondermiddel te krijgen en voelt zich daardoor al beter.',
      '{m} neemt de capsule vol hoop dat hij in de actieve groep zit.',
    ]),
    b('cointerventie', 'Co-interventie', 'Een andere behandeling die mee verbetering geeft.', 'Iets anders helpt mee.', [
      'Tijdens de studie begint {m} op eigen initiatief ook met kinesitherapie.',
      '{v} neemt naast het studiemiddel elke dag een andere pijnstiller.',
    ]),
    b('ifm', 'Intrinsiek farmacologisch effect', 'Wat het werkzame bestanddeel zelf in het lichaam doet.', 'Het specifieke effect van de stof.', [
      'De stof bindt op haar receptor en verandert de fysiologie, los van wat de patiënt denkt.',
      'Het verschil in daling tussen de actieve en de dubbelblinde placebogroep.',
    ]),
  ], { klassieker: 'placebo' }),
  familie('trialterm', PLAC, 'Begrippen uit klinische studies', ['Welk begrip uit klinisch onderzoek is dit?'], [
    b('enkelblind', 'Enkelblind', 'De patiënt weet niet in welke groep die zit.', 'Alleen de deelnemer is geblindeerd.', [
      '{m} weet niet of hij het middel of de nepcapsule krijgt; zijn onderzoeker weet het wel.',
      'De deelneemsters kennen hun groep niet, de beoordelende arts wel.',
    ]),
    b('dubbelblind', 'Dubbelblind', 'Patiënt en beoordelaar weten het niet.', 'Twee partijen geblindeerd.', [
      'Noch {v} noch de arts die haar scoort weet wie het actieve product krijgt.',
      'De codes liggen bij een apotheker; deelnemers en beoordelaars zien identieke doosjes.',
    ]),
    b('openlabel', 'Open label', 'Iedereen weet wat gegeven wordt.', 'Geen blindering.', [
      '{m} weet dat hij een pil zonder werkzame stof slikt, en de arts weet dat ook.',
      'Op het doosje staat gewoon wat erin zit en iedereen kan het lezen.',
    ]),
    b('consent', 'Informed consent', 'Volledig geïnformeerd en vrijwillig instemmen.', 'Toestemming na uitleg.', [
      'Vóór inclusie krijgt {v} uitleg over doel en risico’s en tekent ze uit vrije wil.',
      '{m} mag na alle informatie vrij kiezen of hij deelneemt.',
    ]),
    b('sham', 'Sham', 'Een schijningreep zonder specifieke werking.', 'Nepprocedure.', [
      'De controlegroep krijgt verdoving en kleine sneetjes, maar er gebeurt niets in het gewricht.',
      'Het toestel wordt aangezet en zoemt, maar geeft geen stroom.',
    ]),
    b('randomisatie', 'Randomisatie', 'Toewijzen door toeval zodat groepen vergelijkbaar zijn.', 'Loten.', [
      'Een computer bepaalt willekeurig in welke arm {m} terechtkomt.',
      'Niet de arts maar het lot beslist wie het nieuwe middel krijgt.',
    ]),
  ]),
  familie('nocebo', PLAC, 'Placebo, nocebo en verwante fenomenen', ['Welk fenomeen is dit?'], [
    b('nocebo', 'Nocebo-effect', 'Negatief effect door negatieve verwachting.', 'Verwacht ongemak dat echt optreedt.', [
      'In de placebogroep wordt {v} misselijk nadat ze las dat misselijkheid een mogelijke bijwerking is.',
      '{m} krijgt jeuk nadat de arts nadrukkelijk waarschuwde dat de zalf kan irriteren, al zit er niets actiefs in.',
    ]),
    b('analgesie', 'Placebo-analgesie', 'Pijnvermindering door verwachting, o.a. via endogene opioïden.', 'Minder pijn door een middel zonder werkzame stof.', [
      'Na een capsule met zetmeel, gegeven als sterke pijnstiller, zakt {m}s pijnscore van 7 naar 4.',
      '{v} met pijn door een wervelmetastase voelt verlichting na een neppil.',
    ]),
    b('conditionering', 'Geconditioneerde placeborespons', 'Een signaal dat vaak met het middel samenging, wekt later alleen al het effect op.', 'Geleerd door herhaalde koppeling.', [
      'Na herhaaldelijk een speciaal smaakdrankje samen met een immunosuppressor geeft het drankje alleen al meetbare immunosuppressie.',
      'Na weken pijnstiller uit hetzelfde blauwe flesje geeft het flesje met suikerwater ook verlichting.',
    ]),
    b('msi', 'Mass sociogenic illness', 'Een groep wordt echt ziek door verwachting en onderlinge communicatie.', 'Besmetting via ongerustheid.', [
      'Nadat één leerling flauwvalt en er over vergiftiging gefluisterd wordt, krijgen tientallen anderen buikpijn en braken, zonder aantoonbare stof.',
      'Na media-aandacht melden zich overal mensen die ziek werden van een drank waarin niets gevonden wordt.',
    ]),
  ]),
  familie('techniek', COMM, 'Gesprekstechnieken', ['Welke gesprekstechniek gebruikt de arts hier?'], [
    b('stilte', 'Aandachtige stilte', 'Zwijgen met oogcontact en knikken om uit te nodigen.', 'Niets zeggen, wel aanmoedigen.', [
      'Na haar zin kijkt dokter {v} de patiënt aan, knikt en wacht rustig.',
      '{m} laat een pauze vallen en blijft de patiënt vriendelijk aankijken.',
    ]),
    b('echo', 'Aanmoedigende echo', 'Een woord of zinsdeel herhalen waarover men meer wil horen.', 'Letterlijk herhalen.', [
      'Patiënt: "’s Nachts is het benauwend." Arts: "Benauwend?"',
      'Patiënt: "Sinds dat telefoontje slaap ik niet." Arts: "Dat telefoontje…"',
    ]),
    b('parafrase', 'Aanmoedigende parafrase', 'In eigen woorden teruggeven en nagaan of het klopt.', '"Begrijp ik goed dat…?"', [
      '"Als ik het goed begrijp, begint de pijn vooral na zware maaltijden?"',
      '"U bedoelt dus dat u de trap nu in twee keer moet doen, klopt dat?"',
    ]),
    b('gevoel', 'Reflectie van gevoel', 'Het vermoedelijke gevoel benoemen.', 'Een emotie teruggeven.', [
      '"Ik hoor dat dit u erg bang maakt."',
      '"U lijkt vooral teleurgesteld dat het niet sneller gaat."',
    ]),
    b('empathie', 'Empathische uiting', 'Tonen dat men zich inleeft.', 'Laten weten dat je meeleeft.', [
      '"Dat moet bijzonder zwaar zijn, met twee kleine kinderen thuis; ik kan me voorstellen hoeveel dat vraagt."',
      '"Het lijkt me heel vervelend om zo lang in onzekerheid te zitten."',
    ]),
    b('waardering', 'Waardering uitdrukken', 'Bedanken of de inzet erkennen, vaak als afsluiting van het gesprek over gevoelens.', 'Een compliment of dankwoord.', [
      '"Dank u dat u me dit wilde vertellen."',
      '"Ik vind het sterk dat u toch bent gekomen."',
    ]),
    b('samenvatting', 'Samenvatten', 'De hoofdpunten van een stuk gesprek bundelen.', 'Meerdere elementen op een rij.', [
      '"Even op een rij: drie weken hoest, vooral ’s nachts, u vreest voor uw longen en kan niet meer sporten."',
      '"Samengevat hebben we de hoofdpijn, uw zorg over een tumor en de last op het werk besproken."',
    ]),
  ]),
  familie('vraagtype', COMM, 'Soorten vragen', ['Wat voor vraag stelt de arts?'], [
    b('open', 'Open vraag', 'Laat de patiënt vrij antwoorden.', 'Ruim antwoordgebied.', [
      '"Hoe ervaart u die hoofdpijn?"',
      '"Wat houdt u het meest bezig?"',
    ]),
    b('gesloten', 'Gesloten vraag', 'Vraagt een ja/nee of beperkt antwoord.', 'Specifiek en beperkt.', [
      '"Hebt u koorts gehad?"',
      '"Is de pijn erger na het eten, ja of nee?"',
    ]),
    b('suggestief', 'Suggestieve vraag', 'Duwt het antwoord in een richting.', 'Het gewenste antwoord zit in de vraag.', [
      '"U hebt uw pillen toch elke dag genomen, hè?"',
      '"U rookt ondertussen toch niet meer, neem ik aan?"',
    ]),
    b('dubbel', 'Dubbele vraag', 'Meerdere vragen in één.', 'Twee of meer zaken tegelijk gevraagd.', [
      '"Hebt u pijn bij het plassen en hoe slaapt u en neemt u nog iets in?"',
      '"Sinds wanneer hoest u, is er bloed bij en hoe gaat het op het werk?"',
    ]),
  ]),
  familie('uitkomstniveau', COMM, 'Proximale, intermediaire en distale uitkomsten', ['Op welk niveau van uitkomsten van goede communicatie zit dit?'], [
    b('proximaal', 'Proximale uitkomst', 'Direct: begrip, tevredenheid, vertrouwen, minder angst.', 'Meteen na het gesprek.', [
      '{v} begrijpt na het consult beter wat er aan de hand is.',
      '{m} verlaat de praktijk tevreden en vol vertrouwen.',
    ]),
    b('intermediair', 'Intermediaire uitkomst', 'Therapietrouw, zelfmanagement, betere diagnose.', 'Wat de patiënt daarna doet.', [
      '{m} neemt zijn medicatie nu trouwer.',
      '{v} past haar insuline zelf correct aan.',
    ]),
    b('distaal', 'Distale uitkomst', 'Gezondheidsresultaten: symptomen, functioneren, bloeddruk, pijn.', 'Het uiteindelijke gezondheidseffect.', [
      '{v}s bloeddruk is na enkele maanden gedaald.',
      '{m} kan door betere pijncontrole weer tuinieren.',
    ]),
  ], { klassieker: 'pid', lokazen: [['Procesmaat', 'Die zegt of iets werd uitgevoerd, niet wat het opleverde.']] }),
  familie('situatie', SIT, 'Aanpak in specifieke situaties', ['Welke patiëntsituatie vraagt precies deze aanpak?', 'Bij welke situatie past deze aanpak het best?'], [
    b('kwaad', 'Gesprek met een kwade patiënt', 'Kwaadheid erkennen, benoemen, de bron exploreren, empathiseren; niet sussen of negeren.', 'Eerst de boosheid aanpakken.', [
      'De arts zegt: "Ik zie dat u woedend bent; vertel me wat er misliep," en biedt excuses aan voor het lange wachten.',
      'In plaats van te sussen benoemt dokter {v} de boosheid en zoekt ze waar die vandaan komt.',
    ]),
    b('angstig', 'Gesprek met een angstige patiënt', 'Angst erkennen, nauwkeurige informatie, betrekken bij de planning, veiligheid.', 'Controle en informatie geven.', [
      'Dokter {m} legt stap voor stap precies uit wat er zal gebeuren, welke voorzorgen er zijn en laat de patiënt mee kiezen.',
      'De arts spreekt rustig, geeft nauwkeurige informatie over de ingreep en spreekt een stopsignaal af.',
    ]),
    b('crisis', 'Gesprek met een patiënt in crisis', 'Rust, privacy, doseren, structureren en overnemen; voorlopig geen informatie of beslissingen.', 'Niet nu informeren, wel houvast.', [
      'De arts brengt de overstuur snikkende patiënte naar een rustige ruimte, belt haar broer, regelt praktische zaken en stelt alle beslissingen uit.',
      'Dokter {v} vraagt niet door op de gevoelens, richt zich op eenvoudige feiten en neemt tijdelijk de regie over.',
    ]),
    b('slecht', 'Slechtnieuwsgesprek', 'Voorbereiden, nagaan wat men weet en wil weten, duidelijk meedelen, emotie opvangen, plan en vervolg.', 'Een zware diagnose meedelen.', [
      'De arts zorgt voor een stille ruimte, vraagt wat de patiënt al vermoedt en deelt dan helder de uitslag mee.',
      'Nadat de kernboodschap gezegd is, zwijgt dokter {m}, vangt de reactie op en plant snel een tweede gesprek.',
    ]),
  ], { klassieker: 'situaties' }),
]

export const VRAGEN: Kort[] = [
  ['h10-01', G3, 'Wat zijn de drie G’s van de psychologie?', 'Gedrag, gedachten en gevoelens', 'Psychologie in de enge zin = alles behalve gedrag.', 'Genen, groei en gezondheid', 'Niet de drie G’s.', 'Gevolg, gevoel en gewenst gedrag', 'Dat lijkt op het feedbackmodel.', 'Geheugen, gewaarwording en groep', 'Niet de drie G’s.'],
  ['h10-02', G3, 'Wat bedoelt de prof met invloeden van de psyche "in de enge zin"?', 'Wat we denken en voelen, zonder het gedrag', 'Dat gedrag invloed heeft is vanzelfsprekend.', 'Alleen ons gedrag', 'Dat is net uitgesloten.', 'Alleen psychiatrische ziekten', 'Te eng.', 'Alle biopsychosociale factoren', 'Te ruim.'],
  ['h10-03', G3, 'Wat kan volgens de prof NIET de uitlokkende factor van een delier zijn?', 'Alleen psychische stress', 'Een delier heeft per definitie een lichamelijke ontregeling als oorzaak.', 'Een infectie', 'Klassieke uitlokker.', 'Een operatie', 'Klassieke uitlokker.', 'Een geneesmiddel', 'Klassieke uitlokker.', { type: 'niet', klassieker: 'delier' }],
  ['h10-04', G3, 'Wat zegt het balansmodel?', 'Evenwicht hangt af van de verhouding tussen belasting en draagkracht (of kwetsbaarheid).', 'Bij grote kwetsbaarheid volstaat een kleine belasting.', 'Alleen de grootte van de belasting bepaalt of iemand ziek wordt.', 'Ook de draagkracht telt.', 'Alleen genen bepalen kwetsbaarheid.', 'Ook vroege ervaringen en omgeving.', 'Weerbare mensen kunnen nooit uit evenwicht raken.', 'Bij zeer grote belasting wel.', { klassieker: 'balans' }],
  ['h10-05', G3, 'Hoe verhouden vroegkinderlijke traumatische ervaringen zich tot het balansmodel?', 'Op het moment zelf zijn ze belasting, later een kwetsbaarheidsfactor.', 'Beide kanten van de balans.', 'Ze zijn alleen een beschermende factor.', 'Nee.', 'Ze hebben na de kindertijd geen invloed meer.', 'Wel degelijk.', 'Ze zijn enkel een uitlokkende factor van delier.', 'Niet zo.'],
  ['h10-06', G3, 'Wat is het verschil tussen herstel (recovery) en genezing?', 'Herstel is weer een betekenisvol leven opbouwen, ook als symptomen blijven.', 'Genezing is niet vereist.', 'Herstel betekent dat alle symptomen verdwenen zijn.', 'Dat is genezing.', 'Herstel is enkel een betere bloedwaarde.', 'Te biologisch.', 'Herstel is hetzelfde als therapietrouw.', 'Nee.', { klassieker: 'herstel' }],
  ['h10-07', TT, 'Wat is de definitie van therapietrouw?', 'De mate waarin het gedrag van de patiënt overeenkomt met de samen gemaakte afspraken', 'Niet: wat de dokter oplegt.', 'De mate waarin de patiënt gehoorzaamt aan de dokter', 'Verouderde compliance-gedachte.', 'Het aantal consultaties per jaar', 'Niet de definitie.', 'De tevredenheid van de patiënt', 'Niet de definitie.'],
  ['h10-08', TT, 'Wat is volgens de les de regel op vlak van therapietrouw?', 'Partiële therapietrouw is de regel, volledige de uitzondering', 'Ga er niet van uit dat de patiënt doet wat afgesproken is.', 'Bijna iedereen is volledig therapietrouw', 'Integendeel.', 'Bijna niemand neemt ooit iets', 'Overdreven.', 'Therapietrouw is alleen bij psychiatrie een probleem', 'Overal.'],
  ['h10-09', TT, 'Welke uitspraak over dose-frequency en dose-interval compliance is FOUT?', 'Dose-frequency compliance is de strengste van de twee.', 'Dose-interval is strenger, want ook het tijdstip telt.', 'Dose-frequency telt het aantal genomen doses.', 'Klopt.', 'Dose-interval telt alleen doses op het juiste moment.', 'Klopt.', 'Dezelfde inname kan 90% en 50% opleveren.', 'Klopt.', { type: 'niet', klassieker: 'therapietrouw' }],
  ['h10-10', TT, 'Wat is de meest nauwkeurige van deze meetmethodes voor het dagelijkse innamepatroon?', 'MEMS', 'Registreert elke opening, al is openen niet innemen.', 'De patiënt ernaar vragen', 'Vertekend door geheugen en wenselijkheid.', 'Een dagboek', 'Kan vergeten of achteraf ingevuld worden.', 'Eenmalig pillen tellen', 'Zegt niets over tijdstippen.'],
  ['h10-11', TT, 'Hoeveel patiënten hebben na een jaar nog een goede therapietrouw in de getoonde "survivalcurve"?', 'Ongeveer 20%', 'De curve gaat niet over sterfte.', 'Ongeveer 80%', 'Veel te hoog.', 'Ongeveer 60%', 'Te hoog.', 'Ongeveer 95%', 'Te hoog.'],
  ['h10-12', TT, 'In DiMatteo’s meta-analyse is de OR voor een goed resultaat bij therapietrouw 2,88 (95%-BI 2,23–3,73). Wat besluit je?', 'Therapietrouwe patiënten hebben bijna drie keer hogere odds op een goed resultaat, statistisch significant.', '1 ligt niet in het interval.', 'Het resultaat is niet significant omdat het interval breed is.', '1 ligt er niet in.', 'Therapietrouw verlaagt de kans op een goed resultaat.', 'OR > 1.', '2,88% van de patiënten heeft een goed resultaat.', 'Een OR is geen percentage.', { type: 'onderzoek', klassieker: 'or' }],
  ['h10-13', TT, 'Welke factor voorspelt een HOGERE therapietrouw?', 'Sterke overtuiging dat de behandeling noodzakelijk is', 'Necessity beliefs.', 'Sterke overtuiging dat de medicatie schadelijk is', 'Harmfulness beliefs verlagen ze.', 'Depressie', 'Verlaagt ze sterk.', 'Veel innames per dag', 'Verlaagt ze.', { klassieker: 'necessity' }],
  ['h10-14', TT, 'Bij welke aandoening verwacht je zonder extra aandacht de laagste therapietrouw?', 'Hypertensie zonder klachten', 'Weinig symptomen geeft weinig prikkel.', 'Een acute longontsteking met hoge koorts', 'Veel symptomen, betere trouw.', 'Een pijnlijke blaasontsteking', 'Voelbare klachten.', 'Een acute migraineaanval', 'De pijn spoort aan.'],
  ['h10-15', TT, 'Welke vraag over therapietrouw is het best geformuleerd?', '"Veel mensen vinden het lastig om er elke dag aan te denken. Hoe liep dat bij u?"', 'Open en drempelverlagend.', '"U hebt toch netjes alles genomen?"', 'Suggestief.', '"U bent toch niet weer gestopt, hoop ik?"', 'Oordelend.', '"Neemt u ze, ja of nee, en hoe is uw bloeddruk en slaap?"', 'Gesloten en dubbel.', { klassieker: 'vraag-trouw' }],
  ['h10-16', TT, 'Waarvoor staat ICE?', 'Ideas, Concerns, Expectations', 'De opvattingen, zorgen en verwachtingen van de patiënt.', 'Information, Compliance, Education', 'Niet de afkorting.', 'Illness, Cause, Effect', 'Niet de afkorting.', 'Intention, Control, Efficacy', 'Niet de afkorting.', { klassieker: 'ice' }],
  ['h10-17', CHRON, 'Wanneer is ontkenning na slecht nieuws problematisch?', 'Wanneer ze lang aanhoudt en behandelstappen en therapietrouw blokkeert', 'Kortdurend doseert ze de boodschap en helpt ze.', 'Altijd, ook de eerste uren', 'Kortdurend kan ze helpen.', 'Nooit, ze beschermt altijd', 'Langdurig niet.', 'Alleen als de patiënt ook kwaad is', 'Niet het criterium.', { klassieker: 'ontkenning' }],
  ['h10-18', CHRON, 'Welke uitspraak over positieve groei bij chronische ziekte klopt?', 'Een grote meerderheid rapporteert naast het negatieve ook positieve veranderingen.', '60 tot 90%, vooral onderzocht bij hiv en kanker.', 'Slechts ongeveer één op vier ervaart ooit iets positiefs.', 'Het is veel meer.', 'Ze komt alleen voor na genezing.', 'Ook zonder genezing.', 'Wie groei ervaart, voelt zich slechter.', 'Omgekeerd.', { klassieker: 'groei' }],
  ['h10-19', CHRON, 'Twee mensen hebben fysiologisch dezelfde milde astma; de ene werkt voltijds, de andere zit jaren thuis. Wat verklaart dit vooral volgens de les?', 'Hun verschillende ziekterepresentaties', 'Psychologische factoren, geen verschil in ziekte.', 'Een groot verschil in longfunctie', 'Die was vergelijkbaar.', 'Alleen een verschil in leeftijd', 'Niet het punt.', 'Toeval zonder enige psychologische rol', 'Net wel psychologisch.', { klassieker: 'astma-opvattingen' }],
  ['h10-20', CHRON, 'Wat is het effect van expressief schrijven vergeleken met zakelijk beschrijven?', 'Gunstig voor welzijn, gezondheid en slaap, ook zonder dat iemand het leest', 'Door verwerking, een verhaal en controlegevoel.', 'Alleen gunstig als een therapeut het leest', 'Niet nodig.', 'Schadelijk omdat men gevoelens oprakelt', 'Netto gunstig.', 'Geen enkel effect', 'Er is een effect.', { type: 'onderzoek' }],
  ['h10-21', CHRON, 'Wat bedoelt de prof met een "familiereflex"?', 'Actief oog hebben voor partner en kinderen van de patiënt en hulp inschakelen', 'Bv. vragen: lukt het voor u nog?', 'Altijd eerst de familie informeren in plaats van de patiënt', 'Niet de bedoeling.', 'Familieleden uit de consultatiekamer houden', 'Integendeel.', 'Erfelijke aandoeningen opsporen bij de familie', 'Niet bedoeld.'],
  ['h10-22', MB, 'Wat toonde INTERHEART als eerste overtuigend aan?', 'Psychosociale stress is een (deels) onafhankelijke risicofactor voor een infarct.', 'Los van roken, voeding en beweging.', 'Stress werkt uitsluitend via ongezond gedrag.', 'Dat dacht men ervoor.', 'Alcohol is de sterkste risicofactor.', 'Alcohol was niet significant.', 'Stress veroorzaakt kanker.', 'Daarover ging de studie niet.', { type: 'onderzoek', klassieker: 'interheart' }],
  ['h10-23', MB, 'Welk design had INTERHEART?', 'Case-control', 'Meer dan 15.000 eerste infarcten tegenover controles.', 'Gerandomiseerd experiment', 'Stress wordt niet gerandomiseerd.', 'Prospectief cohort met jaarlijkse metingen', 'Het was case-control.', 'Meta-analyse', 'Eén grote studie.', { type: 'onderzoek', klassieker: 'interheart' }],
  ['h10-24', MB, 'In INTERHEART heeft alcohol een OR van 0,91 met een interval dat 1 snijdt. Wat mag je besluiten?', 'Hier geen significant effect; je mag niet besluiten dat alcohol veilig is.', 'Het BI bevat de nulwaarde.', 'Alcohol beschermt significant tegen een infarct.', 'Niet significant.', 'Alcohol verdubbelt het risico.', 'OR 0,91.', 'Alcohol is bewezen onschadelijk voor het hart.', 'Afwezigheid van bewijs is geen bewijs.', { type: 'onderzoek', klassieker: 'interheart' }],
  ['h10-25', MB, 'Waarom corrigeert men in een studie over stress en hartinfarct (zoals INTERHEART) voor roken, beweging en gewicht?', 'Om het rechtstreekse effect van stress te scheiden van de effecten via gedrag', 'Zo pelt men de indirecte weg af.', 'Om de odds ratio zo groot mogelijk te maken', 'Corrigeren verkleint hem vaak.', 'Om de studie gerandomiseerd te maken', 'Statistische correctie is geen randomisatie.', 'Om causaliteit definitief te bewijzen', 'Dat kan een observationele studie niet alleen.', { type: 'onderzoek', klassieker: 'adjusted' }],
  ['h10-26', MB, 'Wat toonde Frasure-Smith bij patiënten na een hartinfarct?', 'Depressie na het infarct gaat samen met meer cardiale sterfte, ook na correctie.', 'OR 3,66 (1,68–7,99).', 'Depressie verhoogt alleen het suïcidecijfer.', 'Het ging om cardiale sterfte.', 'Depressie beschermt tegen een tweede infarct.', 'Omgekeerd.', 'Er is geen verband na correctie voor ernst.', 'Het verband bleef.', { type: 'onderzoek', klassieker: 'frasure' }],
  ['h10-27', MB, 'Welke bewering over psychologische factoren (in enge zin) en kanker klopt?', 'Er is geen robuust direct effect op ontstaan en verloop; wel op pijn, vermoeidheid en levenskwaliteit.', 'En indirect via gedrag.', 'Stress veroorzaakt rechtstreeks kanker.', 'Geen robuuste bevinding.', 'Een type C-persoonlijkheid is een bewezen oorzaak.', 'Niet bewezen.', 'De psyche speelt bij kanker nergens een rol.', 'Wel bij beleving en gedrag.', { klassieker: 'kanker' }],
  ['h10-28', MB, 'Wat gebeurt er bij takotsubo-cardiomyopathie?', 'Een catecholaminestorm verzwakt de hartspier zonder verstopte kransslagader.', 'Meestal omkeerbaar.', 'Een klonter sluit een coronair af door cortisol.', 'Er is geen obstructie.', 'De hartspier verdikt door jarenlange hypertensie.', 'Ander ziektebeeld.', 'Een auto-immuunreactie vernielt de hartkleppen.', 'Niet aan de orde.', { klassieker: 'takotsubo' }],
  ['h10-29', MB, 'Welke bewering over hippocampusatrofie en depressie is juist?', 'Er is zowel een state- als een trait-component.', 'Deels reversibel, en een kleine hippocampus maakt kwetsbaarder.', 'Een kleine hippocampus op de scan stelt de diagnose depressie.', 'Grote overlap, niet diagnostisch.', 'Het verschil is altijd volledig blijvend.', 'Deels herstel mogelijk.', 'Cross-sectioneel onderzoek bewijst de oorzaak.', 'Dat kan niet.', { klassieker: 'state-trait' }],
  ['h10-30', MB, 'Via welke stoffen draagt langdurig cortisol bij tot een kleinere hippocampus?', 'Daling van neurotrofe factoren zoals BDNF', 'Minder neogenese, vertakking en connectiviteit.', 'Stijging van BDNF en NGF', 'Omgekeerd.', 'Daling van histamine', 'Niet aan de orde.', 'Stijging van endogene opioïden', 'Niet het mechanisme.', { klassieker: 'bdnf' }],
  ['h10-31', MB, 'Wat is FOUT over de hongerwinter en fetale programmering?', 'De kinderen hadden als volwassene vooral meer ondergewicht.', 'Ze hadden net meer obesitas, diabetes type 2 en hart- en vaatziekten.', 'Er werd vergeleken met broers en zussen.', 'Klopt.', 'Er werden epigenetische verschillen gevonden, o.a. in methylering van IGF2.', 'Klopt.', 'De mismatch tussen schaarste en latere overvloed speelt mee.', 'Klopt.', { type: 'niet', klassieker: 'hongerwinter' }],
  ['h10-32', MB, 'Welke periode is volgens de les gevoelig voor fetale programmering door stress?', 'Midden tot einde van de zwangerschap', 'En deels te compenseren na de geboorte.', 'Uitsluitend de eerste drie maanden', 'Niet zo.', 'Alleen de bevalling zelf', 'Niet zo.', 'Pas vanaf de lagere school', 'Dat is niet prenataal.', { klassieker: 'hongerwinter' }],
  ['h10-33', MB, 'Welk mechanisme kan NIET gezien worden als confounder bij het effect van prenatale stress, maar als een direct mechanisme?', 'Cortisol dat door de placenta de foetus bereikt', 'Dat is net het directe pad.', 'Genen die moeder en kind delen', 'Confounder.', 'Stress waarin het kind na de geboorte opgroeit', 'Confounder.', 'Roken van de gestresseerde moeder', 'Gedrag: indirect.'],
  ['h10-34', MB, 'Wat is de beste verklaring dat een geur later alleen al histaminevrijstelling kan uitlokken?', 'Klassieke conditionering', 'Samen met psychoneuro-immunologie en nocebo.', 'Operante bekrachtiging', 'Het gaat om een associatie van prikkels.', 'Habituatie', 'Dat zou de reactie verkleinen.', 'Regressie naar het gemiddelde', 'Statistisch fenomeen.'],
  ['h10-35', PIJN, 'Wat voegt de pijnpoorttheorie toe aan het mechanistische pijnmodel?', 'Dalende banen vanuit de hersenen moduleren de doorgifte in de dorsale hoorn.', 'Tweerichtingsverkeer.', 'Pijn loopt enkel van weefsel naar hersenen.', 'Dat is het oude model.', 'Pijn wordt alleen in nociceptoren bepaald.', 'Nee.', 'De hersenen kunnen pijn alleen versterken.', 'Vooral remmen.', { klassieker: 'pijnpoort' }],
  ['h10-36', PIJN, 'Wat gebeurt er in het dorsale-hoornneuron bij chronische maladaptieve stress? Welke bewering is FOUT?', 'Het wordt gehyperpolariseerd.', 'Er is net een relatieve depolarisatie.', 'De dalende antinociceptieve banen zijn minder actief.', 'Klopt.', 'De poort staat meer open.', 'Klopt.', 'De pijngevoeligheid neemt toe.', 'Klopt.', { type: 'niet', klassieker: 'pijnpoort' }],
  ['h10-37', PIJN, 'Welke transmitters gebruiken de dalende antinociceptieve banen?', 'Noradrenaline, serotonine en endogene opioïden', 'Uit locus coeruleus, raphekernen en opioïdsysteem.', 'Dopamine, acetylcholine en GABA', 'Niet het beschreven drietal.', 'Histamine, cortisol en insuline', 'Nee.', 'Glutamaat, TNF-α en IL-6', 'Nee.', { klassieker: 'pijnpoort' }],
  ['h10-38', PIJN, 'Waarom kunnen bepaalde antidepressiva helpen bij chronische pijn, ook zonder depressie?', 'Ze versterken de noradrenerge en serotonerge dalende remming.', 'Zo gaat de poort meer dicht.', 'Ze blokkeren de nociceptoren in de huid.', 'Niet hun werking.', 'Ze verdoven de somatosensorische cortex volledig.', 'Nee.', 'Ze werken alleen als placebo.', 'Er is een neurobiologisch mechanisme.', { klassieker: 'pijnpoort' }],
  ['h10-39', PIJN, 'Waar splitst het pijnsignaal in een lateraal en mediaal systeem?', 'Al in de dorsale hoorn van het ruggenmerg', 'Niet pas in de hersenen.', 'Pas in de somatosensorische cortex', 'Te laat.', 'In de nociceptor in de huid', 'Te vroeg.', 'In de prefrontale cortex', 'Nee.', { klassieker: 'pijnsystemen' }],
  ['h10-40', PIJN, 'Welke bewering over pro-inflammatoire cytokines is FOUT?', 'Ze worden in de hersenen door neuronen aangemaakt.', 'Het zijn de microglia (en perifeer de macrofagen) die ze maken.', 'Ze kunnen de hersenen via de nervus vagus beïnvloeden.', 'Klopt.', 'Voorbeelden zijn TNF-α, IL-1 en IL-6.', 'Klopt.', 'Ze lokken ziektegedrag uit.', 'Klopt.', { type: 'niet', klassieker: 'pics' }],
  ['h10-41', PIJN, 'Hoe verhoudt het ziektegevoel bij chronische stress zich tot dat bij een infectie?', 'Zelfde weg, in mindere mate: een kwantitatief verschil', 'Via pro-inflammatoire cytokines.', 'Een volledig ander mechanisme', 'Dezelfde weg.', 'Bij stress komt het nooit voor', 'Wel.', 'Bij stress is het altijd veel heviger', 'Net minder.', { klassieker: 'pics' }],
  ['h10-42', PIJN, 'Wanneer remt een emotionele toestand pijn het sterkst?', 'Bij hoge arousal, of die nu positief of negatief is', 'Stress-analgesie.', 'Bij negatieve emotie met lage arousal', 'Die versterkt pijn.', 'Alleen bij positieve emotie met lage arousal', 'Weinig effect.', 'Bij elke negatieve emotie', 'Hangt van arousal af.', { type: 'mechanisme', klassieker: 'pijnpoort' }],
  ['h10-43', PIJN, 'Waarin werken acute en chronische stress TEGENGESTELD?', 'Pijngevoeligheid en immuunrespons', 'Acuut minder pijn en betere immuunrespons; chronisch omgekeerd.', 'Hartslag', 'Beide verhogen die.', 'Bloeddruk', 'Beide verhogen die.', 'Hartritmevariabiliteit', 'Beide verlagen die.', { klassieker: 'acuut-chronisch' }],
  ['h10-44', PLAC, 'Wat was de uitkomst van Moseleys studie over artroscopie bij knieartrose?', 'Schijnoperatie, spoeling en debridement gaven vergelijkbare verbetering.', 'De ingreep zelf voegt dus niets toe.', 'Debridement was duidelijk superieur.', 'Geen significant verschil.', 'Niemand verbeterde.', 'Alle groepen verbeterden.', 'De schijngroep ging achteruit.', 'Die ging evenzeer vooruit.', { type: 'onderzoek', klassieker: 'moseley' }],
  ['h10-45', PLAC, 'Wat is de "respons op placebo"?', 'Alle verbetering in de placebogroep: verwachting, relatie, context, tijd, Hawthorne, regressie en co-interventie', 'Het placebo-effect in brede zin.', 'Alleen het effect van hoop en verwachting', 'Dat is de enge zin.', 'Het intrinsieke effect van de stof', 'Dat zit niet in placebo.', 'Alleen de spontane verbetering', 'Eén onderdeel.', { klassieker: 'placebo' }],
  ['h10-46', PLAC, 'Welk gevolg heeft falende blindering (door herkenbare nevenwerkingen) op de schatting?', 'Het effect van het geneesmiddel wordt overschat, het placebo-effect onderschat.', 'Wie niets voelt, verliest hoop.', 'Het geneesmiddeleffect wordt onderschat.', 'Omgekeerd.', 'Er is geen vertekening door randomisatie.', 'Blindering is iets anders dan randomisatie.', 'Alleen de wachtlijstgroep wordt beïnvloed.', 'Het gaat om placebo versus actief.', { type: 'onderzoek', klassieker: 'blindering' }],
  ['h10-47', PLAC, 'De wachtlijstgroep raakt ontgoocheld en klaagt meer. Welk gevolg kan dat hebben?', 'Onderschatting van de spontane verbetering', 'Negatieve emoties vergroten klachten.', 'Overschatting van de spontane verbetering', 'Dat zou door extra co-interventie.', 'Overschatting van het Hawthorne-effect als placebo', 'Niet de kern.', 'Geen enkel gevolg', 'Er is vertekening.', { type: 'onderzoek' }],
  ['h10-48', PLAC, 'Wat pleit ertegen dat placebo-effecten alleen op bewuste verwachting berusten?', 'Open-label placebo werkt en de kleur van de pil speelt mee.', 'Onbewuste, geleerde betekenissen.', 'Dubbelblinde studies zijn onmogelijk.', 'Niet waar.', 'Placebo werkt nooit bij pijn.', 'Net wel.', 'Alleen dure pillen werken.', 'Duur versterkt, maar is geen voorwaarde.', { klassieker: 'openlabel' }],
  ['h10-49', PLAC, 'Een patiënt met onverklaarde pijn knapt op van een infuus met fysiologisch serum dat als pijnstiller werd voorgesteld. Welke conclusie is juist?', 'Dit bewijst niet dat de pijn ingebeeld is, en het misleiden was ethisch fout.', 'Placebo werkt ook bij duidelijk lichamelijke pijn.', 'De pijn is dus psychogeen.', 'Foute conclusie.', 'Dit is een goede diagnostische test.', 'Nee.', 'Misleiding is nodig om placebo te laten werken.', 'Niet nodig.', { klassieker: 'misleiding' }],
  ['h10-50', PLAC, 'Waarop heeft placebo bij kankerpatiënten weinig of geen effect?', 'De groei van de tumor', 'Wel op pijn en welzijn.', 'De kankerpijn', 'Wel effect.', 'Misselijkheid', 'Symptomen zijn beïnvloedbaar.', 'Vermoeidheid', 'Beïnvloedbaar.', { klassieker: 'placebo-kanker' }],
  ['h10-51', PLAC, 'Wat toonde McKay en collega’s over psychiaters en antidepressiva?', 'Welke psychiater men had, verklaarde meer van de uitkomst dan geneesmiddel versus placebo.', '7–9% tegenover 3,4–6%.', 'Het antidepressivum verklaarde veel meer dan de psychiater.', 'Omgekeerd.', 'Psychiaters maakten geen enkel verschil.', 'Ze maakten wel verschil.', 'Placebo werkte bij geen enkele psychiater.', 'Niet de bevinding.', { type: 'onderzoek', klassieker: 'mckay' }],
  ['h10-52', PLAC, 'Welke van deze versterkt het placebo-effect typisch NIET?', 'Zeggen dat de behandeling waarschijnlijk niets doet', 'Dat wekt eerder nocebo.', 'Twee pillen in plaats van één', 'Versterkt.', 'Een duurdere pil', 'Versterkt.', 'Een arts die overtuigd en competent overkomt', 'Versterkt.', { type: 'niet' }],
  ['h10-53', PLAC, 'Welk advies hoort bij de aanbevelingen over placebo en nocebo in de praktijk?', 'Informeer eerlijk over placebo- en nocebo-effecten en bouw een warme vertrouwensrelatie op', 'Zonder te misleiden.', 'Schrijf stiekem placebo voor als de klacht onverklaard is', 'Misleiding wordt afgeraden.', 'Kies invasieve ingrepen om het placebo-effect te vergroten', 'Geen risico’s nemen.', 'Verzwijg alle bijwerkingen', 'Er is informatieplicht.', { klassieker: 'misleiding' }],
  ['h10-54', COMM, 'Welke is een distale uitkomst van goede arts-patiëntcommunicatie?', 'Een lagere bloeddruk', 'Een gezondheidsresultaat.', 'Meer wederzijds begrip', 'Proximaal.', 'Betere therapietrouw', 'Intermediair.', 'Meer vertrouwen', 'Proximaal.', { klassieker: 'pid' }],
  ['h10-55', COMM, 'Hoe ziet de trechterbenadering eruit?', 'Beginnen met open vragen en toewerken naar gerichte gesloten vragen', 'Open-to-closed cone.', 'Beginnen met gesloten vragen en eindigen met open', 'Omgekeerd.', 'Enkel gesloten vragen om tijd te winnen', 'Mist de agenda van de patiënt.', 'Meerdere vragen tegelijk stellen', 'Dubbele vragen vermijden.', { type: 'volgorde', klassieker: 'trechter' }],
  ['h10-56', COMM, 'Waarvoor staat de F in SOFTEN?', 'Forward leaning', 'Smile, Open posture, Forward leaning, Touch, Eye contact, Nodding.', 'Feedback', 'Geen onderdeel.', 'Focus', 'Geen onderdeel.', 'Friendly voice', 'Geen onderdeel.'],
  ['h10-57', COMM, 'Wat is de eerste G in het 5G-feedbackmodel?', 'Gedrag: wat je concreet observeerde, zonder interpretatie', 'Daarna gevolg, gevoel, verifiëren en gewenst gedrag.', 'Gevoel: wat het bij je opwekte', 'Komt later.', 'Gewenst gedrag', 'Komt als laatste.', 'Gevolg', 'Tweede stap.', { type: 'volgorde', klassieker: '5g' }],
  ['h10-58', COMM, '"Je was duidelijk niet geïnteresseerd in die patiënt." Wat is volgens het 5G-model het probleem?', 'Dit is een interpretatie; begin met concreet waargenomen gedrag.', 'Bv. "ik zag dat je weinig opkeek van je scherm".', 'Er ontbreekt een cijfer', 'Geen onderdeel.', 'Feedback mag nooit negatief zijn', 'Constructieve kritiek mag.', 'Het is te concreet', 'Het is net niet concreet.'],
  ['h10-59', COMM, 'Wie is volgens de cursus expert in de arts-patiëntrelatie?', 'Beide: de arts van ziekte en behandeling, de patiënt van beleving, lichaam en geschiedenis', 'Een partnerschap.', 'Alleen de arts', 'Paternalistisch.', 'Alleen de patiënt', 'De arts heeft medische kennis.', 'De familie', 'Niet bedoeld.'],
  ['h10-60', MODEL, 'Wat hoort bij de agenda van de patiënt in het twee-agendamodel?', 'Ideeën, bezorgdheden, verwachtingen en gevoelens', 'Het illness framework.', 'Differentiële diagnose', 'Agenda van de arts.', 'Tekens bij klinisch onderzoek', 'Agenda van de arts.', 'Onderliggende pathologie', 'Agenda van de arts.', { klassieker: 'agenda' }],
  ['h10-61', MODEL, 'Wat is het doel van een differentiaaldiagnose volgens de les?', 'Jezelf dwingen andere mogelijkheden te overwegen en zo tunnelvisie vermijden', 'Ook zeldzame oorzaken.', 'De agenda van de patiënt vervangen', 'Ze staan naast elkaar.', 'Zo snel mogelijk één diagnose vastleggen', 'Dat voedt tunnelvisie.', 'De therapietrouw berekenen', 'Niet aan de orde.'],
  ['h10-62', MODEL, 'In welke volgorde verlopen de stadia van Calgary-Cambridge?', 'Openen → informatie inwinnen → lichamelijk onderzoek → uitleg en planning → afsluiten', 'Met doorlopend structuur en relatie.', 'Openen → uitleg → onderzoek → informatie → afsluiten', 'Uitleg komt na het onderzoek.', 'Onderzoek → openen → informatie → afsluiten → uitleg', 'Openen eerst.', 'Informatie → openen → planning → onderzoek → afsluiten', 'Niet de volgorde.', { type: 'volgorde', klassieker: 'calgary' }],
  ['h10-63', MODEL, 'Wat hoort bij het afsluiten van de oriëntatiefase?', 'Samenvatten, verifiëren, vragen of er nog andere punten zijn en de overgang aankondigen', 'Daarna de gerichte anamnese.', 'Meteen een voorschrift geven', 'Veel te vroeg.', 'Het lichamelijk onderzoek afronden', 'Dat volgt later.', 'Het slechte nieuws meedelen', 'Niet de bedoeling.', { klassieker: 'calgary' }],
  ['h10-64', SIT, 'Wat is bij een kwade patiënt contraproductief?', 'Sussen en zeggen dat hij moet kalmeren', 'Ook negeren en zelf kwaad worden.', 'De kwaadheid benoemen', 'Aanbevolen.', 'Naar de bron vragen', 'Aanbevolen.', 'Spijt betuigen', 'Ontmijnt.', { klassieker: 'situaties' }],
  ['h10-65', SIT, 'Wat is het verschil tussen kwaadheid en agressie?', 'Kwaadheid is een emotie, agressie is gedrag.', 'Zo benader je ze anders.', 'Kwaadheid is gedrag, agressie een emotie', 'Omgekeerd.', 'Het zijn synoniemen', 'Niet volgens de les.', 'Agressie is altijd gericht op de arts', 'Niet zo.'],
  ['h10-66', SIT, 'Wat doe je bij een patiënt in acute crisis NIET?', 'Uitgebreid informeren en een behandelbeslissing vragen', 'Informatie en beslissingen worden tijdelijk uitgesteld.', 'Zorgen voor privacy en rust', 'Wel doen.', 'Structureren en zaken overnemen', 'Wel doen.', 'Een naaste erbij roepen', 'Wel doen.', { type: 'niet', klassieker: 'situaties' }],
  ['h10-67', SIT, 'Waarom werkt louter geruststellen onvoldoende bij een angstige patiënt?', 'Hij is hypervigilant en heeft nood aan informatie en controle.', 'Betrek hem bij de planning.', 'Angst is altijd een stoornis die medicatie vraagt', 'Angst is vaak normaal.', 'Geruststelling verergert angst altijd', 'Te stellig.', 'Omdat hij niets wil horen', 'Hij wil juist nauwkeurige informatie.'],
  ['h10-68', SIT, 'Wat is bij een slechtnieuwsgesprek de juiste volgorde?', 'Voorbereiden → nagaan wat de patiënt weet en wil weten → duidelijk meedelen → emotie opvangen → plan en vervolg', 'Eerst afstemmen, dan zeggen.', 'Meedelen → voorbereiden → afsluiten → vragen wat hij weet', 'Verkeerde volgorde.', 'Plan maken → meedelen → perceptie nagaan', 'Het nieuws moet eerst gedeeld zijn.', 'Emotie opvangen → meedelen → voorbereiden', 'Verkeerde volgorde.', { type: 'volgorde', klassieker: 'slechtnieuws' }],
]

export const GROEPEN = [
  groep('h10-complex', G3, 'complexe systemen en modellen', [
    'Complex is niet hetzelfde als ingewikkeld.',
    'In een complex systeem is het geheel meer dan de som van de delen.',
    'Ook goede modellen moeten empirisch getoetst worden.',
    'Medische doelen zijn verschoven naar ook levenskwaliteit, functioneren en herstel.',
  ], [
    ['Complexe systemen zijn lineair en goed voorspelbaar.', 'Ze zijn niet-lineair en stochastisch.'],
    ['Het biopsychosociale model negeert biologische factoren.', 'Het neemt ze mee.'],
    ['Paternalisme is het huidige streefdoel in de besluitvorming.', 'Men streeft naar gedeelde besluitvorming.'],
    ['Een delier is in de regel onomkeerbaar.', 'Het is meestal omkeerbaar.'],
  ]),
  groep('h10-trouw', TT, 'therapietrouw', [
    'Hoe meer innames per dag, hoe meer fouten.',
    'Langere consultaties gaan samen met betere therapietrouw.',
    'Depressie gaat samen met veel meer therapieontrouw.',
    'Een gemeten bloedspiegel kan laag zijn ondanks goede trouw, door verschillen in absorptie en afbraak.',
  ], [
    ['Artsen die voor alles iets voorschrijven, krijgen een betere therapietrouw.', 'Minder voorschrijven hangt samen met betere trouw.'],
    ['Veel symptomen verlagen doorgaans de therapietrouw.', 'Ze verhogen ze.'],
    ['Harmfulness beliefs verhogen de therapietrouw.', 'Ze verlagen ze.'],
    ['Antidepressiva neemt men best extra op slechte dagen.', 'Eén dosis per dag zoals afgesproken.'],
  ], 'therapietrouw'),
  groep('h10-hart', MB, 'psyche en hart- en vaatziekten', [
    'Een positieve appraisal van drukte blijkt beschermend.',
    'Acute hevige stress kan een infarct uitlokken bij vernauwde vaten.',
    'Vijandigheid en weinig sociale steun verhogen ook het cardiovasculaire risico.',
    'Plaatjesactivatie door adrenaline kan klontervorming bevorderen.',
  ], [
    ['Chronische stress verhoogt de hartritmevariabiliteit.', 'Ze verlaagt ze.'],
    ['Psychologische factoren werken op het hart uitsluitend via gedrag.', 'Er zijn ook directe effecten.'],
    ['Takotsubo ontstaat door een verstopte kransslagader.', 'Er is geen obstructie.'],
    ['De stressreactie is evolutionair afgestemd op langdurige psychologische druk.', 'Op korte, fysieke dreiging.'],
  ], 'interheart'),
  groep('h10-pijn', PIJN, 'pijn en de pijnpoort', [
    'Viscerale pijn is moeilijker te lokaliseren en affectief zwaarder gekleurd.',
    'Morfine activeert onder meer de dalende pijnremmende banen.',
    'De corticale pijngebieden overlappen met het limbisch systeem.',
    'Bij sterke dalende activiteit komt de membraanpotentiaal verder van de drempel te liggen.',
  ], [
    ['Een open pijnpoort betekent dat het neuron in de dorsale hoorn gehyperpolariseerd is.', 'Het is relatief gedepolariseerd.'],
    ['Het mediale pijnsysteem bepaalt vooral de precieze plaats van de pijn.', 'Dat doet het laterale.'],
    ['Negatieve emoties met lage arousal remmen pijn.', 'Ze faciliteren pijn.'],
    ['Pijnintensiteit is rechtstreeks evenredig met de weefselschade.', 'Er is modulatie.'],
    ['De dalende banen beïnvloeden alleen het mediale systeem, niet het laterale.', 'Beide.'],
  ], 'pijnpoort'),
  groep('h10-placebo', PLAC, 'placebo-effecten', [
    'Placebo-effecten komen ook voor bij Parkinson en inflammatoire darmziekten.',
    'Bij placebo-analgesie komen endogene opioïden vrij.',
    'Ook in de placebogroep melden mensen bijwerkingen.',
    'Om ethische redenen vergelijkt men vaak met een bestaande behandeling.',
    'Regressie naar het gemiddelde speelt bij schommelende klachten.',
  ], [
    ['Een placebo-respons toont aan dat de klacht niet echt was.', 'Er gebeurt echt iets fysiologisch.'],
    ['Placebo werkt alleen als de patiënt niet weet dat het een placebo is.', 'Open-label placebo werkt ook.'],
    ['Het Hawthorne-effect is hetzelfde als hoop op genezing.', 'Het gaat om gedrag door observatie.'],
    ['In een dubbelblinde studie weet alleen de patiënt niet wat hij krijgt.', 'Ook de beoordelaar niet.'],
    ['Randomisatie maakt blindering overbodig.', 'Het zijn verschillende maatregelen.'],
  ], 'placebo'),
  groep('h10-comm', COMM, 'arts-patiëntcommunicatie', [
    'Veel informatie die de arts geeft, wordt vergeten.',
    'Training in communicatievaardigheden werkt.',
    'Non-verbale communicatie weegt vaak zwaarder dan de woorden.',
    'Na een empathische opmerking is stilte krachtig.',
    'Een zekere professionele afstand is nodig, naast nabijheid.',
  ], [
    ['Inleven volstaat; je hoeft het de patiënt niet te laten merken.', 'Empathie moet ook geuit worden.'],
    ['Gesloten vragen zetten de agenda van de patiënt centraal.', 'Dat doen open vragen.'],
    ['Goede communicatie heeft geen invloed op lichamelijke parameters.', 'Wel, bv. bloeddruk en pijn.'],
    ['Bij feedback begin je het best met je interpretatie van iemands karakter.', 'Begin met concreet gedrag.'],
  ]),
]
