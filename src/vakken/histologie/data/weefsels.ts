// Weefsels en beeldtypes van de preparatenbank. Kenmerken komen uit de samenvatting (incl. lestips).
import type { Weefsel } from '../types'

type Kort = [id: string, naam: string, kenmerken: string[], lijktOp?: string[], voorkomen?: string, synoniemen?: string[]]
const lijst = (groep: string, hoofdstuk: number, sectie: string, bron: string, w: Kort[]): Weefsel[] =>
  w.map(([id, naam, kenmerken, lijktOp, voorkomen, synoniemen]) => ({ id, naam, groep, hoofdstuk, sectie, bron, kenmerken, lijktOp, voorkomen, synoniemen }))

export const WEEFSELS: Weefsel[] = [
  // ---------- H1 ----------
  ...lijst('biopsie', 1, 'hs1-technieken-voor-lichtmicroscopie-weefsel', 'H1 dia 40–46', [
    ['biopsie-endoscopisch', 'Endoscopisch biopt', ['Stukjes van enkele millimeter uit de binnenkant van een hol orgaan', 'Met een tangetje "afgeknabbeld" via een camera'], ['biopsie-cnb', 'biopsie-punch'], 'Slokdarm, maag, darmen, luchtwegen'],
    ['biopsie-cnb', 'Core needle biopt (CNB)', ['Lange fijne weefselcilindertjes', 'Met een holle, dikke naald uit diep gelegen organen'], ['biopsie-punch', 'biopsie-endoscopisch'], 'Nier, lever, tumor in het kleine bekken'],
    ['biopsie-punch', 'Punchbiopt van de huid', ['Rond cilindertje van 3–4 mm', 'Je ziet epidermis aan één rand: huid (dermatologie)'], ['biopsie-cnb', 'biopsie-endoscopisch'], 'Huid'],
    ['cytologie-fnac', 'Cytologisch preparaat (FNAC)', ['Losse cellen en celgroepjes zonder weefselverband', 'Opgezogen met een fijn naaldje, bv. uit de schildklier'], ['vriescoupe'], 'Schildklier, vochten, cervix'],
    ['vriescoupe', 'Vriescoupe', ['Weefselverband bewaard maar suboptimale morfologie met openingen (vriesartefacten)', 'Gesneden met de cryostaat, zeer snel (peroperatief)'], ['cytologie-fnac', 'artefact-krimp']],
  ]),
  ...lijst('kleuring', 1, 'hs1-kleuren-coupes', 'H1 dia 74–79', [
    ['kleuring-he', 'Hematoxyline-eosine (H&E)', ['Kernen donkerblauw-paars (basofiel)', 'Cytoplasma en collageen roze (acidofiel)', 'De routinekleuring'], ['kleuring-pas', 'kleuring-masson']],
    ['kleuring-pas', 'PAS-kleuring', ['Magenta: koolhydraten', 'Slijmbekercellen, basale membranen en borstelzoom springen eruit'], ['kleuring-he', 'kleuring-masson']],
    ['kleuring-masson', 'Trichroom van Masson', ['Collageen blauw/groen', 'Keratine en spiervezels helderrood', 'Kernen blauw/donkerpaars'], ['kleuring-he', 'kleuring-elastica', 'kleuring-pas']],
    ['kleuring-atpase', 'Enzymhistochemie (ATPase)', ['Dambordpatroon van donkere en bleke spiervezels', 'Enkel mogelijk op een vriescoupe'], ['kleuring-he', 'kleuring-pas']],
    ['kleuring-nissl', 'Nissl / methyleenblauw', ['Basische kleurstof die het RER van neuronen kleurt', 'Grote cellichamen springen eruit'], ['kleuring-reticuline', 'kleuring-he']],
    ['kleuring-reticuline', 'Reticuline- of zilverkleuring', ['Reticulaire vezels (collageen III) als fijn zwart netwerk', 'Veel in beenmerg en lever'], ['kleuring-elastica', 'kleuring-nissl'], 'Beenmerg, lever'],
    ['kleuring-elastica', 'Elastica-kleuring (met Van Gieson)', ['Elastische vezels blauwzwart (kronkelende lijn in de vaatwand)', 'Met Van Gieson: collageen rood, cytoplasma geel'], ['kleuring-reticuline', 'kleuring-masson'], 'Wand van grote bloedvaten'],
  ]),
  ...lijst('ihc', 1, 'hs1-immunohistochemie', 'H1 dia 87–91', [
    ['ihc-kern', 'Immunohistochemie: nucleaire aankleuring', ['Enkel de kernen bruin (DAB), de rest blauw door de tegenkleuring', 'Voorbeelden: Ki-67 (proliferatie), p63'], ['ihc-membraan', 'ihc-cytoplasma']],
    ['ihc-membraan', 'Immunohistochemie: membranaire aankleuring', ['Bruine randen rond de cellen: honingraatpatroon', 'Voorbeeld: CD138 (syndecan)'], ['ihc-cytoplasma', 'ihc-kern']],
    ['ihc-cytoplasma', 'Immunohistochemie: cytoplasmatische aankleuring', ['Cytoplasma bruin, kernen uitgespaard', 'Voorbeeld: vimentine'], ['ihc-membraan', 'ihc-kern']],
  ]),
  ...lijst('artefact', 1, 'hs1-monteren-interpreteren', 'H1 dia 97', [
    ['artefact-krimp', 'Krimpingsartefact', ['Optisch lege ruimte rond verschrompelde cellen, door dehydratatie'], ['artefact-vet', 'artefact-scheur']],
    ['artefact-scheur', 'Scheur in de coupe', ['Spleet met rafelige randen dwars door het weefsel'], ['artefact-plooi', 'artefact-cholesterol']],
    ['artefact-plooi', 'Plooi in de coupe', ['Donkere dubbele strook waar de coupe over zichzelf ligt'], ['artefact-scheur', 'artefact-krimp']],
    ['artefact-vet', 'Opgelost vet', ['Vetcellen zien eruit als gaten: xyleen/tolueen loste de lipiden op'], ['artefact-krimp', 'artefact-cholesterol']],
    ['artefact-cholesterol', 'Cholesterolkristallen', ['Langwerpige, spitse spleten in het lumen van een bloedvat waar het opgeloste cholesterol zat'], ['artefact-scheur', 'artefact-vet']],
  ]),
  ...lijst('em', 1, 'hs1-elektronenmicroscopie', 'H1 dia 100–104', [
    ['tem-beeld', 'Transmissie-elektronenmicroscopie (TEM)', ['Zwart-wit doorsnede: elektronen gaan door het preparaat', 'Donker waar elektronen tegengehouden worden'], ['sem-beeld']],
    ['sem-beeld', 'Scanning-elektronenmicroscopie (SEM)', ['3D-beeld van de contouren van een oppervlak'], ['tem-beeld']],
  ]),

  // ---------- H3 en H4: ultrastructuur van het epitheeloppervlak ----------
  ...lijst('ultrastructuur', 4, 'hs4-functies-morfologie', 'H4 dia 16–19', [
    ['em-microvilli', 'Microvilli (EM)', ['Dicht opeen staande vingervormige uitsteeksels van gelijke lengte', 'Bundel actinefilamenten; samen de borstelzoom'], ['em-cilia'], 'Dunne darm, niertubuli'],
    ['em-cilia', 'Cilia (EM)', ['Lange trilharen met microtubuli (axonema)', 'Verankerd in basale lichamen'], ['em-microvilli'], 'Luchtwegen, eileider'],
  ]),
  ...lijst('juncties', 3, 'hs3-celjuncties', 'H3 dia 18–22', [
    ['em-tight-junction', 'Zonula occludens / tight junction (EM)', ['De membranen van twee cellen raken elkaar volledig: geen intercellulaire ruimte', 'Vlak onder het apicale oppervlak'], ['em-desmosoom']],
    ['em-desmosoom', 'Desmosoom / macula adhaerens (EM)', ['Dikke donkere desmosoomplaten aan beide kanten', 'Intermediaire filamenten die erop hechten'], ['em-tight-junction']],
  ]),
  ...lijst('basale membraan', 3, 'hs3-basale-membraan', 'H3 dia 12', [
    ['basale-membraan-nier', 'Basale membranen in de nier (zilverkleuring)', ['Zwarte lijntjes rond tubuli en in de glomerulus zijn basale membranen'], ['kleuring-reticuline', 'kleuring-elastica'], 'Nier'],
  ]),

  // ---------- H4: epitheel ----------
  ...lijst('epitheel', 4, 'hs4-indeling-epithelen', 'H4 dia 29–39', [
    ['epitheel-eenlagig-plaveisel', 'Eenlagig plaveiselepitheel', ['Eén laag afgeplatte cellen', 'Platte kernen die in het lumen uitpuilen, nauwelijks cytoplasma'], ['epitheel-eenlagig-kubisch'], 'Endotheel, mesotheel, alveoli, glomerulus'],
    ['epitheel-eenlagig-kubisch', 'Eenlagig kubisch epitheel', ['"Kleine vierkantjes" met een ronde, centrale kern', 'Typisch in afvoergangen'], ['epitheel-eenlagig-cilindrisch', 'epitheel-meerlagig-kubisch', 'epitheel-eenlagig-plaveisel'], 'Afvoergangen, schildklier'],
    ['epitheel-eenlagig-cilindrisch', 'Eenlagig cilindrisch epitheel', ['Cellen 2–5 keer zo hoog als breed', 'Ovale kernen basaal, op één rij', 'Soms met microvilli of slijmbekercellen'], ['epitheel-pseudomeerlagig', 'epitheel-eenlagig-kubisch'], 'Darmkanaal, galblaas'],
    ['epitheel-pseudomeerlagig', 'Pseudomeerlagig cilindrisch epitheel', ['Kernen op verschillende hoogtes, maar alle cellen raken de basale membraan', 'Trilharen en slijmbekercellen (respiratoir epitheel)'], ['epitheel-eenlagig-cilindrisch', 'epitheel-overgang', 'epitheel-meerlagig-plaveisel'], 'Trachea, bronchi, neusholte'],
    ['epitheel-meerlagig-plaveisel', 'Meerlagig niet-verhoornd plaveiselepitheel', ['Veel lagen, de bovenste afgeplat', 'Tot bovenaan kernen, geen hoornlaag'], ['epitheel-meerlagig-verhoornd', 'epitheel-overgang'], 'Mond, slokdarm, vagina, anaal kanaal'],
    ['epitheel-meerlagig-verhoornd', 'Meerlagig verhoornd plaveiselepitheel', ['Bovenaan een hoornlaag van dode, keratinegevulde cellen zonder kernen'], ['epitheel-meerlagig-plaveisel'], 'Epidermis'],
    ['epitheel-meerlagig-kubisch', 'Meerlagig kubisch epitheel', ['Twee lagen kubische cellen rond een lumen', 'Zeldzaam: afvoergang van zweetklieren'], ['epitheel-eenlagig-kubisch'], 'Afvoergang zweetklier'],
    ['epitheel-overgang', 'Overgangsepitheel (urotheel)', ['Grote bolle "parapluucellen" aan het oppervlak, soms met twee kernen', 'Daaronder peervormige cellen die over elkaar schuiven'], ['epitheel-meerlagig-plaveisel', 'epitheel-pseudomeerlagig'], 'Ureter, blaas', ['transitioneel epitheel', 'urotheel']],
  ]),
  ...lijst('epitheelpathologie', 4, 'hs4-regeneratie-metaplasie', 'H4 dia 44–45', [
    ['metaplasie-barrett', 'Metaplasie (Barrett-slokdarm)', ['Naast meerlagig plaveiselepitheel plots eenlagig cilindrisch epitheel', 'Door gastro-oesofageale reflux; reversibel'], ['plaveiselcelcarcinoom'], 'Slokdarm'],
    ['plaveiselcelcarcinoom', 'Plaveiselcelcarcinoom', ['Onregelmatige celgroepen met roze eosinofiele keratine"parels"', 'p63 positief in de kern'], ['metaplasie-barrett', 'epitheel-meerlagig-verhoornd']],
  ]),

  // ---------- H5: klieren ----------
  ...lijst('klier', 5, 'hs5-exocriene-klieren', 'H5 dia 10–25', [
    ['slijmbekercellen', 'Slijmbekercellen (unicellulaire klier)', ['Bekervormige bleke of "lege" cellen tussen het dekepitheel', 'Mucus vaak opgelost door xyleen; basaal een driehoekige kern'], ['klier-muceus'], 'Darmkanaal, luchtwegen'],
    ['klier-sereus', 'Sereuze klier', ['Ronde kern, donkerpaars (basofiel) basaal deel', 'Apicaal lichtere secretiekorrels, klein lumen'], ['klier-muceus', 'klier-gemengd'], 'Exocriene pancreas'],
    ['klier-muceus', 'Muceuze (mucineuze) klier', ['Helder, gevacuoliseerd cytoplasma', 'Afgeplatte kern tegen de basis gedrukt, meestal groter lumen'], ['klier-sereus', 'klier-gemengd', 'slijmbekercellen'], 'Maag, speekselklieren', ['mucineuze klier']],
    ['klier-gemengd', 'Gemengde seromucineuze klier', ['Heldere mucineuze én paarse sereuze cellen door elkaar'], ['klier-sereus', 'klier-muceus'], 'Speekselklieren'],
    ['klier-talg', 'Talgklier (holocriene secretie)', ['Grote blazige cellen vol talg', 'De hele cel gaat kapot'], ['klier-muceus', 'klier-apocrien'], 'Huid'],
    ['klier-apocrien', 'Apocriene klier', ['Apicale "snuitjes" die van de cellen afsnoeren in een wijd lumen'], ['klier-talg', 'epitheel-eenlagig-cilindrisch'], 'Melkklier, grote zweetklieren, oorsmeerklieren'],
    ['em-myoepitheel', 'Myoepitheelcel (EM)', ['Contractiele cel tussen basale membraan en kliercellen'], ['em-steroidcel']],
  ]),
  ...lijst('endocrien', 5, 'hs5-endocriene-klieren', 'H5 dia 32–33', [
    ['endocrien-steroid', 'Steroïdhormoon-secreterende cellen', ['Vacuolair (schuimig) cytoplasma door vetdruppels'], ['endocrien-proteine', 'klier-muceus']],
    ['endocrien-proteine', 'Proteïnehormoon-secreterende cellen', ['Fijn granulair cytoplasma door secretiekorrels'], ['endocrien-steroid', 'klier-sereus'], 'Bijschildklier'],
    ['em-steroidcel', 'Steroïdcel (EM)', ['Veel glad ER, veel mitochondriën, vetdruppels zonder membraan'], ['em-myoepitheel', 'em-bruin-vet']],
  ]),

  // ---------- H6: bindweefsel, vet, kraakbeen ----------
  ...lijst('bindweefsel', 6, 'hs6-gewone-bindweefsels', 'H6 dia 7–42', [
    ['mesenchym', 'Mesenchym', ['Spoel- tot stervormige cellen ver uit elkaar in een viskeuze grondsubstantie', 'Embryonaal "oerweefsel"'], ['bw-mucoid', 'bw-losmazig']],
    ['bw-mucoid', 'Muceus (mucoïd) bindweefsel', ['Gelatineus door veel hyaluronan', 'Gelei van Wharton in de navelstreng'], ['mesenchym', 'bw-losmazig'], 'Navelstreng, tandpulpa'],
    ['bw-losmazig', 'Losmazig bindweefsel', ['Veel "wit": dunne vezels ver uit elkaar', 'Veel grondsubstantie en bloedvaatjes'], ['bw-dens-ongeordend', 'mesenchym', 'bw-mucoid'], 'Stroma van vele organen'],
    ['bw-dens-ongeordend', 'Dens niet-geordend collageneus bindweefsel', ['Dikke collageenbundels kriskras door elkaar, weinig cellen'], ['bw-dens-geordend', 'bw-losmazig'], 'Dermis, kapsels rond organen'],
    ['bw-dens-geordend', 'Dens geordend collageneus bindweefsel', ['Dikke parallelle collageenbundels met rijtjes platte kernen ertussen'], ['bw-dens-ongeordend', 'spier-glad', 'bw-dens-elastisch', 'kraakbeen-fibreus'], 'Pezen, ligamenten, aponeurosen'],
    ['bw-dens-elastisch', 'Dens elastisch bindweefsel', ['Vooral elastische vezels (golvend op H&E, donker met orceïne)'], ['bw-dens-geordend', 'bw-dens-ongeordend'], 'Ligamenta flava, aortawand'],
    ['bw-reticulair', 'Reticulaire vezels (reticulair bindweefsel)', ['Fijn zwart netwerk bij zilverkleuring (argyrofiel)', 'Collageen type III, niet zichtbaar op H&E'], ['bw-dens-elastisch', 'bw-losmazig'], 'Lever, beenmerg'],
    ['em-collageen', 'Collageenfibrillen (EM)', ['Fibrillen met periodieke dwarsstreping'], ['em-sarcomeer']],
  ]),
  ...lijst('vet', 6, 'hs6-vetweefsel', 'H6 dia 46–50', [
    ['vet-wit', 'Wit (uniloculair) vetweefsel', ['Grote cellen met één lege vacuole en afgeplatte perifere kern: zegelringcel', 'Lobben gescheiden door bindweefselsepta'], ['vet-bruin', 'artefact-vet'], 'Onderhuids, handpalm, voetzool, orbita'],
    ['vet-bruin', 'Bruin (multiloculair) vetweefsel', ['Kleinere cellen met veel kleine vetdruppels (schuimig), meer centrale kern', 'Veel mitochondriën en capillairen'], ['vet-wit', 'endocrien-steroid', 'klier-talg'], 'Foetus en pasgeborene'],
    ['em-bruin-vet', 'Bruine vetcel (EM)', ['Meerdere vetdruppels met daartussen zeer veel mitochondriën'], ['em-steroidcel']],
  ]),
  ...lijst('kraakbeen', 6, 'hs6-kraakbeen', 'H6 dia 53–70', [
    ['kraakbeen-hyalien', 'Hyalien kraakbeen', ['Homogene, glazige matrix (collageen II niet zichtbaar)', 'Chondrocyten in chondroplasten, vaak als isogene groepen', 'Perichondrium aan de rand'], ['kraakbeen-elastisch', 'kraakbeen-fibreus', 'bot-compact'], 'Luchtwegen, neus, ribben, gewrichten, foetaal skelet'],
    ['kraakbeen-elastisch', 'Elastisch kraakbeen', ['Net van elastische vezels in de matrix tussen de chondrocyten'], ['kraakbeen-hyalien', 'kraakbeen-fibreus'], 'Oorschelp, epiglottis, buis van Eustachius'],
    ['kraakbeen-fibreus', 'Fibreus kraakbeen', ['Dikke collageen I-bundels met rijtjes chondrocyten in lacunes', 'Lijkt op dens geordend bindweefsel; geen perichondrium'], ['bw-dens-geordend', 'kraakbeen-hyalien', 'kraakbeen-elastisch'], 'Tussenwervelschijf, symfyse, meniscus'],
  ]),

  // ---------- H7: bot ----------
  ...lijst('bot', 7, 'hs7-histologische-types', 'H7 dia 12–52', [
    ['bot-compact', 'Compact lamellair bot', ['Osteonen: concentrische lamellen rond een kanaal van Havers', 'Interstitiële lamellen ertussen'], ['bot-spongieus', 'bot-fibreus', 'kraakbeen-hyalien'], 'Perifeer in het bot'],
    ['bot-spongieus', 'Spongieus (trabeculair) bot', ['Netwerk van trabekels met holten vol beenmerg'], ['bot-compact', 'bot-fibreus', 'bot-endesmaal'], 'Centraal in het bot'],
    ['bot-fibreus', 'Fibreus (geweven) bot', ['Kriskras liggende collageenvezels en veel osteocyten, geen regelmatige lamellen'], ['bot-compact', 'bot-spongieus'], 'Pasgeborene, fractuurherstel, schedelnaden, peesaanhechtingen'],
    ['bot-geslepen', 'Geslepen bot (lacunes en canaliculi)', ['Donkere lacunes met zeer fijne vertakte kanaaltjes (canaliculi)'], ['bot-compact']],
    ['periost-bot', 'Periost op bot', ['Bindweefsellaag tegen de buitenkant van het bot met een celrijke binnenlaag'], ['kraakbeen-hyalien', 'synoviale-membraan']],
    ['bot-endesmaal', 'Endesmale beenvorming', ['Fibreuze beentrabekels met rijen osteoblasten rechtstreeks in bindweefsel, geen kraakbeen'], ['bot-groeischijf', 'bot-spongieus'], 'Platte beenderen'],
    ['bot-groeischijf', 'Groeikraakbeenschijf (enchondrale beenvorming)', ['Zones: rust, proliferatie (rijtjes), hypertrofie, verkalking, botvorming'], ['bot-endesmaal', 'kraakbeen-hyalien'], 'Metafyse van lange beenderen'],
    ['synoviale-membraan', 'Synoviale membraan', ['Los, vaatrijk bindweefsel met aan het oppervlak een onregelmatige cellaag zonder basale membraan als epitheel'], ['epitheel-eenlagig-kubisch', 'periost-bot', 'bw-losmazig'], 'Synoviale gewrichten'],
  ]),

  // ---------- H8: spier ----------
  ...lijst('spier', 8, 'hs8-inleiding-terminologie', 'H8 dia 6–46', [
    ['spier-skelet', 'Skeletspierweefsel', ['Zeer lange vezels met veel kernen aan de rand', 'Dwarsstreping, niet vertakt', 'Dwars: grote veelhoekige vezels met perifere kernen'], ['spier-hart', 'spier-glad'], 'Skeletspieren'],
    ['spier-hart', 'Hartspierweefsel', ['Korte vertakte vezels met 1–2 centrale kernen', 'Dwarsstreping én intercalaire schijven', 'Dwars: centrale kern'], ['spier-skelet', 'spier-glad'], 'Hartwand'],
    ['spier-glad', 'Glad spierweefsel', ['Spoelvormige cellen met één centrale kern, geen streping', 'Overlangs vaak golvend'], ['bw-dens-geordend', 'spier-hart', 'zenuw-overlangs'], 'Wand van organen en bloedvaten'],
    ['em-sarcomeer', 'Sarcomeer (EM)', ['Regelmatige banden: Z-schijven, A- en I-banden, M-streep'], ['em-collageen', 'em-gladde-spier']],
    ['em-gladde-spier', 'Gladde spiercel (EM)', ['Geen sarcomeren; kleine instulpingen van de membraan (caveolae)'], ['em-sarcomeer']],
  ]),

  // ---------- H9: zenuwweefsel ----------
  ...lijst('zenuwweefsel', 9, 'hs9-perifeer-zenuwstelsel', 'H9 dia 7–54', [
    ['neuron', 'Neuron (cellichaam)', ['Groot cellichaam met grote, ronde, bleke kern en duidelijke nucleolus', 'Nisslse korrels'], ['ganglion'], 'Grijze stof, ganglia'],
    ['ganglion', 'Ganglion', ['Grote ronde cellichamen (ganglioncellen), elk omringd door een kransje satellietcellen'], ['neuron', 'zn-cortex', 'zenuw-dwars'], 'Perifeer zenuwstelsel'],
    ['zenuw-dwars', 'Perifere zenuw, dwarse doorsnede', ['Ronde bundel met rondjes (axonen in myeline)', 'Omgeven door perineurium'], ['zenuw-overlangs', 'spier-glad', 'ganglion'], 'Perifeer zenuwstelsel'],
    ['zenuw-overlangs', 'Perifere zenuw, overlangse doorsnede', ['Golvende vezels met langwerpige kernen van Schwanncellen ertussen'], ['spier-glad', 'bw-dens-geordend', 'zenuw-dwars'], 'Perifeer zenuwstelsel'],
    ['zn-cortex', 'Cerebrale cortex (grijze stof)', ['Neuronen, o.a. piramidale cellen, in een fijne roze achtergrond'], ['zn-witte-stof', 'zn-cerebellum', 'ganglion']],
    ['zn-witte-stof', 'Witte stof', ['Geen cellichamen van neuronen, enkel gliakernen tussen vezels', 'Gevacuoliseerd uitzicht doordat myeline uitspoelt'], ['zn-cortex', 'zenuw-overlangs'], 'Medulla van de hersenen, buitenkant van het ruggenmerg'],
    ['zn-cerebellum', 'Cerebellum (kleine hersenen)', ['Folia met drie lagen grijze stof: moleculaire laag, Purkinjecellen, granulaire laag', 'Binnenin witte stof'], ['zn-cortex', 'zn-witte-stof']],
    ['plexus-choroideus', 'Plexus choroideus', ['Vlokvormige plooien bekleed met kubische cellen, in een ventrikel'], ['ependym', 'epitheel-eenlagig-kubisch'], 'Hersenventrikels'],
    ['ependym', 'Ependym (centraal kanaal)', ['Kubische tot cilindrische cellen rond het centraal kanaal, zonder basale membraan'], ['plexus-choroideus', 'epitheel-eenlagig-cilindrisch'], 'Ventrikels, centraal kanaal van het ruggenmerg'],
    ['microglia-cd68', 'Microglia (CD68-kleuring)', ['Kleine cellen met korte uitlopers, bruin met CD68'], ['astrocyten-gfap'], 'Centraal zenuwstelsel'],
    ['astrocyten-gfap', 'Astrocyten (GFAP-kleuring)', ['Stervormige cellen met veel uitlopers, gekleurd met GFAP'], ['microglia-cd68'], 'Centraal zenuwstelsel'],
    ['em-ongemyeliniseerd', 'Niet-gemyeliniseerde zenuwvezel (EM)', ['Meerdere neurieten in plooien van één Schwanncel (mesaxonen)'], ['em-gemyeliniseerd']],
    ['em-gemyeliniseerd', 'Gemyeliniseerde zenuwvezel (EM)', ['Eén axon met een dikke spiraalvormige myelineschede'], ['em-ongemyeliniseerd']],
    ['receptor-meissner', 'Lichaampje van Meissner', ['Klein omkapseld ovaal lichaampje vlak onder het epitheel van de huid (tast)'], ['receptor-pacini'], 'Huid'],
    ['receptor-pacini', 'Lichaampje van Vater-Pacini', ['Groot, "uienvormig" met vele concentrische lamellen (druk)'], ['receptor-meissner', 'bot-compact']],
  ]),

  // ---------- werkzitting ----------
  ...lijst('werkzitting', 6, 'hs6-gewone-bindweefsels', 'werkzitting histologie', [['wz-overzicht', 'Overzichtspreparaat met meerdere weefsels', ['Zoek eerst bij lage vergroting de lagen, dan pas de details']]]),
]

export const WEEFSEL = new Map(WEEFSELS.map((w) => [w.id, w]))
export const naamVan = (id: string) => WEEFSEL.get(id)?.naam ?? id
