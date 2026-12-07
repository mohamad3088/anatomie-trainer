// H3 Emoties. Bron: samenvatting H3 (Van Diest, les I.3, zelfstudie).
import { b, familie, groep } from '../helpers'
import type { Kort } from '../../types'

const DEF = 'ps3-historiek-definitie'
const THEO = 'ps3-theorieen-over-hoe-emotie'
const FUN = 'ps3-waarom-hebben-we-emoties'

export const FAMILIES = [
  familie('emotietheorie', THEO, 'Emotietheorieën', ['Welke theorie over emoties wordt hier beschreven?', 'Bij welke emotietheorie past deze uitleg?', 'Welk model herken je?'], [
    b('commonsense', 'Common sense-opvatting', 'Stimulus → emotie → lichamelijke reactie.', 'Het gevoel komt eerst en veroorzaakt de lichamelijke reactie.', [
      '"Ik zag de hond, werd bang, en door die angst begon mijn hart te bonzen," vertelt {m}.',
      '{v} legt uit dat haar zenuwen vóór het mondeling examen eerst opkwamen en dat die haar daarna deden zweten.',
      'Volgens de buurman huil je omdat je verdrietig bent: eerst het gevoel, dan de tranen.',
    ]),
    b('jameslange', 'James-Lange-theorie', 'De emotie is de waarneming van de eigen lichamelijke reactie.', 'Eerst het lichaam, dan het gevoel; elk gevoel zijn eigen lichamelijk patroon.', [
      '"Ik merkte dat ik beefde en daaraan wist ik dat ik bang was," zegt {v}.',
      '{m} stelt dat we boos zijn omdát we slaan en droevig omdát we huilen.',
      'Een onderzoeker verwacht dat elke emotie een unieke combinatie van hartslag, bloeddruk en ademhaling heeft, omdat het gevoel niets anders is dan het opmerken daarvan.',
      'Volgens {v} zou je iemand verdrietig kunnen maken door alleen zijn lichaam in de juiste toestand te brengen, want het voelen volgt uit het lichaam.',
    ]),
    b('cannonbard', 'Cannon-Bard-theorie', 'Beleving en aspecifieke lichamelijke opwinding verlopen parallel en onafhankelijk.', 'Tegelijk en los van elkaar.', [
      'Bij een bijna-aanrijding voelt {m} schrik en schiet zijn hartslag omhoog; volgens deze visie gebeuren beide tegelijk, zonder dat het ene het andere veroorzaakt.',
      'Een fysioloog merkt dat katten zonder werkend sympathisch zenuwstelsel nog steeds emotionele reacties tonen en besluit dat gevoel en opwinding los van elkaar lopen.',
      '{v} meent dat de lichamelijke opwinding bij angst en woede dezelfde is en parallel loopt met de beleving, die er niet van afhangt.',
    ]),
    b('schachter', 'Tweefactorenmodel van Schachter', 'Aspecifieke arousal + cognitieve interpretatie geven samen de emotie.', 'De opwinding bepaalt de sterkte, de uitleg die je eraan geeft de soort emotie.', [
      'Dezelfde bonzende hartslag noemt {m} "angst" in een donkere steeg en "verliefdheid" op een eerste afspraakje.',
      '{v} voelt zich opgewonden en zoekt in de situatie een verklaring; pas dan weet ze welke emotie ze heeft.',
      'Volgens deze onderzoeker bepaalt de mate van activatie hoe hevig je iets voelt, en je interpretatie wat je voelt.',
    ]),
  ], { klassieker: 'emotietheorie' }),
  familie('emotiebegrippen', THEO, 'Begrippen rond emotieonderzoek', ['Welk begrip is hier aan de orde?', 'Wat wordt hier onderzocht of geïllustreerd?'], [
    b('specificiteit', 'Specificiteitshypothese', 'Elke emotie heeft een uniek patroon van lichamelijke veranderingen.', 'Zoeken naar een eigen lichamelijke "vingerafdruk" per emotie.', [
      'Onderzoeker {v} meet hartslag en huidtemperatuur om na te gaan of woede er anders uitziet dan angst.',
      'Met hersenscans wil {m} aflezen welke emotie iemand heeft, op basis van een eigen patroon per emotie.',
    ]),
    b('feedback', 'Feedbackhypothese', 'Mensen herkennen hun emotie via hun fysieke toestand; die manipuleren verandert de emotie.', 'Het lichaam manipuleren en kijken of het gevoel mee verandert.', [
      'Proefpersonen houden een pen tussen de tanden zodat ze onbewust "glimlachen"; men meet of ze strips grappiger vinden.',
      '{v} laat deelnemers rechtop of ineengezakt zitten en kijkt of hun stemming daardoor verandert, vanuit het idee dat het lichaam het gevoel stuurt.',
    ]),
    b('misattributie', 'Misattributie van arousal', 'Lichamelijke opwinding aan de verkeerde oorzaak toeschrijven.', 'De opwinding komt van iets anders dan waaraan men ze koppelt.', [
      'Na het trappen oplopen ontmoet {m} een nieuwe collega en denkt dat zijn bonzende hart betekent dat hij haar erg leuk vindt.',
      'Mannen die op een wankele hangbrug door een vrouw bevraagd werden, belden haar achteraf veel vaker.',
      '{v} dronk drie espresso’s en denkt dat haar onrust komt doordat de film zo spannend is.',
    ]),
    b('displayrules', 'Display rules', 'Culturele regels over welke emotie je wanneer mag tonen.', 'Het gaat om het tonen, bepaald door de cultuur.', [
      'In het gezin van {m} leert men dat je op een begrafenis niet luid mag huilen, hoe verdrietig je ook bent.',
      '{v} verbergt op het werk haar teleurstelling achter een glimlach, omdat dat daar zo hoort.',
    ]),
    b('replicatie', 'Belang van replicatie', 'Een bevinding moet in nieuwe studies teruggevonden worden.', 'Een bekend effect verdwijnt bij herhaling in veel labo’s.', [
      'Zeventien labo’s herhalen de beroemde pen-in-de-mond-studie en vinden telkens een effect rond nul.',
      'Een spectaculair resultaat van één studie blijkt bij {m} en anderen niet terug te komen; wat toont dit aan?',
    ]),
  ], { buren: ['emotietheorie'] }),
  familie('emotiefunctie', FUN, 'Functies van emoties', ['Welke functie van emoties zie je hier?', 'Waarvoor dient de emotie in dit voorbeeld?'], [
    b('referencing', 'Social referencing', 'De betekenis van een situatie afleiden uit de emotionele reactie van anderen.', 'Eerst naar het gezicht van een ander kijken om te weten of het veilig is.', [
      'Voor ze over de glazen plaat kruipt, kijkt de baby van {v} naar haar gezicht; ze glimlacht en hij steekt over.',
      'Een peuter ziet een vreemde hond, kijkt naar papa {m} die geschrokken kijkt, en blijft staan.',
      'Na een val kijkt een kind eerst naar de juf om te zien of het erg is vóór het begint te huilen.',
    ]),
    b('affectinfo', 'Affect as information', 'Het gevoel zelf dient als informatie bij beslissingen.', 'Beslissen op het buikgevoel.', [
      '{m} kan niet uitleggen waarom, maar de verkoper geeft hem een slecht gevoel en hij koopt de auto niet.',
      '{v} kiest in de winkel zonder nadenken de verpakking waar ze "een goed gevoel" bij heeft.',
      'Een arts voelt een onbestemde ongerustheid bij een patiënt en besluit toch nog een onderzoek te doen.',
    ]),
    b('gedragsturing', 'Het juiste gedrag op het juiste moment', 'De emotie vernauwt de keuze tot het gedrag dat nu nodig is.', 'Bij acuut gevaar blijft alleen vechten of vluchten over.', [
      'Als een auto op {v} afstormt, denkt ze niet meer aan haar boodschappen en springt meteen opzij.',
      '{m} ziet vuur in de keuken en doet zonder aarzelen wat nodig is; al het andere verdwijnt uit zijn aandacht.',
    ]),
    b('input', 'Regulatie van zintuiglijke input', 'Gezichtsexpressies vergroten of verkleinen wat binnenkomt.', 'Ogen en neus openen of net dichtknijpen.', [
      'Bij het zien van beschimmeld eten trekt {v} haar neus op en knijpt haar ogen toe, waardoor ze minder inademt.',
      'Wanneer {m} schrikt in het donker, sperren zijn ogen en neusvleugels zich open, zodat zijn gezichtsveld groter wordt.',
    ]),
    b('communicatie', 'Communicatie met soortgenoten', 'Door emoties te tonen informeren we anderen, bv. over gevaar.', 'De emotie is een signaal voor anderen.', [
      'De angstkreet van {v} waarschuwt de rest van de groep dat er iets op het pad ligt.',
      'Het walgende gezicht van {m} bij een slok melk maakt dat zijn huisgenoot de fles niet meer aanraakt.',
    ]),
  ]),
  familie('dimensies', DEF, 'Valentie en arousal', ['Waar situeer je deze emotie in het tweedimensionale model?'], [
    b('neg-hoog', 'Negatieve valentie, hoge arousal', 'Onaangenaam en sterk geactiveerd (bv. paniek, woede).', 'Onaangenaam en opgejaagd.', [
      '{v} raakt in paniek als de lift blijft steken; haar hart bonkt in haar keel.',
      '{m} is woedend en gespannen nadat iemand zijn fiets omver reed.',
    ]),
    b('neg-laag', 'Negatieve valentie, lage arousal', 'Onaangenaam en weinig geactiveerd (bv. verdriet).', 'Onaangenaam en futloos.', [
      '{v} zit stil en neerslachtig in de zetel en heeft nergens energie voor.',
      '{m} voelt een doffe somberheid na het afscheid van zijn buur.',
    ]),
    b('pos-hoog', 'Positieve valentie, hoge arousal', 'Aangenaam en sterk geactiveerd (bv. enthousiasme).', 'Aangenaam en opgewonden.', [
      '{v} springt juichend rond wanneer ze hoort dat ze geslaagd is.',
      '{m} staat met kloppend hart te dansen op het concert van zijn favoriete groep.',
    ]),
    b('pos-laag', 'Positieve valentie, lage arousal', 'Aangenaam en rustig (bv. kalmte).', 'Aangenaam en ontspannen.', [
      '{v} ligt tevreden en loom in de hangmat na een wandeling.',
      '{m} voelt een rustige voldaanheid bij een kop thee na het werk.',
    ]),
  ]),
]

export const VRAGEN: Kort[] = [
  ['h3-01', DEF, 'Welke drie soorten veranderingen horen volgens de definitie doorgaans bij een emotie?', 'Perifere fysiologie, expressief gedrag en subjectieve ervaring', 'Emoties zijn biologisch gebaseerde responsen op persoonlijk relevante situaties, op die drie vlakken.', 'Aandacht, geheugen en intelligentie', 'Dat zijn cognitieve functies, niet de drie responssystemen.', 'Appraisal, coping en reappraisal', 'Dat hoort bij het stressmodel van Lazarus.', 'Valentie, specificiteit en attributie', 'Dat zijn kenmerken of theoretische begrippen.'],
  ['h3-02', DEF, 'Wat is volgens William James de kern van het belang van emoties?', 'Zonder emoties zou niets belangrijker zijn dan iets anders; ze sturen benaderen en vermijden.', 'Emoties geven richting aan gedrag.', 'Emoties verstoren altijd het rationele denken.', 'James benadrukt net hun functie.', 'Emoties zijn zuiver cultureel aangeleerd.', 'Ze zijn biologisch gebaseerd en door leren gevormd.', 'Emoties bestaan alleen bij mensen.', 'Darwin zag ze ook bij dieren.'],
  ['h3-03', THEO, 'Welke uitspraak volgt uit de specificiteitshypothese als ze juist zou zijn?', 'Je zou uit het patroon van lichamelijke veranderingen kunnen afleiden welke emotie iemand heeft.', 'Elke emotie zou dan een uniek fysiologisch patroon hebben.', 'Adrenaline zonder context zou geen enkel lichamelijk effect hebben.', 'De hypothese zegt niets daarover.', 'Alle emoties zouden dezelfde opwinding geven.', 'Dat is het idee van Cannon-Bard en Schachter.', 'Alleen de cognitieve interpretatie zou de emotie bepalen.', 'Dat hoort niet bij James-Lange.'],
  ['h3-04', THEO, 'Wat besloot de grote meta-analyse over het autonome zenuwstelsel en emoties?', 'Er is geen overtuigend uniek patroon per emotie; vooral arousal stuurt het AZS.', 'Het AZS reageert veel meer op arousal dan op valentie.', 'Elke basisemotie heeft een duidelijk eigen hartslagpatroon.', 'Dat werd niet gevonden.', 'Valentie bepaalt het AZS sterker dan arousal.', 'Het is omgekeerd.', 'Het AZS verandert niet bij emoties.', 'Het verandert wel, alleen niet specifiek.', { type: 'onderzoek' }],
  ['h3-05', THEO, 'Hersenbeeldvorming bij emoties toonde vooral …', 'consistentie bij dezelfde emotie, maar te weinig specificiteit om emoties te onderscheiden.', 'Consistentie ja, specificiteit nee.', 'een uniek hersencentrum per emotie.', 'De patronen verschillen onvoldoende.', 'dat dezelfde emotie telkens heel andere regio’s activeert.', 'Bij herhaling is er net consistentie.', 'dat emoties niet meetbaar zijn in de hersenen.', 'Er is wel activatie.'],
  ['h3-06', THEO, 'In een forest plot ligt het gemiddelde effect van een emotie op de bloeddruk op 0,5, met een 95%-betrouwbaarheidsinterval van −0,1 tot 1,1. Wat besluit je?', 'Het effect is niet statistisch significant, want 0 ligt in het interval.', 'Raakt het interval de nul, dan kan je geen effect aantonen.', 'Het effect is significant omdat het gemiddelde duidelijk boven 0 ligt.', 'Het gemiddelde alleen volstaat niet.', 'Het effect is negatief.', 'De puntschatting is positief.', 'Met 95% zekerheid is het effect precies 0,5.', 'Het interval geeft net de onzekerheid.', { type: 'onderzoek', klassieker: 'tabel' }],
  ['h3-07', THEO, 'In een forest plot ligt het gemiddelde van emotie A binnen het betrouwbaarheidsinterval van emotie B. Wat is de juiste lezing volgens de les?', 'De twee emoties verschillen niet significant op die maat.', 'Dat is de tweede leesregel.', 'Emotie A heeft zeker geen effect.', 'Of A een effect heeft, hangt af van de vraag of 0 in zijn eigen interval ligt.', 'Emotie B veroorzaakt emotie A.', 'Een forest plot zegt niets over oorzaak.', 'De studie is slecht uitgevoerd.', 'Overlap is gewoon een resultaat.', { type: 'onderzoek' }],
  ['h3-08', THEO, 'Wat bleek bij de grootschalige replicatie van de studie met de pen tussen tanden of lippen?', 'Het effect werd niet teruggevonden; de gezamenlijke effectgrootte was ongeveer 0.', 'In elke studie lag 0 in het betrouwbaarheidsinterval.', 'Het effect was nog sterker dan oorspronkelijk.', 'Het verdween net.', 'De pen tussen de lippen gaf nu de grappigste strips.', 'Er werd geen effect gevonden.', 'Het effect bestond alleen bij vrouwen.', 'Zo’n resultaat wordt niet gemeld.', { type: 'onderzoek' }],
  ['h3-09', THEO, 'Marañon spoot mensen adrenaline in. Welke bevinding is problematisch voor James-Lange?', 'Ze voelden zich opgewonden, maar hadden geen echte emotie.', 'Lichamelijke activatie alleen levert geen specifieke emotie op.', 'Ze werden allemaal woedend.', 'Dat werd niet gevonden.', 'Ze voelden helemaal niets.', 'Ze voelden zich wel opgewonden of "alsof".', 'Hun hartslag daalde.', 'Adrenaline verhoogt de activatie.'],
  ['h3-10', THEO, 'Welke bevinding van Cannon sprak tegen James-Lange?', 'Katten zonder werkend sympathisch zenuwstelsel toonden nog emotionele reacties.', 'Zonder lichaamsreactie zou er volgens James-Lange geen emotie mogen zijn.', 'Katten met adrenaline toonden geen reactie.', 'Dat was niet zijn proef.', 'Elke emotie bleek een eigen hartslag te hebben.', 'Dat zou James-Lange steunen.', 'Emoties verdwenen volledig na uitschakeling.', 'Ze bleven net bestaan.'],
  ['h3-11', THEO, 'Jij krijgt zonder het te weten adrenaline en kijkt daarna naar een komedie. Wat voorspelt Schachters onderzoek?', 'Je lacht intenser dan na een placebo.', 'De extra arousal wordt aan de situatie toegeschreven en versterkt de emotie.', 'Je wordt bang in plaats van vrolijk.', 'De situatie bepaalt de kwaliteit, niet het middel.', 'Je voelt niets omdat de arousal kunstmatig is.', 'Zonder dat je het weet, schrijf je ze aan de film toe.', 'Je lacht minder omdat je hart sneller slaat.', 'Arousal versterkt de intensiteit.'],
  ['h3-12', THEO, 'In Schachters onderzoek verdween het versterkende effect van adrenaline wanneer …', 'de deelnemers wisten dat ze adrenaline kregen.', 'Dan schrijven ze de opwinding toe aan het middel (attributie).', 'ze een komedie in plaats van een horrorfilm zagen.', 'Het effect gold voor beide.', 'ze alleen waren.', 'Dat is niet de beschreven voorwaarde.', 'de dosis verdubbeld werd.', 'Niet onderzocht in de les.'],
  ['h3-13', THEO, 'Wat bepaalt in het tweefactorenmodel de kwaliteit van de emotie?', 'De cognitieve interpretatie van de situatie', 'Arousal = intensiteit, cognitie = kwaliteit.', 'De sterkte van de arousal', 'Die bepaalt de intensiteit.', 'Het unieke patroon van het autonome zenuwstelsel', 'Volgens dit model is de arousal aspecifiek.', 'De activatie van de gezichtsspieren', 'Dat hoort bij de feedbackgedachte.'],
  ['h3-14', THEO, 'Wat kan je besluiten uit het gegeven dat mensen emoties op foto’s van gezichten uit andere culturen boven kansniveau herkennen?', 'Er is deels herkenbaarheid, maar dat bewijst niet dat de beleving en het uiten universeel zijn.', 'Een label op een foto plakken is iets anders dan zelf een emotie ervaren of uiten.', 'Alle emoties zijn volledig universeel.', 'Recente kritiek en display rules spreken dat tegen.', 'Cultuur speelt geen enkele rol.', 'Westerse gezichten worden door westerlingen beter herkend.', 'Gezichtsuitdrukkingen zijn volledig aangeleerd.', 'De herkenning boven kans wijst niet daarop.'],
  ['h3-15', THEO, 'Welk rijtje bevat de zes basisemoties van Ekman?', 'Blijdschap, verrassing, angst, verdriet, woede en walging', 'Dat zijn de zes basisemoties.', 'Blijdschap, schaamte, angst, verdriet, trots en walging', 'Schaamte en trots horen er niet bij.', 'Liefde, hoop, angst, woede, jaloezie en verdriet', 'Dit zijn niet Ekmans basisemoties.', 'Vreugde, kalmte, paniek, verveling, woede en walging', 'Kalmte en verveling horen er niet bij.'],
  ['h3-16', FUN, 'Bij de visuele klif kijkt de moeder angstig. Wat doen de baby’s?', 'Geen enkele baby steekt over.', 'De baby leidt uit haar gezicht af dat het gevaarlijk is.', 'Ongeveer drie kwart steekt over.', 'Dat geldt bij een blije moeder.', 'De helft steekt over.', 'Bij een angstig gezicht was het 0%.', 'Ze kijken niet naar de moeder.', 'Social referencing: ze kijken wel.', { klassieker: 'referencing' }],
  ['h3-17', FUN, 'Welk voordeel heeft de typische gezichtsuitdrukking van walging?', 'Minder lucht en dus minder mogelijk schadelijke stoffen binnenkrijgen.', 'Neus optrekken en ogen toeknijpen verkleint de input.', 'Een groter gezichtsveld om gevaar te zien.', 'Dat is het voordeel bij angst.', 'Meer zuurstof om te vluchten.', 'Walging vermindert de ademinput.', 'Andere mensen aantrekken.', 'Niet de beschreven functie.'],
  ['h3-18', FUN, '"Ik weet niet waarom, maar ik vertrouw dit contract niet." Waarvan is dit een voorbeeld?', 'Affect as information', 'Het gevoel zelf dient als informatie bij de beslissing.', 'Social referencing', 'Er wordt niet naar andermans emotie gekeken.', 'Misattributie van arousal', 'Er is geen verkeerd toegeschreven opwinding.', 'Display rules', 'Het gaat niet over het tonen van emoties.'],
  ['h3-19', DEF, 'Welke combinatie hoort bij verdriet in het model met valentie en arousal?', 'Negatieve valentie, lage arousal', 'Onaangenaam en weinig geactiveerd.', 'Negatieve valentie, hoge arousal', 'Dat is bv. paniek of woede.', 'Positieve valentie, lage arousal', 'Dat is bv. kalmte.', 'Positieve valentie, hoge arousal', 'Dat is bv. enthousiasme.'],
  ['h3-20', THEO, 'Een student beeldde zich in dat hij vastzat in een lift, dat hij zijn lief terugzag en dat hij liep. In alle drie gevallen steeg de ademhaling. Wat illustreert dit?', 'Hyperventilatie is niet specifiek voor angst.', 'Ook opwinding en zelfs ingebeeld lopen veranderen de ademhaling: geen specificiteit.', 'Angst heeft een uniek ademhalingspatroon.', 'Het patroon trad ook elders op.', 'Alleen negatieve emoties versnellen de ademhaling.', 'Ook positieve opwinding deed dat.', 'Inbeelding heeft geen lichamelijk effect.', 'Er was net een effect.'],
  ['h3-21', THEO, 'Welke volgorde hoort bij de James-Lange-theorie?', 'Stimulus → lichamelijke reactie → emotie', 'De emotie is de waarneming van de lichamelijke reactie.', 'Stimulus → emotie → lichamelijke reactie', 'Dat is de common sense-opvatting.', 'Stimulus → emotie en arousal tegelijk', 'Dat is Cannon-Bard.', 'Stimulus → interpretatie → geen lichamelijke reactie', 'Geen van de theorieën.', { type: 'volgorde' }],
  ['h3-22', THEO, 'Een patiënt met een hoge dwarslaesie voelt nauwelijks nog signalen uit zijn lichaam, maar beschrijft nog duidelijk angst en vreugde. Voor welke theorie is dit het moeilijkst te verklaren?', 'James-Lange', 'Als de emotie de waarneming van het lichaam is, zou ze moeten wegvallen.', 'Cannon-Bard', 'Daar is de beleving onafhankelijk van de lichaamsreactie.', 'De common sense-opvatting', 'Daar komt de emotie vóór de lichamelijke reactie.', 'Geen enkele theorie', 'James-Lange voorspelt wel een verlies.', { teControleren: 'Dit voorbeeld staat niet letterlijk in de samenvatting; het is een toepassing van het argument van Cannon (emotie zonder lichamelijke terugkoppeling).' }],
]

export const GROEPEN = [
  groep('h3-theorieen', THEO, 'theorieën over emoties', [
    'James-Lange stelt dat de emotie volgt op de waarneming van lichamelijke veranderingen.',
    'Volgens Cannon-Bard verlopen beleving en arousal parallel.',
    'Schachter combineert arousal met een cognitieve interpretatie.',
    'De specificiteitshypothese wordt door het onderzoek niet overtuigend gesteund.',
    'De opwinding bij Cannon-Bard is niet emotiespecifiek.',
    'Attributie van arousal speelt een rol bij de beleving van emoties.',
  ], [
    ['Volgens Schachter bepaalt de arousal welke emotie je voelt.', 'De arousal bepaalt de intensiteit, de interpretatie de soort.'],
    ['Cannon-Bard stelt dat de emotie ontstaat door eerst het lichaam waar te nemen.', 'Dat is James-Lange.'],
    ['De facial feedback-studie werd overtuigend gerepliceerd.', 'De replicaties vonden geen effect.'],
    ['Adrenaline zonder emotionele context lokte bij Schachter hevige angst uit.', 'Zonder stimulus had het weinig effect.'],
    ['Hersenbeeldvorming kan betrouwbaar aflezen welke emotie iemand heeft.', 'De patronen zijn niet specifiek genoeg.'],
  ]),
  groep('h3-definitie', DEF, 'emoties', [
    'Emoties zijn biologisch gebaseerde responsen op persoonlijk relevante situaties.',
    'Leermechanismen vormen emoties mee.',
    'Valentie en arousal zijn twee onafhankelijke dimensies.',
    'Een belangrijke functie is het sturen van benaderen en vermijden.',
  ], [
    ['Emoties zijn volledig onafhankelijk van cultuur.', 'Het uiten is sterk cultureel bepaald.'],
    ['Arousal geeft aan of een emotie aangenaam is.', 'Dat is valentie; arousal is de activatiegraad.'],
    ['Een emotie bestaat alleen uit de subjectieve beleving.', 'Ook fysiologie en gedrag horen erbij.'],
    ['Verdriet is een emotie met hoge arousal.', 'Verdriet is laag in arousal.'],
  ]),
  groep('h3-functie', FUN, 'de functies van emoties', [
    'Emotionele expressies informeren anderen, bv. over gevaar.',
    'Jonge kinderen gebruiken de reactie van de verzorger om een situatie in te schatten.',
    'Gevoelens dienen als informatie bij beslissingen.',
    'Bij angst vergroot de gezichtsuitdrukking het gezichtsveld.',
    'Bij walging wordt minder lucht ingeademd.',
  ], [
    ['Gezichtsuitdrukkingen hebben geen functie voor de waarneming zelf.', 'Ze regelen de zintuiglijke input.'],
    ['Bij de visuele klif negeren baby’s het gezicht van de moeder.', 'Ze stemmen hun gedrag erop af.'],
    ['Walging sper je neusgaten en ogen open.', 'Dat is angst; walging knijpt ze dicht.'],
    ['Beslissingen op gevoel zijn volgens de cursus uitzonderlijk.', 'We beslissen er heel vaak op.'],
  ]),
]
