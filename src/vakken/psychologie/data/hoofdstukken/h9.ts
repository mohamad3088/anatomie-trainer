// H9 Symptoomperceptie. Bron: samenvatting H9 (Van Diest, les II.4; Ayers p. 84–91 en 105–110).
import { b, familie, groep } from '../helpers'
import type { Kort } from '../../types'

const KETEN = 'ps9-a-interoceptie-symptoomperceptie-ziekterepresentatie'
const MOK = 'ps9-b-onverklaarde-klachten'
const PSY = 'ps9-c-psychologische-invloeden-symptoomperceptie'
const CONC = 'ps9-conclusie-recept-voor-onverklaarde'

export const FAMILIES = [
  familie('keten', KETEN, 'Interoceptie, symptoomperceptie en ziekterepresentatie', ['Welk begrip dekt dit deel van de keten van sensatie tot ziektegedrag?'], [
    b('interoceptie', 'Interoceptie', 'Het waarnemen, interpreteren en integreren van signalen uit het lichaam, bewust en onbewust.', 'Van lichaamssignaal tot waarneming, ook onbewust.', [
      'Het zenuwstelsel van {v} houdt voortdurend, zonder dat ze het merkt, een kaart bij van signalen uit haar organen.',
      'Een onderzoeker bestudeert hoe prikkels uit blaas, longen en hart de hersenen bereiken en daar geïntegreerd worden.',
    ]),
    b('perceptie', 'Symptoomperceptie', 'De bewust ervaren sensatie van een fysiologisch probleem.', 'Wat iemand bewust als klacht voelt.', [
      '{m} wordt zich plots bewust van een drukkend gevoel op zijn borst.',
      '{v} merkt dat ze kortademig is en ervaart dat als een probleem.',
    ]),
    b('representatie', 'Ziekterepresentatie', 'Georganiseerde opvattingen over identiteit, tijdsverloop, oorzaak, controle en gevolgen van een ziekte.', 'Wat iemand over de ziekte denkt.', [
      '{m} is ervan overtuigd dat zijn infarct door stress komt en dat hij daarom nooit meer mag werken.',
      '{v} denkt dat haar migraine erfelijk is, altijd zal terugkomen en door niets te beïnvloeden valt.',
    ]),
  ], { buren: ['dimensie9'] }),
  familie('dimensie9', KETEN, 'Vijf dimensies van ziekterepresentaties', ['Over welke dimensie van de ziekterepresentatie gaat deze uitspraak?'], [
    b('identiteit', 'Identiteit', 'Welk label en welke symptomen horen erbij.', '"Wat heb ik?"', [
      '"Dit is gewoon een zware griep, die koorts en spierpijn horen erbij," zegt {m}.',
      '{v} vraagt: "Heet dat nu fibromyalgie, en horen die vermoeidheid en pijn daarbij?"',
    ]),
    b('tijdsverloop', 'Tijdsverloop', 'Acuut, chronisch of cyclisch.', '"Hoe lang en in welk patroon?"', [
      '"Dat gaat over een week wel weer over," denkt {m} over zijn pijn.',
      '{v} verwacht dat haar eczeem elke winter terugkomt.',
    ]),
    b('oorzaak', 'Oorzaak', 'Waaraan men de ziekte toeschrijft.', '"Waardoor komt het?"', [
      '"Het komt door de stress op mijn werk," zegt {m}.',
      '{v} denkt dat haar diabetes volledig erfelijk is, zoals bij haar moeder.',
    ]),
    b('controle', 'Controleerbaarheid', 'Of men zelf of de behandeling iets kan doen.', '"Kan ik er iets aan doen?"', [
      '"Wat ik ook doe, die astma doet toch wat ze wil," zegt {m}.',
      '{v} is ervan overtuigd dat de kinesitherapie haar knie kan verbeteren.',
    ]),
    b('gevolgen', 'Gevolgen', 'Wat de ziekte betekent voor leven, werk en relaties.', '"Wat doet het met mijn leven?"', [
      '"Hiermee zal ik nooit meer kunnen metselen en verlies ik mijn inkomen," vreest {m}.',
      '{v} denkt dat haar diagnose haar relatie en haar reisplannen onmogelijk maakt.',
    ]),
  ], { klassieker: 'representaties' }),
  familie('ziekbegrip', MOK, 'Disease, illness en sickness', ['Welk begrip past hier?', 'Gaat het om disease, illness of sickness?'], [
    b('disease', 'Disease (ziekte)', 'De objectieve pathologie.', 'Aantoonbaar, los van beleving.', [
      '{m} heeft een duidelijk verhoogde bloeddruk bij meting, maar voelt zich kiplekker.',
      'De scan toont een tumor waarvan {v} nog niets merkt.',
    ]),
    b('illness', 'Illness (ziek-zijn)', 'De subjectieve ervaring van ziek zijn.', 'Hoe iemand zich voelt.', [
      '{v} voelt zich al weken uitgeput en ellendig, hoewel alle onderzoeken normaal zijn.',
      '{m} ervaart zijn buikpijn als zeer belastend; er is niets afwijkends te vinden.',
    ]),
    b('sickness', 'Sickness (ziekterol)', 'De sociale rol van zieke: thuisblijven, zorg krijgen, vrijstelling.', 'De maatschappelijke positie als zieke.', [
      '{m} krijgt een ziekteattest, blijft thuis en zijn gezin neemt zijn taken over.',
      'Op school wordt {v} vrijgesteld van sport en brengt iedereen haar huiswerk.',
    ]),
  ], { lokazen: [['Distress', 'Dat is emotioneel lijden, geen van de drie ziektebegrippen.']] }),
  familie('model', MOK, 'Ziektemodel en klachtenmodel', ['Welke benadering volgt deze arts?'], [
    b('ziektemodel', 'Ziektemodel', 'Een fysiologische disfunctie veroorzaakt de klacht; zoek en behandel de disfunctie.', 'Bottom-up: achter elke klacht zit een lichamelijke fout.', [
      'Dokter {m} blijft bijkomende onderzoeken aanvragen tot hij een lichamelijk defect vindt, want zonder defect kan er geen klacht zijn.',
      '{v} redeneert: klacht, dus letsel; vind het letsel en herstel het, dan verdwijnt de klacht.',
    ]),
    b('klachtenmodel', 'Klachtenmodel', 'Aandacht voor psychologische en psychofysiologische processen tussen disfunctie en klacht.', 'Multidimensioneel, "web of causation".', [
      'Dokter {v} meet naast de klachten ook overtuigingen, emoties en beperkingen, en pakt elk element aan dat evidence-based kan helpen.',
      '{m} werkt tegelijk aan symptoomperceptie, emotieregulatie, zelfmanagement en steun, ook al is de oorzaak niet volledig bekend.',
    ]),
  ], { lokazen: [['Health Belief Model', 'Dat voorspelt gezondheidsgedrag uit ervaren dreiging en baten.'], ['Transtheoretisch model', 'Dat beschrijft stadia van gedragsverandering.']] }),
  familie('mechanisme9', PSY, 'Psychologische invloeden op symptomen', ['Welk mechanisme illustreert deze studie of situatie?'], [
    b('stressfys', 'Stressfysiologie', 'Stress verandert de lichamelijke input (bv. hyperventilatie, spierspanning).', 'Invloed op de input zelf.', [
      '{v} gaat door spanning sneller ademen, krijgt tintelingen door een lage pCO2 en schrikt daarvan.',
      'Onderzoekers meten de pCO2 bij studenten om na te gaan of mensen met veel negatieve affectiviteit lichamelijk anders ademen.',
    ]),
    b('operant', 'Operant leren', 'Klachtenrapportering wordt beïnvloed door de gevolgen ervan.', 'Bekrachtiging van pijngedrag of pijnscores.', [
      'Proefpersonen krijgen telkens een compliment als ze een hogere pijnscore geven, en de scores stijgen.',
      'Telkens als {m} kreunt, krijgt hij extra aandacht, en het kreunen neemt toe.',
    ]),
    b('verwachting', 'Verwachtingen', 'Top-down: instructie of geleerde associatie stuurt wat men voelt.', 'Wat men verwacht te voelen, voelt men.', [
      'Na de uitleg dat een ademtechniek van voodoorituelen komt, vindt de groep dezelfde ademhaling onaangenaam.',
      'Na het lezen van de bijsluiter krijgt {v} precies de beschreven hoofdpijn.',
      'Een geur die eerder samen met CO2-verrijkte lucht aangeboden werd, wekt later op zichzelf klachten op.',
    ]),
    b('emotie', 'Negatieve emoties', 'Een negatieve stemming verhoogt symptoomperceptie en verlaagt de accuraatheid.', 'Emotie kleurt de lichaamswaarneming.', [
      'Na het bekijken van akelige foto’s melden patiënten met prikkelbaredarmsyndroom meer buikklachten.',
      'Een kort verbeeldingsscript over een droevige gebeurtenis doet de vermoeidheidsklachten toenemen.',
    ]),
  ], { klassieker: 'vier-mechanismen' }),
]

export const VRAGEN: Kort[] = [
  ['h9-01', KETEN, 'Welke volgorde beschrijft hoe een klacht ontstaat en tot gedrag leidt?', 'Sensatie → waarneming → betekenisgeving (klacht) → ziektegedrag', 'Input, perceptie, beleving, output.', 'Gedrag → klacht → sensatie → waarneming', 'Omgekeerd.', 'Betekenis → sensatie → gedrag → waarneming', 'Betekenis volgt op de waarneming.', 'Waarneming → sensatie → gedrag → betekenis', 'De sensatie komt eerst.', { type: 'volgorde', klassieker: 'keten' }],
  ['h9-02', KETEN, 'Twee mensen voelen dezelfde ademnood; de ene neemt een puffer, de andere vertraagt zijn pas. Waardoor vooral?', 'Door de betekenis die ze aan de sensatie geven', 'Astma-aanval of gewoon de trap?', 'Door een verschil in input per definitie', 'De sensatie is hier dezelfde.', 'Door operante straf', 'Niet aan de orde.', 'Door het General Adaptation Syndrome', 'Dat gaat over stressfasen.'],
  ['h9-03', KETEN, 'Wat zijn volgens het zelfregulatiemodel van Leventhal de twee parallelle reacties op een ziektedreiging?', 'Een cognitieve representatie en een emotionele reactie', 'Elk met eigen coping en evaluatie.', 'Een sympathische en een parasympathische reactie', 'Dat is stressfysiologie.', 'Een primaire en een secundaire appraisal', 'Dat is Lazarus.', 'Een lapse en een relapse', 'Dat is terugvalpreventie.', { klassieker: 'leventhal' }],
  ['h9-04', KETEN, 'Wat bereikte de korte interventie van Petrie en collega’s op ziekterepresentaties na een hartinfarct?', 'Snellere werkhervatting en minder angina-klachten', 'Representaties zijn een behandeldoel.', 'Meer ziektedagen door meer bewustzijn', 'Omgekeerd.', 'Geen enkel verschil met gewone zorg', 'Er was een verschil.', 'Minder therapietrouw', 'Niet de bevinding.', { type: 'onderzoek' }],
  ['h9-05', KETEN, 'Wanneer merken mensen lichamelijke sensaties het meest op?', 'Wanneer er weinig externe prikkels zijn', 'Aandacht naar binnen.', 'Wanneer ze opgaan in een boeiende taak', 'Dan gaat de aandacht naar buiten.', 'Wanneer ze in goede stemming zijn', 'Negatieve stemming verhoogt rapporteren.', 'Wanneer ze niets weten over ziekten', 'Schema’s verhogen juist het herkennen.'],
  ['h9-06', KETEN, 'Een student geneeskunde herkent bij zichzelf de symptomen van de ziekte die ze deze week studeert. Welke factor speelt vooral?', 'Schema’s: nieuwe kennis stuurt wat men opmerkt en hoe men het duidt', '"Medical student’s disease".', 'Hypocapnie', 'Niets wijst op hyperventilatie.', 'Positieve bekrachtiging', 'Niet aan de orde.', 'Habituatie', 'Dat zou klachten verminderen.'],
  ['h9-07', MOK, 'Ongeveer welk deel van de lichamelijke klachten in de eerste lijn is medisch onverklaard?', 'De helft', 'Ongeveer 50%.', 'Minder dan 5%', 'Veel te laag.', 'Ongeveer 95%', 'Veel te hoog.', 'Ongeveer 15%', '15–19% is het aandeel patiënten met voornamelijk zulke klachten.', { klassieker: 'mok' }],
  ['h9-08', MOK, 'Wat beweert de "lumper view" over functionele syndromen?', 'Het is eigenlijk één groep met overlappende klachten en gelijke kenmerken.', 'De verschillen weerspiegelen vooral de specialismen.', 'Elk syndroom heeft een apart, gekend pathogeen mechanisme.', 'Net niet.', 'Het zijn ingebeelde klachten.', 'Ze zijn niet ingebeeld.', 'Ze komen vooral bij mannen voor.', 'Ongeveer twee derde vrouw.', { klassieker: 'mok' }],
  ['h9-09', MOK, 'Welk kenmerk past NIET bij patiënten met veel onverklaarde klachten?', 'Een hoge tolerantie voor symptomen', 'Ze hebben net een lage tolerantie.', 'Catastrofaal denken', 'Typisch.', 'Vermijdingsgedrag', 'Typisch.', 'Piekeren over lichamelijke klachten', 'Typisch.', { type: 'niet' }],
  ['h9-10', MOK, 'Wat is negatieve affectiviteit?', 'Een stabiele aanleg om situaties als bedreigend te zien en meer negatieve emoties te ervaren', 'Ook neuroticisme genoemd.', 'Een voorbijgaande slechte stemming na tegenslag', 'Dat is een toestand, geen dispositie.', 'Een depressieve episode', 'Dat is een diagnose.', 'Het ontbreken van positieve emoties door medicatie', 'Niet de definitie.', { klassieker: 'na' }],
  ['h9-11', MOK, 'Hoe sterk is typisch de correlatie tussen negatieve affectiviteit en lichamelijke klachten?', 'Ongeveer 0,40', 'Een van de best gerepliceerde bevindingen.', 'Ongeveer 0', 'Er is een duidelijk verband.', 'Ongeveer 0,95', 'Veel te sterk.', 'Ongeveer −0,40', 'Het verband is positief.', { type: 'onderzoek', klassieker: 'na' }],
  ['h9-12', MOK, 'Wat volgt uit de studie van Put bij astmapatiënten voor de praktijk?', 'Pas de behandeling niet alleen op klachten aan: meet de longfunctie.', 'Later correleerden klachten niet meer met longfunctie, wel met NA.', 'Klachten zijn bij astma de beste maat voor de longfunctie.', 'Net niet.', 'Longfunctiemetingen zijn overbodig.', 'Omgekeerd.', 'Negatieve affectiviteit speelt bij astma geen rol.', 'De correlatie met NA was hoog.', { type: 'onderzoek', klassieker: 'astma' }],
  ['h9-13', MOK, 'Wat voorspelt bij hartpatiënten cardiale klachten het best?', 'Negatieve emotionele factoren', 'Beter dan objectieve metingen.', 'Het holterresultaat', 'Correlatie 0 tot 0,17.', 'De ejectiefractie alleen', 'Zwak verband.', 'Het aantal geregistreerde aritmieën', 'Zwakke correspondentie.'],
  ['h9-14', PSY, 'Wat gebeurt er in het bloed bij hyperventilatie?', 'De pCO2 daalt en de pH stijgt (respiratoire alkalose).', 'Men ademt meer CO2 uit dan men produceert.', 'De pCO2 stijgt en de pH daalt', 'Dat is hypoventilatie.', 'De pCO2 daalt en de pH daalt', 'Minder CO2 betekent minder zuur.', 'Er verandert niets aan de bloedgassen', 'Er is hypocapnie.', { klassieker: 'hyperventilatie' }],
  ['h9-15', PSY, 'Wat voorspelde de pCO2 in de studie bij 110 studenten?', 'Alleen hormonale variabelen, niet de negatieve affectiviteit', 'Stressfysiologie verklaart het verband niet.', 'Vooral de negatieve affectiviteit', 'Net niet.', 'Het aantal sportuur', 'Niet onderzocht als voorspeller.', 'De score op de Fagerströmtest', 'Dat gaat over roken.', { type: 'onderzoek', klassieker: 'vier-mechanismen' }],
  ['h9-16', PSY, 'Welke twee mechanismen verklaren volgens de les (deels) het verband tussen negatieve affectiviteit en klachten?', 'Verwachtingen en negatieve emoties', 'Beide top-down.', 'Stressfysiologie en operant leren', 'Die verklaren het niet (specifiek).', 'Operant leren en verwachtingen', 'Operant leren is niet specifiek.', 'Stressfysiologie en negatieve emoties', 'Stressfysiologie niet.', { klassieker: 'vier-mechanismen' }],
  ['h9-17', PSY, 'In een experiment krijgt een groene geur telkens CO2-verrijkte lucht (CS+), een andere gewone lucht (CS−). Bij de test krijgen beide gewone lucht. Wat wordt gevonden?', 'Meer klachten bij de CS+, vooral bij hoge negatieve affectiviteit', 'Geconditioneerde symptomen.', 'Meer klachten bij de CS−', 'Omgekeerd.', 'Evenveel klachten bij beide omdat de lucht gelijk is', 'De associatie werkt toch.', 'Geen klachten omdat CO2 ontbreekt', 'De verwachting volstaat.', { type: 'onderzoek', klassieker: 'conditionering-klacht' }],
  ['h9-18', PSY, 'Bij welke geur als CS+ trad het geconditioneerde klachteneffect op?', 'Bij een onaangename geur (ammoniak), niet bij een neutrale', 'Preparedness.', 'Alleen bij een aangename geur', 'Niet zo.', 'Bij elke geur even sterk', 'Niet zo.', 'Alleen zonder geur', 'De geur is de CS.', { type: 'onderzoek' }],
  ['h9-19', PSY, 'In het experiment met de ammoniakgeur en CO2-lucht: wat is de ongeconditioneerde stimulus?', 'De CO2-verrijkte lucht', 'Ze wekt vanzelf klachten en snellere ademhaling op.', 'De geur', 'Die is de voorwaardelijke stimulus (CS).', 'De gerapporteerde klachten bij de test', 'Dat is de respons.', 'De negatieve affectiviteit', 'Een persoonskenmerk.', { klassieker: 'conditionering-klacht' }],
  ['h9-20', PSY, 'Wat zijn homeostatische emoties volgens Craig?', 'Sensaties zoals pijn, dorst en ademtekort met een sensorisch én motiverend aspect, verwerkt via insula en ACC', 'Ze dienen het behoud van homeostase.', 'Emoties die ontstaan zonder enig lichamelijk signaal', 'Net niet.', 'Emoties die alleen in de motorische cortex verwerkt worden', 'Insula en ACC.', 'De zes basisemoties', 'Dat is een ander begrip.'],
  ['h9-21', PSY, 'Hoe verloopt de verwerking in de insula?', 'Van posterieur (ruwe interoceptie) naar anterieur (integratie met emotie en cognitie)', 'Zo wordt een signaal een beleving.', 'Van anterieur naar posterieur', 'Omgekeerd.', 'Alleen links naar rechts', 'Niet beschreven.', 'Zonder enige integratie met emotie', 'Anterieur integreert net.'],
  ['h9-22', PSY, 'Wat toonde de fMRI-studie bij fibromyalgie- en prikkelbaredarmpatiënten na negatieve foto’s?', 'Sterkere activatie van somatosensorische en motorische netwerken (de "pijnmatrix") en meer klachten', 'Klachten zijn niet ingebeeld.', 'Geen enkele hersenactivatie, dus ingebeelde klachten', 'Net niet.', 'Alleen activatie van de visuele cortex', 'Niet de kern.', 'Minder klachten dan gezonde controles', 'Meer klachten.', { type: 'onderzoek' }],
  ['h9-23', PSY, 'Wat is interoceptieve accuraatheid?', 'Hoe goed de waarneming overeenkomt met de perifere lichamelijke activatie', 'Hoog = weinig vertekening door top-down invloeden.', 'Hoeveel klachten iemand rapporteert', 'Meer klachten is niet accurater.', 'Hoe sterk de fysiologische reactie is', 'Dat is activatie, geen overeenkomst.', 'Hoe snel iemand hulp zoekt', 'Dat is ziektegedrag.', { klassieker: 'accuraatheid' }],
  ['h9-24', PSY, 'Per deelnemer wordt de helling berekend tussen aangeboden ademweerstand en waargenomen intensiteit. Meer angst voor ademnood ging samen met een kleinere helling. Wat betekent dat?', 'Een slechtere interoceptieve accuraatheid', 'De waarneming volgt de werkelijke belasting minder.', 'Een betere interoceptieve accuraatheid', 'Omgekeerd.', 'Een lagere ademweerstand', 'De weerstand wordt aangeboden, niet gemeten bij de persoon.', 'Meer hyperventilatie', 'Niet gemeten.', { type: 'onderzoek', klassieker: 'accuraatheid' }],
  ['h9-25', PSY, 'In welke conditie daalde de interoceptieve accuraatheid het sterkst?', 'Bij mensen met hoge negatieve affectiviteit in een negatieve context', 'Bij lage NA niet.', 'Bij lage negatieve affectiviteit in een negatieve context', 'Niet zo.', 'Bij hoge negatieve affectiviteit in een positieve context', 'Niet het sterkst.', 'Bij iedereen even sterk, ongeacht context', 'Context en NA tellen.', { type: 'onderzoek' }],
  ['h9-26', CONC, 'Hoe maak je volgens de conclusie het best "onverklaarde" klachten na in het labo?', 'Negatief affect, sterke klachtverwachting en weinig echte lichamelijke input', 'Het effect is sterker bij mensen met veel klachten.', 'Positief affect, veel afleiding en sterke lichamelijke input', 'Tegenovergestelde.', 'Alleen een sterke pijnprikkel', 'Dat is bottom-up.', 'Vooral door fysieke inspanning', 'Niet het recept.', { klassieker: 'recept' }],
  ['h9-27', CONC, 'Welke uitspraak over onverklaarde klachten klopt?', 'Ze worden echt ervaren en activeren dezelfde hersengebieden als verklaarde klachten.', 'Ze ontstaan vooral top-down.', 'Ze zijn ingebeeld en bestaan niet in de hersenen.', 'Net niet.', 'Ze komen alleen voor in de tweede lijn.', 'Ook in de bevolking en eerste lijn.', 'Ze zijn volledig te verklaren door hyperventilatie.', 'Niet aangetoond.', { klassieker: 'recept' }],
]

export const GROEPEN = [
  groep('h9-keten', KETEN, 'van sensatie tot klacht', [
    'Interoceptie omvat ook onbewuste verwerking van lichaamssignalen.',
    'Symptoomperceptie gaat over wat bewust ervaren wordt.',
    'De meeste lichamelijke sensaties leiden niet tot een doktersbezoek.',
    'Naar buiten gerichte aandacht gaat samen met minder klachten.',
  ], [
    ['Een klacht is een rechtstreekse uitlezing van de toestand van het lichaam.', 'Er zit een perceptieproces tussen.'],
    ['Ziekterepresentaties hebben geen invloed op herstel.', 'Ze bepalen mee gedrag en herstel.'],
    ['Tijdsverloop is geen dimensie van ziekterepresentaties.', 'Het is er een van.'],
    ['Negatieve stemming verlaagt het aantal gerapporteerde klachten.', 'Ze verhoogt het.'],
  ]),
  groep('h9-mok', MOK, 'medisch onverklaarde klachten', [
    'In de tweede lijn heeft een groot deel van de patiënten onverklaarde klachten.',
    'Functionele syndromen verbeteren vaak met cognitieve gedragstherapie.',
    'Hoge negatieve affectiviteit komt vaker voor naarmate men hoger in de zorgpiramide kijkt.',
    'Ook bij een bekende ziekte kan de overeenkomst tussen klachten en metingen zwak zijn.',
  ], [
    ['Onverklaarde klachten zijn in de algemene bevolking zeer zeldzaam.', 'Ze zijn heel gewoon.'],
    ['Bij hartziekten volgen de klachten de objectieve metingen zeer nauw.', 'De correlatie is 0 tot 0,17.'],
    ['Negatieve affectiviteit is volledig aangeleerd en niet erfelijk.', 'Ze is deels genetisch.'],
    ['Het ziektemodel volstaat om alle klachten te begrijpen.', 'Er is nood aan een klachtenmodel.'],
  ], 'mok'),
  groep('h9-mechanismen', PSY, 'de verklaring van het verband tussen NA en klachten', [
    'Pijnscores kunnen stijgen wanneer hogere scores geprezen worden.',
    'Dezelfde ademhaling kan door een andere instructie als aangenaam of onaangenaam ervaren worden.',
    'Negatieve emoties verhogen klachten sterker bij wie in het dagelijks leven veel klachten heeft.',
    'Onderzoek naar de HPA-as en het immuunsysteem bij hoge NA geeft wisselende resultaten.',
  ], [
    ['Mensen met hoge NA hyperventileren aantoonbaar meer, wat hun klachten verklaart.', 'pCO2 werd niet door NA voorspeld.'],
    ['Operant leren verklaart specifiek waarom hoge NA tot meer klachten leidt.', 'Het speelt mee, maar niet specifiek.'],
    ['Pijnexpressie is niet te beïnvloeden door bekrachtiging.', 'Up- en down-conditioning werken.'],
    ['Geconditioneerde klachten zijn zwakker bij patiënten met onverklaarde klachten.', 'Ze zijn sterker.'],
  ], 'vier-mechanismen'),
]
