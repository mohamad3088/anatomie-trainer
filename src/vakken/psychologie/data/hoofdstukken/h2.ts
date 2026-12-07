// H2 Ontwikkelingspsychologie. Bron: samenvatting H2 (Van Diest, les I.2).
import { b, familie, groep } from '../helpers'
import type { Kort } from '../../types'

const ERI = 'ps2-erikson-levenslange-psychosociale-ontwikkeling'
const HECHT = 'ps2-kindertijd-b1-ontwikkeling-gehechtheid'
const PIA = 'ps2-kindertijd-b2-cognitieve-ontwikkeling'
const ADO = 'ps2-adolescentie'
const VOLW = 'ps2-volwassenheid'
const OUD = 'ps2-oudere-leeftijd'

export const FAMILIES = [
  familie('erikson', ERI, 'Fasen van Erikson', ['Met welke ontwikkelingstaak van Erikson is dit vooral verbonden?', 'Welk psychosociaal conflict staat hier centraal?', 'Welke fase van Erikson herken je?'], [
    b('vertrouwen', 'Vertrouwen vs. wantrouwen', 'Zuigeling (0–18 maanden): consistente zorg geeft basisvertrouwen; deugd hoop.', 'Gaat over de vraag of de wereld en de verzorger betrouwbaar zijn.', [
      'Het dochtertje van {v}, zeven maanden oud, merkt dat er telkens iemand komt wanneer ze honger heeft of huilt.',
      'Een baby van vier maanden wordt in een instelling vaak urenlang niet opgepakt wanneer hij huilt.',
      '{m} en zijn partner reageren steeds voorspelbaar op de noden van hun pasgeboren zoon.',
    ]),
    b('autonomie', 'Autonomie vs. schaamte en twijfel', 'Peuter (18 maanden–3 jaar): zelf mogen exploreren geeft wil.', 'Zelf willen doen (stappen, klimmen, eten) en daarin gesteund of beknot worden.', [
      'De tweejarige zoon van {v} wil per se zelf zijn lepel vasthouden en roept "zelf doen!".',
      '{m} verbiedt zijn dochtertje van twee uit angst elk klimrek, waardoor ze niets meer durft.',
      'Een peuter mag in een veilig ingerichte kamer zelf rondstappen en kiezen welke schoenen hij aandoet.',
    ]),
    b('initiatief', 'Initiatief vs. schuldgevoel', 'Kleuter (3–5 jaar): zelf dingen ondernemen geeft doelgerichtheid.', 'Zelf plannen en iets ondernemen, met een doel.', [
      'Juf {v} laat haar kleuters van vier zelf bedenken en knutselen wat ze voor Moederdag willen geven.',
      'De vijfjarige {m} besluit "restaurantje" te openen en regelt zelf borden en menukaarten; zijn ouders spelen mee.',
      'Een kleuter die telkens een uitbrander krijgt wanneer hij zelf iets onderneemt, durft niets meer voor te stellen en voelt zich snel schuldig.',
    ]),
    b('vlijt', 'Vlijt vs. minderwaardigheid', 'Basisschool (6–12 jaar): vaardigheden leren geeft competentie.', 'Schoolse en andere vaardigheden leren en zich bekwaam (of niet) voelen.', [
      '{m}, negen jaar, oefent elke dag blokfluit en is trots wanneer hij het stuk foutloos speelt.',
      'Een meisje van acht krijgt steeds te horen dat haar rekenen niet deugt en begint te geloven dat ze niets kan.',
      'De tienjarige zoon van {v} werkt hard aan zijn zwembrevetten en vergelijkt zijn resultaat met dat van klasgenoten.',
    ]),
    b('identiteit', 'Identiteit vs. verwarring', 'Adolescentie (12–18 jaar): een eigen identiteit vinden; deugd trouw.', 'Experimenteren met rollen en stijlen om te weten wie je bent.', [
      '{v}, vijftien, verft haar haar, wisselt van vriendengroep en discussieert thuis over wat zíj belangrijk vindt.',
      'De zestienjarige {m} is eerst gamer, dan skater, dan klimaatactivist en vraagt zich af wie hij echt is.',
      'Een scholier van zeventien twijfelt tussen verschillende studierichtingen en levensstijlen en zet zich af tegen de keuze van zijn ouders.',
    ]),
    b('intimiteit', 'Intimiteit vs. isolement', 'Vroege volwassenheid (18–35 jaar): een hechte relatie aangaan; deugd liefde.', 'Verantwoordelijkheden en leven delen met een partner.', [
      '{m}, 27, gaat samenwonen en leert met zijn partner agenda, geld en huishouden te delen.',
      '{v} is 30, heeft veel kennissen maar durft zich in geen enkele relatie echt te binden en voelt zich alleen.',
      'Een jonge arts van 29 past haar loopbaanplannen aan om samen met haar partner een leven uit te bouwen.',
    ]),
    b('generativiteit', 'Generativiteit vs. stagnatie', 'Middelbare volwassenheid: doorgeven aan volgende generaties; deugd zorg.', 'Iets willen doorgeven of betekenen voor wie na je komt.', [
      '{v}, 52, begeleidt vrijwillig jonge collega’s omdat ze haar ervaring niet verloren wil laten gaan.',
      '{m} is 47, de kinderen zijn bijna het huis uit, en hij wordt jeugdtrainer om zijn waarden door te geven.',
      'Een vijftiger zegt dat zijn werk hem niets meer zegt en dat hij niets nalaat; hij voelt zich vastgeroest.',
      'Rosa, 58, geeft kooklessen aan jonge gezinnen uit de buurt zodat de recepten van haar moeder blijven bestaan.',
    ]),
    b('integriteit', 'Ego-integriteit vs. wanhoop', 'Late volwassenheid: vrede nemen met het geleefde leven; deugd wijsheid.', 'Terugblikken op het hele leven: aanvaarding of spijt.', [
      '{m}, 81, zegt: "Niet alles liep zoals gepland, maar het was mijn leven en het is goed zo."',
      '{v}, 78, piekert voortdurend over de kansen die ze liet liggen en vindt dat het nu te laat is om iets te herstellen.',
      'Een bewoner van een woonzorgcentrum maakt een levensboek en kijkt met rust terug op mooie en moeilijke jaren.',
    ]),
  ]),
  familie('hechting', HECHT, 'Gehechtheidstypes', ['Welk type gehechtheid is hier het meest waarschijnlijk?', 'Hoe zou Ainsworth deze gehechtheid noemen?'], [
    b('veilig', 'Veilige gehechtheid', 'Ouder als veilige uitvalsbasis; ontstaat door consistent sensitief reageren.', 'Bij hereniging zoekt het kind contact en is het snel getroost.', [
      'Het zoontje van {v} huilt als ze de speelkamer verlaat, kruipt bij haar terugkeer op schoot, bedaart snel en speelt daarna weer verder.',
      'Een dochtertje van 15 maanden verkent de wachtzaal, kijkt af en toe naar papa {m} en loopt naar hem toe als ze schrikt, om dan weer te gaan spelen.',
      'Een peuter huilt nauwelijks bij de scheiding, maar begroet zijn moeder bij terugkomst blij en zoekt haar duidelijk op boven de vreemde.',
    ]),
    b('vermijdend', 'Vermijdende gehechtheid', 'Kind lijkt niet gestrest en ontwijkt de ouder bij hereniging; door onvoldoende reageren en sterk zelfstandigheid aanmoedigen.', 'Negeert of vermijdt de ouder bij terugkeer en klampt zich niet vast.', [
      'Als {v} de kamer weer binnenkomt, kijkt haar zoontje nauwelijks op en schuift met zijn auto een andere kant uit.',
      'Een meisje van 18 maanden toont geen reactie wanneer papa {m} vertrekt en draait haar hoofd weg als hij terugkomt.',
      'Een peuter laat zich door een vreemde even goed bezighouden als door zijn moeder en begroet haar bij terugkomst pas laat en zonder toenadering te zoeken.',
    ]),
    b('afwerend', 'Afwerende (ambivalente) gehechtheid', 'Weinig exploratie, veel stress, boosheid en klampen tegelijk; door inconsistent reageren.', 'Nabijheid zoeken én boos afweren, moeilijk te troosten, nauwelijks exploreren.', [
      'Tommy blijft in de binnenspeeltuin tegen zijn moeder aan staan; hij speelt alleen zolang ze meedoet en komt terug zodra ze gaat zitten.',
      'Na de terugkeer van {v} wil haar dochter opgepakt worden, maar slaat en duwt haar tegelijk en blijft lang huilen.',
      'Het zoontje van {m} raakt volledig overstuur als papa de kamer verlaat en is daarna met niets te sussen, hoewel hij hem boos van zich af duwt.',
    ], {}),
    b('gedesorganiseerd', 'Gedesorganiseerde gehechtheid', 'Verwarde, tegenstrijdige gedragingen; door negatief en bedreigend zorggedrag.', 'Bevriezen, blik afwenden terwijl het nadert: geen samenhangende strategie.', [
      'Bij de terugkeer van haar vader loopt een peuter eerst naar hem toe, blijft dan halverwege als bevroren staan en kijkt met een lege blik weg.',
      'Een jongetje dat thuis mishandeld wordt, kruipt achterwaarts naar zijn moeder toe, met een vlakke gelaatsuitdrukking.',
      'Het meisje wil duidelijk bij haar verzorger zijn en er tegelijk van weg; haar gedrag is verward en tegenstrijdig.',
    ]),
  ], { klassieker: 'gehechtheid' }),
  familie('bowlby', HECHT, 'Fasen van Bowlby', ['In welke fase van gehechtheid zit dit kind?'], [
    b('geen', 'Nog geen gehechtheid', '0–6 weken: aangeboren signalen, geen verschil tussen vertrouwde en vreemde.', 'Reageert op iedereen hetzelfde.', [
      'Een baby van drie weken wordt even rustig bij een onbekende verpleegkundige als bij zijn moeder.',
      'Het pasgeboren dochtertje van {v} huilt en grijpt, maar maakt geen onderscheid tussen wie haar vasthoudt.',
    ]),
    b('beginnend', 'Beginnende gehechtheid', '6 weken tot 6–8 maanden: anders reageren op vertrouwden, nog geen scheidingsprotest.', 'Herkent en verkiest vertrouwden, maar protesteert nog niet bij vertrek.', [
      'Een baby van vier maanden lacht breder naar mama dan naar vreemden, maar huilt niet als ze de kamer verlaat.',
      'De zoon van {m} is drie maanden, kalmeert sneller bij zijn vader dan bij de buurvrouw, maar vindt het prima als vader weggaat.',
    ]),
    b('duidelijk', 'Duidelijke gehechtheid', '6–8 tot 18–24 maanden: scheidingsangst en veilige uitvalsbasis.', 'Protest bij scheiding.', [
      'Een baby van tien maanden die maandenlang vrolijk in de crèche bleef, begint nu hevig te huilen wanneer {v} vertrekt.',
      'Een kind van één jaar kruipt op verkenning, maar keert telkens naar {m} terug en raakt van streek als hij de deur uitgaat.',
    ]),
    b('wederkerig', 'Wederkerige relatie', 'Vanaf 18–24 maanden: taal en mentale voorstellingen; intern werkmodel.', 'Begrijpt dat de ouder blijft bestaan en terugkomt.', [
      'Een kind van twee en een half zegt: "Mama werken, straks terug" en speelt rustig verder.',
      'De driejarige dochter van {v} onderhandelt: eerst nog een verhaaltje en dan mag mama naar de winkel.',
    ]),
  ], { buren: ['hechting'] }),
  familie('piaget-adaptatie', PIA, 'Assimilatie en accommodatie', ['Welk proces van Piaget is dit?'], [
    b('assimilatie', 'Assimilatie', 'Iets nieuws interpreteren met een bestaand schema.', 'Het schema blijft; het nieuwe wordt erin gepast.', [
      'De peuter van {v} ziet voor het eerst een zebra en roept "paard!".',
      'Een baby die zijn eerste lepel pap krijgt, begint erop te zuigen zoals aan de borst.',
      'Een kind dat alleen honden kent, noemt een schaap op de boerderij "woef".',
    ]),
    b('accommodatie', 'Accommodatie', 'Een bestaand schema aanpassen of een nieuw schema maken.', 'Het schema verandert omdat het niet past.', [
      'Na enkele keren ontdekt de baby van {m} dat hij bij de lepel zijn mond moet openen in plaats van te zuigen.',
      'De peuter leert dat het gestreepte dier geen paard is maar een "zebra", een nieuwe categorie.',
      'Een kind merkt dat niet alles wat vliegt een vogel is en maakt een aparte groep voor vlinders.',
    ]),
    b('onevenwicht', 'Onevenwicht', 'Periode met meer accommodatie dan assimilatie: veel cognitieve verandering.', 'Veel schema’s worden tegelijk herschikt.', [
      'In enkele weken merkt een kind telkens dat zijn verklaringen niet kloppen en herwerkt het voortdurend zijn ideeën.',
      'Een peuter zit in een fase waarin bijna elke ervaring hem dwingt zijn kaders aan te passen.',
    ]),
    b('circulair', 'Circulaire reactie', 'Een toevallig ontdekt effect van eigen beweging steeds herhalen (sensorimotorisch).', 'Herhalen omwille van het effect.', [
      'Het zoontje van {v} schopt per ongeluk tegen zijn wieg, de mobiel beweegt, en nu schopt hij keer op keer.',
      'Een baby smakt toevallig met zijn lippen, hoort het geluid en blijft het herhalen.',
      'Een kind van zes maanden laat telkens opnieuw de rammelaar schudden om het geluid te horen.',
    ]),
  ]),
  familie('piaget-stadia', PIA, 'Stadia van Piaget', ['In welk stadium van Piaget situeer je dit het best?', 'Welk cognitief stadium herken je?'], [
    b('sensorimotorisch', 'Sensorimotorisch stadium', '0–2 jaar: de wereld verkennen via zintuigen en motoriek.', 'Denken gebeurt door te doen en te voelen.', [
      'Een kindje van acht maanden tilt een doekje op om het speeltje eronder terug te vinden.',
      'De zoon van {v} stopt elk voorwerp in zijn mond en laat het dan vallen om te zien wat er gebeurt.',
    ]),
    b('preoperationeel', 'Preoperationeel stadium', '2–7 jaar: symbolisch denken, maar egocentrisch en zonder conservatie.', 'Doen-alsof-spel, maar nog rigide denken.', [
      'Het dochtertje van {m} gebruikt een banaan als telefoon en laat haar pop "koorts" hebben.',
      'Een kind van vier verstopt zich door zijn eigen ogen te bedekken, overtuigd dat niemand hem nu ziet.',
      'Een kleuter is zeker dat er meer limonade in het hoge smalle glas zit dan in het brede.',
    ]),
    b('concreet', 'Concreet operationeel stadium', '7–11 jaar: logisch denken over concrete zaken: conservatie, classificatie, seriatie.', 'Logisch, maar gebonden aan het concrete.', [
      'Een jongen van negen legt uit dat het evenveel water is omdat je het terug kan gieten.',
      'Het dochtertje van {v} rangschikt tien stokjes vlot van kort naar lang en tekent een plattegrond van de klas.',
      'Een kind van acht begrijpt dat alle gele bloemen samen niet méér kunnen zijn dan alle bloemen.',
    ]),
    b('formeel', 'Formeel operationeel stadium', 'Vanaf 11 jaar: abstract en hypothetisch denken.', 'Redeneren over wat zou kunnen zijn.', [
      'De veertienjarige {m} bedenkt hoe de wereld eruit zou zien zonder geld en argumenteert daarover met zijn ouders.',
      'Een scholiere lost vergelijkingen met x op en vraagt zich af hoe haar leven gelopen was als ze elders was opgegroeid.',
    ]),
  ]),
  familie('piaget-begrippen', PIA, 'Denkvermogens bij kinderen', ['Welk begrip van Piaget wordt hier geïllustreerd?', 'Welk (on)vermogen zie je hier?'], [
    b('egocentrisme', 'Egocentrisme (kleuter)', 'Het eigen gezichtspunt niet kunnen onderscheiden van dat van een ander.', 'Denkt dat anderen zien, weten en voelen wat hij ziet, weet en voelt.', [
      'Een kleuter van vier zegt dat de pop aan de overkant van de maquette precies dezelfde berg ziet als hij.',
      'Aan de telefoon knikt het dochtertje van {v} "ja" tegen oma, zonder te beseffen dat oma dat niet ziet.',
      'Een jongetje met buikpijn begrijpt niet waarom de dokter moet vragen waar het zeer doet: dat voelt toch iedereen?',
    ]),
    b('conservatie', 'Conservatie', 'Inzien dat een hoeveelheid gelijk blijft als de vorm verandert.', 'Hoeveelheid versus uiterlijke vorm.', [
      'Na het platduwen van een bol klei weet {m}, 8 jaar, dat er nog evenveel klei is.',
      'Een vierjarige denkt dat zes snoepjes die verder uit elkaar liggen er meer geworden zijn; wat ontbreekt hem nog?',
      'Het zusje van {v} vindt dat haar broer meer sap kreeg omdat zijn glas hoger is; welk inzicht heeft ze nog niet?',
    ]),
    b('classificatie', 'Hiërarchische classificatie', 'Voorwerpen tegelijk in klassen en deelklassen kunnen indelen.', 'Deel versus geheel.', [
      'Op de vraag "zijn er meer rode snoepjes of meer snoepjes?" antwoordt het kind "meer rode"; welk vermogen ontbreekt?',
      '{m} begrijpt dat zijn hond zowel een teckel, een hond als een dier is.',
    ]),
    b('seriatie', 'Seriatie', 'Voorwerpen volgens een kenmerk rangschikken.', 'Ordenen van klein naar groot.', [
      '{v}, zeven jaar, zet de matroesjkapoppetjes en daarna stokjes correct van kort naar lang.',
      'Een kleuter legt stokjes met de bovenkanten oplopend, maar vergeet de onderkanten; welk vermogen is nog onvoldoende?',
    ]),
    b('decentratie', 'Decentratie', 'Op meerdere aspecten tegelijk letten.', 'Twee dimensies tegelijk in rekening brengen.', [
      '"Het glas is wel hoger, maar ook veel smaller," zegt {m}.',
      'Een meisje van negen merkt op dat de langere rij munten ook grotere tussenruimtes heeft.',
    ]),
    b('reversibiliteit', 'Reversibiliteit', 'Een reeks stappen mentaal kunnen omkeren.', 'In gedachten terugdraaien.', [
      '"Als je de rol weer opkneedt, is het opnieuw dezelfde bal," legt {v}, 8 jaar, uit.',
      'Een kind redeneert: giet het water terug in het eerste glas en je ziet dat er niets bij kwam.',
    ]),
  ], { buren: ['piaget-adaptatie'] }),
  familie('ziektebegrip', PIA, 'Ziektebegrip bij kinderen', ['In welk stadium van ziektebegrip zit deze verklaring?', 'Hoe noem je deze manier om ziekte te verklaren?'], [
    b('fenomenisme', 'Fenomenisme', 'Oorzaak is een externe, concrete gebeurtenis die tegelijk gebeurde maar ver weg is.', 'Op afstand en gelijktijdig, bv. de zon of een wolk.', [
      '"Ik ben verkouden door de zon," zegt het dochtertje van {v}.',
      '"Van de bomen ver in de straat heb ik buikpijn gekregen," vertelt een jongetje van drie.',
      'Een kind legt uit dat het ziek werd omdat het toen begon te waaien aan de overkant van het veld.',
    ]),
    b('besmetting', 'Besmetting', 'Oorzaak zijn mensen of dingen in de buurt die het kind niet raken.', 'Nabijheid zonder aanraking.', [
      '"Als iemand die hoest bij je in de buurt komt, dan krijg je het ook," zegt {m}, vijf jaar, zonder te weten hoe.',
      'Een kleuter denkt dat je verkouden wordt doordat je vlak naast een zieke klasgenoot zit, ook al raakt die je niet aan.',
      '"Het kwam omdat oma dichtbij stond en zij was ziek," verklaart een meisje van zes.',
    ]),
    b('contaminatie', 'Contaminatie', 'De oorzaak is "slecht" en vereist fysiek contact.', 'Er moet iets of iemand je aanraken.', [
      '"Ik raakte de vuile klink aan en zo kwam de ziekte op mij," zegt {v}, acht jaar.',
      '"De kou sloeg op mijn hoofd en daarom ben ik ziek," vertelt een jongen van acht.',
      'Een kind van negen is ervan overtuigd dat je pas ziek wordt als de snotneus van een ander echt tegen je huid komt.',
    ]),
    b('internalisatie', 'Internalisatie', 'De oorzaak zit in het lichaam, ingeslikt of ingeademd; organen nog vaag.', 'Het gaat naar binnen.', [
      '"Je ademt de bacillen in en dan zitten ze vanbinnen en word je moe," zegt {m}, tien jaar, zonder te weten welk orgaan.',
      'Een meisje van tien denkt dat je ziek wordt omdat je iets slechts doorslikt dat dan ergens in je buik of borst blijft.',
    ]),
    b('fysiologisch', 'Fysiologische verklaring', 'Storing van een specifiek orgaan met een duidelijke volgorde.', 'Orgaan en oorzakelijke ketting worden benoemd.', [
      '"Een virus komt in de cellen van je neusslijmvlies, vermenigvuldigt zich, en je afweer doet het slijmvlies zwellen," legt {v}, veertien, uit.',
      'Een dertienjarige beschrijft hoe zijn longen ontsteken door een bacterie, waardoor de gasuitwisseling moeilijker gaat.',
    ]),
    b('psychofysiologisch', 'Psychofysiologische verklaring', 'Integratie van lichamelijke en psychologische oorzaken.', 'Stress of gevoelens spelen mee naast het lichaam.', [
      '"Door de examenstress was mijn weerstand lager, daarom sloeg het virus toe," zegt de zeventienjarige {m}.',
      'Een studente van achttien verklaart haar koortsblaas door slaaptekort en piekeren in combinatie met een sluimerend virus.',
    ]),
  ], { klassieker: 'ziektebegrip' }),
  familie('adolescent', ADO, 'Denken van adolescenten', ['Welk verschijnsel uit de adolescentie is dit?'], [
    b('publiek', 'Imaginair publiek', 'Het gevoel voortdurend bekeken en beoordeeld te worden.', 'De denkbeeldige blik van anderen.', [
      '{v}, veertien, wil niet naar school met een puistje omdat "iedereen er de hele dag naar zal staren".',
      'Bij zijn eerste fuif durft {m} niet te dansen, overtuigd dat alle ogen op hem gericht zijn.',
      'Een meisje verkleedt zich drie keer omdat ze zeker weet dat de hele bus haar kledij zal bespreken.',
    ]),
    b('fabel', 'Persoonlijke fabel', 'Het gevoel uniek en onkwetsbaar te zijn.', '"Mij overkomt dat niet" of "niemand begrijpt mij".', [
      '{m}, zeventien, fietst zonder licht door het donker: ongevallen gebeuren alleen met anderen.',
      '"Jij kan niet begrijpen wat ik voel, niemand heeft ooit zo liefgehad," zegt {v} tegen haar moeder.',
      'Een jongere vrijt onbeschermd omdat hij ervan uitgaat dat hij toch geen soa zal oplopen.',
    ]),
    b('metacognitie', 'Metacognitie', 'Nadenken over het eigen denken.', 'Het eigen denkproces is het onderwerp.', [
      '{v}, zestien, merkt dat ze piekert en vraagt zich af waarom haar gedachten steeds dezelfde weg nemen.',
      '{m} evalueert zijn studiemethode: "ik denk dat ik te snel aanneem dat ik iets snap".',
    ]),
    b('pfc', 'Onrijpe prefrontale cortex', 'Impulsiviteit, zwakkere emotieregulatie; korte-termijnbeloning weegt zwaar.', 'Snelle beloning wint van latere gevolgen.', [
      '{m}, vijftien, weet dat hij moet slapen voor zijn examen, maar de kick van nog één spelletje wint telkens.',
      'Een meisje van zestien springt impulsief van een brug omdat het op dat moment geweldig leek, hoewel ze de risico’s kent.',
    ]),
  ]),
  familie('veroudering', OUD, 'Veranderingen op oudere leeftijd', ['Welk begrip is hier van toepassing?'], [
    b('recall', 'Actief herinneren (recall)', 'Informatie zelf ophalen; daalt al vanaf de middenvolwassenheid.', 'Zonder hulp moeten produceren.', [
      '{v}, 68, kan de naam van haar nieuwe buurman niet uit het hoofd opdiepen.',
      'In een test moet {m} zoveel mogelijk woorden van een eerder gelezen lijst opnoemen; hij scoort lager dan vroeger.',
    ]),
    b('herkenning', 'Herkennen (recognition)', 'Bekende informatie aanduiden; blijft met de leeftijd stabiel.', 'De informatie wordt aangeboden en moet herkend worden.', [
      'Als men {v}, 72, vier namen voorlegt, duidt ze zonder moeite die van haar nieuwe buurvrouw aan.',
      'Een 75-jarige haalt uit een lijst vlot de woorden die hij daarnet gezien heeft.',
    ]),
    b('gekristalliseerd', 'Gekristalliseerde intelligentie', 'Opgebouwde kennis en verbale vaardigheden; neemt eerder toe.', 'Wat je weet.', [
      '{m}, 70, wint nog altijd de kennisquiz met vragen over geschiedenis en woordbetekenissen.',
      'De woordenschat van {v} is op haar 65e groter dan op haar 30e.',
    ]),
    b('vloeibaar', 'Vloeibare intelligentie', 'Snel en abstract redeneren; piekt in de vroege volwassenheid.', 'Nieuwe problemen snel oplossen.', [
      '{v}, 60, merkt dat ze trager is dan haar kleinzoon bij puzzels waarin je figuren in gedachten moet draaien.',
      '{m} doet er op zijn 66e langer over om in een onbekend patroon de regel te ontdekken.',
    ]),
  ]),
]

export const VRAGEN: Kort[] = [
  ['h2-01', ERI, 'Een basisidee van Erikson is dat …', 'ook volwassenen zich blijven ontwikkelen, met per levensfase een eigen conflict.', 'Acht fasen van geboorte tot dood, elk met een ontwikkelingstaak en een deugd.', 'de ontwikkeling na de adolescentie voltooid is.', 'Erikson beschrijft nog drie volwassen fasen.', 'elke fase vooral door seksuele driften bepaald wordt.', 'Erikson spreekt over psychosociale taken.', 'een mislukte fase nooit gevolgen heeft voor latere fasen.', 'Een mislukte taak bemoeilijkt de volgende (stagnatie).'],
  ['h2-02', ERI, 'Een 16-jarige met diabetes type 1, die als kind altijd goed ingestelde waarden had, heeft nu sterk schommelende glykemieën. Welke verklaring past het best vanuit de ontwikkelingspsychologie?', 'De zoektocht naar een eigen identiteit botst met de strikte leefregels.', 'Tijdens de adolescentie loopt therapietrouw typisch achteruit: eigen weg zoeken, uitgaan, onverwacht eten.', 'Zijn vloeibare intelligentie neemt af.', 'Die piekt pas in de vroege volwassenheid.', 'Hij zit in de fase van vlijt versus minderwaardigheid.', 'Dat is de basisschoolleeftijd.', 'Hij heeft nog geen objectpermanentie.', 'Die verwerf je al in het eerste levensjaar.'],
  ['h2-03', ERI, 'Welke deugd ontstaat volgens Erikson als de ontwikkelingstaak van de peuter goed verloopt?', 'Wil', 'Autonomie versus schaamte en twijfel levert wil op.', 'Hoop', 'Hoop hoort bij vertrouwen versus wantrouwen (zuigeling).', 'Doelgerichtheid', 'Hoort bij initiatief versus schuldgevoel (kleuter).', 'Competentie', 'Hoort bij vlijt versus minderwaardigheid (basisschool).'],
  ['h2-04', HECHT, 'Wat toonde Harlows onderzoek met de draad- en de stoffen surrogaatmoeder aan?', 'Contactcomfort is belangrijker voor gehechtheid dan voeding.', 'De aapjes bleven bij de zachte moeder, ook als de melk bij de draadmoeder hing.', 'Gehechtheid ontstaat vooral door het stillen van honger.', 'Dat was de oude theorie die hiermee ontkracht werd.', 'Aapjes hechten zich niet aan een surrogaat.', 'Ze gebruikten de stoffen moeder wel als veilige basis.', 'De kwaliteit van gehechtheid is vooral genetisch bepaald.', 'Het onderzoek ging niet over erfelijkheid.', { klassieker: 'gehechtheid' }],
  ['h2-05', HECHT, 'Waarom kan gehechtheid niet volledig verklaard worden door voeding?', 'Kinderen hechten zich ook aan mensen die hen nooit voeden.', 'Bv. vaders of anderen die niet voeden.', 'Baby’s hebben geen honger in de eerste maanden.', 'Dat is onjuist en niet het argument.', 'Alleen borstvoeding leidt tot gehechtheid.', 'Dat zou de voedingstheorie net ondersteunen en klopt niet.', 'Gehechtheid begint pas na het tweede levensjaar.', 'Ze ontwikkelt zich al in het eerste jaar.'],
  ['h2-06', HECHT, 'Volgens de ethologische theorie van Bowlby is gehechtheid …', 'een evolutionair ontwikkeld gedrag dat de overlevingskans verhoogt.', 'Baby’s zenden aangeboren signalen uit die zorg uitlokken.', 'een geconditioneerde reactie op voedsel.', 'Dat is de behavioristische verklaring.', 'een onbewust seksueel conflict.', 'Dat is een psychoanalytische insteek.', 'pas mogelijk wanneer het kind kan spreken.', 'De eerste fasen verlopen vóór de taal.'],
  ['h2-07', HECHT, 'In het still face-paradigma stopt een moeder plots met reageren. Wat illustreert de reactie van de baby?', 'Baby’s hebben een aangeboren nood aan sociale interactie en proberen contact te herstellen.', 'De baby probeert met alle middelen reactie uit te lokken en raakt daarna overstuur.', 'Baby’s merken tot hun eerste jaar geen verschil in gelaatsuitdrukking.', 'Ze reageren net snel en duidelijk.', 'Gehechtheid steunt op voeding.', 'Het paradigma gaat over sociale wederkerigheid.', 'De baby is vermijdend gehecht.', 'Het is geen test van gehechtheidstype.'],
  ['h2-08', HECHT, 'Waarop baseert men in de vreemde situatie van Ainsworth vooral het gehechtheidstype?', 'Op het gedrag bij de hereniging met de ouder', 'Niet de scheidingsreactie alleen, maar vooral de hereniging is doorslaggevend.', 'Op de duur van het huilen bij vertrek alleen', 'Veilig gehechte kinderen kunnen huilen of niet.', 'Op de reactie op het speelgoed', 'Speelgoed is niet het criterium.', 'Op de leeftijd waarop het kind gaat stappen', 'Dat is motorische ontwikkeling.', { klassieker: 'gehechtheid' }],
  ['h2-09', HECHT, 'Wat leidt volgens de cursus typisch tot een afwerende (ambivalente) gehechtheid?', 'Inconsistent reageren op de noden van het kind', 'Nu eens wel, dan weer niet: het kind weet niet waarop het kan rekenen.', 'Consistent sensitief reageren', 'Dat leidt tot veilige gehechtheid.', 'Nauwelijks reageren en sterk zelfstandigheid eisen', 'Dat leidt tot vermijdende gehechtheid.', 'Mishandeling door de verzorger', 'Dat hoort vooral bij gedesorganiseerde gehechtheid.', { klassieker: 'gehechtheid' }],
  ['h2-10', HECHT, 'Wat klopt niet over gedesorganiseerde gehechtheid?', 'Ze ontstaat vooral doordat ouders de ene keer wel en de andere keer niet reageren.', 'Inconsistentie hoort bij afwerende gehechtheid; gedesorganiseerd hoort bij bedreigende zorg.', 'De verzorger is tegelijk bron van troost en van dreiging.', 'Dat klopt: er is geen oplossing voor het kind.', 'Het kind kan bevriezen of de blik afwenden.', 'Typische verwarde gedragingen.', 'Ze hangt samen met misbruik of negatief, onaangepast reageren.', 'Dat klopt volgens de cursus.', { type: 'niet', klassieker: 'gehechtheid' }],
  ['h2-11', HECHT, 'Wat is een intern werkmodel volgens Bowlby?', 'Verwachtingen over de beschikbaarheid van gehechtheidsfiguren bij stress', 'Het dient als model voor latere intieme relaties, maar niet onveranderlijk.', 'Een mentaal plan om objecten terug te vinden', 'Dat gaat over objectpermanentie.', 'Een onveranderlijke persoonlijkheidstrek vanaf de geboorte', 'Het ontstaat pas in de vierde fase en blijft plastisch.', 'Het geheugensysteem voor korte opslag', 'Dat is het werkgeheugen.'],
  ['h2-12', HECHT, 'Borstvoeding hangt samen met een hogere intelligentie. Welke voorzichtigheid is op zijn plaats?', 'Kenmerken van moeders die borstvoeding geven kunnen het verband mee verklaren.', 'Een mogelijke derde variabele: correlatie is geen causaliteit.', 'Het verband bewijst dat borstvoeding de enige oorzaak is.', 'Een correlatie bewijst geen oorzaak.', 'De WHO raadt borstvoeding af na drie weken.', 'De WHO raadt uitsluitend borstvoeding aan tot 6 maanden.', 'Intelligentie is niet meetbaar.', 'Ze wordt wel gemeten.', { type: 'onderzoek' }],
  ['h2-13', PIA, 'Een wiskundeleraar merkt dat zijn leerlingen van 10 jaar vlot rekenen met knikkers, maar vastlopen bij "stel dat x een onbekend getal is". Welke verklaring volgens Piaget past het best?', 'Abstract en hypothetisch denken ontwikkelt zich pas in het formeel operationele stadium.', 'Vanaf ongeveer 11 jaar.', 'Ze missen objectpermanentie.', 'Die is al rond het eerste jaar verworven.', 'Ze zijn nog preoperationeel egocentrisch.', 'Op 10 jaar is men concreet operationeel.', 'Hun gekristalliseerde intelligentie daalt.', 'Die neemt net toe.'],
  ['h2-14', PIA, 'Welke uitspraak past bij Piagets visie?', 'Kinderen bouwen kennis actief op door hun wereld te manipuleren en te verkennen.', 'Denken is geïnternaliseerd doen.', 'Kinderen zijn onbeschreven bladen die kennis passief ontvangen.', 'Piaget benadrukt de actieve rol van het kind.', 'Cognitieve ontwikkeling is niets anders dan conditionering.', 'Dat is een behavioristische visie.', 'Kinderen denken als volwassenen, maar weten minder.', 'Hun denken is kwalitatief anders per stadium.'],
  ['h2-15', PIA, 'Een kleuter van 4 die met de arts praat over zijn verkoudheid, kan het best uitleg krijgen die …', 'concreet is en aansluit bij wat hij zelf ziet, zonder abstracte lichaamsprocessen.', 'Preoperationele kinderen denken concreet en vanuit eigen perspectief.', 'de immuunrespons stap voor stap beschrijft.', 'Dat vraagt formeel operationeel denken.', 'statistische kansen op herstel geeft.', 'Abstracte kansen begrijpt hij niet.', 'vergelijkt met alternatieve hypothetische scenario’s.', 'Hypothetisch denken komt veel later.'],
  ['h2-16', PIA, 'Egocentrisme bij de kleuter hangt volgens de cursus samen met …', 'een nog beperkte theory of mind.', 'Het vermogen om zich in te leven in wat een ander denkt en voelt is nog beperkt.', 'een slechte band met de ouders.', 'Het is een normale cognitieve beperking.', 'een bewuste keuze om zichzelf voorop te stellen.', 'De kleuter kán het nog niet.', 'een onrijpe gekristalliseerde intelligentie.', 'Dat is niet de aangehaalde verklaring.'],
  ['h2-17', PIA, 'Volgens welke ontwikkeling lukken conservatietaken in het concreet operationele stadium?', 'Decentratie en reversibiliteit', 'Op meerdere aspecten letten en stappen mentaal kunnen omkeren.', 'Egocentrisme en animisme', 'Egocentrisme neemt net af.', 'Objectpermanentie en circulaire reacties', 'Die horen bij het sensorimotorische stadium.', 'Metacognitie en hypothetisch denken', 'Die horen bij de adolescentie.'],
  ['h2-18', ADO, 'Wat is het verschil tussen het egocentrisme van een kleuter en dat van een adolescent?', 'De kleuter kan andermans perspectief niet innemen; de adolescent kan dat wel, maar voelt zich centraal.', 'Bij de adolescent komt het voort uit de intense bezigheid met de eigen identiteit.', 'De adolescent kan andermans perspectief niet meer innemen.', 'Hij kan dat net wel.', 'Bij de kleuter is het een uiting van de persoonlijke fabel.', 'De persoonlijke fabel hoort bij de adolescentie.', 'Er is geen verschil.', 'Het gaat om een ander mechanisme.'],
  ['h2-19', ADO, 'Welk effect heeft een vroege puberteit volgens de cursus doorgaans op het zelfbeeld?', 'Negatief bij meisjes, positief bij jongens', 'Zo staat het in de cursus.', 'Positief bij meisjes, negatief bij jongens', 'Net omgekeerd.', 'Positief bij beide', 'Bij meisjes is het effect negatief.', 'Geen enkel effect', 'Er is wel een verschil naar geslacht.'],
  ['h2-20', ADO, 'Huisarts Karim ziet een 15-jarige die met haar vader op consultatie komt voor "moeheid". Wat is, gezien haar levensfase, het meest aangewezen?', 'Haar ook de kans geven om even zonder ouder te spreken.', 'Privacy en vertrouwelijkheid zijn belangrijk, al hebben ouders recht op informatie.', 'Alle vragen aan de vader stellen omdat zij minderjarig is.', 'Dat miskent haar groeiende autonomie.', 'De vader systematisch elke informatie weigeren.', 'Ouders hebben wel recht op informatie.', 'Haar toespreken in kinderlijke taal.', 'Ze kan abstract denken.'],
  ['h2-21', ADO, 'Wat klopt niet over adolescenten?', 'De meeste adolescenten rebelleren sterk tegen hun ouders.', 'Slechts een minderheid rebelleert.', 'Leeftijdsgenoten worden belangrijker.', 'Dat klopt.', 'De prefrontale cortex is nog niet volledig rijp.', 'Dat klopt.', 'Korte-termijnbeloningen wegen zwaar.', 'Dat klopt.', { type: 'niet' }],
  ['h2-22', VOLW, 'Het denken van een jongvolwassene verandert typisch van …', 'dualistisch (zwart-wit) naar relativistisch.', 'Meerdere waarden kunnen naast elkaar bestaan, met tolerantie voor imperfectie.', 'relativistisch naar dualistisch.', 'Net omgekeerd.', 'abstract naar sensorimotorisch.', 'Dat is geen volwassen ontwikkeling.', 'symbolisch naar egocentrisch.', 'Niet beschreven.'],
  ['h2-23', VOLW, 'Welke uitspraak over de midlifecrisis klopt volgens de cursus?', 'Er is geen empirische evidentie voor een piek van emotionele instabiliteit rond 40.', 'Ze heeft weinig theoretische en geen empirische basis.', 'Ze treft de meerderheid rond de leeftijd van 40.', 'Daarvoor is geen bewijs.', 'Ze is de negende fase van Erikson.', 'Erikson heeft acht fasen en geen midlifecrisis.', 'Ze is een biologisch noodzakelijke overgang.', 'Daarvoor is geen bewijs.'],
  ['h2-24', VOLW, 'Waarom is de middelbare volwassenheid voor een arts belangrijk, ondanks de relatieve stabiliteit?', 'Veel grote gezondheidsrisico’s worden in die lange periode opgebouwd of vermeden.', 'Jaren van roken, drinken, weinig bewegen of stress tellen op.', 'Gedrag kan dan niet meer veranderen.', 'Verandering is er wel mogelijk.', 'De vloeibare intelligentie piekt er.', 'Die piekt in de vroege volwassenheid.', 'Scheidingsangst keert dan terug.', 'Niet van toepassing.'],
  ['h2-25', OUD, 'Waarom hebben 75-plussers een hoger risico op dodelijke verkeersongevallen?', 'Achteruitgang van zintuigen en tragere reactietijd', 'Ook na correctie voor de gereden kilometers.', 'Omdat ze veel meer kilometers rijden', 'Het risico blijft verhoogd na correctie voor kilometers.', 'Door de persoonlijke fabel', 'Die hoort bij adolescenten.', 'Door een dalende gekristalliseerde intelligentie', 'Die blijft stabiel of neemt toe.'],
  ['h2-26', OUD, 'Welk zintuig gaat het vroegst en geleidelijkst achteruit?', 'Het gehoor', 'Al vóór 30 jaar begint de daling.', 'Het zicht', 'Vooral vanaf ongeveer 70 jaar.', 'De reuk', 'Vooral vanaf ongeveer 70 jaar.', 'De tastzin vanaf 85', 'Wordt niet zo beschreven.'],
  ['h2-27', OUD, 'Een 74-jarige patiënt vraagt of zijn taalvermogen achteruit zal gaan. Wat zeg je op basis van de cursus?', 'Taalbegrip blijft goed; woorden vinden en zinnen plannen kan trager gaan.', 'Er is geen achteruitgang in begrip, wel in woordvinding en vlotheid.', 'Zowel begrip als woordenschat gaan sterk achteruit.', 'Begrip en woordenschat blijven behouden.', 'Alleen het begrip gaat achteruit.', 'Net het begrip blijft.', 'Er verandert niets aan het taalgebruik.', 'Woorden vinden wordt moeilijker.'],
  ['h2-28', OUD, 'Welke uitspraak over levenssatisfactie op oudere leeftijd klopt?', 'Tot op hoge leeftijd zijn de verschillen met jongeren klein; pas op zeer hoge leeftijd daalt het welbevinden.', 'Inglehart vond slechts triviale leeftijdsverschillen.', '65-plussers zijn duidelijk ongelukkiger dan jongeren.', 'Dat is een stereotype.', 'Levenssatisfactie stijgt eindeloos met de leeftijd.', 'Op zeer hoge leeftijd daalt ze.', 'Ze hangt alleen af van het inkomen.', 'Dat wordt niet beweerd.'],
  ['h2-29', OUD, 'Wat is een risicofactor voor oudermishandeling volgens de cursus?', 'Een afhankelijke relatie tussen dader en slachtoffer', 'Samen met cognitieve problemen, stress bij de dader en eerder familiaal geweld.', 'Een groot sociaal netwerk van het slachtoffer', 'Isolatie verhoogt net het risico.', 'Een goede cognitieve toestand van het slachtoffer', 'Cognitieve problemen verhogen het risico.', 'Een hoge levenssatisfactie', 'Niet genoemd als risicofactor.'],
  ['h2-30', OUD, 'Zorgverlener Marco spreekt een 82-jarige patiënt standaard aan met luide, trage zinnetjes en "mijn jongen". Wat is het belangrijkste bezwaar?', 'Het is stereotyperend en denigrerend; er zijn grote verschillen tussen ouderen.', 'Niet iedereen moet trager of luider aangesproken worden.', 'Ouderen horen doorgaans beter dan jongeren.', 'Het gehoor gaat achteruit, maar niet bij iedereen even sterk.', 'Het verlaagt hun gekristalliseerde intelligentie.', 'Dat is niet het punt.', 'Het is beter om via de kinderen te spreken.', 'Dat zou de patiënt nog meer infantiliseren.'],
]

export const GROEPEN = [
  groep('h2-erikson', ERI, 'de theorie van Erikson', [
    'Er zijn acht fasen van geboorte tot dood.',
    'Elke fase heeft twee tegenpolen en bij succes een deugd.',
    'Gezondheidsproblemen kunnen het volbrengen van ontwikkelingstaken verstoren.',
    'Generativiteit gaat over doorgeven aan volgende generaties.',
    'In de adolescentie staat identiteit tegenover verwarring.',
    'In de vroege volwassenheid staat intimiteit tegenover isolement.',
  ], [
    ['De fasen stoppen na de adolescentie.', 'Er zijn nog drie volwassen fasen.'],
    ['Autonomie versus schaamte is de taak van de zuigeling.', 'Dat is de peuter; de zuigeling: vertrouwen versus wantrouwen.'],
    ['Ego-integriteit is de taak van de vroege volwassenheid.', 'Ze hoort bij de late volwassenheid.'],
    ['Initiatief versus schuldgevoel speelt op de basisschoolleeftijd.', 'Het is de kleuterfase; basisschool = vlijt versus minderwaardigheid.'],
    ['De leeftijdsgrenzen zijn bij volwassenen even strikt als bij kinderen.', 'Bij volwassenen zijn ze veel minder strikt.'],
  ]),
  groep('h2-gehechtheid', HECHT, 'gehechtheid', [
    'Gehechtheid geeft troost door nabijheid in tijden van stress.',
    'De theorie van Bowlby is vandaag de meest aanvaarde.',
    'Scheidingsangst is typisch tussen ongeveer 6 en 15 maanden.',
    'Veilige gehechtheid komt het meest voor.',
    'Een gehechtheidsfiguur hoeft niet de biologische ouder te zijn.',
    'Onveilige gehechtheid kan later nog deels hersteld worden.',
  ], [
    ['Een vermijdend gehecht kind is bij hereniging moeilijk te troosten en duwt de ouder boos weg.', 'Dat is afwerend/ambivalent; vermijdend ontwijkt de ouder.'],
    ['Baby’s vertonen al in de eerste weken scheidingsangst.', 'In de eerste fase maken ze nog geen onderscheid.'],
    ['Scheidingsangst in de crèche wijst op een trauma.', 'Het is een normale ontwikkelingsfase.'],
    ['Onveilige gehechtheid voorspelt latere relatieproblemen met zekerheid.', 'De voorspelling is niet zeker; de hersenen zijn plastisch.'],
    ['Harlows aapjes verkozen de draadmoeder met melk.', 'Ze verkozen de zachte moeder.'],
  ], 'gehechtheid'),
  groep('h2-piaget', PIA, 'de cognitieve ontwikkeling volgens Piaget', [
    'Adaptatie bestaat uit assimilatie en accommodatie.',
    'Objectpermanentie ontwikkelt zich in het sensorimotorische stadium.',
    'Doen-alsof-spel past bij het preoperationele stadium.',
    'Seriatie en conservatie horen bij het concreet operationele stadium.',
    'Hypothetisch denken hoort bij het formeel operationele stadium.',
    'Symbolische activiteit neemt sterk toe dankzij taal.',
  ], [
    ['Bij accommodatie pas je nieuwe informatie in een bestaand schema zonder dat te veranderen.', 'Dat is assimilatie.'],
    ['Een kleuter kan al hypothetisch redeneren.', 'Dat komt pas vanaf ongeveer 11 jaar.'],
    ['Conservatie lukt meestal vanaf 3 jaar.', 'Pas in het concreet operationele stadium (7–11 jaar).'],
    ['Het drie-bergenprobleem test seriatie.', 'Het test egocentrisme.'],
    ['In de preoperationele fase denkt een kind flexibel over meerdere aspecten tegelijk.', 'Het denken is dan rigide en op één aspect gericht.'],
  ]),
  groep('h2-ouder', OUD, 'ouder worden', [
    'Gekristalliseerde intelligentie neemt eerder toe met de leeftijd.',
    'Vloeibare intelligentie piekt in de vroege volwassenheid.',
    'Herkennen blijft stabieler dan actief herinneren.',
    'Het sociale netwerk krimpt vaak, met risico op isolatie.',
    'Gedragsverandering is moeilijker omdat het om gewoontegedrag gaat.',
    'Er zijn grote verschillen tussen ouderen onderling.',
  ], [
    ['Actief herinneren daalt pas na 80 jaar.', 'Het daalt al vanaf de middenvolwassenheid.'],
    ['Taalbegrip gaat sterk achteruit na 65.', 'Taalbegrip blijft; woordvinding wordt moeilijker.'],
    ['Het gehoor blijft goed tot 70 jaar.', 'De daling begint al vroeg en verloopt geleidelijk.'],
    ['Vanaf 65 jaar daalt de levenstevredenheid sterk.', 'De verschillen zijn tot zeer hoge leeftijd klein.'],
    ['Gezondheidsgedrag heeft op oudere leeftijd geen zin meer.', 'Risico’s stapelen zich verder op en mensen leven nog lang.'],
  ]),
]
