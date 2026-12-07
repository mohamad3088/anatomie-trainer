// H5 Leren. Bron: samenvatting H5 (Van Diest, les I.5 + Ceunen 2016 en de tekst over immuunconditionering).
import { b, familie, groep } from '../helpers'
import type { Kort } from '../../types'

const DRIE = 'ps5-drie-vormen-leren'
const KL = 'ps5-a-klassieke-conditionering'
const OP = 'ps5-b-operante-conditionering'
const OBS = 'ps5-c-observationeel-leren'

export const FAMILIES = [
  familie('leervorm', DRIE, 'Drie vormen van leren', ['Welke leervorm verklaart dit het best?', 'Over welke vorm van leren gaat dit?'], [
    b('klassiek', 'Klassieke conditionering', 'Associatie tussen stimuli: een neutrale prikkel lokt na koppeling een respons uit.', 'Twee prikkels gaan samen; de reactie komt vóór er zelf iets gedaan wordt.', [
      'Sinds {m} een week ziek was van bedorven mosselen, wordt hij al misselijk als hij ze ruikt.',
      '{v} krijgt speeksel in de mond zodra ze het belletje van de ijskar hoort.',
      'Bij het geluid van de tandartsboor spannen de schouders van {m} vanzelf op.',
    ]),
    b('operant', 'Operante conditionering', 'Gedrag verandert door de gevolgen ervan.', 'Het eigen gedrag levert iets op of kost iets.', [
      'Omdat de professor zijn vragen waardeert, stelt {m} er steeds meer.',
      'Een huisarts negeert de voorzichtige opmerking van {v} over haar somberheid; ze begint er nooit meer over.',
      'Sinds de automaat bij een harde klap een gratis blikje gaf, klopt {m} er telkens op.',
    ]),
    b('observationeel', 'Observationeel leren', 'Leren door het gedrag van een ander te zien.', 'Er wordt iemand nagebootst; zelf niets beloond of gekoppeld.', [
      'De peuter van {v} "belt" met een afstandsbediening en loopt daarbij net zo heen en weer als zijn vader.',
      'Na het kijken naar een match blijft de zoon van {m} na een duwtje theatraal op de grond liggen.',
      'Stagiaire {v} voert haar eerste buikonderzoek uit precies zoals ze haar supervisor zag doen.',
    ]),
  ], { lokazen: [['Habituatie', 'Dat is een afnemende reactie op een herhaalde prikkel, zonder koppeling of gevolg.']] }),
  familie('herval', KL, 'Terugkeer van angst na uitdoving', ['Welk fenomeen is dit?', 'Hoe noem je dit herval?', 'Welk mechanisme verklaart dat de angst terug is?'], [
    b('spontaan', 'Spontaan herstel', 'Na verloop van tijd komt de uitgedoofde respons gedeeltelijk terug.', 'Alleen tijd is verstreken: zelfde plaats, geen nieuwe nare ervaring.', [
      'Na exposuretherapie durfde {v} weer honden te aaien. Drie maanden later, op hetzelfde oefenterrein en zonder dat er iets gebeurd is, voelt ze opnieuw angst.',
      'Pavlovs hond kwijlde na vele belsignalen zonder voer niet meer; na enkele dagen rust kwijlt hij in dezelfde kamer toch weer even.',
      '{m} had zijn liftangst afgebouwd. Na een lange periode waarin niets bijzonders gebeurde, staat hij met bonzend hart voor dezelfde lift.',
      'Een patiënt wiens misselijkheid bij het zien van de infuusruimte was verdwenen, voelt ze weken later daar opnieuw, hoewel hij intussen geen chemo meer kreeg.',
    ]),
    b('renewal', 'Renewal', 'De angst keert terug in een andere context dan die van de uitdoving.', 'De plaats of situatie verandert.', [
      'In de therapiekamer durft {m} een spin op zijn hand te laten lopen, maar thuis in de badkamer slaat de paniek weer toe.',
      'Na CGT spreekt {v} vlot in de oefengroep, maar op een congres in het buitenland is de spreekangst volledig terug.',
      'Een kind is niet meer bang voor de witte jas bij de huisarts, maar wel zodra een tandarts er een draagt in zijn praktijk.',
      '{m} rijdt na exposure weer rustig met zijn instructeur op de oefenbaan; op de ring rond Antwerpen is de angst er onmiddellijk weer.',
    ]),
    b('reinstatement', 'Reinstatement', 'De angst keert terug nadat de oorspronkelijke ongeconditioneerde stimulus opnieuw ervaren werd.', 'De nare gebeurtenis zelf (US) gebeurt opnieuw, los van de CS.', [
      'Na een hartaanval op de bus was {v} bang voor de bus; therapie hielp. Dan ziet ze op een voetbalmatch iemand een hartaanval krijgen en de busangst is terug.',
      '{m} was na een hondenbeet in behandeling en weer ontspannen bij honden. Een kat bijt hem hard in de hand, en sindsdien is de hondenangst terug.',
      'Een rat die niet meer verstijfde bij een toon, krijgt een elektrische schok zonder toon; daarna verstijft ze weer bij de toon.',
      'Na een bevalling met paniek was {v} dankzij therapie rustig in het ziekenhuis, tot ze thuis een hevige pijnaanval doormaakte; nu is de angst voor het ziekenhuis terug.',
    ]),
  ], { klassieker: 'renewal', lokazen: [['Re-acquisitie', 'Dat is sneller opnieuw aanleren doordat CS en US opnieuw samen aangeboden worden.']] }),
  familie('klassiekbegrip', KL, 'Verschijnselen bij klassieke conditionering', ['Welk fenomeen herken je?', 'Hoe heet dit verschijnsel bij klassieke conditionering?'], [
    b('generalisatie', 'Generalisatie', 'Een respons op een stimulus die op de CS lijkt maar nooit met de US gekoppeld werd.', 'Iets gelijkends lokt dezelfde reactie uit.', [
      'Na een beet door een zwarte labrador is {v} ook bang voor andere donkere honden.',
      'Little Albert, bang gemaakt voor een wit diertje, begon ook te huilen bij andere harige dingen.',
      '{m} werd misselijk van één bepaalde garnalenschotel en walgt nu ook van kreeft.',
    ]),
    b('blokkering', 'Blokkering', 'Een al geleerde CS verhindert dat een tweede, toegevoegde stimulus geassocieerd wordt.', 'Er staat al een goede voorspeller; de nieuwe leert niets bij.', [
      'Manager Steven brengt altijd het slechte nieuws. Wanneer de nieuwe collega {m} samen met hem een besparing aankondigt, wordt {m} niet impopulair.',
      'Een rat heeft geleerd dat een toon een schok voorspelt. Daarna komt toon samen met licht vóór de schok; op het licht alleen reageert ze nauwelijks.',
      '{v} was al bang voor de piep van de pomp die pijn voorspelt; het lampje dat er later bij kwam, roept niets op.',
    ]),
    b('latente-inhibitie', 'Latente inhibitie', 'Een CS die eerder vaak zonder US ervaren werd, wordt moeilijker geconditioneerd.', 'Voorafgaande neutrale ervaringen beschermen.', [
      '{v} ging als kind vaak gewoon op bezoek bij de tandarts zonder behandeling; na één pijnlijke vulling later ontwikkelt ze toch geen angst.',
      '{m} speelt al jaren met de hond van de buren; als een ander moment hij een tik krijgt van zijn staart, wordt hij niet bang.',
      'Een muis die een toon al honderd keer hoorde zonder gevolg, leert veel trager dat die toon nu een schok aankondigt.',
    ]),
    b('extinctie', 'Extinctie', 'Herhaaldelijk de CS zonder US aanbieden doet de CR afnemen door nieuw, remmend leren.', 'De voorspeller komt zonder het voorspelde.', [
      'Na vele keren een bel zonder voedsel kwijlt de hond niet meer op de bel.',
      '{v} met liftangst neemt dagelijks de lift zonder dat er iets gebeurt; de angst neemt af.',
      'Proefpersonen krijgen de ademweerstand nu telkens zonder afsluiting en de zweetreactie daalt weer.',
    ]),
    b('evaluatief', 'Evaluatieve conditionering', 'De CS krijgt een aangename of onaangename waarde, zonder dat de US verwacht wordt.', 'Liking verandert, geen verwachting dat er iets komt.', [
      'Na reclame waarin een sportwagen naast een aantrekkelijk model staat, vindt {m} de wagen mooier, zonder te denken dat het model meegeleverd wordt.',
      '{v} krijgt een warm gevoel bij een merk dat altijd samen met vakantiebeelden getoond wordt.',
      'Het woord "examen" roept bij een student meteen een onaangenaam gevoel op, ook als er geen examen in zicht is.',
    ]),
    b('verwachting', 'Verwachtingsleren', 'De CS lokt de CR uit omdat de US verwacht wordt.', 'Het organisme verwacht dat de US zal volgen.', [
      'De hond hoort de clicker en kijkt meteen uit naar het snoepje dat zal komen.',
      '{v} ziet de verpleegster met de spuit en zet zich schrap omdat de prik eraan komt.',
      'Bij het groene lampje houdt {m} zijn adem in, omdat hij weet dat dan de stroomstoot volgt.',
    ]),
  ]),
  familie('conditioneringstermen', KL, 'US, UR, CS en CR', ['Welke conditioneringsterm hoort bij het element in HOOFDLETTERS?'], [
    b('us', 'Ongeconditioneerde stimulus (US)', 'Lokt zonder leren een reactie uit.', 'Werkt van nature, zonder voorgeschiedenis.', [
      '{m} wordt misselijk van zijn chemotherapie en voelt dat nu al bij het binnenkomen van het ziekenhuis. Wat is DE CHEMOTHERAPIE?',
      'Een hond krijgt voer na een bel en kwijlt uiteindelijk bij de bel. Wat is HET VOER?',
      '{v} rookte steeds in haar auto en krijgt nu zin zodra ze instapt. Wat is DE NICOTINE?',
    ]),
    b('ur', 'Ongeconditioneerde respons (UR)', 'De onaangeleerde reactie op de US.', 'Reactie op de prikkel zelf, vóór elk leren.', [
      '{m} wordt misselijk van zijn chemotherapie en later ook van de ziekenhuisgeur. Wat is DE MISSELIJKHEID DIE DE CHEMO ZELF UITLOKT?',
      'Een hond kwijlt als hij voer proeft, al vóór er ooit een bel was. Wat is DAT KWIJLEN OP HET VOER?',
      'Een luchtstoot in het oog doet {v} knipperen; later knippert ze ook bij de toon die eraan voorafging. Wat is HET KNIPPEREN OP DE LUCHTSTOOT?',
    ]),
    b('cs', 'Geconditioneerde stimulus (CS)', 'Eerst neutraal, na koppeling met de US lokt ze een reactie uit.', 'Heeft zijn kracht te danken aan de koppeling.', [
      '{m} wordt misselijk van zijn chemotherapie en voelt dat nu al bij het binnenkomen van het ziekenhuis. Wat is HET ZIEKENHUIS?',
      '{v} krijgt altijd in haar auto na het werk enorme zin in een sigaret. Wat is DE AUTO?',
      'Studenten die op de Oude Markt altijd bier drinken, krijgen er al dorst bij het zien van het plein. Wat is HET PLEIN?',
    ]),
    b('cr', 'Geconditioneerde respons (CR)', 'De aangeleerde reactie op de CS.', 'Reactie die er alleen door leren is.', [
      '{m} voelt zich al misselijk bij het binnenkomen van het ziekenhuis waar hij chemo krijgt. Wat is DIE MISSELIJKHEID BIJ DE INGANG?',
      '{v} krijgt zin in roken zodra ze in haar auto stapt. Wat is DIE ZIN?',
      'De hond van Pavlov kwijlt bij het horen van de bel alleen. Wat is DAT KWIJLEN BIJ DE BEL?',
    ]),
  ], { klassieker: 'cs-cr', geenOmgekeerd: true }),
  familie('operant4', OP, 'Bekrachtiging en straf', ['Welk principe van operante conditionering wordt hier toegepast?', 'Hoe noem je dit gevolg?', 'Wat is dit in operante termen?'], [
    b('pos-bekr', 'Positieve bekrachtiging', 'Iets aangenaams toevoegen waardoor het gedrag toeneemt.', 'Er komt iets bij en het gedrag wordt méér.', [
      '{v} geeft haar zoon een sticker telkens hij zijn puffer correct gebruikt; hij doet het steeds trouwer.',
      'Wie de "pianotrap" neemt, hoort muziek; meer mensen kiezen de trap.',
      '{m} krijgt een compliment van de kinesist na zijn oefeningen en oefent daarna vaker.',
    ]),
    b('neg-bekr', 'Negatieve bekrachtiging', 'Iets onaangenaams wegnemen waardoor het gedrag toeneemt.', 'Er verdwijnt iets vervelends en het gedrag wordt méér.', [
      'Als de peuter van {v} gaat gillen, verdwijnen de worteltjes van zijn bord; hij gilt steeds vaker.',
      '{m} neemt een pijnstiller, de hoofdpijn verdwijnt, en de volgende keer grijpt hij er sneller naar.',
      'Het zeurende alarm in de auto stopt zodra {v} haar gordel omdoet; ze doet hem nu meteen om.',
    ]),
    b('pos-straf', 'Positieve straf', 'Iets onaangenaams toevoegen waardoor het gedrag afneemt.', 'Er komt iets vervelends bij en het gedrag wordt minder.', [
      'Na een zware verkeersboete rijdt {m} niet meer te snel.',
      'Telkens {v} aan de wondjes krabt, brandt de zalf hevig; ze krabt minder.',
      'De hond krijgt een ruk aan de leiband als hij springt en springt minder.',
    ]),
    b('neg-straf', 'Negatieve straf', 'Iets aangenaams wegnemen waardoor het gedrag afneemt.', 'Er verdwijnt iets leuks en het gedrag wordt minder.', [
      'De dochter van {v} sloeg haar broer en mag een avond geen tablet; ze slaat minder.',
      'Een patiënt die luid klaagt in de wachtzaal wordt naar een kamertje zonder tijdschriften en gezelschap gebracht; het klagen neemt af.',
      '{m} verliest voor drie maanden zijn rijbewijs na sms’en aan het stuur en doet het niet meer.',
    ]),
  ], { klassieker: 'negatieve-straf' }),
  familie('operantfenomeen', OP, 'Verschijnselen bij operante conditionering', ['Welk begrip past hier?', 'Welk fenomeen is dit?'], [
    b('shaping', 'Shaping', 'Het doelgedrag in stapjes opsplitsen die achtereenvolgens bekrachtigd worden.', 'Elke stap dichter bij het doel wordt beloond.', [
      '{v} leert haar zoon pillen slikken: eerst beloont ze een klein balletje cake doorslikken, dan een groter, dan een capsule.',
      'Een revalidatiepatiënt krijgt eerst lof voor rechtzitten, dan voor rechtstaan, dan voor drie passen.',
      'Een duif wordt eerst beloond als ze richting balletje stapt en pas later als ze het raakt.',
    ]),
    b('hulpeloosheid', 'Aangeleerde hulpeloosheid', 'Na oncontroleerbare negatieve gebeurtenissen neemt men geen initiatief meer, ook als het zou helpen.', 'Geleerd dat het eigen gedrag er niet toe doet.', [
      'Na jaren van mislukte diëten waar niets leek te helpen, probeert {v} niets meer, ook niet als er nu een goede begeleiding is.',
      'Een bewoner die wat hij ook vroeg, nooit antwoord kreeg, belt niet meer voor hulp, hoewel er nu wel iemand komt.',
      'Honden die eerder schokken kregen waaraan ze niets konden doen, blijven in de nieuwe kooi liggen terwijl ze kunnen wegspringen.',
    ]),
    b('discriminatief', 'Discriminatieve stimulus', 'Een signaal dat aangeeft dat het gevolg beschikbaar is als je het gedrag stelt.', 'Het signaal zegt: nu loont het.', [
      'De hond komt alleen aandacht vragen als zijn baas hem aankijkt en glimlacht, niet als hij de krant leest. De glimlach is …',
      'Kraaien leggen noten op het zebrapad en rapen ze pas als het licht rood is. Het rode licht is …',
      '{m} vraagt zijn moeder alleen om snoep als ze in een goede bui lijkt. Haar goede bui is …',
    ]),
    b('extinctie', 'Operante extinctie', 'Het gedrag levert niet meer de verwachte uitkomst op en neemt af.', 'De beloning blijft uit.', [
      'De koffieautomaat slikt de munt maar geeft niets meer; na een paar keer gebruikt {v} hem niet meer.',
      'Ouders negeren het zeuren voortaan volledig en het zeuren neemt af.',
      '{m} stuurt berichten naar een groep waar niemand meer reageert en stopt ermee.',
    ]),
  ]),
  familie('schema', OP, 'Bekrachtigingsschema’s', ['Welk bekrachtigingsschema is dit?', 'Volgens welk schema wordt hier bekrachtigd?'], [
    b('fi', 'Vast intervalschema', 'De eerste respons na een vaste tijd wordt bekrachtigd.', 'Vaste klok; pauze en dan versnelling naar het einde.', [
      '{v} kijkt steeds vaker op haar horloge naarmate het hele uur nadert, want om het uur is er pauze.',
      'Het loon komt op de 25e; rond die dag controleert {m} telkens zijn rekening.',
      'Een rat krijgt voer voor de eerste hendeldruk na precies 60 seconden.',
    ]),
    b('vi', 'Variabel intervalschema', 'De eerste respons na een wisselende, onvoorspelbare tijd wordt bekrachtigd.', 'Onvoorspelbare wachttijd; rustig en gelijkmatig volhouden.', [
      'Een surfer speurt voortdurend, rustig en gelijkmatig, naar de volgende goede golf die op onvoorspelbare momenten komt.',
      '{v} controleert doorheen de dag haar mailbox, omdat het antwoord van de promotor op elk moment kan komen.',
      '{m} werpt zijn lijn uit en wacht; hoe lang het duurt voor er beet is, verschilt telkens.',
    ]),
    b('fr', 'Vast ratioschema', 'Na een vast aantal responsen volgt de bekrachtiging.', 'Vast aantal; hoog tempo met een pauze na de beloning.', [
      '{m} krijgt een premie per tien afgewerkte stuks en neemt telkens na de tiende even pauze.',
      'Na elke vijf koffies op de stempelkaart is er een gratis; {v} haalt ze snel na elkaar.',
    ]),
    b('vr', 'Variabel ratioschema', 'Na een wisselend aantal responsen volgt de bekrachtiging.', 'Onvoorspelbaar aantal; zeer hoog tempo, geen pauzes, traagst uitdovend.', [
      '{v} blijft muntjes in de gokautomaat steken omdat de volgende altijd de winnende kan zijn.',
      'Een kind krijgt na zeuren soms, na een onvoorspelbaar aantal keren, toch zijn zin en zeurt eindeloos door.',
      '{m} blijft verkoopgesprekken voeren: nu eens de derde, dan pas de twintigste klant koopt.',
    ]),
  ], { klassieker: 'schema' }),
]

export const VRAGEN: Kort[] = [
  ['h5-01', KL, 'Marc krijgt chemotherapie en ervaart veel misselijkheid. Nog maar het binnenkomen van het ziekenhuis maakt hem al misselijk. Welke toewijzing is juist?', 'CS = ziekenhuis; US = chemo; CR = misselijkheid bij het binnenkomen', 'De chemo lokt zonder leren misselijkheid uit; het ziekenhuis was eerst neutraal.', 'US = ziekenhuis; CS = chemo; CR = misselijkheid', 'US en CS zijn omgewisseld.', 'US = misselijkheid; UR = chemo; CS = ziekenhuis', 'Een stimulus en een respons zijn verwisseld.', 'CS = misselijkheid; US = chemo; CR = ziekenhuis', 'De misselijkheid is een respons, geen stimulus.', { klassieker: 'cs-cr' }],
  ['h5-02', KL, 'Krisje rookte nooit op het werk, maar krijgt na haar dienst in de auto enorme zin in een sigaret, ook met een nicotinepleister. Welke toewijzing is juist?', 'US = nicotine; CS = auto; CR = zin in roken', 'De auto is de context die door koppeling craving uitlokt.', 'US = sigaret; CS = pleister; CR = roken', 'Roken is gedrag; de pleister lokt niets aan.', 'US = auto; CS = nicotine; CR = zin in roken', 'US en CS zijn omgedraaid.', 'CS = sigaret; US = werk; CR = ontspanning', 'De context die de zin oproept is de auto.', { klassieker: 'cs-cr' }],
  ['h5-03', KL, 'Welke uitspraak over klassieke conditionering klopt?', 'Ook een interne lichamelijke sensatie of een gedachte kan een CS worden.', 'Alles kan een CS worden.', 'Een CS moet altijd een extern geluid of licht zijn.', 'Pavlov begon zelfs met interoceptieve stimuli.', 'De CR is altijd een onbewuste reflex.', 'De CR hoeft niet reflexmatig te zijn.', 'Er zijn altijd veel koppelingen nodig.', 'Bij een sterke US volstaat soms één.'],
  ['h5-04', KL, 'Waarom komt spinnenfobie vaker voor dan verkeersfobie, hoewel verkeer gevaarlijker is?', 'Er zijn preferentiële (evolutionair voorbereide) associaties.', 'Sommige verbanden worden heel makkelijk geleerd.', 'Spinnen worden altijd samen met een US aangeboden.', 'Dat is niet zo.', 'Latente inhibitie werkt vooral bij spinnen.', 'Latente inhibitie bemoeilijkt net.', 'Verkeersstimuli kunnen nooit een CS worden.', 'Alles kan een CS worden.'],
  ['h5-05', KL, 'Welk advies volgt het best uit het principe van latente inhibitie?', 'Zorg bij kinderen voor eerste, prettige ervaringen met arts en tandarts.', 'Een CS die al vaak zonder nare US voorkwam, wordt minder makkelijk geconditioneerd.', 'Vermijd elk contact met de tandarts tot er een probleem is.', 'Dan is de stimulus nieuw en makkelijker te conditioneren.', 'Geef altijd een straf na vermijdingsgedrag.', 'Dat heeft niets met latente inhibitie te maken.', 'Bied de US vaak aan zonder CS.', 'Dat is geen latente inhibitie.'],
  ['h5-06', KL, 'Wat gebeurt er volgens de cursus bij extinctie?', 'Er ontstaat een nieuwe, remmende associatie die met het oude spoor concurreert.', 'Het oude spoor blijft bestaan; het extinctiegeheugen is fragieler.', 'Het oorspronkelijke angstgeheugen wordt gewist.', 'Dan zou herval niet kunnen.', 'De US verliest haar werking.', 'De US blijft vervelend.', 'De CS wordt een ongeconditioneerde stimulus.', 'Dat is niet mogelijk.', { klassieker: 'renewal' }],
  ['h5-07', KL, 'Een therapeute laat een patiënt met spinnenfobie in verschillende ruimtes, bij verschillend licht en met verschillende spinnen oefenen. Welk herval wil ze vooral beperken?', 'Renewal', 'Oefenen in veel contexten vermindert de contextgevoeligheid van extinctie.', 'Spontaan herstel', 'Dat hangt van tijd af.', 'Reinstatement', 'Dat hangt af van een nieuwe US.', 'Blokkering', 'Dat is geen vorm van herval.', { klassieker: 'renewal' }],
  ['h5-08', KL, 'Welke hersenstructuur levert volgens de les de context bij extinctieleren?', 'De hippocampus', 'Met de ventromediale prefrontale cortex belangrijk voor extinctie.', 'Het cerebellum', 'Niet in dit verband genoemd.', 'De hypofyse', 'Niet in dit verband genoemd.', 'De basale ganglia', 'Die horen eerder bij procedureel leren.'],
  ['h5-09', KL, 'Hoe sterk is exposuretherapie bij specifieke fobieën volgens de cursus?', 'Ongeveer 85–95% succes', 'Öst (1989).', 'Ongeveer 20–30% succes', 'Veel hoger.', 'Alleen werkzaam samen met medicatie', 'Ze werkt op zich.', 'Niet onderzocht', 'Ze is goed onderzocht.'],
  ['h5-10', KL, 'In de verplichte tekst krijgen muizen suikerwater samen met een immunosuppressief middel. Wat is de geconditioneerde respons?', 'Onderdrukking van de immuunfunctie na alleen het suikerwater', 'Suikerwater = CS; middel = US; aangeleerde immuunsuppressie = CR.', 'De onderdrukking door het middel zelf', 'Dat is de UR.', 'Het drinken van suikerwater', 'Dat is gedrag, geen CR.', 'De smaak van het suikerwater', 'Dat is de CS.'],
  ['h5-11', KL, 'Wat klopt niet over conditionering van het immuunsysteem?', 'De gevonden effecten zijn groot en vervangen medicatie.', 'Ader: de effecten zijn klein.', 'Het immuunsysteem kan onderdrukt of versterkt worden via conditionering.', 'Dat klopt.', 'Een nieuwe smaak kan als CS dienen.', 'Dat klopt.', 'Anticipatoire misselijkheid vóór chemo is een gelijkaardig fenomeen bij mensen.', 'Dat klopt.', { type: 'niet' }],
  ['h5-12', KL, 'In het onderzoek van Ceunen e.a. kreeg de controlegroep de pijnlijke ballondistensie pas 26 seconden na de onschuldige. Wat leerde die groep eerder?', 'Dat de onschuldige sensatie een veilige periode aankondigt', 'De US volgde niet vlak na de CS.', 'Dezelfde angst als de experimentele groep', 'Alleen de experimentele groep leerde angst.', 'Dat de pijnlijke distensie de CS is', 'De pijnlijke distensie is de US.', 'Niets, want er was geen US', 'Er was wel een US, alleen niet gepaard.', { type: 'onderzoek' }],
  ['h5-13', KL, 'Welke bevinding rapporteert Ceunen e.a. over de extinctiefase?', 'De groepsverschillen in verwachting en huidgeleiding verdwenen, maar niet in de schrikreflex.', 'Het impliciete angstgeheugen was hardnekkiger.', 'Alle drie de maten doofden volledig uit.', 'De schrikreflex niet.', 'Alleen de schrikreflex doofde uit.', 'Net die niet.', 'Er was geen leereffect in de leerfase.', 'Er was een duidelijk leereffect.', { type: 'onderzoek' }],
  ['h5-14', KL, 'Welke aandoening wordt in verband gebracht met aangeleerde angst voor onschuldige maag-darmsensaties?', 'Functionele gastro-intestinale stoornissen zoals prikkelbaredarmsyndroom', 'Dat is de achtergrond van het artikel.', 'Coeliakie', 'Niet in dit verband.', 'Ziekte van Crohn als directe oorzaak', 'Het artikel gaat over functionele stoornissen.', 'Appendicitis', 'Niet in dit verband.'],
  ['h5-15', KL, 'Waarvoor is interoceptieve angstconditionering een model?', 'Paniekstoornis, waarbij lichamelijke sensaties angst gaan uitlokken', 'De CS is een lichamelijke sensatie, de CR angst ervoor.', 'Aangeleerde hulpeloosheid', 'Dat gaat over controleverlies.', 'Kinderamnesie', 'Niet verwant.', 'Observationeel leren van agressie', 'Dat is modelling.'],
  ['h5-16', OP, 'Wat is het verschil tussen klassieke en operante conditionering volgens de cursus?', 'Klassiek: relaties tussen stimuli leren; operant: welk gedrag welk gevolg oplevert.', 'Bij klassiek is de respons onvrijwillig, bij operant (initieel) vrijwillig.', 'Klassiek werkt met beloningen, operant met neutrale prikkels.', 'Omgekeerd.', 'Operant is alleen bij dieren mogelijk.', 'Het geldt ook bij mensen.', 'Klassiek verandert gedrag door gevolgen, operant door koppeling.', 'Omgekeerd.'],
  ['h5-17', OP, '"Negatieve bekrachtiging" betekent dat …', 'iets onaangenaams verdwijnt waardoor het gedrag toeneemt.', 'Negatief = wegnemen; bekrachtiging = toename.', 'iets onaangenaams wordt toegevoegd waardoor het gedrag afneemt.', 'Dat is positieve straf.', 'iets aangenaams wordt weggenomen waardoor het gedrag afneemt.', 'Dat is negatieve straf.', 'een slechte gewoonte beloond wordt.', 'Negatief betekent niet "slecht".', { klassieker: 'negatieve-straf' }],
  ['h5-18', OP, 'Een kind dat in de hoek staat, krijgt intussen voortdurend uitleg en troost van papa. Het storende gedrag neemt toe. Wat is de beste verklaring?', 'De aandacht werkt als positieve bekrachtiging.', 'Aandacht, ook negatieve, kan belonend zijn.', 'De time-out is negatieve bekrachtiging van rustig gedrag.', 'Er verdwijnt niets onaangenaams dat rustig gedrag versterkt.', 'Dit is spontaan herstel.', 'Er is geen uitdoving geweest.', 'Het is blokkering.', 'Dat is een fenomeen uit klassiek leren.'],
  ['h5-19', OP, 'Timo eet op school vlot groenten maar weigert thuis steeds meer, wat zijn drukke ouders ook doen. Welke verklaring past het best?', 'Zijn weigeren levert aandacht op, die bekrachtigend werkt.', 'Negatieve aandacht is voor een kind dat zijn ouders weinig ziet nog altijd belonend.', 'De ouders straffen niet streng genoeg.', 'Strenger straffen lost de aandachtsbekrachtiging niet op.', 'Timo heeft aangeleerde hulpeloosheid.', 'Hij is juist erg actief in zijn gedrag.', 'De groenten thuis zijn een CS voor misselijkheid.', 'Niets wijst daarop.'],
  ['h5-20', OP, 'Arno krijgt elke keer een compliment als hij groenten eet, Emma soms. Wat verwacht je?', 'Arno leert het sneller; Emma houdt het langer vol als de complimenten stoppen.', 'Continu: snel leren; intermittent: trage uitdoving.', 'Emma leert sneller en houdt het langer vol.', 'Continue bekrachtiging leert sneller.', 'Arno leert sneller en houdt het langer vol.', 'Continu bekrachtigd gedrag dooft sneller uit.', 'Er is geen verschil.', 'Het schema maakt veel uit.', { klassieker: 'schema' }],
  ['h5-21', OP, 'Jessica (3) heeft brandwonden en verzet zich tegen kinesitherapie; huilen levert soms knuffels, snoep of het stoppen van de oefening op. Wat is de beste aanpak?', 'Het verzet niet meer bekrachtigen en meewerken positief bekrachtigen', 'Zo doorbreek je het variabele ratioschema.', 'Het verzet zwaar bestraffen en verder niets veranderen', 'Straf zonder alternatief gedrag is weinig effectief.', 'De therapie stoppen tot ze niet meer huilt', 'Dat bekrachtigt het huilen negatief.', 'Elke keer een snoepje geven wanneer ze begint te huilen', 'Dat bekrachtigt het huilen.'],
  ['h5-22', OP, 'Welke straf is volgens de leerprincipes het meest effectief?', 'Onmiddellijk na het gedrag, consequent en meteen voldoende intens', 'Contiguïteit, consistentie en niet opbouwen.', 'Eerst mild en steeds zwaarder bij herhaling', 'Organismen wennen aan een opbouwende straf.', 'Uren later, met uitgebreide uitleg', 'Dan ontbreekt contiguïteit.', 'Soms wel en soms niet, om onvoorspelbaar te blijven', 'Dan leert men dat men er soms mee wegkomt.'],
  ['h5-23', OP, 'Waarom is bekrachtigen van gewenst gedrag vaak te verkiezen boven straffen?', 'De voorwaarden voor effectief straffen zijn in het dagelijks leven moeilijk te halen.', 'Spaarzaam straffen en combineren met bekrachtigen van alternatief gedrag.', 'Straf heeft nooit enig effect.', 'Straf kan wel werken.', 'Bekrachtiging doet gedrag afnemen.', 'Ze doet gedrag toenemen.', 'Straf is alleen bij dieren mogelijk.', 'Ook mensen worden gestraft.'],
  ['h5-24', OP, 'Wat was de kern van Seligmans proef met de master- en yoked-honden?', 'Dezelfde schokken, maar alleen de masterhond had controle; de yoked hond leerde hulpeloosheid.', 'Het verschil was enkel psychologisch.', 'De yoked hond kreeg meer schokken dan de masterhond.', 'Ze kregen exact dezelfde schokken.', 'De controlegroep ontwikkelde de hulpeloosheid.', 'Zij kreeg geen schokken.', 'Alleen de masterhond bleef passief.', 'Hij leerde ontwijken.', { klassieker: 'hulpeloosheid' }],
  ['h5-25', OP, 'Waarom geldt aangeleerde hulpeloosheid als diermodel voor depressie?', 'Oncontroleerbare gebeurtenissen, weinig activering en lage noradrenaline komen overeen.', 'Mensen met depressie hebben vaak oncontroleerbare stressoren meegemaakt.', 'De honden toonden verhoogde exploratie en euforie.', 'Ze waren juist passief.', 'De honden leerden sneller nieuwe taken.', 'Ze leerden net niets nieuws.', 'Het toont dat depressie erfelijk is.', 'De proef gaat niet over erfelijkheid.'],
  ['h5-26', OBS, 'In het Bobo doll-experiment van Bandura waren kinderen die de volwassene beloond zagen worden …', 'agressiever tegen de pop dan kinderen die de volwassene gestraft zagen.', 'De gevolgen voor het model sturen de imitatie.', 'even agressief als de strafgroep.', 'De strafgroep imiteerde niet.', 'bang voor de pop.', 'Niet beschreven.', 'alleen agressief als ze zelf beloond werden.', 'Het observeren volstond.'],
  ['h5-27', OBS, 'Welke eigenschap van een model verhoogt de kans dat het nagebootst wordt?', 'Een hoge status: bewonderd of machtig', 'Hoe meer status, hoe meer imitatie.', 'Dat het model onbekend en onbelangrijk is', 'Lage status vermindert imitatie.', 'Dat het model veel straft', 'Niet de beschreven factor.', 'Dat het model veel ouder is dan de kinderen bij pubers', 'Pubers volgen vooral leeftijdsgenoten.'],
  ['h5-28', OBS, 'Een arts wil dat een patiënte haar puffer juist gebruikt. Wat is het effectiefst volgens de leerprincipes?', 'Het voordoen en haar het zelf laten nadoen', 'Modelleren werkt veel beter dan alleen vertellen.', 'Verwijzen naar de bijsluiter', 'Dat is weinig effectief.', 'Alleen mondeling uitleggen', 'Minder effectief dan voordoen.', 'Haar angst aanjagen over astma', 'Niet gericht op de vaardigheid.'],
  ['h5-29', KL, 'Welk deel van de effecten van medicatie wordt in de les aan placebomechanismen (waaronder conditionering) toegeschreven?', 'Ongeveer 30%', 'Zo vermeld in de les.', 'Ongeveer 1%', 'Veel te laag.', 'Ongeveer 90%', 'Veel te hoog.', 'Geen enkel deel', 'Conditionering speelt wel mee.'],
  ['h5-30', KL, 'Het lichaam geeft al insuline af op het moment dat men gaat eten, nog vóór er glucose opgenomen is. Welk leerproces speelt hier?', 'Klassieke conditionering: anticipatie op een voorspelde US', 'Signalen van eten voorspellen glucose.', 'Operante bekrachtiging van insulineafgifte', 'Er is geen vrijwillig gedrag met gevolg.', 'Observationeel leren', 'Er is geen model.', 'Aangeleerde hulpeloosheid', 'Niet van toepassing.'],
]

export const GROEPEN = [
  groep('h5-extinctie', KL, 'extinctie en blootstellingstherapie', [
    'Extinctie is nieuw leren en wist het oude angstspoor niet.',
    'Het extinctiegeheugen is fragieler dan het acquisitiegeheugen.',
    'Spontaan herstel hangt samen met het verstrijken van tijd.',
    'Renewal treedt op wanneer de context verandert.',
    'Reinstatement volgt op het opnieuw ervaren van de ongeconditioneerde stimulus.',
    'Oefenen in verschillende contexten vermindert de kans op herval.',
  ], [
    ['Na geslaagde extinctie is herval onmogelijk.', 'Spontaan herstel, renewal en reinstatement tonen het tegendeel.'],
    ['Renewal treedt alleen op als de US opnieuw wordt aangeboden.', 'Dat is reinstatement.'],
    ['Exposure kan alleen in vivo.', 'Ook in verbeelding (in vitro).'],
    ['De amygdala is vooral de remmer van de angstrespons tijdens extinctie.', 'De remming komt vooral van de ventromediale PFC (met hippocampus).'],
    ['Transcutane vagusnervusstimulatie verzwakt de consolidatie van extinctie door minder noradrenaline.', 'Ze verhoogt noradrenaline om consolidatie te versterken.'],
  ], 'renewal'),
  groep('h5-klassiek', KL, 'klassieke conditionering', [
    'Conditionering lukt het best als de US kort na de CS volgt.',
    'Bij een sterke US volstaat soms één ervaring.',
    'Sommige verbanden, zoals voedsel en walging, worden heel makkelijk geleerd.',
    'Een mentale voorstelling kan als CS werken.',
    'Blokkering betekent dat een bekende CS het leren van een nieuwe hindert.',
  ], [
    ['Hoe langer het interval tussen CS en US, hoe makkelijker het leren.', 'Een kort interval werkt beter.'],
    ['Latente inhibitie versnelt het leren van een vertrouwde stimulus.', 'Ze vertraagt het.'],
    ['Evaluatief leren vereist dat men de US verwacht.', 'Daar verandert vooral de waardering.'],
    ['Een CR moet altijd identiek zijn aan een reflex.', 'Ze hoeft niet reflexmatig te zijn.'],
    ['Generalisatie betekent dat alleen de exacte CS een respons geeft.', 'Dat zou discriminatie zijn.'],
  ]),
  groep('h5-schema', OP, 'bekrachtigingsschema’s', [
    'Een variabel ratioschema geeft een zeer hoge respons zonder pauzes.',
    'Een variabel ratioschema dooft het traagst uit.',
    'Bij een vast intervalschema stijgt de respons tegen het einde van het interval.',
    'Continue bekrachtiging leidt tot snel aanleren.',
    'Bij een vast ratioschema volgen er pauzes na de bekrachtiging.',
  ], [
    ['Een gokautomaat werkt volgens een vast intervalschema.', 'Het is een variabel ratioschema.'],
    ['Continu bekrachtigd gedrag dooft trager uit dan intermittent bekrachtigd.', 'Het dooft sneller uit.'],
    ['Bij een variabel intervalschema zijn er lange pauzes na elke bekrachtiging.', 'De respons is gelijkmatig.'],
    ['Bij een ratioschema telt de verstreken tijd.', 'Het aantal responsen telt.'],
  ], 'schema'),
  groep('h5-operant', OP, 'operante conditionering', [
    'Bekrachtiging doet gedrag toenemen, straf doet het afnemen.',
    'Positief betekent toevoegen, negatief wegnemen.',
    'Thorndikes wet van het effect: gedrag met een gunstig gevolg wordt versterkt.',
    'Shaping bekrachtigt stapsgewijs benaderingen van het doelgedrag.',
    'Een discriminatieve stimulus geeft aan dat de uitkomst beschikbaar is.',
  ], [
    ['Negatieve bekrachtiging is een vorm van straf.', 'Ze doet gedrag net toenemen.'],
    ['Een verkeersboete is een voorbeeld van negatieve straf.', 'De cursus geeft de verkeersboete als voorbeeld van positieve straf: er wordt iets onaangenaams toegevoegd.'],
    ['Extinctie bij operant leren betekent dat het gedrag extra beloond wordt.', 'De uitkomst blijft uit.'],
    ['Operant geleerd gedrag blijft altijd bewust en intentioneel.', 'Het kan een gewoonte worden.'],
  ]),
]
