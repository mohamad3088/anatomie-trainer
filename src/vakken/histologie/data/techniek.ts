// Praktijkcasussen over H1 (kaart "hs:gen:tech:<id>"). Telkens meerdere situaties met één vast antwoord.
export type TechniekCasus = {
  id: string
  titel: string
  sectie: string
  bron: string
  klassieker?: boolean
  vraag: string
  /** elk geval: situatie -> juist antwoord (+ korte reden) */
  gevallen: { situatie: string; juist: string; reden: string }[]
  /** alle mogelijke antwoorden; foute keuzes krijgen de uitleg van dat antwoord */
  keuzes: Record<string, string>
}

export const TECHNIEK: TechniekCasus[] = [
  {
    id: 'biopsie', titel: 'Welke staalname?', sectie: 'hs1-technieken-voor-lichtmicroscopie-weefsel', bron: 'H1 dia 38–46', klassieker: true,
    vraag: 'Welke techniek past het best bij deze situatie?',
    keuzes: {
      'Excisiebiopsie': 'Het volledige letsel wordt uitgesneden: diagnose én behandeling.',
      'Incisiebiopsie': 'Enkel een stukje van het letsel: zuiver diagnostisch.',
      'FNAC': 'Fijn naaldje, losse cellen uit een vrij oppervlakkig orgaan.',
      'Core needle biopt': 'Holle dikke naald, weefselcilinders uit diep gelegen organen.',
      'Punchbiopt': 'Rond mesje, huidcilindertje van enkele millimeter.',
      'Endoscopisch biopt': 'Tangetje via een camera in een hol orgaan.',
      'EBUS': 'Echosonde via de trachea, aanprikken van een mediastinaal letsel.',
    },
    gevallen: [
      { situatie: 'Een klein verdacht huidletsel wil men in één keer volledig wegnemen.', juist: 'Excisiebiopsie', reden: 'Het hele letsel verwijderen is diagnose en behandeling tegelijk.' },
      { situatie: 'Een zeer groot letsel moet eerst gediagnosticeerd worden; men neemt een smalle diepe strook, met wat normaal weefsel erbij.', juist: 'Incisiebiopsie', reden: 'Enkel een deel van het letsel: diagnostisch.' },
      { situatie: 'Een gezwollen schildklier: men wil snel cellen onderzoeken.', juist: 'FNAC', reden: 'Fine needle aspiration cytology is hiervoor het typische voorbeeld.' },
      { situatie: 'Er is een letsel in de lever en men wil het weefselverband kunnen beoordelen.', juist: 'Core needle biopt', reden: 'Diep orgaan en weefselverband nodig: een naaldbiopt met cilinders.' },
      { situatie: 'Een dermatoloog wil een stukje huid van 3–4 mm bij een huidziekte.', juist: 'Punchbiopt', reden: 'Rond mesje voor huid.' },
      { situatie: 'Tijdens een maagonderzoek ziet de arts een afwijkend stukje slijmvlies.', juist: 'Endoscopisch biopt', reden: 'Hol orgaan, via de camera.' },
      { situatie: 'Een vergrote klier in het mediastinum naast de trachea moet aangeprikt worden.', juist: 'EBUS', reden: 'Endobronchiale echografie met aspiratie.' },
    ],
  },
  {
    id: 'coupe', titel: 'Vries of paraffine?', sectie: 'hs1-vriescoupes', bron: 'H1 dia 66–71', klassieker: true,
    vraag: 'Welke verwerking kies je?',
    keuzes: {
      'Vriescoupe': 'Snel, enzymen en vet bewaard, maar matige morfologie en enkel kleine stukjes.',
      'Paraffinecoupe (FFPE)': 'Standaard: beste morfologie, bewaarbaar, maar traag.',
      'Cytologisch uitstrijkje': 'Losse cellen, geen weefselverband.',
      'Inbedding in epoxyhars voor TEM': 'Ultrastructuur, ultradunne coupes.',
    },
    gevallen: [
      { situatie: 'De chirurg wil tijdens de operatie weten of de lymfeklier aangetast is.', juist: 'Vriescoupe', reden: 'Binnen enkele minuten resultaat.' },
      { situatie: 'Bij een spierziekte wil men ATPase-activiteit aantonen.', juist: 'Vriescoupe', reden: 'Enzymhistochemie vraagt niet-gefixeerd weefsel.' },
      { situatie: 'Een darmresectie moet met optimale morfologie onderzocht worden; er is geen haast.', juist: 'Paraffinecoupe (FFPE)', reden: 'FFPE is de standaard voor routinediagnostiek.' },
      { situatie: 'Men wil de periodische lijnen van een myelineschede zien.', juist: 'Inbedding in epoxyhars voor TEM', reden: 'Enkel met de elektronenmicroscoop zichtbaar.' },
      { situatie: 'Men screent de baarmoederhals op voorstadia van kanker.', juist: 'Cytologisch uitstrijkje', reden: 'Met een cervixbrush worden losse cellen afgenomen.' },
    ],
  },
  {
    id: 'kleuring', titel: 'Welke kleuring?', sectie: 'hs1-kleuren-coupes', bron: 'H1 dia 72–79; H6 dia 18–23', klassieker: true,
    vraag: 'Welke kleuring of techniek gebruik je?',
    keuzes: {
      'H&E': 'Routinekleuring: kernen blauw, cytoplasma roze.',
      'PAS': 'Koolhydraten magenta: glycogeen, mucus, basale membraan.',
      'Trichroom van Masson': 'Collageen blauw/groen, spier en keratine rood.',
      'Zilverkleuring': 'Reticulaire vezels (en neurofibrillen) zwart.',
      'Orceïne of elastica': 'Elastische vezels donker.',
      'Toluïdineblauw': 'Kleurt de myeline in een perifere zenuw.',
      'Immunohistochemie': 'Specifieke eiwitten met antistoffen.',
      'In situ hybridisatie': 'Specifieke DNA- of RNA-sequenties met een probe.',
    },
    gevallen: [
      { situatie: 'Je wil glycogeen in levercellen of mucus in slijmbekercellen aantonen.', juist: 'PAS', reden: 'PAS toont koolhydraten.' },
      { situatie: 'Je wil collageen van glad spierweefsel onderscheiden.', juist: 'Trichroom van Masson', reden: 'Collageen blauw/groen, spier rood.' },
      { situatie: 'Je wil de reticulaire vezels in de lever zichtbaar maken.', juist: 'Zilverkleuring', reden: 'Reticuline is argyrofiel.' },
      { situatie: 'Je wil de elastische lamellen in de aortawand tonen.', juist: 'Orceïne of elastica', reden: 'Elastine kleurt donker met deze kleuringen.' },
      { situatie: 'Je wil weten of tumorcellen het eiwit Ki-67 maken.', juist: 'Immunohistochemie', reden: 'Eiwit aantonen = IHC.' },
      { situatie: 'Je wil weten of een gen in de tumorcellen geamplificeerd is.', juist: 'In situ hybridisatie', reden: 'DNA-sequenties = ISH (FISH/CISH).' },
      { situatie: 'Je wil de myelineschedes in een perifere zenuw goed zien.', juist: 'Toluïdineblauw', reden: 'Zo zie je myelineringen en knopen van Ranvier.' },
    ],
  },
  {
    id: 'probleem', titel: 'Wat liep er mis?', sectie: 'hs1-ontvangst-fixatie', bron: 'H1 dia 47–66, 95–97',
    vraag: 'Wat is de meest waarschijnlijke verklaring?',
    keuzes: {
      'Autolyse door te late of onvoldoende fixatie': 'Eigen enzymen breken het weefsel af.',
      'Vet opgelost door alcohol en xyleen': 'Lege vacuolen zijn een verwerkingsartefact.',
      'Krimping door dehydratatie': 'Lege randen rond cellen.',
      'Plooi in de coupe': 'Dubbelgevouwen coupe geeft een donkere strook.',
      'Snijrichting door een buisvormige structuur': '3D naar 2D: rond, ovaal of strook.',
    },
    gevallen: [
      { situatie: 'Een groot orgaan lag in een te kleine pot; het centrum is vervallen.', juist: 'Autolyse door te late of onvoldoende fixatie', reden: 'Formol dringt maar 1 mm per uur en er moet voldoende fixatief zijn.' },
      { situatie: 'In het onderhuidse weefsel zie je overal ronde "gaten".', juist: 'Vet opgelost door alcohol en xyleen', reden: 'Witte vetcellen zien er na routinebewerking leeg uit.' },
      { situatie: 'Eenzelfde klier toont op de coupe zowel rondjes als langwerpige stroken.', juist: 'Snijrichting door een buisvormige structuur', reden: 'Buizen worden onder verschillende hoeken geraakt.' },
      { situatie: 'Rond elke cel zit een smalle optisch lege ruimte en de cellen lijken verschrompeld.', juist: 'Krimping door dehydratatie', reden: 'Typisch krimpingsartefact.' },
      { situatie: 'Dwars over de coupe loopt een smalle, veel donkerdere strook.', juist: 'Plooi in de coupe', reden: 'Op die plaats is de coupe dubbel.' },
    ],
  },
]
