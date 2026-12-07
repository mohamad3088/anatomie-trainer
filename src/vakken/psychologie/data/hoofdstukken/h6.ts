// H6 Preventie en gezondheidspromotie. Bron: samenvatting H6 (Van Diest, les II.1; enkel dia's).
import { b, familie, groep } from '../helpers'
import type { Kort } from '../../types'

const DET = 'ps6-a-sociale-gedragsdeterminanten-gezondheid'
const PREV = 'ps6-b-gezondheidspromotie-preventie'
const GED = 'ps6-gedrag-verklaren-veranderen'
const PLAN = 'ps6-b3-planmatig-werken'

export const FAMILIES = [
  familie('preventiefase', PREV, 'Primaire, secundaire en tertiaire preventie', ['Over welke vorm van preventie gaat het (naar fase van de ziekte)?', 'Is dit primaire, secundaire, tertiaire preventie of behandeling in de acute fase?'], [
    b('primair', 'Primaire preventie', 'Ziekte voorkomen bij gezonde mensen.', 'Er is nog geen ziekte.', [
      'Een gemeente deelt gratis zonnecrème uit op het strand om huidkanker te voorkomen.',
      'Kinderarts {v} vaccineert gezonde zuigelingen tegen mazelen.',
      'Een school plaatst drinkfonteinen en schrapt frisdrankautomaten om overgewicht te voorkomen.',
    ]),
    b('secundair', 'Secundaire preventie', 'Ziekte vroeg opsporen, vóór er klachten zijn.', 'Screening: zoeken naar wat er al is maar nog niet merkbaar.', [
      'Vrouwen tussen 50 en 69 krijgen een uitnodiging voor een mammografie.',
      'Huisarts {m} meet bij klachtenvrije vijftigers routinematig de bloeddruk om hypertensie vroeg te ontdekken.',
      'Pasgeborenen krijgen een hielprik om stofwisselingsziekten op te sporen.',
    ]),
    b('tertiair', 'Tertiaire preventie', 'Gevolgen en herval beperken bij wie al ziek is.', 'De ziekte bestaat al; erger voorkomen.', [
      '{m} met chronische rugpijn krijgt een wandelprogramma om verdere achteruitgang te beperken.',
      'Na haar infarct volgt {v} hartrevalidatie om een tweede infarct te vermijden.',
      'Een diabetespatiënt krijgt jaarlijks voetcontrole en schoeisel­advies om wonden te voorkomen.',
    ]),
  ], { buren: ['preventiedoelgroep'], klassieker: 'preventie' }),
  familie('preventiedoelgroep', PREV, 'Universele, selectieve en geïndiceerde preventie', ['Welk type preventie is dit, gezien de doelgroep?'], [
    b('universeel', 'Universele preventie', 'Gericht op de hele bevolking.', 'Iedereen, ongeacht risico.', [
      'Een televisiecampagne moedigt alle Vlamingen aan om elke dag 30 minuten te bewegen.',
      '"Start to Run" staat open voor wie maar wil.',
      'Alle leerlingen van het middelbaar krijgen een les over veilig vrijen.',
    ]),
    b('selectief', 'Selectieve preventie', 'Gericht op risicogroepen zonder klachten.', 'Een groep met verhoogd risico, nog zonder symptomen.', [
      'Alleen kinderen van ouders met een alcoholprobleem worden uitgenodigd voor een weerbaarheidsprogramma.',
      'Bouwvakkers, die veel in de zon werken, krijgen een gericht huidkankerprogramma.',
      'Zwangere rooksters onder de 20 krijgen extra begeleiding om herval na de bevalling te voorkomen.',
    ]),
    b('geindiceerd', 'Geïndiceerde preventie', 'Gericht op mensen met eerste signalen of symptomen.', 'Er zijn al beginnende klachten, nog geen volle stoornis.', [
      'Studenten die op een vragenlijst al milde somberheidsklachten melden, mogen aan een groepstraining deelnemen.',
      'Werknemers met beginnende vermoeidheid en slaapklachten krijgen een burn-outpreventietraject.',
      'Jongeren die al enkele keren dronken op spoed belandden maar geen verslaving hebben, worden gericht begeleid.',
    ]),
  ], { buren: ['preventiefase'] }),
  familie('evidentie', PREV, 'Standaarden voor evidentie', ['Welke standaard (Society for Prevention Research) wordt hier getoetst?'], [
    b('efficacy', 'Efficacy (werkzaamheid)', 'Werkt het onder ideale, gecontroleerde omstandigheden?', 'Strak gecontroleerde proef.', [
      'Onderzoekers testen een rookstopcursus in een RCT met speciaal opgeleide begeleiders en strenge selectie van deelnemers.',
      '{v} wil weten of haar slaapprogramma in een gecontroleerd labo-onderzoek iets kán doen.',
    ]),
    b('effectiveness', 'Effectiveness (doeltreffendheid)', 'Werkt het in de echte praktijk?', 'Alledaagse omstandigheden en gewone uitvoerders.', [
      'Men gaat na of dezelfde rookstopcursus ook resultaat geeft wanneer gewone huisartsen ze tussen de consultaties geven.',
      'Een bewegingsprogramma wordt geëvalueerd in doorsnee scholen, met leerkrachten die er weinig tijd voor hebben.',
    ]),
    b('disseminatie', 'Klaar voor disseminatie', 'Verpakbaar, repliceerbaar, haalbaar, betaalbaar en aanvaardbaar.', 'Het gaat over verspreiden.', [
      '{m} maakt van het bewezen programma een handleiding en toolkit zodat andere gemeenten het kunnen overnemen.',
      'Men onderzoekt of de interventie betaalbaar en aanvaardbaar genoeg is om in heel Vlaanderen uit te rollen.',
    ]),
  ], { lokazen: [['Kosteneffectiviteit', 'Dat weegt de opbrengst af tegen de kosten.']] }),
  familie('veranderaanpak', GED, 'Naïeve modellen van gedragsverandering', ['Welk model van gedragsverandering ligt aan deze aanpak ten grondslag?'], [
    b('kab', 'K-A-B-model (volgzaamheidsmodel)', 'Kennis verandert attitude en daarna gedrag.', 'Alleen informatie geven in de verwachting dat gedrag volgt.', [
      'De dienst gezondheid verspreidt een brochure met cijfers over alcohol in de veronderstelling dat wie het weet, minder drinkt.',
      'Arts {v} legt uitvoerig uit hoe cholesterol de vaten aantast en gaat ervan uit dat de patiënt dan vanzelf anders zal eten.',
    ]),
    b('angst', 'Angstinductie', 'Negatieve gevolgen beklemtonen om gedrag te veranderen.', 'Schrik aanjagen.', [
      'Op sigarettenpakjes staan foto’s van aangetaste longen.',
      '{m} toont zijn patiënt beelden van geamputeerde voeten om hem trouwer insuline te laten nemen.',
    ]),
    b('repressie', 'Repressiemodel', 'Ongewenst gedrag bestraffen.', 'Verbod, controle en sanctie.', [
      'De overheid verhoogt de boetes en controles op rijden onder invloed.',
      'Een bedrijf geeft een officiële waarschuwing aan wie op de werkvloer rookt.',
    ]),
    b('nudging', 'Nudging', 'De omgeving zo aanpassen dat de gezonde keuze de makkelijke wordt.', 'Niets verbieden of uitleggen, alleen de keuzeomgeving veranderen.', [
      'In het ziekenhuisrestaurant liggen fruit en water op ooghoogte en frisdrank onderaan achterin.',
      'Voetstappen op de vloer leiden bezoekers naar de trap in plaats van naar de lift.',
      'De kantine serveert standaard groenten bij elk gerecht; frieten moet je apart vragen.',
    ]),
  ], { klassieker: 'nudging' }),
  familie('modellen', GED, 'Sociaal-cognitieve modellen', ['Welk model gebruikt deze redenering vooral?', 'Bij welk verklaringsmodel past dit het best?'], [
    b('tpb', 'Theorie van gepland gedrag', 'Intentie volgt uit attitude, subjectieve norm en waargenomen gedragscontrole.', 'Attitude, norm van belangrijke anderen en controle voorspellen de intentie.', [
      'Een onderzoeker vraagt jongeren wat ze van sporten vinden, wat hun vrienden ervan zouden denken en of ze denken dat het hen zou lukken, om hun voornemen te voorspellen.',
      '{v} wil zich laten testen omdat ze het nuttig vindt, haar gezin het verwacht en ze weet hoe ze een afspraak maakt.',
      'Om te voorspellen of studenten bloed zullen geven, meet men hun houding, de verwachtingen van hun omgeving en hun ervaren controle.',
    ]),
    b('hbm', 'Health Belief Model', 'Waargenomen dreiging, voor- en nadelen van de actie en cues tot actie.', 'Kwetsbaarheid en ernst, baten min barrières, en een aanzet.', [
      '{m} laat zijn prostaat nakijken nadat een collega ziek werd: hij acht zich nu vatbaar, vindt de ziekte ernstig en de voordelen groter dan het ongemak.',
      'Een campagne wil vrouwen doen inzien dat ze risico lopen, dat de ziekte ernstig is, dat screening loont, en stuurt een herinneringsbrief als duwtje.',
    ]),
    b('pmt', 'Protectiemotivatietheorie', 'Beschermingsmotivatie volgt uit dreigingsinschatting en copinginschatting (response efficacy en self-efficacy).', 'Naast de dreiging: werkt het middel en kan ik het?', [
      '{v} weegt af: hoe erg is huidkanker, hoe kwetsbaar ben ik, helpt zonnecrème echt en zal het mij lukken ze telkens te smeren?',
      'Onderzoeker {m} voorspelt de intentie tot condoomgebruik uit ernst, kwetsbaarheid, geloof dat condooms beschermen en geloof dat men ze kan gebruiken.',
    ]),
    b('sct', 'Sociaal-cognitieve theorie (Bandura)', 'Verwachtingen (o.a. self-efficacy), wederzijds determinisme en observationeel leren.', 'Gedrag, persoon en omgeving beïnvloeden elkaar wederzijds.', [
      'Een onderzoeker stelt dat {m}s sporten zijn vriendenkring verandert, die vrienden zijn zelfvertrouwen versterken en dat weer zijn sporten.',
      '{v} leert koken met minder zout door haar zus bezig te zien; haar geloof dat ze het kan groeit, en ze richt haar keuken anders in.',
    ]),
  ]),
  familie('ttm', GED, 'Stadia van gedragsverandering', ['In welk stadium van gedragsverandering (transtheoretisch model) zit deze persoon?'], [
    b('precontemplatie', 'Precontemplatie', 'Geen intentie om te veranderen.', 'Ziet geen probleem of wil niet.', [
      '"Mijn opa rookte tot 95, ik zie geen enkele reden om te stoppen," zegt {m}.',
      '{v} vindt niet dat ze te veel drinkt en wuift de bezorgdheid van haar partner weg.',
    ]),
    b('contemplatie', 'Contemplatie', 'Overweegt verandering, nog zonder concrete plannen.', 'Twijfelt en weegt af.', [
      '"Eigenlijk zou ik moeten stoppen, maar ik weet niet of ik het wil missen," zegt {m}.',
      '{v} denkt de laatste tijd vaak dat meer bewegen goed zou zijn, maar heeft nog niets gepland.',
    ]),
    b('voorbereiding', 'Voorbereiding', 'Neemt zich voor te veranderen en zet concrete stappen.', 'Plannen en eerste stappen, de verandering zelf is nog niet ingezet.', [
      '{v} heeft een stopdatum in haar agenda gezet en nicotinepleisters gekocht.',
      '{m} vraagt de huisarts welke sport voor hem geschikt is en heeft al sportschoenen gekocht, maar is nog niet begonnen.',
    ]),
    b('actie', 'Actie', 'De verandering is ingezet.', 'Het nieuwe gedrag gebeurt nu, nog maar kort.', [
      'Sinds twee weken rookt {m} niet meer.',
      '{v} gaat sinds vorige week drie keer per week wandelen.',
    ]),
    b('behoud', 'Behoud', 'De verandering wordt langdurig volgehouden.', 'Al lang volgehouden; terugval voorkomen.', [
      '{m} rookt al anderhalf jaar niet meer en let erop in moeilijke situaties.',
      '{v} sport al twee jaar wekelijks en heeft er een vaste gewoonte van gemaakt.',
    ]),
  ], { klassieker: 'ttm' }),
  familie('zelfregulatie', GED, 'Zelfregulatie en motivatie', ['Welk begrip is hier van toepassing?'], [
    b('approach', 'Toenaderingsdoel (approach goal)', 'Naar iets positiefs toewerken in plaats van iets te vermijden.', 'Positief geformuleerd: wat je wil bereiken.', [
      '{v} formuleert: "Ik wil elke dag twee stukken fruit eten."',
      '{m} stelt als doel vlot de trap op te kunnen.',
    ]),
    b('avoidance', 'Vermijdingsdoel (avoidance goal)', 'Een doel dat draait om iets niet doen of voorkomen.', 'Negatief geformuleerd.', [
      '"Ik mag niet meer snoepen," neemt {m} zich voor.',
      '{v} wil vooral niet dikker worden.',
    ]),
    b('autonoom', 'Autonome gedragsregulatie', 'Veranderen vanuit eigen waarden en wil.', 'Van binnenuit, duurzamer.', [
      '{v} sport omdat ze zelf fit wil zijn om met haar kleinkinderen te spelen.',
      '{m} eet minder vlees omdat hij dat zelf belangrijk vindt.',
    ]),
    b('gecontroleerd', 'Gecontroleerde gedragsregulatie', 'Veranderen onder druk van buitenaf.', 'Omdat het moet.', [
      '{m} sport alleen omdat zijn vrouw anders blijft zeuren.',
      '{v} volgt de diëtiste enkel om geen preek van de dokter te krijgen.',
    ]),
    b('wilskracht', 'Wilskracht', 'Impulsen weerstaan; vergt inspanning en raakt uitgeput.', 'Weerstand bieden aan een impuls, wat moeite kost.', [
      'Na een lange dag waarin hij zich voortdurend moest inhouden, bezwijkt {m} ’s avonds voor de chips.',
      '{v} bijt op haar tanden om de koekjesdoos dicht te laten.',
    ]),
  ]),
  familie('angstreactie', GED, 'Reacties op een angstboodschap', ['Welke reactie op de boodschap zie je (volgens dreiging × efficacy)?'], [
    b('danger', 'Danger control (beschermend gedrag)', 'Hoge dreiging en hoge efficacy: men pakt het gevaar aan.', 'Voelt zich bedreigd én bekwaam.', [
      '{v} vindt huidkanker een reëel risico, weet dat smeren helpt en dat ze het kan, en smeert voortaan elke ochtend.',
      '{m} schrikt van zijn bloeddruk, gelooft dat wandelen helpt en dat hij het volhoudt, en begint.',
    ]),
    b('fear', 'Fear control (angst beheersen)', 'Hoge dreiging, lage efficacy: ontkenning of verzet tegen de boodschap.', 'Bedreigd maar machteloos: de angst wordt weggeduwd.', [
      '{m} vindt longkanker vreselijk, maar gelooft niet dat hij ooit kan stoppen; hij zet de tv uit en noemt de campagne overdreven.',
      '{v} schrikt hevig van de cijfers, voelt zich machteloos en zegt dat "die onderzoekers toch maar wat beweren".',
    ]),
    b('geen', 'Geen respons', 'Lage dreiging, lage efficacy.', 'De dreiging raakt hen niet en ze zien ook geen weg.', [
      '{v}, 19, vindt osteoporose iets voor anderen, gelooft ook niet dat voeding veel uitmaakt, en doet niets.',
      '{m} acht de ziekte niet relevant voor zichzelf en ziet geen zinvolle actie; de folder belandt ongelezen in de vuilbak.',
    ]),
    b('weinig', 'Wat beschermend gedrag, weinig gemotiveerd', 'Lage dreiging, hoge efficacy.', 'Kan het wel, maar vindt het niet zo nodig.', [
      '{m} weet perfect hoe hij gezond moet koken en kan dat, maar vindt zijn risico klein en doet het slechts af en toe.',
      '{v} acht griep niet erg, vindt vaccineren makkelijk en doeltreffend, en laat zich vooral vaccineren als het toevallig uitkomt.',
    ]),
  ]),
]

export const VRAGEN: Kort[] = [
  ['h6-01', DET, 'Wat is volgens de cursus globaal de belangrijkste sociale determinant van gezondheid?', 'De sociaal-economische ontwikkelingsstatus van een land', 'Armoede, woonomstandigheden en vooral het zorgsysteem.', 'De genetische aanleg van de bevolking', 'Dat is geen sociale determinant.', 'Het klimaat', 'Niet als belangrijkste genoemd.', 'Het aantal artsen met een specialisatie', 'Te eng.'],
  ['h6-02', DET, 'Wat vonden Wilkinson en Pickett over landen heen?', 'Meer inkomensongelijkheid gaat samen met een lagere levensverwachting.', 'Daarom is ongelijkheid tegengaan een belangrijke hefboom.', 'Meer inkomensongelijkheid gaat samen met een hogere levensverwachting.', 'Omgekeerd.', 'Inkomensverdeling doet er niet toe zodra een land rijk is.', 'Ook in rijke landen speelt ongelijkheid.', 'Alleen de gemiddelde rijkdom bepaalt gezondheid.', 'Niet alleen het gemiddelde.'],
  ['h6-03', DET, 'Wat is een DALY?', 'Verloren gezonde levensjaren: jaren verloren door vroege sterfte plus jaren geleefd met beperking', 'DALY = YLL + YLD.', 'Het aantal levensjaren na diagnose', 'Dat is overleving.', 'De sterfte per 100.000 inwoners', 'Dat is een sterftecijfer.', 'De kwaliteit van leven op een schaal van 0 tot 100', 'Dat is niet de definitie.', { type: 'kennis', klassieker: 'daly' }],
  ['h6-04', DET, 'Wat verstaat men onder vermijdbare sterfte?', 'Doodsoorzaken die door preventie of medische zorg theoretisch voorkomen hadden kunnen worden', 'Onder ideale omstandigheden.', 'Alle sterfte vóór de leeftijd van 100', 'Te ruim.', 'Alleen sterfte door verkeersongevallen', 'Te eng.', 'Sterfte door niet te behandelen genetische ziekten', 'Die is net niet vermijdbaar.'],
  ['h6-05', DET, 'Welke factor draagt volgens Schroeder het meest bij tot vroegtijdige sterfte?', 'Gedragspatronen (ongeveer 40%)', 'Gevolgd door genetica (30%), sociale omstandigheden (15%), zorg (10%) en omgeving (5%).', 'Gebrekkige gezondheidszorg', 'Slechts ongeveer 10%.', 'Genetische aanleg', '30%, niet het grootste.', 'Omgevingsfactoren', 'Ongeveer 5%.', { klassieker: 'schroeder' }],
  ['h6-06', DET, 'Welke vier veranderbare risicofactoren delen de grote niet-overdraagbare ziekten volgens de WHO?', 'Tabak, ongezonde voeding, inactiviteit en schadelijk alcoholgebruik', 'Voor hart- en vaatziekten, diabetes, kanker en chronische longziekten.', 'Stress, slaaptekort, tabak en vervuiling', 'Niet het rijtje van de WHO.', 'Genetica, leeftijd, geslacht en inkomen', 'Niet veranderbaar of niet deze lijst.', 'Alcohol, drugs, onveilig vrijen en verkeer', 'Niet het rijtje.'],
  ['h6-07', DET, 'Wat toonde de Alameda-studie?', 'Hoe meer gezonde leefgewoonten, hoe lager de sterfte, in elke leeftijdsgroep', 'Longitudinaal, zeven gedragingen.', 'Alleen niet roken beïnvloedt de sterfte', 'Meerdere gedragingen telden.', 'Leefgewoonten doen er alleen onder de 40 toe', 'Het gold in elke leeftijdsgroep.', 'Meer dan zeven uur slapen verhoogt de sterfte sterk', 'Voldoende slaap was een gezonde gewoonte.', { type: 'onderzoek' }],
  ['h6-08', PREV, 'Wat is het verschil tussen gezondheidsvoorlichting en gezondheidsbevordering?', 'Bevordering = voorlichting plus veranderingen in de omgeving', 'Samen stimuleren ze gezond gedrag en gezonde leefcondities.', 'Voorlichting werkt met sancties, bevordering niet', 'Voorlichting is vrijwillig.', 'Bevordering richt zich enkel op zieken', 'Ze richt zich op de populatie.', 'Er is geen verschil', 'Er is een duidelijk verschil.'],
  ['h6-09', PREV, 'Een maatregel verlaagt de zoutinname van de hele bevolking: er worden veel infarcten vermeden, maar de meeste individuen merken er persoonlijk niets van. Hoe heet dit?', 'De preventieparadox (Rose)', 'Grote winst voor de populatie, weinig en onzeker voor het individu.', 'De hoogrisicobenadering', 'Die richt zich alleen op wie veel risico loopt.', 'Het Hawthorne-effect', 'Dat gaat over geobserveerd worden.', 'Regressie naar het gemiddelde', 'Statistisch fenomeen bij extreme metingen.', { klassieker: 'preventieparadox' }],
  ['h6-10', PREV, 'Welk onderzoek staat het hoogst in de NICE-hiërarchie van evidentie?', 'Een meta-analyse van gerandomiseerde gecontroleerde studies', 'Randomisatie verdeelt storende variabelen gelijk.', 'Een expertcommissie met jarenlange ervaring', 'Dat staat het laagst.', 'Een grote correlationele studie', 'Niet-experimenteel, lager.', 'Een quasi-experiment zonder randomisering', 'Onder RCT’s.', { klassieker: 'evidentie' }],
  ['h6-11', PREV, 'Waarom is randomisatie zo belangrijk in een RCT?', 'Ze verdeelt storende variabelen gelijk over de groepen.', 'Zo is een verschil aan de interventie toe te schrijven.', 'Ze zorgt dat de resultaten altijd veralgemeenbaar zijn.', 'Dat is externe validiteit en niet gegarandeerd.', 'Ze maakt blindering overbodig.', 'Blindering blijft nuttig.', 'Ze zorgt dat iedereen de interventie krijgt.', 'Dat is net niet zo.'],
  ['h6-12', PREV, 'Welke evolutie hoort bij de overgang van ziektepreventie naar gezondheidspromotie?', 'Van een focus op ziekte en risicogroepen naar gezondheid, de algemene bevolking en multisectoraal werken', 'Met lokale participatie en evidence-based werken.', 'Van multidisciplinair naar louter medisch', 'Omgekeerd.', 'Van evidence-based naar ervaringsgericht', 'Omgekeerd.', 'Van veranderingsgericht naar medisch-technisch', 'Omgekeerd.'],
  ['h6-13', GED, 'Wat onderscheidt R-O-leren (Tolman) van S-R-leren?', 'Gedrag is doelgericht om een uitkomst te bekomen; bij S-R ontstaat gewoontegedrag dat niet op de uitkomst let.', 'Intentioneel versus automatisch.', 'Bij R-O wordt niets over de uitkomst geleerd.', 'Dat geldt net voor S-R.', 'S-R is bewust, R-O onbewust.', 'Omgekeerd.', 'R-O geldt alleen bij klassieke conditionering.', 'Het gaat om operant leren.'],
  ['h6-14', GED, 'Wat gebeurt er met gedrag dat een sterke gewoonte geworden is?', 'Het wordt grotendeels ongevoelig voor de oorspronkelijke uitkomst.', 'Daarom is het moeilijk te veranderen via argumenten.', 'Het verdwijnt zodra de uitkomst minder aantrekkelijk wordt.', 'Gewoonten blijven dan net bestaan.', 'Het wordt volledig bewust gestuurd.', 'Het is automatisch.', 'Overtraining maakt het weer intentioneel.', 'Overtraining versnelt de gewoontevorming.'],
  ['h6-15', GED, 'Een campagne toont schokkende beelden over drank in het verkeer. Welk nadeel van angstinductie is volgens de cursus te verwachten?', 'Het effect is kortdurend en bij herhaling treedt gewenning op.', 'Netto niet beter dan positieve boodschappen.', 'Ze heeft nooit enig effect.', 'Er is wel een effect.', 'Ze versterkt altijd de zelfeffectiviteit.', 'Dat gebeurt niet vanzelf.', 'Ze werkt veel beter dan positieve boodschappen.', 'Netto niet beter.'],
  ['h6-16', GED, 'Wat moet bij een boodschap over een ernstig risico zeker toegevoegd worden om fear control te vermijden?', 'Concrete uitleg hoe je het risico kan afwenden, en dat het haalbaar is', 'Hoge efficacy leidt tot danger control.', 'Nog sterkere beelden', 'Meer angst zonder efficacy leidt tot verzet.', 'Meer wetenschappelijke details over de ziekte', 'Niet voldoende.', 'Een sanctie voor wie niet luistert', 'Dat is repressie.', { klassieker: 'angstboodschap' }],
  ['h6-17', GED, 'Wat is typisch voor de risico-inschatting van mensen?', 'Spectaculaire risico’s worden overschat en men is onrealistisch optimistisch over zichzelf.', 'Beschikbare voorbeelden wegen zwaar.', 'Mensen schatten risico’s doorgaans correct in.', 'Er zijn veel vertekeningen.', 'Langetermijngevolgen wegen zwaarder dan onmiddellijke.', 'Omgekeerd.', 'Men denkt meer kans op ziekte te hebben dan anderen.', 'Men denkt net minder.'],
  ['h6-18', GED, 'Wat is volgens de theorie van gepland gedrag de directe voorspeller van gedrag?', 'De gedragsintentie', 'Attitude, norm en controle werken via de intentie.', 'De kennis over het gedrag', 'Dat is het K-A-B-model.', 'De waargenomen ernst van de ziekte', 'Dat hoort bij HBM en PMT.', 'De beloning na het gedrag', 'Dat is operant leren.', { klassieker: 'tpb' }],
  ['h6-19', GED, 'Welke determinant komt NIET aan bod in de theorie van gepland gedrag toegepast op je laten testen bij vermoeden van een besmetting?', 'De positieve gevolgen van je niet laten testen', 'De attitude gaat over de gevolgen van het gedrag zelf (zich laten testen).', 'De negatieve gevolgen van je laten testen', 'Hoort bij de attitude.', 'Wat belangrijke anderen ervan vinden', 'Dat is de subjectieve norm.', 'Of je over de vaardigheden beschikt om je te laten testen', 'Waargenomen gedragscontrole.', { type: 'niet', klassieker: 'tpb' }],
  ['h6-20', GED, 'Wat voegt de theorie van gepland gedrag toe aan het beredeneerd-gedragmodel?', 'De waargenomen gedragscontrole', 'TRA: attitude en subjectieve norm; TPB: ook controle.', 'De waargenomen ernst', 'Hoort bij HBM/PMT.', 'Cues tot actie', 'Hoort bij het HBM.', 'De stadia van verandering', 'Hoort bij het transtheoretisch model.', { klassieker: 'tpb' }],
  ['h6-21', GED, 'Wat is een "cue to action" in het Health Belief Model?', 'Een aanleiding die tot actie aanzet, zoals een campagne, symptoom of zieke kennis', 'Ze vult dreiging en actie-evaluatie aan.', 'Het geloof dat je het kan', 'Dat is self-efficacy.', 'De mening van belangrijke anderen', 'Dat is de subjectieve norm (TPB).', 'De ernst van de ziekte', 'Dat is deel van de dreiging.'],
  ['h6-22', GED, 'Wat is een belangrijke beperking van sociaal-cognitieve modellen?', 'De kloof tussen intentie en gedrag', 'Wie het van plan is, doet het niet altijd; gewoonten en omgeving wegen mee.', 'Ze negeren de intentie volledig.', 'Ze draaien er net om.', 'Ze leggen te veel nadruk op de omgeving.', 'Ze besteden er weinig aandacht aan.', 'Ze zien verandering als te dynamisch.', 'Ze zien ze net statisch.'],
  ['h6-23', GED, 'Welk doel is volgens SMART en de cursus het best geformuleerd?', '"De komende maand wandel ik op maandag, woensdag en vrijdag 30 minuten na het eten."', 'Specifiek, meetbaar, haalbaar, realistisch en in de tijd afgebakend, als toenaderingsdoel.', '"Ik wil gezonder leven."', 'Niet specifiek of meetbaar.', '"Ik mag niet meer zo lui zijn."', 'Vaag vermijdingsdoel.', '"Tegen volgende week loop ik een marathon, vanuit de zetel."', 'Niet haalbaar of realistisch.'],
  ['h6-24', GED, 'Welke volgorde van stadia klopt volgens het transtheoretisch model?', 'Precontemplatie → contemplatie → voorbereiding → actie → behoud', 'Bij terugval keert men terug naar een eerder stadium.', 'Contemplatie → precontemplatie → actie → voorbereiding → behoud', 'Volgorde klopt niet.', 'Precontemplatie → voorbereiding → contemplatie → actie → behoud', 'Contemplatie komt vóór voorbereiding.', 'Voorbereiding → contemplatie → actie → precontemplatie → behoud', 'Volgorde klopt niet.', { type: 'volgorde', klassieker: 'ttm' }],
  ['h6-25', GED, 'Wat helpt iemand volgens het transtheoretisch model vooral van contemplatie naar voorbereiding?', 'Voor- en nadelen afwegen (besluitvorming)', 'Decisional balance.', 'Zware straffen', 'Niet het beschreven proces.', 'Alleen terugvalpreventie', 'Dat speelt later.', 'Niets: dit gebeurt vanzelf door tijd', 'Er zijn processen die helpen.'],
  ['h6-26', PLAN, 'Wat is de eerste stap van het planningsmodel van Kok?', 'De epidemiologische analyse van het gezondheidsprobleem', 'Aard en ernst van het probleem.', 'De keuze van methodieken', 'Dat is stap 4.2.', 'De implementatie', 'Dat is stap 5.', 'De effectevaluatie', 'Die komt bij de evaluatie.', { type: 'volgorde', klassieker: 'kok' }],
  ['h6-27', PLAN, 'Een anti-rookcampagne wordt letterlijk overgenomen uit de VS en mislukt in Vlaanderen. Welke stap is vooral overgeslagen?', 'De analyse van de determinanten bij de eigen doelgroep', 'Determinanten verschillen per doelgroep en context.', 'De epidemiologische vaststelling dat roken schadelijk is', 'Dat staat internationaal vast.', 'De implementatie', 'De campagne werd wel uitgevoerd.', 'Het drukken van het materiaal', 'Geen stap van het model.', { type: 'volgorde', klassieker: 'kok' }],
  ['h6-28', PLAN, 'Welke methodiek past volgens de cursus bij de determinant zelfeffectiviteit?', 'Vaardigheidstraining, bv. met een rollenspel', 'Oefenen verhoogt het geloof dat men het kan.', 'Een quiz', 'Past bij kennis.', 'Appelleren aan angst', 'Past bij risicoperceptie.', 'Een lezing door een expert', 'Past bij kennis.'],
  ['h6-29', PLAN, 'Wat is het verschil tussen proces- en effectevaluatie?', 'Procesevaluatie kijkt naar de uitvoering (ook tussentijds, om bij te sturen); effectevaluatie naar het resultaat.', 'Effecten op determinanten, gedrag en gezondheid.', 'Procesevaluatie meet de sterfte, effectevaluatie de opkomst.', 'Omgekeerd gedacht.', 'Beide gebeuren alleen na afloop.', 'Procesevaluatie kan tijdens de uitvoering.', 'Effectevaluatie is overbodig bij een goed proces.', 'Beide zijn nodig.'],
  ['h6-30', PLAN, 'Wat is een typische valkuil van praktijkgestuurde interventies?', 'Een bestaande interventie kiezen en tevredenheid als bewijs van succes zien', 'Zonder analyse van probleem en determinanten en met het verkeerde evaluatieniveau.', 'Te veel tijd besteden aan de determinanten', 'Dat is net wat ontbreekt.', 'Altijd te veel evidentie gebruiken', 'Niet het probleem.', 'Eerst de epidemiologie bekijken', 'Dat is goede praktijk.'],
]

export const GROEPEN = [
  groep('h6-ses', DET, 'sociale determinanten van gezondheid', [
    'SES is een samengesteld construct van onder meer inkomen, opleiding en woonomstandigheden.',
    'Lager opgeleiden leven in België gemiddeld minder lang in goede gezondheid.',
    'Roken, obesitas en weinig bewegen komen vaker voor bij laagopgeleiden.',
    'In hoge-inkomenslanden sterft men vooral aan chronische, niet-overdraagbare ziekten.',
  ], [
    ['In welvarende landen is sociale ongelijkheid niet meer van belang voor gezondheid.', 'Ze speelt ook lokaal sterk.'],
    ['SES valt samen met het inkomen alleen.', 'Het is een samengesteld construct.'],
    ['Infectieziekten zijn de voornaamste doodsoorzaak in rijke landen.', 'Dat zijn chronische aandoeningen.'],
    ['DALY telt alleen vroegtijdige sterfte.', 'Ze telt ook jaren met een beperking.'],
  ]),
  groep('h6-angst', GED, 'angstaanjagende gezondheidsboodschappen', [
    'Een hoge dreiging met hoge efficacy leidt eerder tot beschermend gedrag.',
    'Hoge dreiging met lage efficacy leidt eerder tot ontkenning of verzet.',
    'Bij herhaling treedt gewenning op.',
    'Positieve boodschappen doen het netto niet slechter.',
  ], [
    ['Hoe meer angst, hoe beter, ongeacht de zelfeffectiviteit.', 'Zonder efficacy dreigt fear control.'],
    ['Angstboodschappen hebben een blijvend effect zonder herhaling.', 'Het effect is kortdurend.'],
    ['Een lage dreiging met lage efficacy geeft sterk verzet.', 'Dan is er eerder geen respons.'],
    ['Rokers stoppen vooral uit angst voor kanker, nauwelijks door sociale druk.', 'Sociale druk weegt volgens de dia zwaarder.'],
  ]),
  groep('h6-modellen', GED, 'verklaringsmodellen voor gezondheidsgedrag', [
    'In het beredeneerd-gedragmodel spelen attitude en subjectieve norm een rol.',
    'De protectiemotivatietheorie onderscheidt een dreigings- en een copinginschatting.',
    'Het Health Belief Model weegt voordelen en barrières van de actie af.',
    'Bandura benadrukt wederzijdse beïnvloeding van gedrag, persoon en omgeving.',
  ], [
    ['Het Health Belief Model gaat vooral over de mening van belangrijke anderen.', 'Dat is de subjectieve norm van de TPB.'],
    ['Response efficacy betekent dat je gelooft dat je zelf het gedrag kan uitvoeren.', 'Dat is self-efficacy; response efficacy = het middel werkt.'],
    ['Het K-A-B-model houdt sterk rekening met gewoonten en emoties.', 'Het ziet gedrag louter als cognitief gestuurd.'],
    ['De TPB gebruikt kwetsbaarheid en ernst als voorspellers.', 'Die horen bij HBM en PMT.'],
  ], 'tpb'),
  groep('h6-kok', PLAN, 'planmatig werken volgens Kok', [
    'Planning en evaluatie horen samen in het model.',
    'Bij de veranderingsdoelen kiest men determinanten die zowel veranderbaar als belangrijk zijn.',
    'Formatieve evaluatie betekent materiaal uittesten en herwerken.',
    'Gezondheidseffecten zijn vaak pas op lange termijn zichtbaar.',
  ], [
    ['De implementatie komt vóór de analyse van het probleem.', 'Eerst de probleemanalyse.'],
    ['Men kiest eerst de techniek en zoekt daarna een probleem.', 'Dat is net de valkuil.'],
    ['Niet-veranderbare determinanten zijn de beste doelen.', 'Men kiest veranderbare.'],
    ['De identificatie van determinanten is de laatste stap van het model.', 'Het is stap 3 van de probleemanalyse.'],
  ], 'kok'),
]
