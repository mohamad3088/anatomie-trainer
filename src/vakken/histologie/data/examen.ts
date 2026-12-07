// Histologievragen uit de examenreconstructies, in eigen woorden.
// Enkel vragen binnen H1 en H3–H9. Examenfoto's staan hier NIET: `foto` verwijst naar de
// dia die er het meest op lijkt ("benaderde foto").
import type { ExamenVraag, HoofdstukNr, Vaardigheid } from '../types'

export const ZITTING_NAAM: Record<string, string> = {
  jan2026a: 'januari 2026, moment 1 versie 1',
  jan2026b: 'januari 2026, moment 1 versie 2',
  jan2026c: 'januari 2026, moment 2 versie 1',
  jan2026d: 'januari 2026, moment 2 versie 2',
  jan2025a: 'januari 2025 (voormiddag)',
  jan2025b: 'januari 2025 (namiddag)',
  jan2024: 'januari 2024',
  aug2024: '2023-2024, aanvullende reconstructie',
  oud: 'examens van het oude curriculum',
}

type Extra = Partial<Pick<ExamenVraag, 'sub' | 'foto' | 'aangevuld' | 'teControleren' | 'klassieker' | 'vast'>>
const VAARDIG: Record<string, Vaardigheid> = { h: 'herkennen', s: 'structuur', t: 'stellingen', k: 'techniek', v: 'volgorde' }

function q(id: string, zittingen: string, hoofdstuk: HoofdstukNr, v: 'h' | 's' | 't' | 'k' | 'v', sectie: string, vraag: string, juist: string, fout: [string, string][], uitleg: string, extra: Extra = {}): ExamenVraag {
  const z = zittingen.split(' ')
  return {
    id, zittingen: z, oud: z.every((x) => x === 'oud') || undefined, hoofdstuk, vaardigheid: VAARDIG[v], sectie, vraag,
    opties: [{ tekst: juist, juist: true }, ...fout.map(([tekst, waarom]) => ({ tekst, waarom }))],
    uitleg, ...extra,
  }
}

const KRAAK = 'hs6-kraakbeen'
const BM = 'hs3-basale-membraan'
const JUNC = 'hs3-celjuncties'
const EPI = 'hs4-indeling-epithelen'
const KLIER = 'hs5-exocriene-klieren'
const BOT = 'hs7-samenstelling'
const SPIER = 'hs8-hartspierweefsel'
const GLIA = 'hs9-macroglia-centraal-zenuwstelsel'
const FIX = 'hs1-ontvangst-fixatie'

export const EXAMENVRAGEN: ExamenVraag[] = [
  // ================= terugkerende klassiekers =================
  q('satellietcellen', 'jan2026a jan2026b', 8, 't', 'hs8-embryogenese-regeneratie-groei', 'Welk spierweefsel bevat satellietcellen?', 'Enkel skeletspierweefsel', [
    ['Skeletspierweefsel en glad spierweefsel', 'Glad spierweefsel herstelt door mitosen en mesenchymcellen, niet via satellietcellen.'],
    ['Skeletspierweefsel en hartspierweefsel', 'Hartspier heeft geen satellietcellen en regenereert niet.'],
    ['Enkel hartspierweefsel', 'Juist de hartspier heeft er geen.'],
  ], 'Satellietcellen zijn persisterende myoblasten tegen skeletspiervezels.', { klassieker: true }),
  q('bm-geen-functie', 'jan2026a jan2026b', 3, 't', BM, 'Wat is GEEN functie van de basale membraan?', 'Voedingsstoffen tegenhouden zodat ze het epitheel niet bereiken', [
    ['Epitheelcellen verankeren aan het onderliggende bindweefsel', 'Verankering is wel een functie.'],
    ['Als zeer selectieve filter werken in de nier', 'De BM is een moleculaire zeef, vooral in de nier.'],
    ['Een sjabloon vormen bij de regeneratie van epitheel', 'Bij wondgenezing oriënteren nieuwe cellen zich op de BM.'],
  ], 'Nutriënten gaan juist door de basale membraan: epitheel is avasculair en leeft van diffusie.', { klassieker: true }),
  q('desmosoom-actine', 'jan2026a jan2026b', 3, 't', JUNC, 'Welke stelling over celjuncties klopt NIET?', 'Desmosomen verbinden de actinefilamenten van naburige epitheelcellen', [
    ['Celjuncties komen niet uitsluitend in epitheel voor', 'Juist: bv. nexus en desmosomen in hartspier.'],
    ['Gladde spiercellen zijn verbonden door nexus', 'Juist: zo wordt de prikkel doorgegeven.'],
    ['De cellen van meerlagig plaveiselepitheel van de huid zijn rijk aan desmosomen', 'Juist: daar werken veel mechanische krachten.'],
  ], 'Desmosomen hechten op intermediaire filamenten; actine hoort bij de zonula adhaerens.', { klassieker: true, aangevuld: true }),
  q('na-benige-callus', 'jan2026a jan2026b', 7, 'v', 'hs7-fractuurherstel', 'Wat volgt bij fractuurherstel na de vorming van de benige callus?', 'Remodelatie van spongieus fibreus bot tot lamellair (compact) bot', [
    ['Vorming van een hematoom', 'Dat is de allereerste stap (bloeding).'],
    ['Vorming van granulatieweefsel', 'Dat komt in de eerste fase, vóór de callus.'],
    ['Vorming van de fibrocartilagineuze callus', 'Die komt vóór de benige callus.'],
  ], 'Bloeding/granulatieweefsel → fibrocartilagineuze callus → benige callus → remodelatie (secundaire ossificatie).', { klassieker: true }),
  q('unicellulair', 'jan2026a jan2026b', 5, 'h', KLIER, 'Welke structuur is op deze foto aangeduid?', 'Unicellulaire exocriene klier (slijmbekercel)', [
    ['Sereuze acinus', 'Een acinus is een groep cellen rond een lumen, met ronde kernen.'],
    ['Urotheel', 'Urotheel heeft parapluucellen en meerdere lagen.'],
    ['Endocriene klier', 'Deze cel geeft haar secreet aan het oppervlak: exocrien.'],
  ], 'De bekervormige, bleke cellen tussen het dekepitheel zijn slijmbekercellen.', { klassieker: true, foto: { prep: 'H5_010_2', structuur: 'slijmbekercel' }, aangevuld: true }),
  q('elastisch-waar', 'jan2026a jan2026b', 6, 't', 'hs6-vezels', 'In welk van deze structuren vind je het meest van de vezels die op de foto te zien zijn?', 'Ligamentum flavum', [
    ['Gewrichtskraakbeen van de heup', 'Hyalien kraakbeen bevat vooral collageen II.'],
    ['Een rib', 'Bot en ribkraakbeen: vooral collageen.'],
    ['M. rectus abdominis', 'Skeletspier met vooral contractiele eiwitten.'],
  ], 'Het zijn golvende elastische vezels; de ligamenta flava zijn dens elastisch bindweefsel (macroscopisch geel).', { klassieker: true, foto: { prep: 'H6_023_3' } }),
  q('osteon-foto', 'jan2026a jan2026b', 7, 'h', 'hs7-schikking-diafyse', 'Welke structuur is hier te zien?', 'Osteon (systeem van Havers)', [
    ['Endesmale (intramembraneuze) beenvorming', 'Daar zie je trabekels met osteoblasten in bindweefsel, geen concentrische lamellen.'],
    ['Groeikraakbeenschijf', 'Die toont rijen chondrocyten in zones.'],
    ['Isogene groep van hyalien kraakbeen', 'Dat zijn enkele chondrocyten samen, geen lamellen rond een kanaal.'],
  ], 'Concentrische lamellen rond een centraal kanaal van Havers.', { klassieker: true, foto: { prep: 'H7_030_2' }, aangevuld: true }),
  q('hyalien-foto', 'jan2026a jan2026b', 6, 'h', KRAAK, 'Welk weefsel is dit?', 'Hyalien kraakbeen', [
    ['Fibreus kraakbeen', 'Dat heeft dikke zichtbare collageenbundels en geen perichondrium.'],
    ['Compact bot', 'Compact bot heeft lamellen en osteonen.'],
    ['Elastisch kraakbeen', 'Dat toont een net van elastische vezels in de matrix.'],
  ], 'Glazige homogene matrix, chondrocyten in chondroplasten, perichondrium aan de rand.', { klassieker: true, foto: { prep: 'H6_053_1' } }),
  q('klier-acinair', 'jan2026a', 5, 't', KLIER, 'Een klier heeft een afvoergang die meermaals vertakt en zakvormige secretoire einddelen. Hoe heet dit type?', 'Samengesteld acinair', [
    ['Samengesteld tubulair', 'Tubulair = buisvormige einddelen.'],
    ['Enkelvoudig acinair', 'Enkelvoudig = de afvoergang vertakt niet.'],
    ['Enkelvoudig tubulair', 'Niet vertakt en buisvormig: tweemaal fout.'],
  ], 'Vertakte afvoergang = samengesteld; zakvormig einddeel = acinair (alveolair).', { klassieker: true }),
  q('klier-tubulair', 'jan2026c jan2026d', 5, 't', KLIER, 'Een klier heeft een afvoergang die meermaals vertakt en buisvormige secretoire einddelen. Hoe heet dit type?', 'Samengesteld tubulair', [
    ['Samengesteld acinair', 'Acinair = zakvormige einddelen.'],
    ['Enkelvoudig tubulair', 'Enkelvoudig = niet-vertakkende afvoergang.'],
    ['Enkelvoudig acinair', 'Niet vertakt en zakvormig: tweemaal fout.'],
  ], 'Vertakte afvoergang = samengesteld; buisvormig = tubulair.', { klassieker: true }),
  q('epitheel-indeling-basaal', 'jan2026a jan2026b', 4, 't', EPI, 'Welke stelling klopt NIET?', 'Epithelen worden ingedeeld volgens de vorm van de meest basale cellen', [
    ['Microvilli zorgen voor oppervlaktevergroting', 'Juist.'],
    ['Cilia verplaatsen stoffen over het epitheel', 'Juist.'],
    ['Epitheel is avasculair', 'Juist: het wordt via diffusie gevoed.'],
  ], 'Bij meerlagig epitheel bepaalt de bovenste cellaag de naam.', { klassieker: true, aangevuld: true }),
  q('elastine-tropocollageen', 'jan2026b jan2024', 6, 't', 'hs6-vezels', 'Welke stelling over bindweefselvezels klopt NIET?', 'Collagene en elastische vezels zijn allebei opgebouwd uit tropocollageen', [
    ['Ongeveer een kwart van alle eiwitten in het lichaam is collageen', 'Juist: 25 %.'],
    ['Collageen type I komt voor in huid en dentine', 'Juist.'],
    ['Reticulaire vezels bestaan uit collageen type III', 'Juist.'],
  ], 'Tropocollageen is de bouwsteen van collageen; elastische vezels bestaan uit elastine en filamenten.', { klassieker: true, aangevuld: true }),
  q('dendriet-axon', 'jan2026a jan2026b', 9, 't', 'hs9-neuronen', 'Welke stelling is juist?', 'Axonen geleiden de actiepotentiaal weg van het cellichaam', [
    ['Neuronen zijn snel delende cellen', 'Neuronen hebben geen delingscapaciteit.'],
    ['Neuroglia zijn de impulsgeleidende cellen', 'Gliacellen zijn steuncellen; neuronen geleiden.'],
    ['Dendrieten zijn snel delende cellen', 'Dendrieten zijn uitlopers, geen cellen.'],
  ], 'Dendrieten zijn afferent, het axon is efferent.', { klassieker: true }),
  q('astrocyt-voeding', 'jan2026a jan2026b', 9, 't', GLIA, 'Welke cellen geven in het centraal zenuwstelsel steun en voeding aan neuronen?', 'Astrocyten', [
    ['Ependymcellen', 'Die bekleden de ventrikels en laten het CSV circuleren.'],
    ['Schwanncellen', 'Perifeer zenuwstelsel.'],
    ['Satellietcellen', 'Rond de cellichamen in perifere ganglia.'],
  ], 'Astrocyten zorgen met hun eindvoetjes voor steun en stofwisseling.', { klassieker: true }),
  q('vriescoupe-enzym', 'jan2026a jan2026b', 1, 'k', 'hs1-vriescoupes', 'Welke stelling over weefselverwerking klopt NIET?', 'Op een vriescoupe kan men geen enzymactiviteit onderzoeken', [
    ['Een goed fixatief dringt snel en volledig in het weefsel', 'Juist.'],
    ['Een verhouding van ongeveer 1:2 voor weefsel en fixatievloeistof is aangewezen', 'Juist volgens de les.'],
    ['Formaldehyde crosslinkt eiwitten', 'Juist.'],
  ], 'Enzymhistochemie kan juist alleen op vriescoupes.', { klassieker: true, aangevuld: true }),
  q('ihc-cytoplasma', 'jan2026a jan2026b', 1, 'k', 'hs1-immunohistochemie', 'Deze coupe is gekleurd met immunohistochemie (HRP/DAB). Wat is aangetoond?', 'Een cytoplasmatisch eiwit', [
    ['Een membraaneiwit', 'Dan zie je scherpe bruine celranden (honingraat).'],
    ['Een DNA-sequentie', 'DNA toon je met in situ hybridisatie.'],
    ['RNA in het cytoplasma', 'RNA toon je met in situ hybridisatie.'],
  ], 'Het cytoplasma kleurt bruin, de kernen zijn uitgespaard.', { klassieker: true, foto: { prep: 'H1_091_3' } }),
  q('ihc-kern', 'jan2026c jan2026d jan2025b', 1, 'k', 'hs1-immunohistochemie', 'Deze coupe is gekleurd met immunohistochemie (HRP/DAB). Wat is aangetoond?', 'Een nucleair eiwit', [
    ['Een membraaneiwit', 'Dan zie je bruine celranden, niet bruine kernen.'],
    ['DNA in de kern', 'IHC toont eiwitten; DNA vraagt in situ hybridisatie.'],
    ['RNA in de kern', 'RNA vraagt in situ hybridisatie.'],
  ], 'Puntvormige bruine kernen = nucleair eiwit (bv. Ki-67, p63).', { klassieker: true, foto: { prep: 'H1_091_1' } }),
  q('myeline-foto', 'jan2026c jan2026d', 9, 's', 'hs9-perifeer-zenuwstelsel', 'Wat zijn de aangeduide donkerblauwe ringen?', 'Myelineschede', [
    ['Perineurium', 'Dat ligt rond een hele zenuwbundel.'],
    ['Lichaampjes van Nissl', 'Die liggen in cellichamen van neuronen.'],
    ['Knoop van Ranvier', 'Een insnoering die je op een overlangse doorsnede ziet.'],
  ], 'Met toluïdineblauw kleurt de myeline: dwars zie je ringen rond de axonen.', { klassieker: true, foto: { prep: 'H9_050_1a', structuur: 'myeline' } }),
  q('wit-xyleen', 'jan2026c jan2026d', 1, 'k', 'hs1-paraffinecoupes', 'Waarom is de binnenkant van deze cellen wit op H&E?', 'De lipiden zijn opgelost door xyleen tijdens de verwerking', [
    ['De lipiden zijn opgelost door eosine', 'Eosine is een kleurstof; ze lost geen vet op.'],
    ['De cellen bevatten mucigeen dat niet aankleurt', 'Deze grote ronde cellen met platte perifere kern zijn vetcellen.'],
    ['De cellen waren in leven leeg', 'Het is een artefact van de verwerking.'],
  ], 'Bij klaring en deparaffinering lossen alcohol en xyleen het vet op.', { klassieker: true, foto: { prep: 'H6_046_1' } }),
  q('territoriaal', 'jan2026c jan2026d', 6, 's', KRAAK, 'Welke structuur is aangeduid?', 'Territoriale matrix', [
    ['Interterritoriale matrix', 'Die ligt verder van de cellen, tussen de isogene groepen.'],
    ['Perichondrium', 'Dat ligt aan de buitenrand van het kraakbeen.'],
    ['Chondroplast', 'Dat is het hokje waarin de cel zelf ligt.'],
  ], 'De donkere, jongste matrix vlak rond een isogene groep.', { klassieker: true, foto: { prep: 'H6_066_1', structuur: 'territoriale-matrix' } }),
  q('skelet-overlangs', 'jan2026c jan2026d', 8, 'h', 'hs8-skeletspiervezel-dwarsstreping', 'Wat zie je op deze foto?', 'Overlangse doorsnede van skeletspierweefsel', [
    ['Dwarse doorsnede van skeletspierweefsel', 'Dwars zie je veelhoekige vlakken, geen lange vezels met streping.'],
    ['Overlangse doorsnede van hartspierweefsel', 'Hartspier is vertakt met centrale kernen en intercalaire schijven.'],
    ['Overlangse doorsnede van glad spierweefsel', 'Glad spierweefsel heeft geen dwarsstreping.'],
  ], 'Lange niet-vertakte vezels, dwarsstreping en vele perifere kernen.', { klassieker: true, foto: { prep: 'H8_011_1' } }),
  q('muceus-foto', 'jan2026c jan2026d jan2026b', 5, 'h', KLIER, 'Welk weefsel is dit?', 'Muceuze klier', [
    ['Endocriene klier', 'Hier zie je acini met een afvoergang: exocrien.'],
    ['Bruin vetweefsel', 'Bruine vetcellen hebben ronde kernen midden in de cel en veel capillairen.'],
    ['Holocriene (talg)klier', 'Talgcellen gaan kapot en vullen een klier zonder echte acini met lumen.'],
  ], 'Helder cytoplasma met platte kernen aan de basis.', { klassieker: true, foto: { prep: 'H5_017_1' } }),
  q('fibroblast-secreet', 'jan2026c jan2026d', 6, 's', 'hs6-cellen-fibroblast-fibrocyt-myofibroblast', 'Wat produceert de aangeduide cel in dit dens bindweefsel?', 'Collageen type I', [
    ['Actine en myosine als secretieproduct', 'Dat zijn intracellulaire contractiele eiwitten.'],
    ['Mucus', 'Mucus komt van muceuze kliercellen.'],
    ['Calcitonine', 'Een hormoon van de schildklier.'],
  ], 'De aangeduide kern is van een fibroblast: vezels (vooral collageen I) en grondsubstantie.', { klassieker: true, foto: { prep: 'H6_034_1', structuur: 'fibroblast' } }),
  q('havers-foto', 'jan2026c jan2026d', 7, 's', 'hs7-schikking-diafyse', 'Welke structuur is aangeduid?', 'Kanaal van Havers', [
    ['Kanaal van Volkmann', 'Dat loopt dwars en is niet door concentrische lamellen omgeven.'],
    ['Osteoplast', 'Dat is het kleine hokje van een osteocyt.'],
    ['Canaliculus', 'Canaliculi zijn de haarfijne kanaaltjes.'],
  ], 'Het centrale kanaal van een osteon.', { klassieker: true, foto: { prep: 'H7_030_2', structuur: 'havers' } }),
  q('intercalair', 'jan2026c jan2026d', 8, 't', SPIER, 'Bij welk spierweefsel komen GEEN intercalaire schijven voor?', 'Glad en skeletspierweefsel', [
    ['Glad en hartspierweefsel', 'Hartspier heeft ze juist wel.'],
    ['Enkel glad spierweefsel', 'Ook skeletspier heeft er geen.'],
    ['Enkel skeletspierweefsel', 'Ook glad spierweefsel heeft er geen.'],
  ], 'Intercalaire schijven zijn uniek voor hartspierweefsel.', { klassieker: true }),
  q('inkten', 'jan2026c jan2026d', 1, 'k', FIX, 'Een chirurg doet een excisiebiopsie. Wat doet de patholoog om te weten of de tumor volledig weg is?', 'De snedevlakken inkten vóór het weefsel wordt versneden', [
    ['Enkel macroscopisch onderzoek doen', 'De randen moeten microscopisch beoordeeld worden.'],
    ['Eerst versnijden en dan inkten', 'Dan kan je de oorspronkelijke snederand niet meer herkennen.'],
    ['Niets: na de operatie kan dit niet meer', 'Juist dankzij de inkt kan dat wel.'],
  ], 'De inkt blijft tot in de coupe zichtbaar; reikt de tumor tot aan de inkt, dan zijn de randen positief.', { klassieker: true }),
  q('osteoid', 'jan2026c jan2026d', 7, 't', BOT, 'Welke stelling klopt NIET?', 'Osteoïd is gemineraliseerd osseïne', [
    ['Enchondrale beenvorming zorgt voor de lengtegroei van lange beenderen', 'Juist.'],
    ['Bij endostale beenvorming wordt fibreus bot door lamellair bot vervangen', 'Juist.'],
    ['Periostale beenvorming zorgt voor de diktegroei', 'Juist.'],
  ], 'Het is omgekeerd: osteoïd calcificeert tot osseïne.', { klassieker: true }),
  q('trachea', 'jan2026c jan2026d', 4, 't', EPI, 'Waar vind je pseudomeerlagig epitheel met trilharen en slijmbekercellen?', 'In de luchtpijp', [
    ['Aan de binnenzijde van een bloedvat', 'Daar ligt endotheel (eenlagig plaveisel).'],
    ['In het slijmvlies van de dunne darm', 'Eenlagig cilindrisch met microvilli.'],
    ['In de urineblaas', 'Daar ligt overgangsepitheel.'],
  ], 'Het respiratoir epitheel.', { klassieker: true }),
  q('grondsubstantie', 'jan2026c', 6, 't', 'hs6-extracellulaire-matrix', 'Welke stelling klopt NIET?', 'Bindweefselcellen zijn het belangrijkste bestanddeel van de grondsubstantie van dens bindweefsel', [
    ['Proteoglycanen bestaan voor het grootste deel uit suikerketens', 'Juist (GAG’s op een centraal eiwit).'],
    ['Dens bindweefsel heeft dikke vezelbundels en weinig cellen', 'Juist.'],
    ['De grondsubstantie is amorf en kleurloos', 'Juist.'],
  ], 'De grondsubstantie is de extracellulaire gel: cellen maken er geen deel van uit.', { aangevuld: true }),
  q('juncties-vier', 'jan2026c jan2026d', 3, 't', JUNC, 'Welke stellingen zijn juist?', 'Enkel stelling 4', [
    ['Enkel stelling 1', 'Zonula adhaerens hecht op actine, niet op intermediaire filamenten.'],
    ['Stellingen 1 en 3', 'Beide zijn fout.'],
    ['Stellingen 2 en 4', 'Stelling 2 is fout: een desmosoom hecht op intermediaire filamenten.'],
  ], '1 en 2 zijn omgewisseld, tight junctions sluiten juist af, en het connexon is het basiseiwit van de gap junction.', {
    klassieker: true, vast: true,
    sub: '1. De zonula adhaerens is verbonden met intermediaire filamenten.\n2. De macula adhaerens is verbonden met actinefilamenten.\n3. Tight junctions laten ionen tussen de cellen door.\n4. Het connexon is het basiseiwit van een gap junction.',
  }),
  q('proteoglycaan-juist', 'jan2026c', 6, 't', 'hs6-extracellulaire-matrix', 'Welke stelling is juist?', 'Het grootste deel van een proteoglycaan bestaat uit suikerketens', [
    ['Warmteproductie door vetzuuroxidatie is een functie van wit vet', 'Dat is bruin vet.'],
    ['Reticulaire vezels bestaan uit collageen type IV', 'Type III.'],
    ['Kraakbeen is sterk doorbloed', 'Kraakbeen heeft geen bloedvaten.'],
  ], 'Proteoglycanen zijn gesulfateerde GAG’s op een centraal eiwit.', { aangevuld: true }),
  q('astrocyt-csv', 'jan2026c jan2026d', 9, 't', GLIA, 'Welke stelling is FOUT?', 'Astrocyten produceren het cerebrospinaal vocht', [
    ['Ependymcellen bekleden de ventrikels', 'Juist.'],
    ['Microglia zijn de kleinste gliacellen', 'Juist.'],
    ['Eén Schwanncel myeliniseert één axon', 'Juist.'],
  ], 'Het cerebrospinaal vocht wordt door de choroïdplexuscellen gemaakt.', { klassieker: true, aangevuld: true }),
  q('purkinje-cortex', 'jan2026c jan2026d', 9, 't', 'hs9-centraal-zenuwstelsel', 'Welke stelling is FOUT?', 'Purkinjecellen zijn multipolaire neuronen van de cerebrale cortex', [
    ['De intraperiodische lijn ontstaat door versmelting van de buitenste membraanlagen', 'Juist.'],
    ['Ependymcellen bekleden de ventrikels', 'Juist.'],
    ['Microglia zijn de kleinste gliacellen', 'Juist.'],
  ], 'Purkinjecellen liggen in het cerebellum; in de cerebrale cortex zijn de piramidale cellen typisch.', { klassieker: true }),
  q('integrine', 'jan2026c jan2026d', 3, 't', 'hs3-cel-matrixinteractie-integrinen', 'Welk eiwit is het belangrijkst voor de verbinding tussen extracellulaire matrix en celmembraan?', 'Integrinen', [
    ['Cadherinen', 'Vooral cel-celverbindingen.'],
    ['Selectinen', 'Cel-celinteracties.'],
    ['Immunoglobulinen', 'Cel-celadhesie.'],
  ], 'Integrinen zijn transmembranair en koppelen de matrix aan het cytoskelet.', { klassieker: true }),
  q('plaveisel-geel', 'jan2026c jan2026d', 4, 'h', EPI, 'Welk epitheel is dit?', 'Meerlagig plaveiselepitheel (niet-verhoornd)', [
    ['Meerlagig cilindrisch epitheel', 'De bovenste cellen zijn plat, niet cilindrisch.'],
    ['Eenlagig kubisch epitheel', 'Hier liggen vele lagen.'],
    ['Eenlagig plaveiselepitheel', 'Hier liggen vele lagen.'],
  ], 'De bovenste laag bepaalt de naam: afgeplat, zonder hoornlaag. Op het examen was de foto geliger.', { klassieker: true, foto: { prep: 'H4_040_1' } }),
  q('zilver-reticuline', 'jan2026b', 6, 'h', 'hs6-vezels', 'Wat toont deze zilverkleuring?', 'Reticulaire vezels (reticuline)', [
    ['Dens niet-geordend bindweefsel', 'Dat zijn dikke collageenbundels.'],
    ['Bruin vetweefsel', 'Dat heeft schuimige cellen met kleine vetdruppels.'],
    ['Wit vetweefsel', 'Dat toont grote lege cellen.'],
  ], 'Fijn zwart netwerk: collageen III is argyrofiel.', { klassieker: true, foto: { prep: 'H6_019_1' } }),
  q('hart-foto', 'jan2026b', 8, 'h', SPIER, 'Wat zie je op dit preparaat?', 'Hartspierweefsel', [
    ['Glad spierweefsel', 'Geen dwarsstreping bij glad spierweefsel.'],
    ['Skeletspierweefsel', 'Skeletspier vertakt niet en heeft perifere kernen.'],
    ['Glad en skeletspierweefsel samen', 'Er is maar één type: vertakte, gestreepte vezels met centrale kernen.'],
  ], 'Vertakking, dwarsstreping, centrale kernen en intercalaire schijven.', { klassieker: true, foto: { prep: 'H8_031_1' } }),
  q('meerlagig-kubisch', 'jan2026b', 4, 'h', EPI, 'Welk weefsel is dit?', 'Meerlagig kubisch epitheel', [
    ['Meerlagig plaveiselepitheel', 'De cellen aan het lumen zijn niet afgeplat.'],
    ['Muceus klierweefsel', 'Geen heldere cellen met platte basale kernen.'],
    ['Eenlagig cilindrisch epitheel', 'Er liggen twee lagen kubische cellen.'],
  ], 'Twee lagen kubische cellen: typisch de afvoergang van een zweetklier.', { foto: { prep: 'H4_038_1' }, teControleren: 'Antwoord volgens de discussie in de reconstructie; de examenfoto is niet beschikbaar.' }),

  // ================= januari 2025 =================
  q('junctie-em', 'jan2025a', 3, 'h', JUNC, 'Welke junctie zie je op dit elektronenmicroscopisch beeld?', 'Zonula occludens (tight junction)', [
    ['Macula adhaerens (desmosoom)', 'Een desmosoom heeft dikke donkere platen met filamenten.'],
    ['Nexus (gap junction)', 'Daar blijven de membranen door kanaaltjes gescheiden.'],
    ['Zonula adhaerens', 'Daar blijft een ruimte van ±20 nm tussen de membranen.'],
  ], 'De membranen raken elkaar volledig.', { foto: { prep: 'H3_018_1' }, teControleren: 'De examenfoto is niet bewaard; het antwoord volgt de discussie in de reconstructie.' }),
  q('urotheel-foto', 'jan2025b', 4, 'h', EPI, 'Welk epitheel is hier afgebeeld?', 'Overgangsepitheel (transitioneel)', [
    ['Pseudomeerlagig epitheel', 'Daar raken alle cellen de basale membraan en zie je meestal trilharen.'],
    ['Meerlagig plaveiselepitheel', 'Daar zijn de bovenste cellen plat, niet bol.'],
    ['Eenlagig cilindrisch epitheel', 'Hier liggen duidelijk meerdere lagen.'],
  ], 'Bolle parapluucellen aan het oppervlak.', { klassieker: true, foto: { prep: 'H4_039_1' }, teControleren: 'Antwoord afgeleid: de reconstructie vermeldt het niet.' }),
  q('pseudo-combi', 'jan2025b', 4, 'h', EPI, 'Welke combinatie is op deze foto te zien?', 'Pseudomeerlagig epitheel met slijmbekercellen, op bindweefsel', [
    ['Overgangsepitheel met eenlagig plaveiselepitheel', 'Er zijn geen parapluucellen.'],
    ['Eenlagig kubisch epitheel met slijmbekercellen', 'De cellen zijn hoog en de kernen liggen op verschillende hoogtes.'],
    ['Niet-verhoornd meerlagig plaveiselepitheel', 'De bovenste cellen zijn cilindrisch met trilharen.'],
  ], 'Kernen op verschillende hoogtes, trilharen en slijmbekercellen.', { klassieker: true, foto: { prep: 'H4_033_1' }, aangevuld: true }),
  q('wit-vet-foto', 'jan2025b', 6, 'h', 'hs6-vetweefsel', 'Welk weefsel is dit?', 'Wit vetweefsel', [
    ['Bruin vetweefsel', 'Bruine vetcellen hebben veel kleine druppels.'],
    ['Dens geordend bindweefsel', 'Dat zijn parallelle collageenbundels.'],
    ['Reticulair bindweefsel', 'Dat zie je als fijn netwerk met zilverkleuring.'],
  ], 'Grote "lege" cellen met platte perifere kern.', { foto: { prep: 'H6_047_1' } }),
  q('endomysium', 'jan2025b', 8, 's', 'hs8-skeletspierweefsel-bouw-spier', 'Welke laag omringt de individuele spiervezels?', 'Endomysium', [
    ['Endoneurium', 'Dat ligt rond zenuwvezels.'],
    ['Perimysium', 'Dat ligt rond een bundel vezels.'],
    ['Periost', 'Dat bedekt bot.'],
  ], 'Endo = binnenin: rond elke vezel.', { klassieker: true, foto: { prep: 'H8_008_1', structuur: 'endomysium' } }),
  q('ganglioncel', 'jan2025b', 9, 's', 'hs9-perifeer-zenuwstelsel', 'Welke cel is aangeduid?', 'Ganglioncel', [
    ['Gliacel', 'Gliacellen zijn veel kleiner.'],
    ['Ependymcel', 'Die bekleedt ventrikels.'],
    ['Satellietcel', 'Dat zijn de kleine cellen in het kransje errond.'],
  ], 'Groot cellichaam met ronde kern en nucleolus, omringd door satellietcellen.', { foto: { prep: 'H9_052_1', structuur: 'ganglioncel' }, teControleren: 'De examenfoto is niet bewaard.' }),
  q('connexine', 'jan2025b', 3, 't', JUNC, 'In welke structuur vind je connexine?', 'Nexus (gap junction)', [
    ['Tight junction', 'Die bevat strengen van andere integrale membraaneiwitten.'],
    ['Microvilli', 'Die bevatten actine.'],
    ['Desmosomen', 'Die bevatten desmocolline en desmogleïne.'],
  ], 'Zes connexinen vormen een connexon.', { klassieker: true }),
  q('niet-plaveisel', 'jan2025b oud', 4, 't', EPI, 'Welke structuur is NIET bekleed met eenlagig plaveiselepitheel?', 'Een sereuze acinus', [
    ['Longalveoli', 'Wel eenlagig plaveisel.'],
    ['Een kleine arterie', 'Endotheel.'],
    ['Een lymfevat', 'Endotheel.'],
  ], 'Een acinus bestaat uit (piramidale) kliercellen.', { klassieker: true }),
  q('incisie', 'jan2025b', 1, 'k', 'hs1-technieken-voor-lichtmicroscopie-weefsel', 'Welke uitspraak over biopsies is juist?', 'Een incisiebiopsie is diagnostisch', [
    ['Een incisiebiopsie is therapeutisch', 'Er blijft letsel achter.'],
    ['Een incisiebiopsie is breder dan een excisie', 'Ze neemt maar een deel van het letsel.'],
    ['Alle bovenstaande zijn juist', 'De andere twee zijn fout.'],
  ], 'Excisie = volledig letsel (ook behandeling); incisie = enkel een stukje.', { klassieker: true }),
  q('schwann', 'jan2025b oud', 9, 't', 'hs9-macroglia-perifeer-zenuwstelsel', 'Welke cel maakt myeline in het perifeer zenuwstelsel?', 'Schwanncel', [
    ['Oligodendrocyt', 'Die doet dat in het centraal zenuwstelsel.'],
    ['Astrocyt', 'Maakt geen myeline.'],
    ['Satellietcel', 'Omkapselt ganglioncellen.'],
  ], 'Schwann = perifeer, oligodendrocyt = centraal.', { klassieker: true }),
  q('bhb', 'jan2025b', 9, 't', GLIA, 'Welke cellen dragen bij tot de bloed-hersenbarrière?', 'Astrocyten', [
    ['Oligodendrocyten', 'Die vormen myeline.'],
    ['Microglia', 'De macrofagen van het CZS.'],
    ['Ependymcellen', 'Die bekleden ventrikels.'],
  ], 'Met tight junctions van het endotheel en een dikke basale membraan.', { klassieker: true }),
  q('hartschade', 'jan2025b', 8, 't', SPIER, 'Beschadigde hartspiercellen worden vervangen door …', 'bindweefsel (litteken)', [
    ['nieuwe hartspiercellen', 'Hartspier regenereert niet.'],
    ['nieuwe gladde spiercellen', 'Er is geen omvorming tot glad spierweefsel.'],
    ['myoepitheelcellen', 'Die horen bij klieren.'],
  ], 'Geen satellietcellen, dus geen regeneratie.', { klassieker: true }),
  q('reticuline-type3', 'jan2025b', 6, 't', 'hs6-vezels', 'Welke stelling klopt?', 'Reticulaire vezels bestaan uit een bijzonder collageen: type III', [
    ['Elastische vezels bestaan uit collageen type IV', 'Elastische vezels bestaan uit elastine.'],
    ['Cellen zijn het hoofdbestanddeel van dens collageneus bindweefsel', 'Het zijn de vezels.'],
    ['Collageen type II is het hoofdtype van de huid', 'De huid heeft vooral type I.'],
  ], 'Reticuline = collageen III.', { aangevuld: true }),
  q('canaliculi', 'jan2025b', 7, 't', 'hs7-schikking-diafyse', 'Welke stelling is FOUT?', 'De canaliculi dienen als verblijfplaats voor de cellichamen van de osteocyten', [
    ['Fibreus en lamellair bot zijn histologische types', 'Juist.'],
    ['Compact en spongieus bot zijn macroscopische configuraties', 'Juist.'],
    ['Kanalen van Volkmann brengen bloedvaten naar de kanalen van Havers', 'Juist.'],
  ], 'Het cellichaam ligt in de osteoplast; in de canaliculi liggen de uitlopers.', { klassieker: true }),
  q('hemidesmosoom', 'jan2025b', 3, 't', JUNC, 'Waarmee zitten epitheelcellen vast aan de basale membraan?', 'Hemidesmosomen', [
    ['Nexus', 'Communicatie tussen cellen.'],
    ['Tight junctions', 'Afsluiting tussen cellen.'],
    ['Zonula occludens', 'Zelfde als tight junction.'],
  ], 'Een hemidesmosoom is een cel-matrixverbinding.', { klassieker: true }),
  q('hormonen-endocrien', 'jan2025b', 5, 't', 'hs5-endocriene-klieren', 'Hormonen zijn de secretieproducten van welke klieren?', 'Endocriene klieren', [
    ['Merocriene klieren', 'Dat is een manier van exocriene secretie.'],
    ['Apocriene klieren', 'Manier van secretie met verlies van apicaal cytoplasma.'],
    ['Holocriene klieren', 'De hele cel gaat verloren.'],
  ], 'Endocrien = afgifte aan het inwendig milieu en het bloed.', { klassieker: true }),

  // ================= januari 2024 =================
  q('junctie-if', 'jan2024', 3, 't', JUNC, 'Welke junctie is met intermediaire filamenten verbonden?', 'Macula adhaerens (desmosoom)', [
    ['Tight junction', 'Geen intermediaire filamenten.'],
    ['Gap junction', 'Dat zijn kanaaltjes voor communicatie.'],
    ['Zonula adhaerens', 'Die is met actine verbonden.'],
  ], 'Desmosoom ↔ intermediaire filamenten (tonofilamenten).', { klassieker: true }),
  q('losmazig-foto', 'jan2024', 6, 'h', 'hs6-gewone-bindweefsels', 'Welk weefsel is dit?', 'Losmazig bindweefsel', [
    ['Dens geordend bindweefsel', 'Daar liggen dikke parallelle bundels.'],
    ['Dens niet-geordend bindweefsel', 'Daar liggen dikke bundels dicht opeen.'],
    ['Reticulair bindweefsel', 'Zichtbaar als netwerk met zilverkleuring.'],
  ], 'Veel "wit", dunne vezels ver uit elkaar en bloedvaatjes.', { foto: { prep: 'H6_029_1' } }),
  q('niet-verhoornd-beschrijving', 'jan2024', 4, 't', EPI, 'Een epitheel heeft een basale laag kubische cellen en bovenaan afgeplatte cellen die nog een kern hebben. Welk epitheel is dit?', 'Meerlagig niet-verhoornd plaveiselepitheel', [
    ['Overgangsepitheel', 'Daar zijn de oppervlakkige cellen bol.'],
    ['Meerlagig verhoornd plaveiselepitheel', 'Dan ligt bovenaan een kernloze hoornlaag.'],
    ['Eenlagig epitheel', 'Er zijn meerdere lagen.'],
  ], 'Kernen tot bovenaan = niet verhoornd.', { klassieker: true }),
  q('metaplasie-foto', 'jan2024 oud', 4, 'h', 'hs4-regeneratie-metaplasie', 'Door een veranderde omstandigheid is hier het ene epitheel door een ander vervangen. Hoe heet dit?', 'Metaplasie', [
    ['Artefact', 'Dit is geen gevolg van de verwerking.'],
    ['Regeneratie', 'Dan zou hetzelfde epitheeltype terugkomen.'],
    ['Carcinoma in situ', 'Beide epithelen zijn op zich normaal.'],
  ], 'Barrett-slokdarm: plaveisel → cilindrisch door reflux.', { klassieker: true, foto: { prep: 'H4_044_1' } }),
  q('skelet-fout', 'jan2024', 8, 't', SPIER, 'Wat is FOUT over skeletspierweefsel?', 'Het heeft intercalaire schijven', [
    ['Beschadigde vezels kunnen (beperkt) regenereren', 'Juist: via satellietcellen.'],
    ['De vezels hebben vele kernen aan de rand', 'Juist.'],
    ['Het is dwarsgestreept', 'Juist.'],
  ], 'Intercalaire schijven zijn typisch voor hartspier.', { klassieker: true, foto: { prep: 'H8_007_1' } }),
  q('sereus-foto', 'jan2024', 5, 'h', KLIER, 'Welk weefsel is dit?', 'Sereuze klier', [
    ['Muceuze klier', 'Daar is het cytoplasma helder en zijn de kernen plat.'],
    ['Bruin vetweefsel', 'Daar zie je veel kleine lege druppels.'],
    ['Losmazig bindweefsel', 'Dat bestaat vooral uit matrix en vezels.'],
  ], 'Donkere (basofiele) piramidale cellen met ronde kernen in acini.', { foto: { prep: 'H5_016_1' } }),
  q('perichondrium-foto', 'jan2024 oud', 6, 's', KRAAK, 'Welke laag is aangeduid?', 'Perichondrium', [
    ['Periost', 'Periost bedekt bot; hier ligt kraakbeen.'],
    ['Laag reservekraakbeen', 'Dat is een zone van de groeischijf.'],
    ['Kanaal van Havers', 'Dat zit in bot.'],
  ], 'Bindweefsellaag tegen het hyaliene kraakbeen.', { klassieker: true, foto: { prep: 'H6_062_1', structuur: 'perichondrium' } }),
  q('osteoclast-foto', 'jan2024', 7, 's', BOT, 'Welke cel is aangeduid?', 'Osteoclast', [
    ['Osteoblast', 'Kleine kubische cellen in een rij.'],
    ['Osteocyt', 'Ingemuurd in de matrix.'],
    ['Osteoplast', 'Dat is een holte, geen cel.'],
  ], 'Zeer grote, meerkernige cel tegen het bot.', { klassieker: true, foto: { prep: 'H7_015_1', structuur: 'osteoclast' } }),
  q('neuron-foto', 'jan2024', 9, 's', 'hs9-neuronen', 'Welke cel is aangeduid?', 'Neuron', [
    ['Gliacel', 'Veel kleiner, vaak enkel een kerntje.'],
    ['Macrofaag', 'Herken je niet aan een piramidevorm.'],
    ['Ganglioncel', 'Die heeft een rond cellichaam met satellietcellen en ligt in een ganglion.'],
  ], 'Groot piramidevormig cellichaam: neuron in de cortex.', { foto: { prep: 'H9_038_1', structuur: 'piramidale-cel' } }),
  q('paraffine-fout', 'jan2024', 1, 'k', 'hs1-paraffinecoupes', 'Wat is FOUT over paraffinecoupes?', 'Moleculair onderzoek lukt er beter op dan op vriesmateriaal', [
    ['Ze hebben een betere morfologie dan vriescoupes', 'Juist.'],
    ['Immunohistochemie is erop mogelijk', 'Juist.'],
    ['Ze kunnen op kamertemperatuur bewaard worden', 'Juist.'],
  ], 'DNA fragmenteert en RNA degradeert in FFPE.', { klassieker: true, aangevuld: true }),
  q('vergroting', 'jan2024 oud', 1, 'k', 'hs1-lichtmicroscoop', 'Wat is de totale vergroting van een lichtmicroscoop?', 'Het product van de vergroting van objectief en oculair', [
    ['De vergroting van het objectief alleen', 'Het oculair vergroot nog eens.'],
    ['De vergroting van het oculair alleen', 'Het objectief vergroot eerst.'],
    ['De som van de vergroting van objectief en oculair', 'Je vermenigvuldigt.'],
  ], 'Bv. 40 × 10 = 400.', { klassieker: true }),
  q('indeling-epitheel', 'jan2024', 4, 't', EPI, 'Waarop berust de indeling van epithelen?', 'Op de celvorm en het aantal cellagen', [
    ['Op de vorm en de grootte van de cellen', 'Grootte speelt geen rol.'],
    ['Op het aantal lagen en de grootte', 'Grootte speelt geen rol.'],
    ['Op het aantal lagen en de plaats in het lichaam', 'De plaats bepaalt de naam niet.'],
  ], 'Eenlagig/meerlagig en plaveisel/kubisch/cilindrisch.', { klassieker: true }),
  q('havers-periost', 'jan2024', 7, 't', 'hs7-periost-endost-beenmerg', 'Wat is FOUT?', 'De kanalen van Havers zijn bekleed met periost', [
    ['De basale membraan is PAS-positief', 'Juist.'],
    ['Periost bevat bloedvaten en zenuwen', 'Juist.'],
    ['Vezels van Sharpey hechten het periost aan het bot', 'Juist.'],
  ], 'Alle inwendige holten zijn bekleed met endost.', { klassieker: true, aangevuld: true }),
  q('spier-mitose', 'jan2024', 8, 't', 'hs8-embryogenese-regeneratie-groei', 'Wat is FOUT?', 'Gezonde skeletspiervezels delen zelf door mitose om te regenereren', [
    ['Een sarcomeer ligt tussen twee Z-schijven', 'Juist.'],
    ['Gladde spiercellen trekken langzamer maar langer samen', 'Juist.'],
    ['De H-schijf bevat enkel myosine', 'Juist.'],
  ], 'Regeneratie gebeurt vanuit satellietcellen.', { klassieker: true }),
  q('sereus-basaal', 'jan2024', 5, 't', KLIER, 'Wat is FOUT?', 'Sereuze kliercellen hebben basaal vooral secretievesikels', [
    ['Exocriene klieren secreteren naar een oppervlak of via een afvoergang', 'Juist.'],
    ['Sereuze cellen hebben een ronde kern', 'Juist.'],
    ['Sereuze cellen hebben veel RER', 'Juist.'],
  ], 'Basaal zitten kern en RER (basofiel); de secretiekorrels liggen apicaal.', { aangevuld: true }),
  q('microglia-fagocyt', 'jan2024 oud', 9, 't', 'hs9-microglia', 'Welke cel fagocyteert bij schade in het centraal zenuwstelsel?', 'Microgliacel', [
    ['Ependymcel', 'Bekleedt de ventrikels.'],
    ['Choroïdplexuscel', 'Maakt cerebrospinaal vocht.'],
    ['Schwanncel', 'Perifeer zenuwstelsel.'],
  ], 'Microglia zijn de macrofagen van het CZS.', { klassieker: true }),
  q('niet-gemyeliniseerd', 'jan2024 oud', 9, 't', 'hs9-macroglia-perifeer-zenuwstelsel', 'Welke cel steunt niet-gemyeliniseerde zenuwvezels in het perifeer zenuwstelsel?', 'Schwanncel', [
    ['Oligodendrocyt', 'Centraal zenuwstelsel.'],
    ['Astrocyt', 'Centraal zenuwstelsel.'],
    ['Geen enkele: ze liggen vrij', 'Ook ze liggen in plooien van Schwanncellen.'],
  ], 'Eén Schwanncel omhult meerdere neurieten.', { klassieker: true }),
  q('resolutie-lm', 'aug2024 oud', 1, 'k', 'hs1-lichtmicroscoop', 'Wat is de resolutie van een lichtmicroscoop?', 'Ongeveer 0,2 µm', [
    ['Ongeveer 0,2 nm', 'Dat is de elektronenmicroscoop.'],
    ['Ongeveer 0,1 mm', 'Dat is het blote oog.'],
    ['Ongeveer 20 µm', 'Dat is ongeveer de grootte van een cel.'],
  ], 'De grens wordt bepaald door de golflengte van het licht.', { klassieker: true, aangevuld: true }),

  // ================= oud curriculum (enkel binnen onze leerstof) =================
  q('oud-meissner', 'oud', 9, 't', 'hs9-perifeer-zenuwstelsel', 'Welke receptor registreert een lichte aanraking (bv. met een veertje)?', 'Lichaampje van Meissner', [
    ['Lichaampje van Vater-Pacini', 'Dat registreert druk.'],
    ['Niet-omkapseld zenuwuiteinde', 'Vooral pijn en temperatuur.'],
    ['Spierspoel', 'Meet de lengte van spieren.'],
  ], 'Meissner = tast.'),
  q('oud-kraakbeen-herstel', 'oud', 6, 't', KRAAK, 'Waarom herstelt kraakbeen slecht?', 'Het heeft geen bloedvaten', [
    ['Het is te sterk verkalkt', 'Gezond kraakbeen is niet verkalkt.'],
    ['Het bevat geen cellen', 'Het bevat chondrocyten.'],
    ['Het bevat geen water', 'Het is juist waterrijk.'],
  ], 'Voeding enkel via diffusie.', { aangevuld: true }),
  q('oud-centrale-kern', 'oud', 8, 't', 'hs8-glad-spierweefsel', 'Welke spiercellen hebben een centraal gelegen kern?', 'Hartspier- en gladde spiercellen', [
    ['Skeletspiercellen', 'Daar liggen de kernen perifeer.'],
    ['Enkel hartspiercellen', 'Ook gladde spiercellen.'],
    ['Skeletspier- en gladde spiercellen', 'Skeletspier heeft perifere kernen.'],
  ], 'Skeletspier = perifeer; hart en glad = centraal.', { klassieker: true }),
  q('oud-howship', 'oud', 7, 's', BOT, 'Hoe heet de uitholling in het bot waarin een osteoclast ligt?', 'Lacune van Howship', [
    ['Ruffled border', 'Dat is de geplooide membraan van de osteoclast zelf.'],
    ['Osteoplast', 'Het hokje van een osteocyt.'],
    ['Kanaal van Volkmann', 'Een bloedvatkanaal.'],
  ], 'De osteoclast maakt zelf deze uitholling.', { foto: { prep: 'H7_014_1', structuur: 'howship' } }),
  q('oud-talgklier', 'oud', 5, 'h', KLIER, 'Hoe secreteren de cellen van deze klier?', 'Holocrien', [
    ['Apocrien', 'Dan gaat enkel het apicale cytoplasma verloren.'],
    ['Merocrien', 'Dan verlaat enkel het product de cel via exocytose.'],
    ['Endocrien', 'Talg gaat naar het huidoppervlak: exocrien.'],
  ], 'Talgklier: de hele cel gaat kapot.', { foto: { prep: 'H5_024_2' }, klassieker: true }),
  q('oud-invriezen', 'oud', 1, 'k', 'hs1-vriescoupes', 'Wat is FOUT over het invriezen van weefsel?', 'De enzymen worden onomkeerbaar vernietigd', [
    ['Het is de snelste methode', 'Juist.'],
    ['Het wordt peroperatief gebruikt', 'Juist.'],
    ['Er is een cryostaat nodig om te snijden', 'Juist.'],
  ], 'Invriezen is reversibele fixatie: enzymactiviteit blijft bewaard.'),
  q('oud-integrine-geen', 'oud', 3, 't', 'hs3-cel-matrixinteractie-integrinen', 'Wat is GEEN functie van integrinen?', 'De eiwitten van de extracellulaire matrix afbreken', [
    ['De cel aan de matrix vasthechten', 'Wel een functie.'],
    ['Signalen overdragen tussen matrix en cel', 'Celadhesie is een dynamische communicatie.'],
    ['De matrix koppelen aan het cytoskelet', 'Wel een functie.'],
  ], 'Integrinen zijn adhesiemoleculen, geen enzymen.'),
  q('oud-bm-synoniem', 'oud', 3, 't', BM, 'Welke uitspraak is juist?', 'De basale membraan bestaat uit een basale lamina en een reticulaire lamina', [
    ['Basale membraan en basale lamina zijn synoniemen', 'De basale lamina is maar een deel ervan.'],
    ['De basale membraan bestaat uit een basale cellaag en een basale lamina', 'De cellaag hoort er niet bij.'],
    ['De lamina densa bevat vooral collageen type II', 'Type IV.'],
  ], 'Lamina lucida + densa = basale lamina; daaronder de reticulaire lamina.', { aangevuld: true }),
  q('oud-lamina-densa', 'oud', 3, 't', BM, 'Waaruit bestaat de lamina densa vooral?', 'Collageen type IV in een matrix van glycoproteïnen', [
    ['Collageen type II', 'Type II zit in kraakbeen.'],
    ['Elastine', 'Geen elastine in de lamina densa.'],
    ['Collageen type I', 'Type I zit in de reticulaire lamina en ander bindweefsel.'],
  ], 'Collageen IV vind je quasi enkel hier.'),
  q('oud-kraakbeen-vaten', 'oud', 6, 't', KRAAK, 'Langs welke weg bereiken bloedvaten de buurt van het kraakbeen?', 'Via het perichondrium', [
    ['Via de kanalen van Volkmann', 'Die zitten in bot.'],
    ['Via de lacunes', 'Daar liggen de chondrocyten.'],
    ['Via de kanalen van Havers', 'Die zitten in bot.'],
  ], 'Het perichondrium is vaatrijk; het kraakbeen zelf niet.', { klassieker: true }),
  q('oud-foetaal', 'oud', 6, 't', KRAAK, 'Waaruit bestaat het foetale skelet vooral?', 'Hyalien kraakbeen', [
    ['Elastisch kraakbeen', 'Dat zit in oorschelp en epiglottis.'],
    ['Fibreus kraakbeen', 'Tussenwervelschijf en meniscus.'],
    ['Lamellair bot', 'Lamellair bot ontstaat later.'],
  ], 'Het kraakbeenmodel wordt nadien enchondraal verbeend.', { klassieker: true }),
  q('oud-mesenchym', 'oud', 6, 't', 'hs6-functies-oorsprong', 'Welke cel is NIET afkomstig van een mesenchymcel?', 'Endocriene kliercel', [
    ['Fibroblast', 'Uit mesenchym.'],
    ['Osteoblast', 'Uit mesenchym.'],
    ['Gladde spiercel', 'Uit mesenchym.'],
  ], 'Kliercellen zijn van epitheliale oorsprong.'),
  q('oud-gliaal-litteken', 'oud', 9, 't', GLIA, 'Hoe herstelt beschadigd hersenweefsel?', 'Door een gliaal litteken gevormd door astrocyten', [
    ['Door een bindweefsellitteken van fibroblasten', 'Het CZS heeft geen bindweefsel buiten de vaten.'],
    ['Door deling van omliggende neuronen', 'Neuronen delen niet.'],
    ['Door satellietcellen', 'Die horen bij ganglia (en bij skeletspier, een ander celtype).'],
  ], 'Reactieve gliosis.', { klassieker: true }),
  q('oud-type1', 'oud', 8, 't', 'hs8-types-skeletspiervezels', 'Welk vezeltype overheerst vooral bij een duurinspanning zoals duizenden kilometers fietsen?', 'Type I (rode) vezels', [
    ['Type II (witte) vezels', 'Die zijn snel en krachtig maar vermoeibaar.'],
    ['Beide evenveel', 'Duurarbeid steunt vooral op oxidatieve vezels.'],
    ['Intrafusale vezels', 'Die zitten in spierspoelen.'],
  ], 'Veel mitochondriën en myoglobine: trage, aanhoudende contracties.'),
  q('oud-steroid', 'oud', 5, 't', 'hs5-endocriene-klieren', 'Wat is zeer talrijk in cellen die steroïdhormonen maken?', 'Glad endoplasmatisch reticulum', [
    ['Ruw endoplasmatisch reticulum', 'Dat hoort bij eiwitsecretie.'],
    ['Secretiekorrels met membraan', 'Steroïden worden niet opgeslagen.'],
    ['Lysosomen', 'Niet kenmerkend.'],
  ], 'Samen met veel mitochondriën en vetdruppels.', { klassieker: true }),
  q('oud-eosine', 'oud', 1, 'k', 'hs1-kleuren-coupes', 'Wat is waar voor eosine?', 'Een zure kleurstof die basische structuren roze kleurt', [
    ['Een zure kleurstof die basische structuren paars kleurt', 'Eosine kleurt roze.'],
    ['Een basische kleurstof die zure structuren roze kleurt', 'Eosine is zuur.'],
    ['Een basische kleurstof die zure structuren paars kleurt', 'Dat is hematoxyline.'],
  ], 'Tegengestelde ladingen trekken elkaar aan.', { klassieker: true }),
  q('oud-snijvlak', 'oud', 1, 'k', FIX, 'In een verslag staat: "de tumor reikt tot op 2 mm van het geïnkte snijvlak". Wat betekent dit?', 'De tumor is volledig verwijderd', [
    ['De tumor is niet volledig verwijderd en men moet breder snijden', 'Hij raakt de inkt niet: de rand is vrij.'],
    ['Het snijvlak is positief', 'Positief = de tumor reikt tot in de inkt.'],
    ['Men kan niets besluiten over de volledigheid', 'Daarvoor dient net het inkten.'],
  ], 'Vrije snederand: tussen tumor en inkt ligt normaal weefsel.'),
  q('oud-spierspoel', 'oud', 8, 'h', 'hs8-bezenuwing-skeletspier', 'Welke structuur ligt hier tussen de spiervezels?', 'Spierspoel', [
    ['Arteriool', 'Die heeft een gespierde wand en een lumen, geen kapsel met kleine spiervezels.'],
    ['Capillair', 'Veel kleiner: één endotheellaag.'],
    ['Perifere zenuw', 'Geen intrafusale spiervezels.'],
  ], 'Bindweefselkapsel rond intrafusale spiervezels.', { foto: { prep: 'H8_029_1', structuur: 'spierspoel' } }),
  q('oud-pacini', 'oud', 9, 'h', 'hs9-perifeer-zenuwstelsel', 'Welke receptor is dit en wat registreert hij?', 'Lichaampje van Vater-Pacini: druk', [
    ['Lichaampje van Meissner: tast', 'Meissner is klein en ligt vlak onder het epitheel.'],
    ['Spierspoel: lengte van de spier', 'Die bevat spiervezels in een kapsel.'],
    ['Vrij zenuwuiteinde: pijn', 'Dit is duidelijk omkapseld.'],
  ], '"Uienvormige" concentrische lamellen.', { foto: { prep: 'H9_054_3' } }),
  q('oud-tem', 'oud', 1, 'k', 'hs1-elektronenmicroscopie', 'Met welke techniek is dit beeld gemaakt?', 'Transmissie-elektronenmicroscopie (TEM)', [
    ['Scanning-elektronenmicroscopie (SEM)', 'SEM geeft een 3D-oppervlaktebeeld.'],
    ['Lichtmicroscopie', 'Deze details vallen onder de resolutie van de lichtmicroscoop.'],
    ['Fasecontrastmicroscopie', 'Dat is een lichtmicroscopische techniek.'],
  ], 'Zwart-wit doorsnede met zeer hoge resolutie.', { foto: { prep: 'H4_016_1' }, klassieker: true }),
  q('oud-sarcomeer', 'oud', 8, 's', 'hs8-skeletspiervezel-dwarsstreping', 'Welke bleke zone is aangeduid?', 'I-band', [
    ['A-band', 'De A-band is donker.'],
    ['M-streep', 'Dat is een donkere lijn in het midden van de A-band.'],
    ['Z-schijf', 'Een donkere lijn midden in de I-band.'],
  ], 'I = isotroop, bleek: enkel actine.', { foto: { prep: 'H8_016_1', structuur: 'i-band' } }),
  q('oud-cnb', 'oud', 1, 'k', 'hs1-technieken-voor-lichtmicroscopie-weefsel', 'Wat is NIET correct over een naaldbiopt (CNB)?', 'Immunohistochemie is er niet op mogelijk', [
    ['Het toont de globale architectuur minder goed dan een excisie', 'Juist: het zijn smalle cilindertjes.'],
    ['Het wordt gebruikt voor diep gelegen organen', 'Juist.'],
    ['Het levert weefselcilinders op', 'Juist.'],
  ], 'Een CNB wordt als weefsel verwerkt, dus IHC kan.', { aangevuld: true }),
  q('oud-witte-stof', 'oud', 9, 't', 'hs9-centraal-zenuwstelsel', 'Wat vind je zeker NIET in de witte stof?', 'Protoplasmatische astrocyten', [
    ['Gemyeliniseerde zenuwvezels', 'Die vormen het grootste deel.'],
    ['Oligodendrocyten', 'Ze maken er de myeline.'],
    ['Microglia', 'Ze zitten in grijze en witte stof.'],
  ], 'Protoplasmatisch = grijze stof; fibreus = witte stof.', { klassieker: true }),
  q('oud-elastisch-kb', 'oud', 6, 't', KRAAK, 'Waar vind je elastisch kraakbeen?', 'Oorschelp, epiglottis én buis van Eustachius', [
    ['Enkel in de oorschelp', 'Ook in epiglottis en buis van Eustachius.'],
    ['Tussenwervelschijf en meniscus', 'Dat is fibreus kraakbeen.'],
    ['Gewrichtsvlakken en trachea', 'Dat is hyalien kraakbeen.'],
  ], 'Alles wat je kan plooien rond oor en keel.', { klassieker: true, aangevuld: true }),
  q('oud-motor', 'oud', 8, 't', 'hs8-bezenuwing-skeletspier', 'Wat is NIET correct?', 'Eén motorische eenheid bevat vezels van verschillende types', [
    ['De A-band wordt niet korter bij contractie', 'Juist.'],
    ['Bij activatie trekken alle vezels van de eenheid samen', 'Juist.'],
    ['De kracht hangt af van het aantal en de omvang van de geactiveerde eenheden', 'Juist.'],
  ], 'Alle vezels in één eenheid zijn van hetzelfde type.', { klassieker: true }),
]
