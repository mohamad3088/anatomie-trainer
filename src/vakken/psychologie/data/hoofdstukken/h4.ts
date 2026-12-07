// H4 Het geheugen. Bron: samenvatting H4 (Van Diest, les I.4 + verplichte teksten Brysbaert).
import { b, familie, groep } from '../helpers'
import type { Kort } from '../../types'

const INL = 'ps4-inleiding-feilbaar-maar-trainbaar'
const AS = 'ps4-geheugenmodel-atkinson-shiffrin'
const WG = 'ps4-werkgeheugen'
const LTG = 'ps4-modernere-visie-langetermijngeheugen'
const FEIL = 'ps4-feilbare-langetermijngeheugen'

export const FAMILIES = [
  familie('zonden', INL, 'De zeven zonden van het geheugen', ['Welke "zonde van het geheugen" (Schacter) is dit?', 'Van welk probleem uit de zeven zonden van het geheugen is dit een voorbeeld?'], [
    b('vluchtigheid', 'Vluchtigheid', 'De accuraatheid daalt met de tijd.', 'Alleen het verstrijken van tijd maakt de herinnering vager.', [
      '{v} wist vorige week nog precies wat er in de nascholing gezegd werd; nu, maanden later, zijn alleen vage lijnen over.',
      'Een patiënt herinnert zich van een uitleg van drie jaar geleden nog slechts dat het "iets met de schildklier" was.',
      '{m} kon vlak na de reis elk hotel noemen, een jaar later niet meer.',
    ]),
    b('verstrooidheid', 'Verstrooidheid', 'Waaraan we geen aandacht gaven, kunnen we niet onthouden.', 'De informatie is nooit echt binnengekomen omdat de aandacht elders was.', [
      '{m} legt zijn sleutels neer terwijl hij aan het bellen is en heeft later geen idee waar.',
      'Deelnemers die passes tellen, merken de persoon in gorillapak niet op en weten er achteraf niets van.',
      '{v} zat tijdens de uitleg op haar gsm en weet niet meer welke dosis de arts noemde.',
    ]),
    b('blokkering', 'Blokkering', 'Een herinnering is tijdelijk niet toegankelijk.', 'Het ligt op het puntje van de tong; later komt het toch.', [
      '{v} weet zeker dat ze de naam van die acteur kent, ze voelt de beginletter, maar het komt er niet uit; een uur later wel.',
      'Op een mondeling examen krijgt {m} de term "hippocampus" niet over zijn lippen, hoewel hij ze net nog wist.',
    ]),
    b('suggestibiliteit', 'Suggestibiliteit', 'Tijdens het oproepen verkeerde informatie van buiten opnemen.', 'Een vraag of opmerking van een ander plant een detail.', [
      'Nadat een agent vraagt "hoe groot was de baard van de dader?", herinnert {v} zich plots een baard die er niet was.',
      'Een therapeut vraagt herhaaldelijk of er vroeger niet iets met een oom gebeurde, en de cliënt begint zich details te "herinneren".',
      '{m} hoort een collega zeggen dat de patiënt hoestte, en is daarna zeker dat hij dat zelf gehoord heeft bij de vraag ernaar.',
    ]),
    b('vertekening', 'Vertekening (bias)', 'Herinneringen worden gekleurd door huidige kennis, overtuigingen en emoties.', 'Wie je nu bent of wat je nu voelt, herschrijft het verleden.', [
      '{v} heeft vandaag veel pijn en vertelt dat de pijn vorige maand ook "voortdurend ondraaglijk" was, al noteerde ze toen lage scores.',
      'Nu zijn relatie slecht gaat, herinnert {m} zich van de gezamenlijke vakantie vooral de ruzies.',
      'Een supporter wiens ploeg kampioen werd, herinnert zich dat hij daar al in augustus zeker van was.',
    ]),
    b('misattributie', 'Misattributie', 'De herinnering klopt, maar de bron of context niet.', 'Iets echts aan de verkeerde bron toeschrijven.', [
      '{m} stelt in een vergadering "zijn" idee voor, dat hij eigenlijk vorige maand van een collega hoorde.',
      '{v} denkt dat ze een medisch feit in een handboek las, terwijl het uit een reclame kwam.',
      'Een componist schrijft onbewust een melodie na die hij ooit hoorde en denkt dat ze van hem is.',
    ]),
    b('persistentie', 'Persistentie', 'Ongewilde herinneringen blijven zich opdringen.', 'Je wilt het vergeten, maar het blijft terugkomen.', [
      'Na een zwaar ongeval ziet {m} het beeld telkens opnieuw voor zich, ook ’s nachts.',
      '{v} kan de blunder uit haar presentatie niet uit haar hoofd krijgen; ze duikt de hele dag op.',
      'Een brandweerman met PTSS herbeleeft ongewild de geur en geluiden van één interventie.',
    ]),
  ], { klassieker: 'zonden' }),
  familie('geheugenstructuren', AS, 'Geheugentypes in het model', ['Op welk geheugensysteem steunt dit vooral?', 'Welk onderdeel van het geheugen speelt hier?'], [
    b('iconisch', 'Iconisch (visueel sensorisch) geheugen', 'Visuele buffer met grote capaciteit die na 250 ms tot 1 s verdwijnt.', 'Zeer kort, visueel, veel items.', [
      'Na een flits van 50 ms met twaalf letters kan {v} nog elke rij weergeven die onmiddellijk met een toon wordt aangeduid.',
      '{m} zwaait in het donker met een lichtstokje en ziet heel even een doorlopende lijn.',
    ]),
    b('echoisch', 'Echoïsch (auditief sensorisch) geheugen', 'Auditieve buffer van 2 à 3 seconden.', 'Geluid dat nog even naklinkt zonder dat je erop lette.', [
      '{m} vraagt "wat zei je?" en beseft het antwoord al voor de ander het herhaalt, want de klanken hingen nog even na.',
      'Je kan een zin volgen omdat de vorige woorden nog enkele seconden "in je oren zitten".',
    ]),
    b('haptisch', 'Haptisch geheugen', 'Korte buffer voor tactiele informatie.', 'Aanraking, druk, trilling.', [
      '{v} voelt nog even na met hoeveel kracht ze het glas vasthield en tilt het daardoor precies goed op.',
      'Na een tik op de schouder weet {m} heel even nog exact waar die zat, zonder te kijken.',
    ]),
    b('ktg', 'Kortetermijngeheugen', 'Beperkte (7 ± 2 chunks), fragiele opslag van wat nu in het bewustzijn is.', 'Weinig plaatsen; weg zodra je niet herhaalt of afgeleid wordt.', [
      '{v} herhaalt een telefoonnummer tot ze het ingetikt heeft; de deurbel gaat en het is weg.',
      'Een patiënt krijgt 30 instructies in vijf minuten en kan er bij het buitengaan maar een handvol noemen.',
      'H.M. kon een getal enkele minuten vasthouden door het voortdurend te herhalen.',
    ]),
    b('ltg', 'Langetermijngeheugen', 'Blijvende opslag met in principe onbeperkte capaciteit.', 'Na lange tijd en afleiding nog beschikbaar.', [
      '{m} weet nog hoe zijn kleuterjuf heette, vijftig jaar later.',
      'Na een nacht slapen en een hele werkdag kan {v} de anatomische structuren van gisteren nog noemen.',
    ]),
  ]),
  familie('werkgeheugen', WG, 'Onderdelen van het werkgeheugen', ['Welke component van het werkgeheugen wordt hier vooral belast?'], [
    b('lus', 'Fonologische lus', 'Tijdelijke opslag en verversen van klank- of spraakinformatie.', 'Innerlijk herhalen van woorden of cijfers.', [
      '{v} mompelt "34, 34, 34" om een tussenresultaat bij 16 × 28 vast te houden.',
      '{m} herhaalt in stilte een kamernummer terwijl hij door de gang loopt.',
      'Een student die de hele tijd luidop "de de de" moet zeggen, heeft moeite om een rijtje woorden te onthouden.',
    ]),
    b('schetsblad', 'Visuospatiaal schetsblad', 'Opslag en bewerking van visuele en ruimtelijke informatie.', 'Beelden en posities in gedachten.', [
      '{m} stelt zich voor hoe de zetel gedraaid door het deurgat kan.',
      '{v} onthoudt waar op de monitor de afwijking zat terwijl ze het verslag opent.',
    ]),
    b('executive', 'Centrale verwerker', 'Verdeelt en richt aandacht, selecteert, negeert en haalt informatie uit het LTG.', 'Sturen en verdelen van de aandacht.', [
      '{v} moet op echt willekeurige momenten op tafel tikken terwijl ze maaltafels opzegt; ze wordt daardoor trager.',
      '{m} negeert op de spoed het lawaai en richt zich op de monitor, terwijl hij uit zijn geheugen de dosis ophaalt.',
      'Een chirurg verdeelt zijn aandacht tussen het gesprek en zijn handelingen en bepaalt wat voorrang krijgt.',
    ]),
  ], { buren: ['geheugenstructuren'] }),
  familie('ltgsoorten', LTG, 'Soorten langetermijngeheugen', ['Welk soort geheugen wordt hier gebruikt?', 'Om welk geheugen gaat het?'], [
    b('episodisch', 'Episodisch geheugen', 'Herinneringen aan eigen belevenissen, met tijd en plaats.', 'Iets wat jij zelf meemaakte.', [
      '{v} vertelt hoe ze vorige zomer in Lissabon haar portefeuille kwijtraakte.',
      '{m} weet nog waar hij stond toen hij zijn examenresultaat zag.',
      'Een patiënte beschrijft de dag waarop ze voor het eerst de pijn in haar borst voelde.',
    ]),
    b('semantisch', 'Semantisch geheugen', 'Algemene kennis en betekenissen.', 'Feiten weten zonder te weten wanneer je ze leerde.', [
      '{m} weet dat de normale lichaamstemperatuur ongeveer 37 graden is.',
      '{v} weet wat het woord "bradycardie" betekent.',
      'Een patiënt weet dat Brussel de hoofdstad van België is, maar niet wat hij gisteren at.',
    ]),
    b('procedureel', 'Procedureel geheugen', 'Weten hoe: vaardigheden, moeilijk onder woorden te brengen.', 'Het kunnen blijkt uit het doen.', [
      '{v} fietst na jaren weer weg zonder na te denken.',
      'H.M. werd elke dag beter in spiegeltekenen, al herinnerde hij zich de oefening niet.',
      '{m} typt vlot, maar kan niet zeggen waar op het toetsenbord de letter "v" zit.',
    ]),
  ], { klassieker: 'episodisch', lokazen: [['Sensorisch geheugen', 'Dat houdt prikkels maar een fractie van seconden vast.']] }),
  familie('interferentie', LTG, 'Waarom we vergeten', ['Wat verklaart dit het best?', 'Welk fenomeen is hier aan het werk?'], [
    b('proactief', 'Proactieve interferentie', 'Oude informatie hindert het oproepen van nieuwe.', 'Het oude spoor stoort het nieuwe.', [
      'In januari schrijft {v} nog steeds het vorige jaartal op haar briefjes.',
      '{m} heeft een nieuwe pincode, maar zijn vingers en hoofd komen telkens met de oude.',
      'Na jaren de oude medicatienaam te gebruiken, kan de verpleegkundige de nieuwe merknaam maar niet onthouden.',
    ]),
    b('retroactief', 'Retroactieve interferentie', 'Nieuwe informatie hindert het oproepen van oude.', 'Wat later geleerd werd, verdringt het vroegere.', [
      'Sinds {v} Spaans leert, vindt ze haar Franse woorden niet meer.',
      '{m} kreeg een nieuw telefoonnummer en kan zijn oude nummer niet meer noemen.',
      'Na de lessen over een nieuw classificatiesysteem weet de arts de oude indeling niet meer terug te halen.',
    ]),
    b('encodering', 'Onnauwkeurige encodering', 'De informatie werd nooit goed opgeslagen.', 'Het probleem zit al bij de opslag, niet bij later leren.', [
      '{m} heeft duizenden keren een briefje van 10 euro in handen gehad, maar kan niet zeggen wat erop staat.',
      '{v} kan uit vier varianten het juiste logo van haar eigen gsm-merk niet aanduiden.',
    ]),
    b('cue', 'Ontbrekende oproepaanwijzing', 'De informatie is opgeslagen, maar er is niets dat ze activeert.', 'Met een hint komt het wel boven.', [
      '{v} kan de woorden niet opnoemen, tot iemand zegt "er zaten ook meubels bij": dan komen "bed" en "stoel" vlot.',
      '{m} herkent een vroegere buurman niet in de supermarkt, tot die zijn oude straat noemt en alles terugkomt.',
    ]),
  ]),
  familie('cues', FEIL, 'Oproepaanwijzingen', ['Welk principe verklaart dit?', 'Welke soort oproepaanwijzing speelt hier?'], [
    b('plaats', 'Plaatsafhankelijk geheugen', 'Beter oproepen op de plaats waar je leerde.', 'Dezelfde fysieke omgeving.', [
      'Duikers die woorden onder water leerden, herinnerden er onder water meer dan op het droge.',
      '{v} sluit op het examen haar ogen en stelt zich haar bureau voor, waarna de term terugkomt.',
    ]),
    b('stemming', 'Stemmingsafhankelijk geheugen', 'Beter oproepen in dezelfde gemoedstoestand als bij het leren.', 'Dezelfde stemming bij leren en ophalen.', [
      'Wat {m} in een opperbeste bui leerde, komt makkelijker terug als hij weer vrolijk is.',
      'Wanneer {v} somber is, schieten haar vooral gebeurtenissen te binnen die ze in sombere periodes meemaakte.',
    ]),
    b('geur', 'Proust-fenomeen (geur)', 'Geuren roepen emoties en vroege autobiografische herinneringen op.', 'Een geur brengt je plots terug in de tijd.', [
      'De geur van een bepaalde zeep brengt {v} ineens levendig terug naar het huis van haar grootmoeder.',
      '{m} ruikt ontsmettingsmiddel en voelt weer de angst van zijn eerste ziekenhuisopname als kind.',
    ]),
    b('distinctie', 'Distinctiviteit (isolatie-effect)', 'Een aanwijzing werkt het best als ze maar met één spoor verbonden is.', 'Uniek is beter dan algemeen.', [
      '{v} herinnert zich "de patiënt die een naald had ingeslikt" meteen, maar niet "die patiënt met hoofdpijn".',
      'De naam bij "de thesisstudente met het blauwe haar" komt vlotter dan bij "die studente".',
    ]),
  ], { buren: ['interferentie'] }),
  familie('reconstructie', FEIL, 'Reconstructie van herinneringen', ['Welk onderzoek of begrip wordt hier geïllustreerd?'], [
    b('schema', 'Invullen via schema’s en scripts', 'Voorkennis over hoe iets gewoonlijk verloopt vult gaten op.', 'Wat "normaal" gebeurt, wordt erbij herinnerd.', [
      '{m} is zeker dat de kelner de rekening bracht, hoewel hij aan de toog betaalde: zo gaat het toch altijd op restaurant.',
      '{v} "herinnert" zich een stethoscoop in een dokterskabinet op een foto waarop er geen was.',
    ]),
    b('woordlijst', 'Valse herinnering bij woordenlijsten (Roediger & McDermott)', 'Een niet-aangeboden kernwoord wordt toch "herinnerd".', 'Verwante woorden activeren het ontbrekende kernwoord.', [
      'Na "draad, speld, naaien, scherp, oog" is {v} er zeker van dat ook "naald" in de lijst stond.',
      'Proefpersonen horen "bed, droom, nacht, pyjama" en noemen daarna ook "slapen", dat niet voorkwam.',
    ]),
    b('misinformatie', 'Misleidende vraagstelling (Loftus & Palmer)', 'De woordkeuze van een vraag verandert de herinnering.', 'Het werkwoord in de vraag kleurt wat men gezien denkt te hebben.', [
      'Getuigen die gevraagd werd hoe snel de auto’s "tegen elkaar smakten", zagen een week later vaker (niet bestaand) gebroken glas.',
      '{m} schat een hogere snelheid wanneer de verzekeraar vraagt hoe hard de wagen "inbeukte" dan wanneer hij "raakte" zegt.',
    ]),
    b('mall', 'Ingeplante autobiografische herinnering ("lost in the mall")', 'Een verzonnen jeugdgebeurtenis wordt door een deel als echt herinnerd.', 'Een hele gebeurtenis die nooit plaatsvond.', [
      'Nadat haar broer vertelt dat ze als vijfjarige verloren liep in een winkelcentrum (wat nooit gebeurde), beschrijft {v} de dame die haar terugbracht.',
      '{m} krijgt tussen echte familieverhalen één verzonnen voorval en haalt er na enkele gesprekken levendige details bij.',
    ]),
  ]),
  familie('amnesie', FEIL, 'Vormen van geheugenverlies', ['Welke term past hier?', 'Hoe noem je dit geheugenverschijnsel?'], [
    b('anterograad', 'Anterograde amnesie', 'Na het letsel geen nieuwe herinneringen meer kunnen vormen.', 'Het probleem zit in alles wat ná het letsel komt.', [
      'Sinds zijn hersenontsteking moet {m} elke ochtend opnieuw kennismaken met de verpleegkundige.',
      'Na het ongeval weet {v} nog alles van vroeger, maar vergeet ze na een halve minuut wat u net zei.',
      'H.M. herkende niemand die hij na zijn operatie had leren kennen.',
    ]),
    b('retrograad', 'Retrograde amnesie', 'Verlies van herinneringen van vóór het letsel.', 'Het verleden vóór het letsel is weg.', [
      'Na een val herinnert {v} zich niets meer van de drie weken vóór het ongeval.',
      '{m} onthoudt nieuwe dingen prima, maar weet niet meer dat hij vorig jaar verhuisd is, vóór zijn schedeltrauma.',
    ]),
    b('kinderamnesie', 'Kinderamnesie', 'Normaal: nauwelijks herinneringen van vóór ongeveer 3 jaar.', 'Bij iedereen, door onrijpe geheugensystemen.', [
      '{v}, een gezonde twintiger, herinnert zich niets van haar eerste twee levensjaren, ook niet van de geboorte van haar broertje.',
      'Niemand in de klas kan zich zijn eerste verjaardag herinneren.',
    ]),
    b('bult', 'Reminiscentiebult', 'Ouderen herinneren zich verhoudingsgewijs veel uit de periode 15–25 jaar.', 'Een piek aan herinneringen uit adolescentie en jonge volwassenheid.', [
      'Gevraagd naar belangrijke herinneringen vertelt {m}, 79, vooral over zijn studententijd en eerste job.',
      '{v}, 70, kent alle liedjes van toen ze 18 was, veel beter dan die van haar 35e.',
    ]),
    b('korsakoff', 'Syndroom van Korsakoff', 'Blijvende hersenschade door tekort aan vitamine B1, vaak bij chronisch alcoholgebruik, met zware anterograde amnesie.', 'Alcohol en slechte voeding, thiaminetekort.', [
      'Een man met jarenlang zwaar alcoholgebruik en eenzijdige voeding kan geen nieuwe informatie meer vasthouden.',
      'Patiënte {v} drinkt al decennia, eet nauwelijks en vraagt om de vijf minuten welke dag het is.',
    ]),
  ]),
  familie('netwerk', LTG, 'Eigenschappen van neurale netwerken', ['Welke eigenschap van netwerkmodellen wordt hier geïllustreerd?'], [
    b('degradatie', 'Gracieuze degradatie', 'Verlies van een beperkt aantal neuronen leidt niet meteen tot kennisverlies.', 'Geleidelijke achteruitgang, geen alles-of-niets.', [
      'Na een heel klein herseninfarct heeft {m} geen enkel specifiek woord of feit verloren.',
      'Bij beginnende dementie maakt {v} geleidelijk meer fouten, maar niets verdwijnt plots in één klap.',
      'Een kunstmatig netwerk waaruit 5% van de knopen verwijderd wordt, presteert bijna even goed.',
    ]),
    b('generalisatie', 'Stimulusgeneralisatie', 'Kennis wordt toegepast op nieuwe, gelijkende situaties.', 'Iets nieuws dat lijkt, activeert hetzelfde patroon.', [
      '{v} herkent een onbekend lettertype zonder moeite, omdat de letters lijken op wat ze kent.',
      'Na een beet door een herdershond schrikt {m} ook van andere grote honden.',
    ]),
    b('inhoudgebaseerd', 'Inhoudgebaseerd geheugen', 'Herinneringen zijn bereikbaar via elk van hun kenmerken, niet via een vast adres.', 'Veel ingangen: elk kenmerk kan de toegang zijn.', [
      '{m} vindt de naam terug via "die brildrager die cello speelt en in Gent woont", al heeft hij die nooit zo gerangschikt.',
      'Je kan een lied terugvinden via een flard tekst, de melodie, of de zomer waarin je het hoorde.',
    ]),
    b('distributie', 'Gedistribueerde opslag', 'Een herinnering is een activatiepatroon over veel neuronen.', 'Niet op één plek, maar verspreid over een netwerk.', [
      'De herinnering aan een koffiebar omvat beelden, geur, stemmen en gevoel in ver uit elkaar liggende hersengebieden.',
      'Men vindt in de hersenen geen enkel neuron waarin "oma" op zich opgeslagen zit.',
    ]),
  ], { klassieker: 'degradatie' }),
]

export const VRAGEN: Kort[] = [
  ['h4-01', AS, 'Welke drie processen onderscheidt men in het model van Atkinson & Shiffrin?', 'Coderen, bewaren en oproepen', 'Informatie wordt omgezet in een code, opgeslagen en later opgehaald.', 'Waarnemen, aandacht en motoriek', 'Dat zijn niet de drie geheugenprocessen.', 'Assimilatie, accommodatie en adaptatie', 'Dat is Piaget.', 'Acquisitie, extinctie en herstel', 'Dat hoort bij conditionering.'],
  ['h4-02', AS, 'Wat toonde Sperling met partiële rapportage aan?', 'Het iconisch geheugen bevat veel meer dan men kan rapporteren, maar vervaagt snel.', 'Elke aangeduide rij lukte perfect, dus alle rijen zaten even in het geheugen.', 'De capaciteit van het iconisch geheugen is 4 à 5 items.', 'Dat was het resultaat van volledige rapportage, dat misleidt.', 'Visuele informatie blijft ongeveer 30 seconden bewaard.', 'Na ongeveer 1 seconde is ze weg.', 'Aandacht heeft geen enkele rol bij waarnemen.', 'Dat was niet de vraag.', { klassieker: 'sensorisch' }],
  ['h4-03', AS, 'Waarin verschillen het sensorisch en het kortetermijngeheugen volgens het model?', 'Zowel in duur als in capaciteit', 'Sensorisch: veel, heel kort. KTG: 7 ± 2, langer zolang je herhaalt.', 'Alleen in duur', 'Ook de capaciteit verschilt.', 'Alleen in capaciteit', 'Ook de duur verschilt.', 'In geen van beide', 'Ze verschillen duidelijk.'],
  ['h4-04', AS, 'Na een matrix van 50 ms verschijnt een markering precies op de plaats van de doelletter en de letter wordt niet herinnerd. Hoe heet dit?', 'Backward visual masking', 'De nieuwe visuele informatie overschrijft de oude in de buffer.', 'Proactieve interferentie', 'Dat is oude informatie die nieuwe hindert in het LTG.', 'Het recentheidseffect', 'Dat gaat over de laatste items van een lijst.', 'Partiële rapportage', 'Dat is de meetmethode met een aanwijssignaal.'],
  ['h4-05', AS, 'Welke reeks illustreert dat chunking de capaciteit van het kortetermijngeheugen verhoogt?', '1491625364964 81 onthouden door te zien dat het de kwadraten zijn', 'Organisatie maakt van vele cijfers enkele betekenisvolle eenheden.', 'Een telefoonnummer vaker na elkaar luidop herhalen', 'Dat is herhaling, geen herorganisatie.', 'Een woordenlijst op dezelfde plaats leren en ophalen', 'Dat is contextafhankelijkheid.', 'Een geur gebruiken als oproepaanwijzing', 'Dat is een oproepaanwijzing in het LTG.'],
  ['h4-06', AS, 'Een arts geeft vóór een ingreep 30 afzonderlijke instructies. Wat is de beste aanpassing?', 'Beperk tot de belangrijkste punten, herhaal ze en laat de patiënt ze in eigen woorden teruggeven.', 'Het KTG kan maar een beperkt aantal eenheden aan, zeker onder stress.', 'Geef alles sneller, zodat het binnen het sensorisch geheugen blijft.', 'Het sensorisch geheugen is nog veel korter.', 'Geef meer vaktermen voor precisie.', 'Jargon bemoeilijkt het coderen.', 'Wacht met uitleg tot na een slechtnieuwsmededeling.', 'Na slecht nieuws onthoudt men net weinig.'],
  ['h4-07', AS, 'Proefpersonen tellen na een woordenlijst luidop terug met 13 en geven daarna de woorden weer. Wat verwacht je?', 'Het recentheidseffect verdwijnt, het voorrangseffect blijft.', 'De laatste woorden zaten nog in het KTG, dat nu belast wordt.', 'Het voorrangseffect verdwijnt, het recentheidseffect blijft.', 'De eerste woorden zitten al in het LTG.', 'Beide effecten verdwijnen.', 'Het LTG wordt niet gewist.', 'Beide effecten worden sterker.', 'De tweede taak helpt niet.', { klassieker: 'serieel', type: 'onderzoek' }],
  ['h4-08', AS, 'Waarom worden de eerste woorden van een lijst goed onthouden?', 'Er was nog plaats in het KTG om ze te herhalen, zodat ze in het LTG kwamen.', 'Dat is het voorrangseffect.', 'Ze zitten nog in het KTG wanneer men begint.', 'Dat verklaart de laatste woorden.', 'Ze zitten nog in het iconisch geheugen.', 'Dat duurt minder dan een seconde.', 'Ze zijn altijd emotioneler.', 'Er is niets over emotie gezegd.'],
  ['h4-09', WG, 'Waarom vertraagt "de de de" zeggen eenvoudige maaltafels niet, maar willekeurig tikken wel?', 'Eenvoudige sommen worden door de centrale verwerker uit het LTG gehaald, en tikken belast die verwerker.', 'Echt willekeurig tikken vraagt aandacht.', 'Tikken belast de fonologische lus.', '"De de de" belast de lus.', 'Maaltafels worden in het sensorisch geheugen berekend.', 'Dat is te kort en passief.', 'De twee opslagsystemen storen elkaar altijd.', 'Ze interfereren net niet.', { type: 'onderzoek' }],
  ['h4-10', WG, 'Bij welke taak verwacht je dat "de de de" wél stoort?', '16 × 28 uitrekenen', 'Tussenresultaten moeten in de fonologische lus bewaard worden.', '6 × 4 opzeggen', 'Dat komt gewoon uit het LTG.', 'Een kleur herkennen', 'Vraagt geen verbale tussenopslag.', 'Een gekende weg fietsen', 'Procedureel, niet via de lus.', { type: 'onderzoek' }],
  ['h4-11', WG, 'Wat voegt het model van Baddeley & Hitch toe aan het oude idee van een kortetermijngeheugen?', 'Een actief werkgeheugen met aparte opslagsystemen en een centrale verwerker die de aandacht stuurt.', 'Zo kan je hoofdrekenen, begrijpen en redeneren verklaren.', 'Een onbeperkte capaciteit voor korte opslag', 'Werkgeheugen blijft beperkt.', 'Een apart geheugen voor geuren met directe amygdalaverbinding', 'Geen onderdeel van het model.', 'Het idee dat info niet bewerkt maar alleen bewaard wordt', 'Net omgekeerd.'],
  ['h4-12', LTG, 'Wat klopt niet? We herinneren ons soms iets niet omdat …', 'de informatie in het langetermijngeheugen vervangen werd door nieuwe informatie.', 'Informatie verdwijnt niet uit het LTG; vergeten is vooral een oproepprobleem.', 'de oproepaanwijzingen niet distinctief zijn.', 'Dat is een geldige verklaring.', 'de informatie onnauwkeurig werd opgeslagen.', 'Dat is een geldige verklaring.', 'andere informatie interfereert bij het oproepen.', 'Dat is een geldige verklaring.', { type: 'niet', klassieker: 'vergeten' }],
  ['h4-13', LTG, 'Ebbinghaus kon een woordenlijst na maanden niet meer opzeggen, maar leerde ze veel sneller opnieuw. Wat toont dit?', 'De informatie was niet verdwenen (besparingseffect).', 'Herleren gaat sneller, dus er was nog een spoor.', 'Het geheugenspoor was volledig vervallen.', 'Dan zou herleren niet sneller gaan.', 'Herleren is altijd trager dan leren.', 'Het ging net sneller.', 'Alleen het sensorisch geheugen bewaart lijsten.', 'Dat duurt hooguit seconden.'],
  ['h4-14', LTG, 'Hoe wordt nieuwe kennis volgens de moderne visie geïntegreerd?', 'Eerst snel in de hippocampus, dan geleidelijk ingevlochten in de cortex, vooral tijdens slaap en rust.', 'Twee etappes vermijden catastrofale interferentie.', 'Onmiddellijk en definitief in de cortex', 'Dat zou oude kennis overschrijven.', 'Alleen door lang genoeg letterlijk te herhalen', 'Louter herhalen volstaat niet.', 'Eerst in de cortex, daarna naar de hippocampus', 'De volgorde is omgekeerd.'],
  ['h4-15', LTG, 'Welke operatie onderging H.M. in 1953?', 'Verwijdering aan beide kanten van de binnenste temporale kwabben, met de hippocampus', 'Om zijn epilepsie te behandelen.', 'Doorsnijding van het corpus callosum', 'Dat was niet zijn ingreep.', 'Verwijdering van de prefrontale cortex', 'Niet zijn ingreep.', 'Verwijdering van het cerebellum', 'Dat bleef intact; vandaar procedureel leren.', { klassieker: 'hm' }],
  ['h4-16', LTG, 'Wat bleef bij H.M. grotendeels intact?', 'Procedureel leren en zijn werkgeheugen', 'Hij werd beter in spiegeltekenen en kon een getal door herhaling vasthouden.', 'Het vormen van nieuwe episodische herinneringen', 'Net dat was verloren.', 'Alle herinneringen van de tien jaar vóór de operatie', 'Daar was ook retrograde amnesie.', 'Het vermogen om de weg in een nieuw ziekenhuis te leren', 'Dat lukte niet.'],
  ['h4-17', LTG, 'Wat is de belangrijkste les uit de casus H.M. voor geheugentheorie?', 'Het geheugen is niet één geheel: verschillende vormen steunen op verschillende hersenstructuren.', 'Kort/lang en declaratief/procedureel kunnen los van elkaar uitvallen.', 'Alle herinneringen zitten in de hippocampus.', 'Oude herinneringen bleven na verwijdering bewaard.', 'Epilepsie veroorzaakt altijd amnesie.', 'De amnesie kwam door de ingreep.', 'Intelligentie hangt volledig van de hippocampus af.', 'Zijn IQ bleef intact.'],
  ['h4-18', LTG, 'Volgens de verplichte tekst over connectionistische modellen werkt een oproepaanwijzing het best wanneer ze …', 'met weinig knopen verbonden is.', 'Dan gaat de activatie gericht naar één herinnering.', 'met zoveel mogelijk herinneringen verbonden is.', 'Dat geeft competitie.', 'tot een andere categorie behoort dan het spoor.', 'Ze moet deel uitmaken van het spoor.', 'pas na het leren bedacht wordt.', 'Dat is geen voorwaarde.'],
  ['h4-19', LTG, 'Wat gebeurt er in McClellands netwerk van Jets en Sharks tussen knopen van dezelfde categorie?', 'Ze remmen elkaar, zodat er snel één dominant wordt.', 'Wederzijdse inhibitie binnen een categorie.', 'Ze versterken elkaar allemaal evenveel.', 'Dan zou niets dominant worden.', 'Ze zijn niet met elkaar verbonden.', 'Er zijn inhibitorische verbindingen.', 'Ze worden na elk gebruik gewist.', 'Niet in het model.'],
  ['h4-20', FEIL, 'In Tulving & Pearlstone onthielden mensen veel meer woorden als ze bij het oproepen de categorienamen kregen. Wat besluit je?', 'Veel "vergeten" woorden waren opgeslagen maar niet toegankelijk zonder aanwijzing.', 'Een aanwijzing activeert het netwerk.', 'Categorienamen creëren nieuwe, valse woorden.', 'De extra woorden waren correct.', 'Het KTG werd groter.', 'Het gaat om oproepen uit het LTG.', 'De woorden waren eerst vervallen en werden opnieuw geleerd.', 'Er was geen nieuwe leerfase.'],
  ['h4-21', FEIL, 'Waarom roepen geuren volgens de les zo makkelijk emoties op?', 'De reuk heeft een directe verbinding met de amygdala, zonder tussenstation in de thalamus.', 'Bij andere zintuigen loopt de weg wel via de thalamus.', 'Geuren worden eerst in woorden vertaald.', 'Geuren benoemen is net moeilijk.', 'Geuren gaan alleen via de hippocampus en niet via de amygdala.', 'De aangehaalde verklaring is de amygdala.', 'Geur is evolutionair het jongste zintuig.', 'Het is net een oud zintuig.'],
  ['h4-22', FEIL, 'Wat illustreert dat schaakmeesters echte stellingen veel beter onthouden dan beginners, maar willekeurige niet?', 'Hun voordeel komt van schema’s die stukken tot betekenisvolle chunks groeperen.', 'Zonder betekenisvolle patronen verdwijnt het voordeel.', 'Schaakmeesters hebben een algemeen groter kortetermijngeheugen.', 'Dan zouden ze ook willekeurige stellingen beter onthouden.', 'Ze hebben een fotografisch iconisch geheugen.', 'Dat zou niet van betekenis afhangen.', 'Beginners letten niet op.', 'Niet de verklaring.', { type: 'onderzoek' }],
  ['h4-23', FEIL, 'Welke conclusie over valse herinneringen is juist?', 'Een valse herinnering kan even levendig en zeker aanvoelen als een echte.', 'Zekerheid is geen bewijs van juistheid.', 'Valse herinneringen zijn altijd vaag en dus herkenbaar.', 'Ze kunnen heel gedetailleerd zijn.', 'Alleen kinderen kunnen valse herinneringen hebben.', 'Ook volwassenen, bv. in de studies van Loftus.', 'Er is sterk bewijs voor Freudiaanse verdringing die later in therapie correct terugkomt.', 'Loftus: daarvoor is geen geloofwaardig bewijs.'],
  ['h4-24', FEIL, 'Waarom kan een herinnering door het oproepen zelf veranderen?', 'Oproepen maakt het geheugenspoor weer labiel.', 'Daarom kunnen suggesties tijdens het ophalen het spoor besmetten.', 'Oproepen wist het spoor altijd.', 'Het spoor blijft, maar kan wijzigen.', 'Oproepen gebeurt buiten het geheugen.', 'Het is een geheugenproces.', 'Alleen slaap kan een spoor veranderen.', 'Ook suggesties kunnen dat.'],
  ['h4-25', FEIL, 'Welke bevinding past bij de studie van Talarico en Rubin na 9/11?', 'Consistente details namen even snel af als bij een alledaagse gebeurtenis.', 'De curves liepen evenwijdig.', 'Herinneringen aan 9/11 bleven perfect consistent.', 'Ze vervaagden evenzeer.', 'Alledaagse herinneringen bleven beter dan 9/11.', 'Ze daalden even snel.', 'Niemand herinnerde zich iets na een week.', 'Dat klopt niet.', { klassieker: 'flits' }],
  ['h4-26', FEIL, 'Wat is het verschil tussen emotionele en neutrale herinneringen volgens de les?', 'Emotionele vervagen minder en komen makkelijker op, maar zijn niet noodzakelijk accurater.', 'Stress vernauwt de aandacht, waardoor de codering selectief is.', 'Emotionele herinneringen zijn altijd accurater.', 'Zekerheid is geen accuraatheid.', 'Emotionele herinneringen worden nooit geconsolideerd.', 'Stresshormonen bevorderen net de consolidatie.', 'Er is geen enkel verschil.', 'Ze zijn wel makkelijker op te roepen.', { klassieker: 'emotioneel-geheugen' }],
  ['h4-27', FEIL, 'Hoe bereikt de adrenalinestijging tijdens een emotionele gebeurtenis de hersenen om de consolidatie te beïnvloeden?', 'Via de nervus vagus, waarna in de hersenen noradrenaline vrijkomt.', 'Adrenaline passeert de bloed-hersenbarrière niet.', 'Adrenaline passeert vrij de bloed-hersenbarrière.', 'Dat doet cortisol, niet adrenaline.', 'Via de thalamus, die adrenaline opslaat', 'Niet zo beschreven.', 'Ze bereikt de hersenen niet en heeft geen effect.', 'Er is wel een effect via de vagus.', { type: 'mechanisme' }],
  ['h4-28', FEIL, 'Een getuige beschrijft een overval met veel zekerheid, maar herinnert zich vooral het mes en nauwelijks het gezicht van de dader. Wat verklaart dit?', 'Aandachtsvernauwing onder stress maakt de codering selectief.', 'Stress richt de aandacht op bepaalde aspecten.', 'Retroactieve interferentie wist gezichten.', 'Er is geen nieuw leren beschreven.', 'Het gezicht zat alleen in het echoïsch geheugen.', 'Dat is auditief.', 'Emotionele herinneringen zijn altijd volledig.', 'Ze zijn niet noodzakelijk volledig of accuraat.'],
  ['h4-29', INL, 'Clive Wearing vergeet alles na ongeveer 30 seconden en weet ook bijna niets van vóór zijn ziekte. Welke combinatie heeft hij?', 'Anterograde en retrograde amnesie', 'Geen nieuwe herinneringen en verlies van oude.', 'Alleen anterograde amnesie', 'Hij is ook het verleden kwijt.', 'Alleen retrograde amnesie', 'Hij kan ook niets nieuws onthouden.', 'Kinderamnesie en de reminiscentiebult', 'Normale verschijnselen, geen letsel.'],
  ['h4-30', LTG, 'Welk gevolg van ernstige anterograde amnesie wordt in de les naast het vergeten genoemd?', 'Men kan moeilijk een toekomst plannen (verlies van doelgerichtheid).', 'Patiënt K.C. noemde zijn toekomst "leeg".', 'Het IQ daalt sterk.', 'Bij H.M. bleef het IQ intact.', 'Men verliest het fietsen.', 'Procedureel geheugen blijft.', 'Men verliest alle jeugdherinneringen.', 'Die bleven bij H.M. grotendeels intact.'],
]

export const GROEPEN = [
  groep('h4-sensorisch', AS, 'het sensorisch geheugen', [
    'Het werkt automatisch, zonder bewuste controle.',
    'Het iconisch geheugen heeft een grote capaciteit.',
    'Visuele informatie verdwijnt er binnen ongeveer een seconde.',
    'Auditieve informatie blijft er 2 à 3 seconden.',
  ], [
    ['Het iconisch geheugen bewaart informatie al in categorieën, 30 seconden lang.', 'Het is pre-categorisch en duurt minder dan een seconde.'],
    ['Het echoïsch geheugen is korter dan het iconische.', 'Het is net langer (2–3 s).'],
    ['Bij volledige rapportage kunnen mensen alle 12 letters opschrijven.', 'Slechts 4 à 5, omdat het spoor vervaagt.'],
    ['Het sensorisch geheugen heeft een capaciteit van 7 ± 2 chunks.', 'Dat is het kortetermijngeheugen.'],
  ]),
  groep('h4-ktg', AS, 'het kortetermijngeheugen', [
    'De capaciteit is ongeveer 7 ± 2 elementen of chunks.',
    'Wat niet herhaald wordt of geen aandacht krijgt, verdwijnt.',
    'Chunking verhoogt de effectieve capaciteit.',
    'Angst en stress verkleinen de capaciteit.',
  ], [
    ['De capaciteit is onbeperkt.', 'Onbeperkt geldt voor het langetermijngeheugen.'],
    ['De code is robuust en ongevoelig voor afleiding.', 'Ze is fragiel.'],
    ['Het recentheidseffect komt uit het langetermijngeheugen.', 'Het komt uit het KTG.'],
    ['Zorgverleners blijven in consulten doorgaans netjes onder de capaciteit.', 'Ze overschrijden ze systematisch.'],
  ]),
  groep('h4-consolidatie', LTG, 'het langetermijngeheugen', [
    'De capaciteit is in principe onbeperkt.',
    'Episodisch en semantisch geheugen zijn vormen van declaratief geheugen.',
    'Procedureel geheugen hoort bij het niet-declaratieve geheugen.',
    'Integratie in de cortex gebeurt geleidelijk, vooral tijdens slaap en rust.',
    'Herinneringen zijn gedistribueerd over netwerken van neuronen.',
  ], [
    ['Het semantisch geheugen bevat je eigen belevenissen met tijd en plaats.', 'Dat is het episodisch geheugen.'],
    ['Elke herinnering zit op één vast adres in de hersenen.', 'Het geheugen is inhoudgebaseerd en gedistribueerd.'],
    ['Procedurele kennis is makkelijk volledig te verwoorden.', 'Ze is moeilijk onder woorden te brengen.'],
    ['Eens iets in de cortex verweven is, kan het zeer makkelijk vervangen worden.', 'Dan is vervangen net moeilijk.'],
  ]),
  groep('h4-netwerk', LTG, 'connectionistische geheugenmodellen', [
    'Neuronen die vaak samen actief zijn, versterken hun verbinding.',
    'Ze verklaren gracieuze degradatie.',
    'Ze verklaren stimulusgeneralisatie.',
    'Oproepaanwijzingen kunnen een activatiepatroon op gang brengen.',
    'Herinneren is een zoektocht waarbij sporen met elkaar concurreren.',
  ], [
    ['Verlies van enkele neuronen wist meteen een specifiek feit.', 'Dat spreekt gracieuze degradatie tegen.'],
    ['Het model gaat uit van een adressysteem zoals een bibliotheekcatalogus.', 'Het is net inhoudgebaseerd.'],
    ['Informatie met veel verbindingen is moeilijker terug te vinden.', 'Ze wordt net makkelijker teruggevonden.'],
    ['Eén enkel neuron codeert elke herinnering.', 'Groepen neuronen coderen ze.'],
  ], 'degradatie'),
  groep('h4-flits', FEIL, 'emotionele en flitslichtherinneringen', [
    'Cortisol passeert de bloed-hersenbarrière.',
    'Noradrenaline en cortisol samen bevorderen de consolidatie via de amygdala.',
    'Flitslichtherinneringen voelen zeker en levendig aan.',
    'Hun consistentie daalt met de tijd zoals bij alledaagse herinneringen.',
  ], [
    ['Flitslichtherinneringen zijn veel accurater dan gewone.', 'Ze voelen zekerder, maar zijn niet accurater.'],
    ['Stresshormonen verhinderen de opslag van emotionele gebeurtenissen.', 'Ze faciliteren de consolidatie.'],
    ['Stress verbreedt de aandacht zodat alles even goed wordt opgeslagen.', 'Stress vernauwt de aandacht.'],
    ['Vertrouwen in een herinnering is een goede maat voor haar juistheid.', 'Dat is het niet.'],
  ]),
]
