// De vaste patiënten van de cursus: Lucas, Sam, Noor en Maria (H4–H10) en Jan en Yasmine (H10).
// Elk dossier: de gegevens uit de zes casussen van H10 (als `Patient`, zodat stelPlanOp er het plan uit afleidt),
// wat elk hoofdstuk over de patiënt zegt (met sectie) en meerkeuzevragen per hoofdstuk.
// Kaart-id's `pm:dos:<patient>.<nr>` zijn definitief: een vraag weglaten mag, een nummer hergebruiken nooit.
import type { Patient } from '../types'

export type DossierVraag = {
  nr: number
  hoofdstuk: number
  sectie: string
  bron: string
  concepten: string[]
  vraag: string
  juist: string
  uitleg: string
  fout: { tekst: string; waarom: string }[]
  teControleren?: string
}
export type DossierStap = { hoofdstuk: number; sectie: string; titel: string; tekst: string }
export type Dossier = { id: string; naam: string; kort: string; patient: Patient; stappen: DossierStap[]; vragen: DossierVraag[] }

const leeg = (naam: string, geslacht: 'm' | 'v', leeftijd: number, gewicht: number): Patient => ({
  naam, geslacht, leeftijd, gewicht,
  actieveLaesies: 0, caviteitOpen: false, approximaal: false, occlusaal: 'geen', wortelcaries: false, witteVlekkenBeugel: false,
  doorbrekendeMolaren: false, nietBehoudbaar: false, erosie: false, plaque: 'weinig', gingivitis: false,
  suikermomenten: 3, nachtfles: false, suikerdrank: false, zureDranken: false, poetsen: 2, tandpastaPpm: leeftijd < 6 ? 1000 : 1450,
  drogeMond: 'nee', beugel: false, sigaretten: 0, contactsport: false, zorgafhankelijk: false, beperkteHanden: false,
  melkeiwitallergie: false, ruimte: 'smal', therapietrouw: 'goed',
})

export const DOSSIERS: Dossier[] = [
  {
    id: 'lucas', naam: 'Lucas', kort: '3 jaar, early childhood caries, fles met sap in bed',
    patient: {
      ...leeg('Lucas', 'm', 3, 15), actieveLaesies: 4, caviteitOpen: true, nachtfles: true, suikermomenten: 7, poetsen: 1, tandpastaPpm: 500, plaque: 'veel',
      extraTekst: 'Gaat naar de crèche. Krijgt 2× per nacht appelsap uit de fles; poetst \'s avonds zelf met een aardbeientandpasta. Krijtwitte laesies cervicaal op de bovenste melksnijtanden, een kleine caviteit op 52. Mama twijfelt over fluoride.',
    },
    stappen: [
      { hoofdstuk: 4, sectie: 'pm4-terug-naar-lucas', titel: 'Biofilm en speeksel', tekst: 'Elke slok sap is een zuurstoot. \'s Nachts is er weinig speeksel, dus de pH herstelt niet; de frequente suiker selecteert zuurtolerante bacteriën. Poetsen alleen redt hem niet: het probleem is de fles.' },
      { hoofdstuk: 5, sectie: 'pm5-reken-mee-met-lucas', titel: 'Voeding', tekst: 'Zeven suikermomenten van 20 à 30 minuten onder pH 5,5: ± 3,5 uur per dag, eerder 4 uur door de nachtfles. De rozijntjes zijn kleverig en geconcentreerd. De ene verandering die het meest oplevert: de fles in bed schrappen.' },
      { hoofdstuk: 6, sectie: 'pm6-volledige-voorschrift-voor-vier', titel: 'Biofilmcontrole', tekst: 'Kinderborstel met kleine kop, ouders poetsen (na). Interdentaal meestal niet nodig.' },
      { hoofdstuk: 7, sectie: 'pm7-accidentele-inname-reken-mg', titel: 'Fluoride', tekst: 'Mama las dat fluoride gif is. Lucas (15 kg) at een halve tube van 1000 ppm: 25 mg F, ± 1,7 mg/kg, onder 5 mg/kg: melk geven en observeren. Tube buiten bereik.' },
      { hoofdstuk: 10, sectie: 'pm10-zes-casussen', titel: 'Zorgplan', tekst: 'Geel: actieve ECC, alles veranderbaar via de ouders. 1000 ppm, een erwt, 2× per dag, een volwassene poetst na; \'s nachts alleen water; fluoridelak 2–4× per jaar; caviteit 52 tijdelijk afsluiten; motiverend gesprek.' },
    ],
    vragen: [
      { nr: 1, hoofdstuk: 4, sectie: 'pm4-terug-naar-lucas', bron: 'H4 · Terug naar Lucas', concepten: ['speeksel'], vraag: 'Lucas (3 jaar) poetst elke dag, maar valt in slaap met een fles appelsap en heeft veel cariës. Wat verklaart vooral waarom de nachtfles zo schadelijk is?', juist: '\'s Nachts is er weinig speeksel, dus de pH herstelt niet', uitleg: 'Elke slok is een zuurstoot (Stephan-curve) en \'s nachts ontbreken spoeling en buffer van het speeksel. Het milieu (suikerfrequentie), niet de bacterie alleen, maakt de biofilm ziek.', fout: [
        { tekst: 'Appelsap bevat meer suiker dan frisdrank of koekjes', waarom: 'Het gaat om frequentie en het ontbreken van speeksel \'s nachts, niet om de hoeveelheid suiker per slok.' },
        { tekst: 'Hij poetst met de verkeerde techniek, dus blijft plaque liggen', waarom: 'Poetsen alleen redt Lucas niet: het probleem is de fles \'s nachts.' },
        { tekst: 'De fles brengt telkens nieuwe S. mutans in de mond', waarom: 'Het milieu (suikerfrequentie, weinig speeksel) maakt de biofilm ziek, niet een nieuwe besmetting via de fles.' },
        { tekst: 'Sap verlaagt de pH tot in de erosiezone onder 4,5', waarom: 'Bij Lucas gaat het om suiker die bacteriën vergisten (cariës), niet om erosie.' },
      ] },
      { nr: 2, hoofdstuk: 5, sectie: 'pm5-reken-mee-met-lucas', bron: 'H5 · Reken mee met Lucas', concepten: ['stephan-curve'], vraag: 'Lucas (3 jaar) heeft 7 suikermomenten per dag, waaronder een flesje appelsap in bed. Welke ene verandering levert het meest op?', juist: 'De fles in bed schrappen', uitleg: 'Elke inname is 20 à 30 minuten onder pH 5,5 (± 3,5 uur per dag); door de nachtfles zonder speeksel eerder 4 uur. De fles in bed schrappen levert het meest op.', fout: [
        { tekst: 'Het sap overdag verdunnen met water', waarom: 'Verdund sap blijft een suikermoment; de nachtfles zonder speeksel weegt het zwaarst.' },
        { tekst: 'De rozijntjes vervangen door een koekje', waarom: 'Een koekje blijft een suikermoment; en het grootste probleem is de nachtfles.' },
        { tekst: 'Na het avondeten een extra keer poetsen', waarom: 'Poetsen alleen redt Lucas niet zolang de fles in bed blijft.' },
        { tekst: 'De melk bij het ontbijt weglaten', waarom: 'Melk is niet cariogeen (lactose, calcium, fosfaat); de nachtfles is het probleem.' },
      ] },
      { nr: 3, hoofdstuk: 5, sectie: 'pm5-vrije-suikers', bron: 'H5 · Vrije suikers', concepten: ['voedingsadvies'], vraag: 'De ouders van Lucas (3 jaar) geven hem rozijntjes als "gezond" tussendoortje. Wat zeg je daarover?', juist: 'Kleverig en geconcentreerd: blijft lang in de plaque', uitleg: 'Gedroogde vruchten zijn geconcentreerd en kleverig: ze blijven lang in de plaque en geven een langere pH-dip.', fout: [
        { tekst: 'Prima, want suiker uit fruit telt niet als vrije suiker', waarom: '"Geen vrije suiker" betekent niet "goede suiker"; gedroogd fruit is bovendien kleverig.' },
        { tekst: 'Prima, zolang hij nadien water drinkt', waarom: 'Water helpt wat, maar kleverig gedroogd fruit blijft lang in de plaque zitten.' },
        { tekst: 'Beter dan kaas, want kaas bevat vet', waarom: 'Kaas is net beschermend: het stimuleert speeksel en levert calcium, fosfaat en caseïne.' },
        { tekst: 'Alleen een probleem als hij er veel van eet', waarom: 'Frequentie en kleverigheid wegen zwaarder dan de hoeveelheid.' },
      ] },
      { nr: 4, hoofdstuk: 7, sectie: 'pm7-accidentele-inname-reken-mg', bron: 'H7 · Accidentele inname: reken in mg per kg', concepten: ['fluoride-toxiciteit'], vraag: 'Lucas (15 kg) at een halve tube kindertandpasta op: ± 25 g van 1000 ppm. Wat doe je?', juist: 'Melk geven en enkele uren observeren', uitleg: '25 g × 1 mg/g = 25 mg F; 25 / 15 = ± 1,7 mg/kg. Dat is onder 5 mg/kg: melk (calcium) geven en observeren, geen braken opwekken. En de tube buiten bereik.', fout: [
        { tekst: 'Meteen naar de spoed voor intraveneus calcium', waarom: 'Spoed met IV-calcium is voor ≥ 15 mg F/kg; hier is het ± 1,7 mg/kg.' },
        { tekst: 'Braken opwekken en dan naar huis', waarom: 'Bij fluoride-inname wek je geen braken op; je geeft melk.' },
        { tekst: 'Naar het ziekenhuis voor observatie', waarom: 'Het ziekenhuis is voor ≥ 5 mg F/kg; hier is het ± 1,7 mg/kg.' },
        { tekst: 'Niets doen: tandpasta kan geen kwaad', waarom: 'Melk geven en observeren is altijd de eerste stap, en altijd het Antigifcentrum bellen.' },
      ] },
      { nr: 5, hoofdstuk: 10, sectie: 'pm10-zes-casussen', bron: 'H10 · De zes casussen (Lucas)', concepten: ['fluoride-tandpasta'], vraag: 'Lucas (3 jaar, actieve ECC) poetst zelf met een aardbeientandpasta van 500 ppm. Mama wil eigenlijk geen fluoride. Wat is het beste advies?', juist: '1000 ppm, een erwt, 2× per dag; een volwassene poetst na', uitleg: '500 ppm haalt de norm van 1000 ppm niet, en fluoridevrije tandpasta beschermt niet even goed (Hoge Gezondheidsraad). Luister naar mama, leg de dosis uit en kies samen.', fout: [
        { tekst: 'Fluoridevrij, want mama heeft het laatste woord', waarom: 'Fluoridevrije tandpasta beschermt niet even goed; voer het gesprek (luisteren, dosis uitleggen, samen kiezen).' },
        { tekst: '500 ppm houden, maar de borstel vol maken', waarom: '500 ppm haalt de norm niet, en meer pasta inslikken is niet de bedoeling.' },
        { tekst: '1450 ppm, een volle borstel, zelf laten poetsen', waarom: 'Een volle borstel is te veel voor een kleuter (fluorosevenster) en een volwassene moet poetsen.' },
        { tekst: '1000 ppm, een rijstkorrel, hij poetst zelf verder', waarom: 'Een rijstkorrel is voor jonger dan 2 jaar, en op 3 jaar poetst een volwassene (na).' },
      ] },
      { nr: 6, hoofdstuk: 10, sectie: 'pm10-zes-casussen', bron: 'H10 · De zes casussen (Lucas)', concepten: ['traffic-light'], vraag: 'Lucas (3 jaar) heeft actieve ECC, krijgt \'s nachts sap in de fles en poetst 1× per dag zelf. Welke kleur krijgt hij in het dental traffic light?', juist: 'Geel: alles is veranderbaar, via de ouders', uitleg: 'Actieve laesies (dus niet groen), en de risicofactoren (nachtfles, poetsen, fluoride) zijn allemaal aan te pakken via de ouders: geel.', fout: [
        { tekst: 'Rood: hij is te jong om zelf mee te werken', waarom: 'De factoren zijn veranderbaar via de ouders; leeftijd maakt iemand niet rood.' },
        { tekst: 'Groen: melktanden vallen toch uit', waarom: 'Hij heeft actieve laesies, dus niet groen; ECC kan tot pijn, abcessen en fracturen leiden.' },
        { tekst: 'Rood: hij heeft al een caviteit op 52', waarom: 'Een caviteit maakt iemand niet rood; de veranderbaarheid van de risicofactoren beslist.' },
        { tekst: 'Groen: de meeste laesies zijn niet gecaviteerd', waarom: 'Niet de cavitatie maar de activiteit beslist: actieve laesies, dus geel of rood.' },
      ] },
      { nr: 7, hoofdstuk: 10, sectie: 'pm10-principes-cariesmanagement', bron: 'H10 · De principes van cariësmanagement', concepten: ['cariesmanagement'], vraag: 'Lucas (3 jaar) heeft naast zijn krijtwitte laesies een kleine open caviteit op 52. Wat doe je eerst met die caviteit?', juist: 'Tijdelijk afsluiten, zodat ze reinigbaar wordt', uitleg: 'Open, niet-reinigbare caviteiten worden eerst tijdelijk gerestaureerd: zo wordt de caviteit reinigbaar en kunnen de niet-operatieve maatregelen werken.', fout: [
        { tekst: 'Laten zitten tot de melktand uitvalt', waarom: 'Een open caviteit blijft een plaqueval; eerst tijdelijk afsluiten.' },
        { tekst: 'Meteen extraheren onder narcose', waarom: 'Niet operatief beginnen: tijdelijk afsluiten en de oorzaken aanpakken.' },
        { tekst: 'Een sealant op de caviteit zetten', waarom: 'Sealants zijn voor niet- of micro-gecaviteerde fissuren, niet voor een open caviteit.' },
        { tekst: 'Alleen fluoridelak aanbrengen, zonder de caviteit te sluiten', waarom: 'Zolang de caviteit niet reinigbaar is, werken de niet-operatieve maatregelen slecht.' },
      ] },
    ],
  },
  {
    id: 'sam', naam: 'Sam', kort: '15 jaar, vaste beugel, witte vlekken, energiedrank',
    patient: {
      ...leeg('Sam', 'm', 15, 58), beugel: true, gingivitis: true, actieveLaesies: 4, witteVlekkenBeugel: true, plaque: 'veel', suikerdrank: true, suikermomenten: 4, poetsen: 1,
      extraTekst: 'Beugel sinds 8 maanden; 2 blikjes energiedrank per dag; poetst 1× per dag haastig met een whiteningtandpasta. Geen caviteiten.',
    },
    stappen: [
      { hoofdstuk: 6, sectie: 'pm6-tegen-plaque-gingivitis', titel: 'Biofilmcontrole', tekst: 'Orthoborstel met V-profiel, horizontaal rond de blokjes, altijd met een interdentaal borsteltje. Tandpasta: gestabiliseerd tinfluoride (SnF₂) tegen plaque en gingivitis.' },
      { hoofdstuk: 7, sectie: 'pm7-wit-is-niet-altijd', titel: 'Fluoride', tekst: 'Witte vlekken rond de brackets zijn beginnende cariës; fijne, symmetrische witte lijntjes op alle tanden, al vóór de beugel, zijn milde fluorose.' },
      { hoofdstuk: 10, sectie: 'pm10-zes-casussen', titel: 'Zorgplan', tekst: 'Geel. 1450 ppm (SnF₂), beugelragers en eenbundelborstel, dagelijks NaF-spoeling 0,05% op een ander moment dan het poetsen, energiedrank → water, fluoridelak, PTC, overleg met de orthodontist. Geen dagelijkse CHX; whitening maskeert witte vlekken niet.' },
    ],
    vragen: [
      { nr: 1, hoofdstuk: 6, sectie: 'pm6-tegen-plaque-gingivitis', bron: 'H6 · Tegen plaque en gingivitis (Sam)', concepten: ['tandpasta-additieven'], vraag: 'Sam (15 jaar) heeft een vaste beugel en bloedend tandvlees. Welke tandpasta past het best?', juist: 'Gestabiliseerd tinfluoride (SnF₂), 1450 ppm', uitleg: 'Gestabiliseerd SnF₂ heeft een antibacteriële, anti-biofilmwerking en verbetert de gingivale parameters; 1450 ppm voor cariës.', fout: [
        { tekst: 'Een whiteningtandpasta tegen de vlekken', waarom: 'Whitening werkt alleen op extrinsieke verkleuring en maskeert witte vlekken niet.' },
        { tekst: 'Een kindertandpasta van 1000 ppm', waarom: 'Vanaf 6 jaar is 1450 ppm de norm.' },
        { tekst: 'Een tandpasta met chloorhexidine', waarom: 'CHX-tandpasta bestaat, maar het bewijs is beperkt, ze verkleurt en het SLS in tandpasta inactiveert CHX; gestabiliseerd SnF₂ is hier de betere keuze.' },
        { tekst: 'Een fluoridevrije kruidentandpasta', waarom: 'Zonder fluoride beschermt een tandpasta niet even goed.' },
      ] },
      { nr: 2, hoofdstuk: 6, sectie: 'pm6-speciale-borstels', bron: 'H6 · Speciale borstels', concepten: ['tandenborstel', 'orthodontie-preventie'], vraag: 'Sam (15 jaar) heeft een vaste beugel. Welke borstel en welk hulpmiddel raad je aan?', juist: 'Orthoborstel (V-profiel) plus een interdentaal borsteltje', uitleg: 'De V-vorm past rond brackets en boogdraad; rond de blokjes poets je eerder horizontaal, en altijd met een interdentaal borsteltje.', fout: [
        { tekst: 'Een harde borstel om de blokjes goed te schuren', waarom: 'Een harde borstel beschadigt tandvlees en glazuur; de vorm (V-profiel) is wat telt.' },
        { tekst: 'Een gewone borstel en gewone tandzijde onder de boogdraad', waarom: 'Gewone floss gaat niet onder de boogdraad; gebruik ragers of superfloss.' },
        { tekst: 'Alleen een monddouche, poetsen is lastig', waarom: 'Een waterflosser is een aanvulling, geen vervanging van poetsen en ragers.' },
        { tekst: 'Een triple-headed borstel zonder ragers', waarom: 'Die is bedoeld voor beperkte motoriek; bij een beugel hoort altijd een interdentaal borsteltje.' },
      ] },
      { nr: 3, hoofdstuk: 7, sectie: 'pm7-wit-is-niet-altijd', bron: 'H7 · Wit is niet altijd fluorose', concepten: ['fluorose'], vraag: 'Sam (15 jaar, beugel) heeft witte vlekken met plaque rond de brackets, en ook fijne, symmetrische witte lijntjes op al zijn tanden, die er al voor de beugel waren. Hoe interpreteer je dat?', juist: 'Vlekken rond brackets: cariës; lijntjes overal: milde fluorose', uitleg: 'De vlekken rond de brackets zijn beginnende cariës (plaque rond de blokjes). Symmetrische lijntjes op alle tanden, ook waar nooit een bracket zat, zijn milde fluorose.', fout: [
        { tekst: 'Beide zijn beginnende cariës door de beugel', waarom: 'De lijntjes waren er al vóór de beugel en liggen symmetrisch op alle tanden: fluorose.' },
        { tekst: 'Beide zijn fluorose door te veel tandpasta', waarom: 'De vlekken rond de brackets zijn demineralisatie door plaque: cariës.' },
        { tekst: 'Vlekken rond brackets: MIH; lijntjes: cariës', waarom: 'MIH treft vooral molaren en snijtanden met geelwitte defecten, niet de plekken rond brackets.' },
        { tekst: 'Beide zijn erosie door de energiedrank', waarom: 'Erosie geeft gladde, glanzende slijtage, geen witte vlekken onder plaque.' },
      ] },
      { nr: 4, hoofdstuk: 10, sectie: 'pm10-zes-casussen', bron: 'H10 · De zes casussen (Sam)', concepten: ['chloorhexidine'], vraag: 'Sam (15 jaar, beugel, bloedend tandvlees) vraagt of hij elke dag een chloorhexidinespoeling mag gebruiken. Wat antwoord je?', juist: 'Niet dagelijks op lange termijn: bruine verkleuring', uitleg: 'CHX is krachtig maar kort (10 dagen à 2 weken): bij langdurig gebruik vooral bruine verkleuring van tanden en tong en smaakverandering.', fout: [
        { tekst: 'Ja, zolang de beugel erin zit', waarom: 'CHX is niet bedoeld als chronische dagelijkse spoeling.' },
        { tekst: 'Ja, maar alleen een spoeling met alcohol', waarom: 'Alcohol voegt geen klinische winst toe en irriteert; en CHX blijft kort.' },
        { tekst: 'Ja, maar dan als vervanging van de fluoridetandpasta', waarom: 'Een spoeling vervangt de mechanische reiniging en de fluoridetandpasta niet.' },
        { tekst: 'Nee, want CHX werkt niet tegen plaque', waarom: 'CHX remt de biofilm sterk; het probleem is de nevenwerking bij lang gebruik.' },
      ] },
      { nr: 5, hoofdstuk: 10, sectie: 'pm10-zes-casussen', bron: 'H10 · De zes casussen (Sam)', concepten: ['fluoride-hoog'], vraag: 'Sam (15 jaar) krijgt naast zijn tandpasta van 1450 ppm een dagelijkse NaF-spoeling van 0,05% (226 ppm). Wanneer gebruikt hij die?', juist: 'Op een ander moment dan het poetsen', uitleg: 'Een spoeling op een ander moment geeft een extra fluoridemoment; meteen na het poetsen zou ze de tandpasta wegspoelen.', fout: [
        { tekst: 'Meteen na het poetsen, om na te spoelen', waarom: 'Na het poetsen uitspuwen, niet naspoelen: anders spoel je het fluoride van de tandpasta weg.' },
        { tekst: 'Alleen als het tandvlees bloedt', waarom: 'De spoeling is dagelijkse fluorideversterking tijdens de beugelbehandeling.' },
        { tekst: 'Eén keer per week, zoals een gel', waarom: '0,05% is de dagelijkse spoeling; 0,2% is de wekelijkse.' },
        { tekst: 'In plaats van het avondpoetsen', waarom: 'Een spoeling vervangt het poetsen niet.' },
      ] },
      { nr: 6, hoofdstuk: 10, sectie: 'pm10-bijzondere-groepen', bron: 'H10 · Bijzondere groepen (orthodontie)', concepten: ['orthodontie-preventie'], vraag: 'Sam (15 jaar) blijft ondanks een intensief preventieplan cariësactief rond zijn brackets. Wat is het principe?', juist: 'Uitgebreide orthodontie is dan niet verantwoord', uitleg: 'Orthodontie is onverstandig bij persisterend actieve cariës ondanks intensieve risicocontrole; een contract kan bepalen dat de behandeling stopt bij slechte mondhygiëne.', fout: [
        { tekst: 'Gewoon verder: de vlekken verdwijnen na de beugel', waarom: 'Na het verwijderen van de blokjes blijven er white spots achter.' },
        { tekst: 'De beugel vervangen door een duurdere beugel', waarom: 'Het probleem is plaque en dieet, niet het type beugel.' },
        { tekst: 'Overstappen op een whiteningtandpasta', waarom: 'Whitening maskeert witte vlekken niet.' },
        { tekst: 'De recall verlengen naar 12–24 maanden', waarom: 'Bij actieve cariës blijft het interval kort.' },
      ] },
    ],
  },
  {
    id: 'noor', naam: 'Noor', kort: '19 jaar, erosie, gevoelige tandhalzen, citroenwater',
    patient: {
      ...leeg('Noor', 'v', 19, 60), erosie: true, zureDranken: true, suikermomenten: 3,
      extraTekst: 'Drinkt citroenwater en kombucha en poetst meteen daarna met een harde borstel en houtskooltandpasta, horizontaal schrobbend. Holle, glanzende slijtage, cupping op 36 en 46.',
    },
    stappen: [
      { hoofdstuk: 5, sectie: 'pm5-caries-of-erosie-wie', titel: 'Voeding', tekst: 'Erosie is een chemische aantasting: het zuur komt uit drank, voeding of maagzuur, er is geen biofilm nodig, en het letsel zit op plaquevrije vlakken: glad en glanzend.' },
      { hoofdstuk: 6, sectie: 'pm6-praktisch-advies-voor-noor', titel: 'Biofilmcontrole', tekst: 'Zachte borstel, niet schrobben, lage RDA, tinfluoride, geen whitening of houtskool. Niet meteen na iets zuurs poetsen: eerst water, ± 30 minuten wachten. Niet vaker professioneel reinigen.' },
      { hoofdstuk: 7, sectie: 'pm7-waarom-helpt-fluoride-noor', titel: 'Fluoride', tekst: 'Citroenwater heeft een pH van ± 3: onder 4,5 lost ook fluorapatiet op. Fluoride alleen voorkomt erosie niet; minder vaak zuur, tinfluoride en een polymeerlaag helpen wel.' },
      { hoofdstuk: 10, sectie: 'pm10-zes-casussen', titel: 'Zorgplan', tekst: 'Groen voor cariës: het verkeerslicht is een cariësmodel. De erosie krijgt een eigen plan en wordt opgevolgd met foto\'s of BEWE.' },
    ],
    vragen: [
      { nr: 1, hoofdstuk: 5, sectie: 'pm5-caries-of-erosie-wie', bron: 'H5 · Cariës of erosie: wie maakt het zuur?', concepten: ['erosie'], vraag: 'Noor (19 jaar) heeft gladde, glanzende slijtage op plaquevrije vlakken. Wat onderscheidt haar erosie van cariës?', juist: 'Het zuur komt uit de drank, niet van bacteriën', uitleg: 'Bij erosie komt het zuur uit drank, voeding of maagzuur; er is geen biofilm nodig en het weefselverlies zit aan het oppervlak.', fout: [
        { tekst: 'Erosie begint altijd onder een witte vlek', waarom: 'Een witte vlek met een letsel onder het oppervlak is typisch voor cariës.' },
        { tekst: 'Erosie zit vooral in fissuren en cervicaal', waarom: 'Dat zijn plaatsen onder plaque: typisch voor cariës.' },
        { tekst: 'Bij erosie zijn er meer S. mutans in de plaque', waarom: 'Erosie is niet bacterieel.' },
        { tekst: 'Erosie is altijd pijnlijk vanaf het begin', waarom: 'Erosie is vaak asymptomatisch tot een laat stadium.' },
      ] },
      { nr: 2, hoofdstuk: 6, sectie: 'pm6-praktisch-advies-voor-noor', bron: 'H6 · Praktisch advies voor Noor', concepten: ['erosie', 'poetsen-voor-na-eten'], vraag: 'Noor (19 jaar, erosie) poetst meteen na haar citroenwater met een harde borstel. Wat raad je aan?', juist: 'Eerst spoelen met water en ± 30 minuten wachten', uitleg: 'Zuur verweekt het oppervlak, dat daarna makkelijk weggeschuurd wordt (erosie + abrasie). Spoel eerst met water en wacht ongeveer 30 minuten; gebruik een zachte borstel.', fout: [
        { tekst: 'Meteen poetsen om het zuur weg te halen', waarom: 'Meteen poetsen schuurt het verweekte glazuur weg.' },
        { tekst: 'Een whiteningpasta tegen de glazige tanden', waarom: 'Whitening en houtskool schuren en lossen erosie niet op.' },
        { tekst: 'Steviger poetsen met een medium borstel', waarom: 'Meer druk geeft meer slijtage; kies een zachte borstel en lichte druk.' },
        { tekst: 'Na het zuur een fluoridegel aanbrengen', waarom: 'Fluoride helpt weinig onder pH 4,5; gedrag en timing zijn het belangrijkst.' },
      ] },
      { nr: 3, hoofdstuk: 6, sectie: 'pm6-praktisch-advies-voor-noor', bron: 'H6 · Praktisch advies voor Noor', concepten: ['ptc', 'erosie'], vraag: 'Noor (19 jaar) heeft erosie maar geen cariës. Moet ze vaker een professionele reiniging krijgen?', juist: 'Nee: erosie ontstaat waar weinig biofilm is', uitleg: 'Erosie zit op plaquevrije vlakken; je beschermt het resterende glazuur (lage RDA, tin, eventueel vernis) en pakt de oorzaak aan.', fout: [
        { tekst: 'Ja, om de 2–3 weken zoals bij rood', waarom: 'Dat schema is voor cariësactieve patiënten die de plaque niet zelf onder controle krijgen.' },
        { tekst: 'Ja, want reinigen verwijdert het zuur', waarom: 'Het zuur komt uit de drank; reinigen verandert daar niets aan.' },
        { tekst: 'Ja, met een sterk schurende polijstpasta', waarom: 'Schuren is net schadelijk voor verweekt glazuur.' },
        { tekst: 'Ja, maar alleen met een CHX-spoeling', waarom: 'CHX richt zich op bacteriën; erosie is niet bacterieel.' },
      ] },
      { nr: 4, hoofdstuk: 7, sectie: 'pm7-waarom-helpt-fluoride-noor', bron: 'H7 · Waarom helpt fluoride Noor niet?', concepten: ['fluoride-werking', 'erosie'], vraag: 'Noor (19 jaar) poetst met fluoride. Waarom beschermt dat haar weinig tegen erosie door citroenwater?', juist: 'Onder pH ± 4,5 lost ook fluorapatiet op', uitleg: 'Citroenwater (pH ± 3) zit in de erosiezone: daar is de vloeistof ook onderverzadigd voor fluorapatiet, en de herstelploeg komt niet meer bij.', fout: [
        { tekst: 'Haar tandpasta bevat te weinig fluoride', waarom: 'Ook meer fluoride helpt weinig onder pH 4,5.' },
        { tekst: 'Fluoride werkt alleen systemisch', waarom: 'Het effect van fluoride is net lokaal.' },
        { tekst: 'Citroenzuur breekt het fluoride af', waarom: 'Citroenzuur bindt calcium; het breekt het fluoride niet af.' },
        { tekst: 'Fluoride werkt alleen in het melkgebit', waarom: 'Fluoride werkt levenslang; het probleem is de lage pH.' },
      ] },
      { nr: 5, hoofdstuk: 10, sectie: 'pm10-welke-kleur-krijgen-onze', bron: 'H10 · Welke kleur krijgen onze vier?', concepten: ['traffic-light'], vraag: 'Noor (19 jaar) heeft duidelijke erosie maar geen actieve cariës. Welke kleur krijgt ze in het dental traffic light?', juist: 'Groen, maar de erosie krijgt een eigen plan', uitleg: 'Het verkeerslicht is een cariësmodel. Groen betekent niet "geen probleem": de erosie pak je apart aan (voeding, gedrag, tinhoudende tandpasta).', fout: [
        { tekst: 'Geel, want de zure dranken zijn veranderbaar', waarom: 'Geel vraagt actieve cariëslaesies; die heeft Noor niet.' },
        { tekst: 'Rood, want verloren glazuur komt niet terug', waarom: 'Het verkeerslicht beoordeelt cariësactiviteit, niet erosie.' },
        { tekst: 'Groen, dus er is geen probleem', waarom: 'Groen geldt voor cariës; de erosie moet je apart aanpakken.' },
        { tekst: 'Geel, want ze heeft gevoelige tandhalzen', waarom: 'Gevoeligheid bepaalt de kleur niet; actieve cariës wel.' },
      ] },
    ],
  },
  {
    id: 'maria', naam: 'Maria', kort: '72 jaar, droge mond door medicatie, wortelcariës',
    patient: {
      ...leeg('Maria', 'v', 72, 68), drogeMond: 'medicatie', actieveLaesies: 3, wortelcaries: true, suikermomenten: 10, beperkteHanden: true, ruimte: 'open',
      extraTekst: 'Zeven medicaties (antidepressivum, diureticum, anticholinergicum voor de blaas); zuigt de hele dag suikerhoudende keelpastilles. Speekselvloed 0,08 ml/min.',
    },
    stappen: [
      { hoofdstuk: 4, sectie: 'pm4-twee-voorbeelden-uit-les', titel: 'Biofilm en speeksel', tekst: 'Rust 0,05 ml/min, gestimuleerd 0,4 ml/min, bufferstrip blijft geel, veel lactobacillen: hyposialie met een slecht buffervermogen. Worteldentine lost al op bij pH 6,2–6,7.' },
      { hoofdstuk: 6, sectie: 'pm6-droge-mond-welke-tandpasta', titel: 'Biofilmcontrole', tekst: 'Fluoridetandpasta zonder SLS, milde schuimer (betaïne), lage RDA; elektrische borstel met dik handvat door de artrose; grote ragers.' },
      { hoofdstuk: 7, sectie: 'pm7-fluoridevoorschrift-maria', titel: 'Fluoride', tekst: 'Meer fluoride is hier aangewezen: extra fluoride thuis (gel) en in de praktijk (lak), naast een speekselvervanger.' },
      { hoofdstuk: 10, sectie: 'pm10-zes-casussen', titel: 'Zorgplan', tekst: 'Rood: droge mond door medicatie die ze moet blijven nemen. SLS-vrij 1450 ppm, fluoridegel 12.500 ppm 1× per week, fluoridelak om de 3 maanden, PTC, suikervrije pastilles, overleg met de huisarts, blijvend korte intervallen.' },
    ],
    vragen: [
      { nr: 1, hoofdstuk: 4, sectie: 'pm4-twee-voorbeelden-uit-les', bron: 'H4 · Twee voorbeelden uit de les', concepten: ['speeksel'], vraag: 'In de speekseloefening van H4 meet je bij Maria (72 jaar) 0,05 ml/min in rust en 0,4 ml/min gestimuleerd; de bufferstrip blijft geel. Wat besluit je?', juist: 'Hyposialie met een slecht buffervermogen', uitleg: 'Beide waarden liggen onder de grens (< 0,1 in rust, < 0,5–0,7 gestimuleerd) en de strip blijft geel (zuur): een sterk cariogeen milieu door het speekseltekort. (De zorgplancasus in H10 noemt voor Maria 0,08 ml/min: een andere meting, met hetzelfde besluit: hyposialie.)', fout: [
        { tekst: 'Normaal speeksel; de oorzaak ligt in de voeding', waarom: 'Normaal is 0,25–0,50 ml/min in rust en meer dan 1 ml/min gestimuleerd.' },
        { tekst: 'Alleen de rustwaarde is te laag', waarom: 'Ook de gestimuleerde waarde ligt onder de grens.' },
        { tekst: 'Een goed buffervermogen, want de strip is geel', waarom: 'Geel betekent zuur: het speeksel neutraliseerde het zuur op de strip niet.' },
        { tekst: 'Een normaal speeksel met te veel S. mutans', waarom: 'Hier zijn de speekselwaarden zelf afwijkend.' },
      ] },
      { nr: 2, hoofdstuk: 4, sectie: 'pm4-terug-naar-maria', bron: 'H4 · Terug naar Maria', concepten: ['stephan-curve', 'speeksel'], vraag: 'Waarom krijgt Maria (72 jaar, droge mond) vooral cariës aan de tandhals en op de wortels?', juist: 'Worteldentine lost al op bij pH 6,2–6,7', uitleg: 'Blootliggend worteldentine heeft een hogere kritische pH dan glazuur (± 5,5), en weinig speeksel betekent minder klaring, buffer en herstel.', fout: [
        { tekst: 'Wortels hebben een kritische pH van 4,5', waarom: 'Dentine is gevoeliger dan glazuur: zijn kritische pH ligt hoger, ± 6,2–6,7.' },
        { tekst: 'Wortels bevatten meer fluorapatiet', waarom: 'Het gaat om de hogere kritische pH van dentine en het speekseltekort.' },
        { tekst: 'Ze poetst te hard op de tandhalzen', waarom: 'Dat verklaart slijtage, niet wortelcariës bij een droge mond.' },
        { tekst: 'Ouderen hebben meer zuur speeksel', waarom: 'Het probleem is te weinig speeksel, met minder buffer en klaring.' },
      ] },
      { nr: 3, hoofdstuk: 6, sectie: 'pm6-droge-mond-welke-tandpasta', bron: 'H6 · Droge mond: welke tandpasta? (Maria)', concepten: ['speciale-monden'], vraag: 'Welke tandpasta past bij Maria (72 jaar, droge mond, aften)?', juist: 'Fluoride, zonder SLS, met een milde schuimer', uitleg: 'Altijd fluoride; zonder SLS (dat irriteert de mucosa en lokt aften uit), een milde schuimer zoals betaïne, lage RDA en neutrale pH.', fout: [
        { tekst: 'Een whitening met sterk schuimend SLS', waarom: 'SLS irriteert de droge mucosa en whitening schuurt.' },
        { tekst: 'Een fluoridevrije, natuurlijke tandpasta', waarom: 'Bij een droge mond is fluoride extra belangrijk.' },
        { tekst: 'Een kindertandpasta, want die is mild', waarom: 'Bij een hoog risico hoort 1450 ppm, met extra fluoride.' },
        { tekst: 'Een sterk schurende anti-tandsteenpasta', waarom: 'Kies een lage RDA: blootliggende wortels slijten snel.' },
      ] },
      { nr: 4, hoofdstuk: 6, sectie: 'pm6-voor-wie-loont-elektrisch', bron: 'H6 · Voor wie loont elektrisch? (Maria)', concepten: ['tandenborstel'], vraag: 'Maria (72 jaar) heeft stijve handen door artrose. Waarom loont een elektrische borstel bij haar?', juist: 'Bij beperkte motoriek poetst ze er beter mee', uitleg: 'Elektrisch loont bij beperkte motoriek (artritis), orthodontie, parodontale nazorg en lage therapietrouw; kies een ronde kop, zachte filamenten en een goede grip.', fout: [
        { tekst: 'Elektrisch is voor iedereen verplicht', waarom: 'Elektrisch is niet verplicht voor iedereen.' },
        { tekst: 'Een elektrische borstel geeft meer fluoride af', waarom: 'De borstel verandert niets aan de hoeveelheid fluoride.' },
        { tekst: 'Een elektrische borstel maakt meer speeksel', waarom: 'Speekselstimulatie gebeurt met kauwgom of een vervanger, niet met de borstel.' },
        { tekst: 'Een elektrische borstel vervangt de ragers', waarom: 'De borstel bereikt de ruimtes tussen de tanden niet.' },
      ] },
      { nr: 5, hoofdstuk: 10, sectie: 'pm10-welke-kleur-krijgen-onze', bron: 'H10 · Welke kleur krijgen onze vier?', concepten: ['traffic-light'], vraag: 'Maria (72 jaar) heeft actieve wortelcariës en een droge mond door medicatie die ze moet blijven nemen. Welke kleur?', juist: 'Rood: de speekselvermindering is niet veranderbaar', uitleg: 'Actieve laesies plus een belangrijke risicofactor die niet te veranderen is: rood. Ze kan naar groen evolueren, maar niet per definitie.', fout: [
        { tekst: 'Geel: de suikerhoudende pastilles zijn veranderbaar', waarom: 'Een niet-veranderbare hoofdfactor (de droge mond) maakt haar rood.' },
        { tekst: 'Groen: wortelcariës telt niet mee', waarom: 'Actieve wortelcariës is actieve cariës.' },
        { tekst: 'Geel: ze is goed gemotiveerd', waarom: 'Motivatie verandert de droge mond niet.' },
        { tekst: 'Rood: ze is ouder dan 65', waarom: 'Leeftijd bepaalt de kleur niet.' },
      ] },
      { nr: 6, hoofdstuk: 10, sectie: 'pm10-zes-casussen', bron: 'H10 · De zes casussen (Maria)', concepten: ['fluoride-hoog'], vraag: 'Maria (72 jaar, rood, wortelcariës) heeft extra fluoride nodig. Hoe krijgt ze dat volgens de modelcasus van H10?', juist: 'Fluoridegel 12.500 ppm 1× per week en lak', uitleg: 'Bovenop 1450 ppm (SLS-vrij): fluoridegel 12.500 ppm 1× per week thuis en fluoridelak om de 3 maanden. 5000 ppm-tandpasta heeft het beste bewijs, maar is volgens H10 in België niet op de markt.', teControleren: 'H6 en H7 noemen voor Maria 5000 ppm op voorschrift; H10 zegt dat die tandpasta in België niet op de markt is. De vraag volgt H10.', fout: [
        { tekst: 'Fluoridetabletten om dagelijks te slikken', waarom: 'Tabletten werken systemisch; fluoride werkt lokaal.' },
        { tekst: 'Een dagelijkse CHX-spoeling met fluoride', waarom: 'CHX is voor kort gebruik en vervangt geen fluoride.' },
        { tekst: 'Drinkwater met extra fluoride', waarom: 'In België is er geen waterfluoridering; extra fluoride komt van gel en lak.' },
        { tekst: 'Kindertandpasta, maar vaker per dag', waarom: 'Een lagere concentratie vaker gebruiken vervangt geen hoge-concentratietoepassing.' },
      ] },
      { nr: 7, hoofdstuk: 10, sectie: 'pm10-zes-casussen', bron: 'H10 · De zes casussen (Maria)', concepten: ['speciale-monden'], vraag: 'Maria (72 jaar, droge mond) zuigt de hele dag suikerhoudende keelpastilles. Wat stel je voor?', juist: 'Suikervrije pastilles en een speekselvervangende gel', uitleg: 'De pastilles zijn een verborgen suikerbron die je wel kan veranderen; suikervrij stimuleert het speeksel zonder zuuraanval. \'s Nachts een speekselvervangende gel.', fout: [
        { tekst: 'Blijven gebruiken, want ze helpen tegen droogte', waarom: 'Elke pastille is een zuuraanval, en bij een droge mond duurt die langer.' },
        { tekst: 'Overschakelen op zure snoepjes', waarom: 'Zuur is erosief, en worteldentine is gevoelig.' },
        { tekst: 'De pastilles afwisselen met water', waarom: 'Water helpt, maar de suikermomenten blijven.' },
        { tekst: 'De suikerhoudende pastilles alleen nog bij de maaltijd nemen', waarom: 'Ze zuigt ze voor de droogte; beter een suikervrij alternatief.' },
      ] },
    ],
  },
  {
    id: 'jan', naam: 'Jan', kort: '58 jaar, radiotherapie van hoofd en hals gepland, rookt',
    patient: {
      ...leeg('Jan', 'm', 58, 78), drogeMond: 'radiotherapie-gepland', actieveLaesies: 2, nietBehoudbaar: true, sigaretten: 20, gingivitis: true, ruimte: 'open',
      extraTekst: 'Orofarynxcarcinoom; de bestraling start over 3 weken, hoge dosis, beide halszijden. Diepe laesie op 36 (niet behoudbaar) en 47 (twijfelachtig); pockets van 5–6 mm.',
    },
    stappen: [
      { hoofdstuk: 10, sectie: 'pm10-zes-casussen', titel: 'Zorgplan', tekst: 'Rood: de speekselvloed zal na de bestraling blijvend verminderd zijn. Sanering vóór de bestraling (36 extraheren: osteoradionecrose), 1% neutrale NaF-gel in mallen dagelijks 5 minuten, levenslang; SLS-vrije tandpasta; rookstopadvies; recall elke 2–3 weken tijdens de bestraling, daarna om de 6–8 weken.' },
      { hoofdstuk: 9, sectie: 'pm9-rol-tandarts-5-as', titel: 'Tabak', tekst: 'Een kort rookstopadvies volgens de 5 A\'s (maximaal 3 minuten): Ask, Advise, Assess, Assist, Arrange.' },
    ],
    vragen: [
      { nr: 1, hoofdstuk: 10, sectie: 'pm10-zes-casussen', bron: 'H10 · De zes casussen (Jan)', concepten: ['traffic-light', 'radiotherapie'], vraag: 'Jan (58 jaar) start over 3 weken met radiotherapie van hoofd en hals; zijn speekselvloed is nu nog normaal. Welke kleur krijgt hij?', juist: 'Rood: zijn speeksel zal blijvend verminderd zijn', uitleg: 'Na de bestraling is de speekselvloed blijvend verminderd: levenslang hoog risico, een niet-veranderbare factor.', fout: [
        { tekst: 'Groen, zolang het speeksel normaal is', waarom: 'Het speeksel is nu nog normaal, maar de bestraling maakt de droge mond blijvend: het plan kijkt vooruit.' },
        { tekst: 'Geel: roken en plaque zijn veranderbaar', waarom: 'De blijvende speekselvermindering maakt hem rood.' },
        { tekst: 'Geel zolang de bestraling niet gestart is, daarna rood', waarom: 'Het plan start vóór de bestraling en loopt levenslang.' },
        { tekst: 'Geel: het speeksel herstelt enkele maanden na de bestraling', waarom: 'De speekselvermindering na bestraling van hoofd en hals is blijvend, niet tijdelijk.' },
      ] },
      { nr: 2, hoofdstuk: 10, sectie: 'pm10-zes-casussen', bron: 'H10 · De zes casussen (Jan)', concepten: ['radiotherapie'], vraag: 'Jan (58 jaar) heeft een niet-behoudbare tand (36) en krijgt binnen 3 weken radiotherapie van hoofd en hals. Wat doe je met die tand?', juist: 'Nu extraheren, vóór de bestraling', uitleg: 'Sanering vóór de bestraling: na de bestraling geeft een extractie een risico op osteoradionecrose.', fout: [
        { tekst: 'Laten zitten tot na de bestraling', waarom: 'Een extractie na de bestraling geeft een risico op osteoradionecrose.' },
        { tekst: 'Alleen fluoridelak en afwachten', waarom: 'Een niet-behoudbare tand saneer je vóór de bestraling.' },
        { tekst: 'Een sealant zetten en opvolgen', waarom: 'Een sealant is niet voor een diepe, niet-behoudbare laesie.' },
        { tekst: 'Een kroon plaatsen na de bestraling', waarom: 'De tand is niet behoudbaar; nu saneren.' },
      ] },
      { nr: 3, hoofdstuk: 10, sectie: 'pm10-bijzondere-groepen', bron: 'H10 · Bijzondere groepen (droge mond en radiotherapie)', concepten: ['radiotherapie', 'fluoride-hoog'], vraag: 'Welk fluorideschema krijgt Jan (58 jaar), die radiotherapie van hoofd en hals zal krijgen?', juist: '1% NaF-gel in mallen, dagelijks 5 minuten, levenslang', uitleg: 'Een effectief schema: dagelijks 5 minuten 1% NaF-gel in een individuele mal, starten vóór de bestraling en levenslang, samen met strikte plaquecontrole.', fout: [
        { tekst: 'Fluoridelak alleen tijdens de bestraling', waarom: 'De droge mond blijft: het schema is dagelijks en levenslang.' },
        { tekst: 'Pas starten als de mond droog wordt', waarom: 'Het plan start vóór de bestraling.' },
        { tekst: 'Fluoridetabletten tot de bestraling stopt', waarom: 'Fluoride werkt lokaal; tabletten zijn geen oplossing.' },
        { tekst: 'Gewone tandpasta volstaat, hij is volwassen', waarom: 'Na radiotherapie is de cariësdruk enorm zonder strikt preventieplan.' },
      ] },
      { nr: 4, hoofdstuk: 10, sectie: 'pm10-zes-casussen', bron: 'H10 · De zes casussen (Jan)', concepten: ['recall', 'radiotherapie'], vraag: 'Welk recall-interval stel je voor bij Jan (58 jaar), tijdens en na zijn radiotherapie van hoofd en hals?', juist: 'Elke 2–3 weken tijdens de bestraling, daarna om de 6–8 weken', uitleg: 'Tijdens radiotherapie elke 2–3 weken; daarna om de 6–8 weken, blijvend kort.', fout: [
        { tekst: 'Om de 12–24 maanden, zoals een groene patiënt', waarom: 'Jan is rood met levenslang hoog risico.' },
        { tekst: 'Om de 6 maanden, zoals iedereen', waarom: 'Het interval volgt de activiteit en het risico, niet de kalender.' },
        { tekst: 'Pas na de bestraling, dan vast om de 6 maanden, zoals iedereen', waarom: 'Tijdens de bestraling zie je hem elke 2–3 weken.' },
        { tekst: 'Herevaluatie na 6–9 maanden, zoals geel', waarom: 'Jan is rood; tijdens de bestraling is het interval veel korter.' },
      ] },
      { nr: 5, hoofdstuk: 9, sectie: 'pm9-rol-tandarts-5-as', bron: 'H9 · De rol van de tandarts: de 5 A\'s', concepten: ['tabak'], vraag: 'Jan (58 jaar) rookt 20 sigaretten per dag en wil nu nog niet stoppen. Wat doe je volgens de 5 A\'s?', juist: 'Respecteren, noteren en er later op terugkomen', uitleg: 'Assess: wil hij nu stoppen? Bij nee respecteer je dat, noteer je het en kom je er bij het volgende bezoek op terug (Arrange).', fout: [
        { tekst: 'Een stopdatum opleggen', waarom: 'Een stopdatum (Assist) leg je alleen vast als de patiënt nu wil stoppen.' },
        { tekst: 'Een bloedonderzoek aanvragen', waarom: 'Een bloedonderzoek hoort niet bij de rookstopinterventie van de tandarts.' },
        { tekst: 'Niets meer zeggen: het is niet je taak', waarom: '"Niet mijn taak" is net een barrière; een kort advies maakt een verschil.' },
        { tekst: 'Weigeren verder te behandelen tot hij gestopt is met roken', waarom: 'De 5 A\'s zijn een kort, respectvol advies, geen voorwaarde voor zorg.' },
      ] },
    ],
  },
  {
    id: 'yasmine', naam: 'Yasmine', kort: '22 jaar, nieuwe approximale laesies, koemelkeiwitallergie',
    patient: {
      ...leeg('Yasmine', 'v', 22, 62), actieveLaesies: 2, approximaal: true, suikerdrank: true, suikermomenten: 7, melkeiwitallergie: true, ruimte: 'open',
      extraTekst: 'Examenperiode: drie energiedrankjes per dag en snoep. Geen interdentale reiniging. Nieuwe approximale laesies 15 distaal en 46 mesiaal, tot in het buitenste derde van het dentine.',
    },
    stappen: [
      { hoofdstuk: 10, sectie: 'pm10-zes-casussen', titel: 'Zorgplan', tekst: 'Geel: nieuwe actieve laesies, dieet en interdentale reiniging zijn veranderbaar. 1450 ppm zonder melkeiwit, ragers in de juiste maat, dieetdagboek, energiedrank → water, fluoridelak zonder CPP-ACP, infiltratie overwegen.' },
      { hoofdstuk: 9, sectie: 'pm9-biologische-paradox', titel: 'Infiltratie', tekst: 'Infiltratie overweeg je bij actieve, niet-gecaviteerde approximale laesies als de niet-operatieve aanpak onvoldoende werkt of gedragsverandering weinig realistisch is.' },
    ],
    vragen: [
      { nr: 1, hoofdstuk: 10, sectie: 'pm10-zes-casussen', bron: 'H10 · De zes casussen (Yasmine)', concepten: ['cpp-acp-caseine'], vraag: 'Yasmine (22 jaar) heeft twee nieuwe approximale laesies en een allergie voor koemelkeiwit. Wat moet je in haar plan vermijden?', juist: 'Producten met CPP-ACP: caseïne is een melkeiwit', uitleg: 'Bij koemelkeiwitallergie vallen hele productgamma\'s weg, ook de fluoridelak met CPP-ACP: caseïne is een melkeiwit.', fout: [
        { tekst: 'Elke fluoridelak, want een lak bevat altijd melkeiwit', waarom: 'Alleen de lak met CPP-ACP valt weg; een gewone fluoridelak kan.' },
        { tekst: 'Tandpasta met 1450 ppm fluoride', waarom: 'Ze krijgt net 1450 ppm, zonder melkeiwit.' },
        { tekst: 'Interdentale borsteltjes', waarom: 'Ragers in de juiste maat horen net in haar plan.' },
        { tekst: 'Suikervrije kauwgom na een snack', waarom: 'Suikervrije kauwgom na een snack is net een goed advies.' },
      ] },
      { nr: 2, hoofdstuk: 10, sectie: 'pm10-zes-casussen', bron: 'H10 · De zes casussen (Yasmine)', concepten: ['erosie', 'voedingsadvies'], vraag: 'Yasmine (22 jaar) wil haar drie energiedrankjes per dag vervangen door light-frisdrank. Wat zeg je?', juist: 'Niet cariogeen, wel erosief: liever water', uitleg: 'Light-frisdrank bevat geen suiker (niet cariogeen), maar is zuur en dus erosief. Het advies: energiedrank → water.', fout: [
        { tekst: 'Een goed idee: zonder suiker geen probleem', waarom: 'Light-frisdrank is zuur en dus erosief.' },
        { tekst: 'Even cariogeen als energiedrank', waarom: 'Zonder suiker is het niet cariogeen; het probleem is het zuur.' },
        { tekst: 'Prima, als ze meteen daarna poetst', waarom: 'Meteen na iets zuurs poetsen schuurt verweekt glazuur weg.' },
        { tekst: 'Alleen fruitsap is veilig', waarom: 'Fruitsap bevat vrije suikers en is zuur.' },
      ] },
      { nr: 3, hoofdstuk: 9, sectie: 'pm9-biologische-paradox', bron: 'H9 · Een biologische paradox', concepten: ['sealing-infiltratie'], vraag: 'Yasmine (22 jaar) heeft twee niet-gecaviteerde approximale laesies tot in het buitenste derde van het dentine. Welke rol heeft infiltratie?', juist: 'Overwegen, naast de niet-operatieve aanpak', uitleg: 'Eerst maximale niet-operatieve therapie; infiltratie overweeg je bij actieve, niet-gecaviteerde proximale laesies als dat onvoldoende werkt of gedragsverandering weinig realistisch is.', fout: [
        { tekst: 'Altijd meteen infiltreren, zonder instructie', waarom: 'Eerst maximale niet-operatieve therapie; infiltratie offert de oppervlaktelaag deels op.' },
        { tekst: 'Een sealant op het approximale vlak zetten', waarom: 'Sealants zijn voor occlusale fissuren; approximaal is dat infiltratie.' },
        { tekst: 'Infiltreren vervangt fluoride en voedingsadvies', waarom: 'Infiltratie is een aanvulling; de oorzaken blijven aan te pakken.' },
        { tekst: 'Infiltratie is voor gecaviteerde laesies', waarom: 'Infiltratie is net voor niet-gecaviteerde laesies.' },
      ] },
      { nr: 4, hoofdstuk: 6, sectie: 'pm6-welk-hulpmiddel-voor-welke', bron: 'H6 · Welk hulpmiddel voor welke ruimte?', concepten: ['interdentaal'], vraag: 'Yasmine (22 jaar) begint met interdentale borsteltjes. Welke maat kies je?', juist: 'De grootste die zonder forceren past', uitleg: 'Te klein: geen contact, dus geen reiniging; te groot: trauma. Een lichte weerstand (snug fit); noteer type en maat in het dossier.', fout: [
        { tekst: 'De kleinste die past, om niets te beschadigen', waarom: 'Een te kleine rager raakt de tandvlakken niet en reinigt dus niet.' },
        { tekst: 'Altijd dezelfde standaardmaat', waarom: 'De maat hangt af van de ruimte en wordt regelmatig herbeoordeeld.' },
        { tekst: 'Een maat die ze met kracht moet doorduwen', waarom: 'Forceren geeft trauma aan de papil.' },
        { tekst: 'Eerst tandzijde, ragers pas na een jaar', waarom: 'Bij open ruimtes zijn ragers de eerste keus.' },
      ] },
      { nr: 5, hoofdstuk: 10, sectie: 'pm10-zes-casussen', bron: 'H10 · De zes casussen (Yasmine)', concepten: ['traffic-light'], vraag: 'Yasmine (22 jaar) heeft twee nieuwe actieve approximale laesies; ze drinkt energiedrank en reinigt niet interdentaal. Welke kleur?', juist: 'Geel: dieet en interdentale reiniging zijn veranderbaar', uitleg: 'Nieuwe actieve laesies, en de risicofactoren (dieet, geen interdentale reiniging) zijn veranderbaar: geel.', fout: [
        { tekst: 'Rood: haar allergie is niet veranderbaar', waarom: 'De allergie beperkt de producten, maar is geen cariësfactor.' },
        { tekst: 'Groen: ze poetst 2× per dag met 1450 ppm', waarom: 'Ze heeft actieve laesies, dus niet groen.' },
        { tekst: 'Rood: de laesies zitten al tot in het buitenste derde van het dentine', waarom: 'De diepte beslist niet tussen geel en rood.' },
        { tekst: 'Groen: de laesies zijn niet gecaviteerd', waarom: 'Actieve laesies, gecaviteerd of niet, maken een patiënt geel of rood.' },
      ] },
    ],
  },
]

export const DOSSIER = new Map(DOSSIERS.map((d) => [d.id, d]))
