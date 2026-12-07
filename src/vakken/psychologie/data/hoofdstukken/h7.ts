// H7 Roken. Bron: samenvatting H7 (Van Diest, les II.2; enkel dia's).
import { b, familie, groep } from '../helpers'
import type { Kort } from '../../types'

const EPI = 'ps7-a-inleiding-gedragsepidemiologie'
const BEG = 'ps7-b-c-beginnen-met'
const CONT = 'ps7-d-continueren-waarom-blijft'
const STOP = 'ps7-e-stoppen-met-roken'
const TERUG = 'ps7-f-terugvalpreventie'

export const FAMILIES = [
  familie('rookfasen', BEG, 'De vijf fasen van rookgedrag (Leventhal & Cleary)', ['In welke fase van de ontwikkeling van rookgedrag (Leventhal & Cleary) zit deze persoon?'], [
    b('preparatie', 'Preparatie', 'Niet-roker die beelden over roken opbouwt via media, peers en familie.', 'Nog nooit gerookt, wel beeldvorming en beschikbaarheid.', [
      '{m}, 12, rookt niet maar vindt rokende personages in series stoer en weet dat zijn broer sigaretten in zijn jas heeft.',
      '{v}, 11, heeft nooit gerookt; thuis ligt altijd een pakje op tafel en ze denkt dat volwassen zijn daarbij hoort.',
    ]),
    b('eerste', 'Eerste trekje', 'De eerste sigaret, vaak om erbij te horen; meestal onaangenaam.', 'Voor het allereerst proberen.', [
      '{v} neemt op een feestje voor het eerst een trek om niet uit de toon te vallen en moet hevig hoesten.',
      '{m} probeert achter de fietsenstalling zijn allereerste sigaret en wordt er misselijk van.',
    ]),
    b('experiment', 'Experimenteerstadium', 'Herhaald uitproberen; roken wordt gekoppeld aan leuke sociale situaties of aan spanning dempen.', 'Af en toe proberen, de eerste koppelingen ontstaan.', [
      '{m} heeft nu een paar keer meegerookt met vrienden en merkt dat het gezellig voelt; een eigen patroon is er nog niet.',
      '{v} probeerde de voorbije weken enkele keren een sigaret van haar vriendin, onder meer toen ze zich rot voelde.',
    ]),
    b('occasioneel', 'Occasioneel roken', 'Gelegenheidsroker: steeds meer situaties horen bij de sigaret, afhankelijkheid ontstaat.', 'Alleen bij gelegenheden, maar die worden talrijker.', [
      '{v} rookt "alleen als ze uitgaat", en intussen ook op pauzes en na examens.',
      '{m} noemt zich geen roker: hij rookt enkel in gezelschap, meestal in het weekend.',
    ]),
    b('dagelijks', 'Dagelijks roken', 'Lichamelijke nood aan nicotine en gewoonte nemen over; vrienden en situaties wegen minder.', 'Elke dag, ook alleen, met ontwenning.', [
      '{m} steekt elke ochtend meteen een sigaret op, ook alleen thuis, en wordt prikkelbaar zonder.',
      '{v} rookt dagelijks, of haar vrienden er nu zijn of niet, en heeft vaste rookmomenten die ze nauwelijks nog opmerkt.',
    ]),
  ]),
  familie('rookmechanisme', CONT, 'Waarom men blijft roken', ['Welk mechanisme verklaart dit het best?', 'Welk begrip past bij deze waarneming?'], [
    b('posbekr', 'Positieve bekrachtiging door nicotine', 'Nicotinepiek → dopamine → plezier en stemmingsverbetering.', 'Roken voegt iets aangenaams toe.', [
      '{v} rookt na het eten omdat het haar een prettige kick en een beter humeur geeft.',
      '{m} geniet van het opwekkende gevoel dat meteen na de eerste trekken komt.',
    ]),
    b('negbekr', 'Negatieve bekrachtiging (ontwenning wegnemen)', 'Roken neemt ontwenningsverschijnselen weg, waardoor het gedrag versterkt wordt.', 'Iets onaangenaams verdwijnt door te roken.', [
      'Na een lange vergadering is {m} prikkelbaar en onrustig; na een sigaret is dat weg, en de volgende keer grijpt hij er sneller naar.',
      '{v} wordt ’s ochtends angstig en gejaagd tot ze gerookt heeft.',
    ]),
    b('craving', 'Contextafhankelijke craving', 'Via klassieke conditionering wekken situaties waarin men rookte zelf hunkering op.', 'Een plek of gewoonte (CS) lokt zin uit, ook zonder nicotinetekort.', [
      '{v} is al acht maanden gestopt maar krijgt bij haar vroegere koffiehoek plots hevige zin in een sigaret.',
      'Op het terras waar hij vroeger altijd rookte, overvalt {m} na lange abstinentie een sterke drang.',
    ]),
    b('tolerantie', 'Tolerantie', 'Er is meer nodig voor hetzelfde effect (receptoraanpassing en grotere b-reactie).', 'Hetzelfde effect vraagt meer.', [
      'Waar {m} vroeger duizelig werd van één sigaret, heeft hij er nu verschillende nodig om iets te voelen.',
      '{v} rookt steeds meer om nog hetzelfde rustgevende effect te krijgen.',
    ]),
    b('condtol', 'Geconditioneerde tolerantie', 'De context gaat de tegenreactie vooraf oproepen; in een nieuwe context blijft die uit.', 'Tolerantie die afhangt van de vertrouwde omgeving.', [
      'Een heroïnegebruiker neemt zijn gewone dosis op een onbekende plek en krijgt een overdosis.',
      'Ratten die altijd in kooi A morfine kregen, blijken in kooi B veel minder bestand tegen dezelfde dosis.',
    ]),
  ], { klassieker: 'tolerantie' }),
  familie('terugval', TERUG, 'Uitschuiver, herval en wat ertussen ligt', ['Welk begrip uit de terugvalpreventie is dit?'], [
    b('lapse', 'Lapse (uitschuiver)', 'Eenmalig gebruik met nog controle en mogelijkheid tot corrigeren.', 'Eén keer, daarna kan men nog bijsturen.', [
      '{v} rookt na drie maanden stoppen één sigaret op een trouwfeest en rookt daarna niet meer.',
      '{m} drinkt na weken nuchterheid één glas, schrikt, en belt meteen zijn begeleider.',
    ]),
    b('relapse', 'Relapse (herval)', 'Terug op het oude niveau; het gevoel van controle is weg.', 'Volledig terug in het oude patroon.', [
      'Drie weken na die ene sigaret rookt {m} weer een pakje per dag, zoals vóór zijn behandeling.',
      '{v} drinkt opnieuw evenveel als voor de therapie en zegt dat ze er niets meer aan kan doen.',
    ]),
    b('ave', 'Abstinentie-overtredingseffect', 'Schuldgevoel en controleverlies na een uitschuiver, wat herval waarschijnlijker maakt.', 'De emotionele reactie op de misstap.', [
      'Na één sigaret voelt {v} zich schuldig en denkt: "Het is toch al verknoeid", waarna ze het pakje opmaakt.',
      '{m} at één koek tijdens zijn dieet, voelt zich een mislukkeling en eet daarop de hele doos leeg.',
    ]),
    b('dissonantie', 'Oplossen van cognitieve dissonantie', 'Het conflict tussen "ik ben gestopt" en toch roken oplossen door de cognitie aan te passen.', 'Het zelfbeeld wordt aangepast aan het gedrag.', [
      'Na enkele sigaretten besluit {m}: "Ik ben eigenlijk gewoon nog een roker."',
      '{v} die net weer gerookt heeft, zegt dat stoppen toch niet echt haar bedoeling was.',
    ]),
    b('intern', 'Interne, stabiele attributie', 'De misstap toeschrijven aan een blijvende eigenschap van jezelf.', '"Het ligt aan mij en zo ben ik altijd."', [
      '"Ik ben gewoon een zwakkeling, mij lukt zoiets nooit," zegt {m} na zijn uitschuiver.',
      '{v} verklaart haar misstap met: "Ik heb geen karakter, dat verandert niet."',
    ]),
    b('extern', 'Externe, toevallige attributie', 'De misstap toeschrijven aan een uitzonderlijke omstandigheid.', 'Lag aan deze bijzondere situatie.', [
      '"Het was een uitzonderlijk zware week met de begrafenis; volgende keer neem ik kauwgom mee," zegt {v}.',
      '{m} verklaart zijn ene sigaret door dat bijzondere feest waar iedereen hem iets aanbood.',
    ]),
  ], { klassieker: 'terugval' }),
  familie('rookmiddel', STOP, 'Rookstopmiddelen en hulp', ['Over welk hulpmiddel of welke aanpak gaat het?'], [
    b('nrt', 'Nicotinevervanger', 'Pleister, kauwgom, spray of inhaler die ontwenning verzacht.', 'Nicotine zonder tabaksrook.', [
      '{m} krijgt een pleister die gelijkmatig een lage dosis afgeeft, zonder de kick van inhaleren.',
      '{v} gebruikt kauwgom uit de apotheek, zonder voorschrift, tegen de prikkelbaarheid.',
    ]),
    b('varenicline', 'Partiële nicotine-agonist (varenicline, cytisine)', 'Werkt op de nicotinereceptor en blokkeert het effect van nicotine.', 'Bezet de nAChR zodat roken minder doet.', [
      'Het middel bezet de nicotinereceptoren gedeeltelijk, waardoor een sigaret weinig meer geeft.',
      '{v} neemt cytisine, dat op de nAChR zelf aangrijpt.',
    ]),
    b('bupropion', 'Bupropion', 'Een antidepressivum dat de craving onderdrukt.', 'Antidepressivum tegen hunkering.', [
      '{m} krijgt van de huisarts een antidepressivum dat zijn hunkering naar sigaretten tempert.',
      'Het voorgeschreven middel werkt waarschijnlijk via noradrenaline en dopamine en is oorspronkelijk een antidepressivum.',
    ]),
    b('cgt', 'Cognitieve (groeps)gedragstherapie', 'Risicosituaties herkennen, alternatieven aanleren, steun van de groep, terugvalpreventie.', 'Vaardigheden en situaties, geen geneesmiddel.', [
      '{v} oefent in een groep hoe ze koffiepauzes zonder sigaret aanpakt en hoe ze met stress omgaat.',
      'Een tabakoloog brengt met {m} zijn risicomomenten in kaart en oefent alternatieven.',
    ]),
    b('aaa', 'Kort advies door de arts (Ask, Advise, Act)', 'In dertig seconden peilen, adviseren en hulp aanbieden.', 'Vraag, raad, daad.', [
      'Huisarts {m} vraagt tussendoor of de patiënt rookt, zegt kort waarom stoppen loont en biedt een doorverwijzing aan.',
      'Tijdens een consult voor oorpijn besteedt dokter {v} een halve minuut aan vragen naar roken, advies en een aanbod tot begeleiding.',
    ]),
  ]),
]

export const VRAGEN: Kort[] = [
  ['h7-01', EPI, 'Welke zijn de drie pijlers van tabakspreventie volgens Gezond Leven?', 'Niet beginnen, stoppen met roken en een rookvrije omgeving', 'Alle drie met als doel een rookvrij leven.', 'Informatie, angst en bestraffing', 'Dat zijn niet de pijlers.', 'Nicotinevervanging, medicatie en hypnose', 'Dat zijn hulpmiddelen.', 'Accijnzen, reclame en onderzoek', 'Niet de pijlers.'],
  ['h7-02', EPI, 'Welke redenering zit achter het rookverbod op speelpleinen en aan schoolpoorten?', 'Modelleren: wie minder ziet roken, vindt roken minder normaal', 'Het gaat om de sociale norm.', 'Klassieke conditionering van de rokers zelf', 'Het doel is het voorbeeld voor kinderen.', 'Negatieve bekrachtiging van niet-rokers', 'Niet de bedoeling.', 'Het opwekken van fear control', 'Het is geen angstboodschap.'],
  ['h7-03', BEG, 'Wat is de sterkste voorspeller dat een jongere begint te roken?', 'Rokende vrienden', 'Daarna een rokende moeder, dan een rokende vader.', 'Een rokende vader', 'Weegt minder dan vrienden en moeder.', 'Een rokende moeder', 'Tweede in de rij.', 'Gebrek aan kennis over longkanker', 'Kennis is niet de belangrijkste factor.', { klassieker: 'beginnen-roken' }],
  ['h7-04', BEG, 'Waarom gaan veel jongeren door met roken terwijl de eerste sigaret onaangenaam is?', 'De sociale bekrachtiging weegt zwaarder.', 'Erbij horen telt.', 'Nicotine geeft meteen een lichamelijke verslaving.', 'Die ontstaat pas later.', 'De eerste sigaret is voor bijna iedereen heerlijk.', 'Meestal niet.', 'Ontwenningsverschijnselen dwingen hen vanaf het begin.', 'Pas bij gewenning.'],
  ['h7-05', BEG, 'Hoe verschuift de sturing van het rookgedrag van de vroege naar de late fasen?', 'Van externe factoren (vrienden, situaties) naar interne (nicotinebehoefte, gewoonte)', 'Bij dagelijks roken neemt het lichaam over.', 'Van interne naar externe factoren', 'Omgekeerd.', 'Ze blijft altijd volledig sociaal', 'Later neemt de verslaving over.', 'Van gewoonte naar bewuste keuze', 'Omgekeerd.'],
  ['h7-06', BEG, 'Wat leert de bevinding dat ervaren plezier stijgt naarmate men verder in het rookproces zit?', 'Plezier is eerder een aangeleerd gevolg van roken dan de reden voor de eerste sigaret.', 'Beslissers ervaren het minst plezier.', 'Mensen beginnen omdat de eerste sigaret zo lekker is.', 'De eerste is meestal onaangenaam.', 'Plezier speelt nooit een rol.', 'Het speelt wel mee in het doorgaan.', 'Wie meer geniet, stopt sneller.', 'Niet af te leiden.', { type: 'onderzoek' }],
  ['h7-07', BEG, 'Wat is "behavioral inoculation" in tabakspreventie?', 'Jongeren vooraf laten oefenen hoe ze sociale druk weerstaan', 'Een "inenting" tegen overreding.', 'Een vaccin dat nicotine neutraliseert', 'Het is een gedragsmatige techniek.', 'Jongeren eenmaal laten roken zodat ze er een afkeer van krijgen', 'Niet de bedoeling.', 'Straffen bij de eerste sigaret', 'Dat is repressie.', { klassieker: 'inoculatie' }],
  ['h7-08', BEG, 'Welke preventieboodschapper werkt volgens de cursus beter bij jongeren?', 'Populaire leeftijdsgenoten en influencers', 'Beter dan leerkrachten.', 'Leerkrachten met een kennisles', 'Minder effectief.', 'Een brochure van de overheid', 'Alleen kennis is ontoereikend.', 'Foto’s van longen op een affiche', 'Angst alleen werkt weinig.'],
  ['h7-09', CONT, 'Op welke receptoren werkt nicotine in de hersenen, met dopaminevrijstelling tot gevolg?', 'Nicotinerge acetylcholinereceptoren', 'Ze activeren het mesolimbische beloningssysteem.', 'Muscarinereceptoren in het hart', 'Niet de receptor van nicotine.', 'GABA-A-receptoren', 'Doelwit van o.a. benzodiazepines.', 'Opioïdreceptoren', 'Doelwit van morfine.'],
  ['h7-10', CONT, 'Wat gebeurt er met de nicotinereceptoren bij langdurig roken?', 'Ze raken gedesensitiseerd en hun aantal neemt toe.', 'Dat draagt bij tot tolerantie en ontwenning.', 'Ze verdwijnen volledig.', 'Er komen er net bij.', 'Ze worden gevoeliger en nemen af.', 'Omgekeerd.', 'Er verandert niets.', 'Er is neuro-adaptatie.'],
  ['h7-11', CONT, 'Welke vraag van de Fagerströmtest weegt het sterkst als maat voor fysieke afhankelijkheid?', 'Hoe snel na het ontwaken rook je de eerste sigaret?', 'Na de nacht is de nicotinespiegel laag.', 'Op welke leeftijd ben je begonnen?', 'Zit niet in de test.', 'Roken je vrienden?', 'Zit niet in de test.', 'Hoeveel geld geef je eraan uit?', 'Zit niet in de test.', { klassieker: 'fagerstrom' }],
  ['h7-12', CONT, 'Iemand scoort 8 op de Fagerströmtest. Hoe klasseer je dit?', 'Zware roker', '1–3 licht, 4–6 matig, 7–10 zwaar.', 'Lichte roker', '1–3.', 'Matige roker', '4–6.', 'Niet-afhankelijk', 'Een 8 wijst op sterke afhankelijkheid.', { type: 'rekenen', klassieker: 'fagerstrom' }],
  ['h7-13', CONT, 'Waarom volstaat nicotinevervanging vaak niet om herval te voorkomen?', 'Contexten die aan roken gekoppeld zijn, blijven craving oproepen.', 'Klassieke conditionering is het psychologische mechanisme.', 'Nicotinevervangers bevatten geen nicotine.', 'Ze bevatten wel nicotine.', 'De receptoren reageren niet op pleisters.', 'Ze reageren wel.', 'Craving komt alleen door een lage nicotinespiegel.', 'Ook door context.', { klassieker: 'tolerantie' }],
  ['h7-14', CONT, 'Wat is in de opponente-processentheorie het netto-effect van een drug?', 'De a-reactie min de tegengestelde b-reactie', 'Netto = a − b.', 'De a-reactie plus de b-reactie', 'De b-reactie werkt tegengesteld.', 'Alleen de b-reactie', 'Er is ook de directe a-reactie.', 'De b-reactie maal de duur', 'Geen onderdeel van de theorie.', { klassieker: 'opponent' }],
  ['h7-15', CONT, 'Wat verandert er volgens Solomon en Corbit na veel blootstellingen?', 'De b-reactie wordt groter, sneller en langer.', 'Daardoor tolerantie en een sterk naeffect.', 'De a-reactie wordt groter en de b-reactie verdwijnt.', 'Omgekeerd.', 'De b-reactie wordt kleiner en trager.', 'Omgekeerd.', 'Het netto-effect wordt groter.', 'Het wordt kleiner.', { klassieker: 'opponent' }],
  ['h7-16', CONT, 'Iemand drinkt op een familiefeest, een plek waar hij nooit drinkt, evenveel als anders aan zijn vaste toog. Wat verwacht je?', 'Een kleinere anticiperende b-reactie en dus een sterker effect', 'Geconditioneerde tolerantie is contextgebonden.', 'Een grotere b-reactie en minder effect', 'De vertrouwde signalen ontbreken juist.', 'Geen enkel verschil: tolerantie is puur lichamelijk', 'Deels contextafhankelijk.', 'Een kleinere a-reactie door de nieuwe omgeving', 'De context werkt op de b-reactie.', { klassieker: 'opponent' }],
  ['h7-17', CONT, 'Wat toont het morfine-experiment van Siegel?', 'Tolerantie is deels gebonden aan de omgeving waarin de drug gewoonlijk gegeven werd.', 'In een andere kooi bleek er geen tolerantie.', 'Tolerantie hangt alleen af van de totale dosis.', 'De groepen kregen evenveel en verschilden toch.', 'Ratten leren morfine vermijden.', 'Dat werd niet onderzocht.', 'Saline veroorzaakt tolerantie.', 'Niet het resultaat.', { type: 'onderzoek', klassieker: 'tolerantie' }],
  ['h7-18', CONT, 'Waarom kan men van sauna of parachutespringen steeds meer euforie ervaren?', 'De tegengestelde b-reactie op de onaangename a-reactie wordt bij herhaling groter.', 'Het principe "benefits of pain".', 'De a-reactie wordt bij herhaling veel pijnlijker.', 'Niet de verklaring.', 'Er treedt extinctie op van de euforie.', 'De euforie neemt net toe.', 'Het is positieve straf.', 'Geen leerprincipe dat dit verklaart.'],
  ['h7-19', STOP, 'Welke omgevingsmaatregel heeft het sterkste effect op roken?', 'Hogere prijzen via taksen', 'Samen met rookverbod binnen (+++).', 'Een reclameverbod', 'Beperkt effect.', 'Gezondheidswaarschuwingen op pakjes', 'Vooral bij kennistekort.', 'Een folder bij de apotheek', 'Geen omgevingsmaatregel van betekenis.', { klassieker: 'taks' }],
  ['h7-20', STOP, 'Hoe succesvol is stoppen op eigen houtje na twaalf maanden (continue abstinentie)?', 'Slechts ongeveer 4%', 'Puntprevalentie 13%, continu 4%.', 'Ongeveer 40%', 'Dat is de bovengrens met CGT en vervangers.', 'Ongeveer 75%', 'Veel te hoog.', 'Ongeveer 25%', 'Te hoog.'],
  ['h7-21', STOP, 'Welke factor voorspelt wel dat iemand een stoppoging doet, maar niet dat die slaagt?', 'Bezorgdheid over gezondheidseffecten', 'Motivatie om te proberen is niet hetzelfde als volhouden.', 'De mate van verslaving', 'Die voorspelt het slagen.', 'Zelfeffectiviteit', 'Die voorspelt succes.', 'Sociale steun', 'Die helpt succes.'],
  ['h7-22', STOP, 'Welke combinatie geeft volgens de cursus tot ongeveer 40% slaagkans?', 'Cognitieve gedragstherapie met nicotinevervangers', 'Medicatie werkt best samen met gedragsmatige aanpak.', 'Nicotinevervangers zonder begeleiding', 'Weinig effect.', 'Alleen waarschuwingsfoto’s', 'Beperkt effect.', 'Zelfhulpboek alleen', 'Kleinste effect.'],
  ['h7-23', STOP, 'Welke interventie heeft in de weergegeven effectgroottes het grootste effect?', 'Groepsgedragstherapie', 'Daarna bupropion, advies van de arts en NRT.', 'Zelfhulpmateriaal', 'Kleinste effect.', 'Kort advies van de arts', 'Kleiner dan groepstherapie.', 'Nicotinevervanging', 'Kleiner dan groepstherapie.'],
  ['h7-24', STOP, 'Wat is het advies over de e-sigaret voor een volwassen roker die wil stoppen?', 'Kan tijdelijk helpen; stop volledig met tabak, vermijd dubbelgebruik en bouw daarna ook het vapen af', 'Het risico is duidelijk lager dan roken.', 'Combineer sigaretten en vapen onbeperkt', 'Dubbelgebruik wordt afgeraden.', 'De e-sigaret is even schadelijk en nooit zinvol', 'Het relatieve risico is lager.', 'Ook niet-rokers kunnen er veilig mee beginnen', 'Afgeraden, zeker bij jongeren.', { klassieker: 'esig' }],
  ['h7-25', STOP, 'Waarvoor staat ASK – ADVISE – ACT?', 'Vragen naar rookgedrag, informeren over gevolgen, en hulp en medicatie aanbieden', 'Een korte interventie van ongeveer 30 seconden.', 'Angst opwekken, bestraffen, afwachten', 'Niet de inhoud.', 'Analyseren, plannen, evalueren', 'Dat lijkt op planmatig werken.', 'Alleen vragen en noteren in het dossier', 'Er hoort advies en aanbod bij.'],
  ['h7-26', TERUG, 'Wat is het doel van terugvalpreventie?', 'Voorkomen dat een uitschuiver een herval wordt', 'Een lapse is nog te corrigeren.', 'Elke uitschuiver streng bestraffen', 'Dat versterkt schuld en controleverlies.', 'Mensen overtuigen te beginnen met stoppen', 'De doelgroep is al gestopt.', 'Alleen de nicotinespiegel op peil houden', 'Niet het doel.', { klassieker: 'terugval' }],
  ['h7-27', TERUG, 'Welke keten leidt volgens Marlatt en Gordon van risicosituatie naar herval?', 'Geen copingrespons → lagere zelfeffectiviteit en positieve verwachtingen → lapse → abstinentie-overtredingseffect → relapse', 'Zo ontstaat de neerwaartse spiraal.', 'Goede coping → lagere zelfeffectiviteit → relapse', 'Goede coping verhoogt de zelfeffectiviteit.', 'Relapse → lapse → risicosituatie → schuld', 'Volgorde omgekeerd.', 'Lapse → hogere zelfeffectiviteit → herval', 'Een lapse verlaagt het controlegevoel.', { type: 'volgorde', klassieker: 'terugval' }],
  ['h7-28', TERUG, 'Welke gedachte helpt het best na een uitschuiver?', '"Dit was een vergissing in een moeilijke situatie; ik weet nu wat ik volgende keer doe."', 'Externe, specifieke attributie en een plan.', '"Ik ben te zwak, het lukt me nooit."', 'Interne stabiele attributie.', '"Nu is alles verloren, dus ik kan evengoed doorroken."', 'Abstinentie-overtredingseffect.', '"Eigenlijk wilde ik nooit stoppen."', 'Dissonantie oplossen door het doel op te geven.', { klassieker: 'terugval' }],
  ['h7-29', TERUG, 'Wat hebben alcohol en roken volgens de cursus NIET gemeen?', 'Ze zijn allebei illegaal', 'Het zijn net legale drugs.', 'Ze zijn sociaal-cultureel ingebed', 'Klopt wel.', 'Ze hebben een verslavingscomponent', 'Klopt wel.', 'Het gebruik begint vaak in de adolescentie', 'Klopt wel.', { type: 'niet' }],
]

export const GROEPEN = [
  groep('h7-beginnen', BEG, 'beginnen met roken', [
    'De meeste rokers beginnen tijdens de adolescentie.',
    'Invloed van leeftijdsgenoten is de meest genoemde reden.',
    'Kennis bijbrengen alleen is onvoldoende om beginnen te voorkomen.',
    'Palliatieve coping betekent roken om negatieve gevoelens te dempen.',
  ], [
    ['De eerste sigaret smaakt bij de meeste mensen aangenaam.', 'Ze is meestal onaangenaam.'],
    ['Lichamelijke afhankelijkheid is er pas na bewust beslissen.', 'Ze ontstaat vaak onopgemerkt.'],
    ['Leerkrachten zijn betere boodschappers dan populaire leeftijdsgenoten.', 'Peers werken beter.'],
    ['Hoge prijzen en reclameverbod volstaan op zichzelf.', 'Ze zijn niet voldoende op zich.'],
  ]),
  groep('h7-verslaving', CONT, 'nicotineverslaving', [
    'Nicotine leidt tot dopaminevrijstelling in het beloningssysteem.',
    'Ontwenningsverschijnselen zijn onder meer prikkelbaarheid, angst en craving.',
    'De Fagerströmtest meet de fysieke afhankelijkheid.',
    'Craving kan lang na het stoppen nog door de context opgeroepen worden.',
  ], [
    ['Roken om ontwenning weg te nemen is positieve straf.', 'Het is negatieve bekrachtiging.'],
    ['Tolerantie betekent dat steeds minder nodig is voor hetzelfde effect.', 'Er is net meer nodig.'],
    ['Craving komt uitsluitend door een lage nicotinespiegel.', 'Ook door geconditioneerde signalen.'],
    ['Bij geconditioneerde tolerantie is de drug in een nieuwe omgeving minder gevaarlijk.', 'Ze is er gevaarlijker.'],
  ], 'tolerantie'),
  groep('h7-stoppen', STOP, 'stoppen met roken', [
    'Een pleister geeft geen nicotinepiek zoals inhaleren.',
    'Rookstopmedicatie werkt het best samen met gedragsmatige begeleiding.',
    'Tabakstop is een gratis hulplijn bemand door tabakologen.',
    'Een rookverbod in publieke binnenruimtes heeft een sterk effect.',
  ], [
    ['Bupropion is een nicotinevervanger.', 'Het is een antidepressivum dat craving onderdrukt.'],
    ['Stoppen zonder hulp lukt de meeste rokers meteen.', 'Zelfgeïnitieerd stoppen is weinig succesvol.'],
    ['Een reclameverbod is de sterkste omgevingsmaatregel.', 'Taksen en rookverbod zijn sterker.'],
    ['Varenicline is een antidepressivum.', 'Het is een partiële nicotine-agonist.'],
  ]),
]
