// "Wat als?"-netwerken en labopatronen van Biologie THK. De waarheid staat hier als data: elk gevolg (stijgt, daalt,
// blijft gelijk) is overgenomen uit de samenvatting, met de kop waar het staat. Geen afleiding langs paden: fysiologie
// zit vol terugkoppeling, dus elk gevolg dat een vraag kan worden, staat er uitdrukkelijk. Verzin hier niets bij.
import { sectieVan } from './bank'

export type Richting = 1 | -1 | 0
/** [hoofdstuk, exacte kop (### of ####) uit de samenvatting] */
export type Bron = [string, string]
export type Gevolg = { k: string; r: Richting; waarom: string; /** compensatie of later effect */ later?: boolean }
export type Ingreep = { id: string; naam: string; situatie: string; bron: Bron; tand?: boolean; gevolgen: Gevolg[] }
export type Netwerk = { id: string; titel: string; uitleg: string; hoofdstuk: string; knopen: Record<string, { naam: string; bron: Bron }>; ingrepen: Ingreep[] }

export const PIJL: Record<Richting, string> = { 1: '↑', [-1]: '↓', 0: '=' }
export const WERKWOORD: Record<Richting, string> = { 1: 'stijgt', [-1]: 'daalt', 0: 'blijft gelijk' }

const H4 = (kop: string): Bron => ['BT4', kop]
const H6 = (kop: string): Bron => ['BT6', kop]
const H7 = (kop: string): Bron => ['BT7', kop]
const H8 = (kop: string): Bron => ['BT8', kop]
const H9 = (kop: string): Bron => ['BT9', kop]
const H10 = (kop: string): Bron => ['BT10', kop]
const H11 = (kop: string): Bron => ['BT11', kop]

const KANALEN = H4('Wat als je kanalen blokkeert of openhoudt?')
const AP = H4('Hoe ontstaat hij?')
const NT = H4('Neurotransmitters')
const SYNAPS = H4('Hoe werkt een chemische synaps?')
const VERSLAVING = H4('4.9 Habituatie en verslaving')
const FEEDBACK = H6('Negatieve feedback in het getrapte systeem')
const STRESS = H6('De stressrespons: twee fasen')
const PANCREAS = H6('De pancreas: een direct endocrien systeem')
const ADH = H7('ADH: water vasthouden')
const RAAS = H7('Aldosteron en het RAAS: zout én water vasthouden')
const ANH = H7('ANH: zout en water lozen')
const HENLE = H7('De lus van Henle: een concentratiegradiënt opbouwen')
const BDF = H9('De bloeddrukformule')
const BDR = H9('Regeling van de bloeddruk')
const PH = H8('Hypo- en hyperventilatie en de pH')
const REGELING = H8('Regeling: CO₂ (de pH) stuurt de ademhaling')
const BOHR = H8('De Bohr-verschuiving')
const CO2 = H8('8.6 Transport van CO₂')
const GAL = H11('De lever en de galblaas')
const DUNNE = H11('11.5 De dunne darm en de geassocieerde klieren')
const REGULATIE = H11('11.7 Regulatie van de spijsvertering')
const EETGEDRAG = H11('11.8 De neuro-endocriene controle van het eetgedrag')
const ONTSTEKING = H10('De ontstekingsreactie')
const ALLERGIE = H10('Allergie (overgevoeligheid)')

const NETWERKEN_RUW: Netwerk[] = [
  {
    id: 'zenuw', titel: 'Zenuwimpuls en synaps', hoofdstuk: 'BT4',
    uitleg: 'Spanningsafhankelijke kanalen maken de actiepotentiaal; aan de synaps beslissen Ca²⁺, neurotransmitter, afbraak en heropname hoe sterk het signaal doorkomt.',
    knopen: {
      ap: { naam: 'het aantal actiepotentialen', bron: AP },
      duur: { naam: 'de duur (breedte) van de actiepotentiaal', bron: KANALEN },
      repol: { naam: 'de snelheid van de repolarisatie', bron: KANALEN },
      pijn: { naam: 'de pijnprikkel die de hersenen bereikt', bron: H4('4.8 Verdoving: hoe stop je een zenuwimpuls?') },
      spier: { naam: 'de spiercontractie', bron: NT },
      ach: { naam: 'de hoeveelheid acetylcholine in de spleet', bron: NT },
      hart: { naam: 'de hartslag', bron: NT },
      ca: { naam: 'de Ca²⁺-instroom in het axonuiteinde', bron: SYNAPS },
      glu: { naam: 'de vrijgezette hoeveelheid glutamaat', bron: NT },
      epsp: { naam: 'de kans op een EPSP in het postsynaptische neuron', bron: NT },
      hyper: { naam: 'de hyperpolarisatie van het postsynaptische neuron', bron: NT },
      dopa: { naam: 'de hoeveelheid dopamine in de spleet', bron: VERSLAVING },
      herop: { naam: 'de heropname van de neurotransmitter', bron: VERSLAVING },
      receptor: { naam: 'het aantal postsynaptische receptoren', bron: VERSLAVING },
      sero: { naam: 'de hoeveelheid serotonine in de spleet', bron: NT },
      speeksel: { naam: 'de speekselsecretie', bron: STRESS },
    },
    ingrepen: [
      {
        id: 'na-blok', naam: 'Na⁺-kanalen geblokkeerd (lidocaïne)', tand: true, bron: KANALEN,
        situatie: 'De spanningsafhankelijke Na⁺-kanalen worden geblokkeerd, zoals lidocaïne doet bij de verdoving bij de tandarts.',
        gevolgen: [
          { k: 'ap', r: -1, waarom: 'Zonder Na⁺-instroom is er geen stijgende fase: er ontstaat geen actiepotentiaal.' },
          { k: 'pijn', r: -1, waarom: 'Er volgt geen actiepotentiaal, dus de pijnprikkel geraakt niet tot in de hersenen.' },
        ],
      },
      {
        id: 'na-open', naam: 'Na⁺-kanalen blijven open (pitohui-toxine)', bron: KANALEN,
        situatie: 'Een gif houdt de spanningsafhankelijke Na⁺-kanalen open (zoals het toxine in de veren van de pitohui).',
        gevolgen: [
          { k: 'repol', r: -1, waarom: 'De membraan blijft gedepolariseerd en kan niet repolariseren.' },
          { k: 'ap', r: -1, waarom: 'Zonder terugkeer naar de rustpotentiaal ontstaan er geen nieuwe actiepotentialen.' },
          { k: 'spier', r: -1, waarom: 'Zenuwen en spieren vallen stil: het roofdier raakt verlamd.' },
        ],
      },
      {
        id: 'na-traag', naam: 'Sluiten van de Na⁺-kanalen vertraagd', bron: KANALEN,
        situatie: 'Het sluiten van de spanningsafhankelijke Na⁺-kanalen is vertraagd.',
        gevolgen: [{ k: 'duur', r: 1, waarom: 'De piek duurt langer en de repolarisatie start later: een bredere actiepotentiaal.' }],
      },
      {
        id: 'k-blok', naam: 'K⁺-kanalen geblokkeerd', bron: KANALEN,
        situatie: 'De spanningsafhankelijke K⁺-kanalen worden geblokkeerd.',
        gevolgen: [
          { k: 'repol', r: -1, waarom: 'De repolarisatie komt door K⁺-uitstroom; die vertraagt sterk.' },
          { k: 'duur', r: 1, waarom: 'Een bredere actiepotentiaal, zonder undershoot.' },
        ],
      },
      {
        id: 'ache-rem', naam: 'Acetylcholinesterase geremd (slangengif)', bron: NT,
        situatie: 'Een stof remt het acetylcholinesterase in de neuromusculaire junctie (zoals in slangengif).',
        gevolgen: [
          { k: 'ach', r: 1, waarom: 'ACh wordt niet meer afgebroken en blijft langer in de spleet.' },
          { k: 'spier', r: 1, waarom: 'ACh blijft de spier prikkelen: de skeletspiercontracties nemen toe (kramp).' },
        ],
      },
      {
        id: 'ach-hart', naam: 'ACh-receptoren in het hart geblokkeerd', bron: NT,
        situatie: 'De acetylcholinereceptoren in het hart worden geblokkeerd.',
        gevolgen: [{ k: 'hart', r: 1, waarom: 'ACh vertraagt via de nervus vagus de hartslag; blokkeren versnelt de hartslag.' }],
      },
      {
        id: 'gaba-pre', naam: 'GABA presynaptisch (GABA_B) op een glutamaatneuron', bron: NT,
        situatie: 'GABA bindt op GABA_B-receptoren in het axonuiteinde van een glutamaatneuron.',
        gevolgen: [
          { k: 'ca', r: -1, waarom: 'De spanningsafhankelijke Ca²⁺-kanalen in het axonuiteinde worden geremd.' },
          { k: 'glu', r: -1, waarom: 'Minder Ca²⁺-instroom betekent minder exocytose van glutamaat.' },
          { k: 'epsp', r: -1, waarom: 'Minder glutamaat: de kans op een EPSP neemt af.' },
          { k: 'hyper', r: 0, waarom: 'Het postsynaptische neuron hyperpolariseert daardoor niet; het krijgt gewoon minder excitatie.' },
        ],
      },
      {
        id: 'cocaine', naam: 'Cocaïne', bron: VERSLAVING,
        situatie: 'Cocaïne bindt op de dopaminetransporters in het beloningssysteem.',
        gevolgen: [
          { k: 'herop', r: -1, waarom: 'Cocaïne blokkeert de heropname van dopamine.' },
          { k: 'dopa', r: 1, waarom: 'Dopamine blijft langer in de spleet en bezet meer receptoren.' },
          { k: 'receptor', r: -1, later: true, waarom: 'Door de aangehouden overstimulatie vermindert het postsynaptische neuron het aantal dopaminereceptoren (habituatie).' },
        ],
      },
      {
        id: 'ssri', naam: 'SSRI (Prozac)', bron: NT,
        situatie: 'Iemand neemt een selectieve serotonineheropnameremmer (Prozac).',
        gevolgen: [
          { k: 'herop', r: -1, waarom: 'De heropname van serotonine wordt geblokkeerd.' },
          { k: 'sero', r: 1, waarom: 'Serotonine blijft langer in de spleet: relatief meer serotonine.' },
        ],
      },
      {
        id: 'paddenstoel', naam: 'Paddenstoel die ACh-receptoren activeert', bron: STRESS, tand: true,
        situatie: 'Iemand eet een paddenstoel met een stof die acetylcholinereceptoren activeert.',
        gevolgen: [
          { k: 'speeksel', r: 1, waarom: 'Overvloedig speeksel: een parasympathisch effect.' },
          { k: 'hart', r: -1, waarom: 'Een vertraagde hartslag: ook parasympathisch (ACh via de nervus vagus).' },
        ],
      },
    ],
  },
  {
    id: 'hormoon', titel: 'Hormoonassen en bloedglucose', hoofdstuk: 'BT6',
    uitleg: 'In een getrapte as remt het eindhormoon de hypothalamus en de adenohypofyse. Valt het eindhormoon weg, dan stijgen de hormonen hoger in de as.',
    knopen: {
      trh: { naam: 'TRH', bron: FEEDBACK }, tsh: { naam: 'TSH', bron: FEEDBACK }, t4: { naam: 'T4/T3', bron: FEEDBACK },
      metab: { naam: 'het metabolisme', bron: FEEDBACK }, gewicht: { naam: 'het lichaamsgewicht', bron: FEEDBACK },
      crh: { naam: 'CRH', bron: FEEDBACK }, acth: { naam: 'ACTH', bron: FEEDBACK }, cortisol: { naam: 'cortisol', bron: FEEDBACK },
      aldo: { naam: 'aldosteron', bron: STRESS }, adrenaline: { naam: 'de acute stressrespons (adrenaline uit het bijniermerg)', bron: STRESS },
      insuline: { naam: 'insuline', bron: PANCREAS }, glucagon: { naam: 'glucagon', bron: PANCREAS },
      glucose: { naam: 'de bloedglucose', bron: PANCREAS }, urine: { naam: 'het urinevolume', bron: PANCREAS },
      glycogeen: { naam: 'de opslag van glycogeen in de lever', bron: REGULATIE },
      glycogenolyse: { naam: 'de afbraak van glycogeen (glycogenolyse)', bron: REGULATIE },
    },
    ingrepen: [
      {
        id: 'hashimoto', naam: 'Hashimoto', bron: FEEDBACK,
        situatie: 'Een patiënt heeft Hashimoto: een auto-immuunziekte waarbij de schildklier weinig T4 maakt.',
        gevolgen: [
          { k: 't4', r: -1, waarom: 'De schildklier maakt weinig T4.' },
          { k: 'tsh', r: 1, waarom: 'De remming door T4 valt weg, dus TSH stijgt.' },
          { k: 'trh', r: 1, waarom: 'Ook de remming van de hypothalamus valt weg: TRH stijgt.' },
          { k: 'metab', r: -1, waarom: 'Het metabolisme vertraagt.' },
          { k: 'gewicht', r: 1, waarom: 'Het tragere metabolisme geeft gewichtstoename.' },
        ],
      },
      {
        id: 'graves', naam: 'Ziekte van Graves', bron: FEEDBACK,
        situatie: 'Een patiënt heeft de ziekte van Graves: antistoffen stimuleren de TSH-receptor van de schildklier.',
        gevolgen: [
          { k: 't4', r: 1, waarom: 'De gestimuleerde schildklier maakt te veel hormoon: hyperthyreoïdie.' },
          { k: 'tsh', r: -1, waarom: 'Door de negatieve feedback is TSH laag.' },
          { k: 'trh', r: -1, waarom: 'Ook TRH is laag door de negatieve feedback.' },
        ],
      },
      {
        id: 'acth-receptor', naam: 'Tekort aan ACTH-receptoren', bron: FEEDBACK,
        situatie: 'Iemand heeft een tekort aan ACTH-receptoren in de bijnierschors.',
        gevolgen: [
          { k: 'cortisol', r: -1, waarom: 'De bijnierschors reageert niet op ACTH: er komt weinig cortisol.' },
          { k: 'acth', r: 1, waarom: 'Zonder cortisol valt de negatieve feedback weg en stijgt ACTH (geen lage ACTH-concentratie).' },
          { k: 'crh', r: 1, waarom: 'Zonder cortisol stijgt ook CRH.' },
        ],
      },
      {
        id: 'acth-tumor', naam: 'ACTH-producerende tumor van de adenohypofyse', bron: FEEDBACK,
        situatie: 'Een tumor van de adenohypofyse maakt autonoom ACTH.',
        gevolgen: [
          { k: 'acth', r: 1, waarom: 'De tumor maakt autonoom ACTH, dat nauwelijks op CRH reageert.' },
          { k: 'cortisol', r: 1, waarom: 'Veel ACTH geeft een hoog cortisol.' },
          { k: 'crh', r: -1, waarom: 'Het hoge cortisol remt CRH.' },
        ],
      },
      {
        id: 'geen-schors', naam: 'Zonder bijnierschors', bron: STRESS,
        situatie: 'Iemand heeft geen werkende bijnierschors meer, maar wel een bijniermerg.',
        gevolgen: [
          { k: 'cortisol', r: -1, waarom: 'De trage fase van de stressrespons (cortisol) valt weg.' },
          { k: 'aldo', r: -1, waarom: 'De aldosteronregeling valt weg.' },
          { k: 'adrenaline', r: 0, waarom: 'De acute fase komt van het bijniermerg (adrenaline), dat nog werkt: het lichaam kan nog acuut reageren.' },
        ],
      },
      {
        id: 'type1', naam: 'Diabetes type 1', bron: PANCREAS,
        situatie: 'Bij een patiënt zijn de β-cellen auto-immuun vernietigd (diabetes type 1).',
        gevolgen: [
          { k: 'insuline', r: -1, waarom: 'Zonder β-cellen is er geen insuline.' },
          { k: 'glucose', r: 1, waarom: 'Na elke maaltijd blijft er te veel glucose in het bloed.' },
          { k: 'urine', r: 1, waarom: 'Glucose komt in de urine terecht en je plast veel.' },
        ],
      },
      {
        id: 'te-veel-insuline', naam: 'Te veel insuline', bron: PANCREAS,
        situatie: 'Iemand krijgt te veel insuline.',
        gevolgen: [{ k: 'glucose', r: -1, waarom: 'Te veel insuline geeft een sterke daling van de bloedsuiker (een hypo).' }],
      },
      {
        id: 'maaltijd', naam: 'Koolhydraatrijke maaltijd', bron: REGULATIE,
        situatie: 'Iemand eet een koolhydraatrijke maaltijd.',
        gevolgen: [
          { k: 'glucose', r: 1, waarom: 'Na de maaltijd stijgt de bloedglucose.' },
          { k: 'insuline', r: 1, waarom: 'De stijgende bloedglucose doet insuline stijgen.' },
          { k: 'glucagon', r: -1, waarom: 'Glucagon daalt na de maaltijd.' },
          { k: 'glycogeen', r: 1, waarom: 'Insuline stimuleert de vorming van glycogeen in de lever.' },
        ],
      },
      {
        id: 'vasten', naam: 'Vasten of inspanning', bron: REGULATIE,
        situatie: 'Iemand vast of levert inspanning, zodat de bloedglucose daalt.',
        gevolgen: [
          { k: 'glucagon', r: 1, waarom: 'Bij een dalende bloedglucose stijgt glucagon.' },
          { k: 'insuline', r: -1, waarom: 'Insuline daalt.' },
          { k: 'glycogenolyse', r: 1, waarom: 'Glucagon stimuleert de afbraak van glycogeen in de lever.' },
        ],
      },
    ],
  },
  {
    id: 'nier', titel: 'Nier en waterbalans', hoofdstuk: 'BT7',
    uitleg: 'ADH houdt water vast, aldosteron (via het RAAS) zout én water, ANH loost zout en water. De lus van Henle maakt de gradiënt waarmee geconcentreerde urine kan.',
    knopen: {
      adh: { naam: 'de ADH-secretie', bron: ADH }, urine: { naam: 'het urinevolume', bron: ADH },
      conc: { naam: 'de concentratie van de urine', bron: ADH }, bd: { naam: 'de bloeddruk', bron: RAAS },
      bv: { naam: 'het bloedvolume', bron: RAAS }, dorst: { naam: 'de dorst', bron: RAAS },
      k: { naam: 'de K⁺-concentratie in het bloed', bron: RAAS }, na: { naam: 'de Na⁺-reabsorptie', bron: RAAS },
      anh: { naam: 'de ANH-secretie', bron: ADH }, osmo: { naam: 'de osmolariteit van het plasma', bron: ADH },
      gradient: { naam: 'de concentratiegradiënt in de medulla', bron: HENLE },
      waterrea: { naam: 'de waterreabsorptie in de nier', bron: ADH },
    },
    ingrepen: [
      {
        id: 'adh-tekort', naam: 'Tekort aan ADH (diabetes insipidus)', bron: ADH,
        situatie: 'Een patiënt maakt te weinig ADH (diabetes insipidus).',
        gevolgen: [
          { k: 'urine', r: 1, waarom: 'Voortdurend veel urine: zonder ADH wordt weinig water teruggenomen.' },
          { k: 'conc', r: -1, waarom: 'De urine is verdund.' },
          { k: 'bd', r: -1, waarom: 'Gevaar voor dehydratatie en een zeer lage bloeddruk.' },
        ],
      },
      {
        id: 'alcohol', naam: 'Alcohol of cafeïne', bron: ADH,
        situatie: 'Iemand drinkt veel alcohol op een cantus.',
        gevolgen: [
          { k: 'adh', r: -1, waarom: 'Alcohol remt de ADH-vrijzetting.' },
          { k: 'urine', r: 1, waarom: 'Je plast relatief meer uit dan je zou doen met water: je droogt uit.' },
        ],
      },
      {
        id: 'zweten', naam: 'Zweten en te weinig drinken', bron: H6('6.4 Functie: homeostase en negatieve feedback'),
        situatie: 'Iemand zweet en drinkt te weinig, zodat de osmolariteit van het bloed stijgt.',
        gevolgen: [
          { k: 'adh', r: 1, waarom: 'De hypothalamus maakt ADH, dat via de neurohypofyse in het bloed komt.' },
          { k: 'waterrea', r: 1, waarom: 'ADH verhoogt de waterreabsorptie in de nieren.' },
          { k: 'urine', r: -1, waarom: 'Minder (en meer geconcentreerde) urine.' },
          { k: 'conc', r: 1, waarom: 'De urine wordt geconcentreerder.' },
          { k: 'dorst', r: 1, waarom: 'Daarnaast krijg je dorst.' },
        ],
      },
      {
        id: 'diureticum', naam: 'Diureticum (NaCl-reabsorptie geremd)', bron: ANH,
        situatie: 'Een diureticum remt de NaCl-reabsorptie in de nier.',
        gevolgen: [
          { k: 'urine', r: 1, waarom: 'Er blijft meer zout in het filtraat, water volgt: je plast meer.' },
          { k: 'bv', r: -1, waarom: 'Het bloedvolume daalt.' },
          { k: 'bd', r: -1, waarom: 'Met het bloedvolume daalt de bloeddruk.' },
        ],
      },
      {
        id: 'schors-schade', naam: 'Schade aan de bijnierschors (minder aldosteron)', bron: ANH,
        situatie: 'Een patiënt heeft schade aan de bijnierschors en maakt minder aldosteron.',
        gevolgen: [
          { k: 'na', r: -1, waarom: 'Minder aldosteron: minder Na⁺- en waterreabsorptie.' },
          { k: 'urine', r: 1, waarom: 'Meer urine.' },
          { k: 'bv', r: -1, waarom: 'Een lager bloedvolume.' },
          { k: 'dorst', r: 1, waarom: 'Het lagere bloedvolume geeft dorst.' },
          { k: 'bd', r: -1, waarom: 'Een lagere bloeddruk, geen verhoogde.' },
          { k: 'k', r: 1, waarom: 'K⁺ wordt minder uitgescheiden: hoger K⁺ in het bloed.' },
        ],
      },
      {
        id: 'isotoon', naam: '500 mL isotone drank', bron: ADH,
        situatie: 'Iemand drinkt 500 mL van een isotone drank.',
        gevolgen: [
          { k: 'osmo', r: 0, waarom: 'De plasmaosmolariteit verandert nauwelijks: de osmoreceptoren merken weinig.' },
          { k: 'bv', r: 1, waarom: 'Het bloedvolume stijgt wel.' },
          { k: 'anh', r: 1, waarom: 'Volumereceptoren in de voorkamers registreren het: er komt ANH vrij.' },
          { k: 'urine', r: 1, waarom: 'De urineproductie neemt toe, alleen minder sterk dan na zuiver water.' },
        ],
      },
      {
        id: 'stijgende-tak', naam: 'Transport over de stijgende tak geblokkeerd', bron: HENLE,
        situatie: 'Al het transport over de stijgende tak van de lus van Henle wordt geblokkeerd.',
        gevolgen: [
          { k: 'gradient', r: -1, waarom: 'Er wordt geen zout meer naar het interstitium gepompt: de gradiënt verdwijnt grotendeels.' },
          { k: 'waterrea', r: -1, waarom: 'Er kan minder water teruggenomen worden.' },
          { k: 'conc', r: -1, waarom: 'De urine wordt minder geconcentreerd.' },
        ],
      },
    ],
  },
  {
    id: 'bloeddruk', titel: 'Bloeddruk', hoofdstuk: 'BT9',
    uitleg: 'BD = CO × R. De baroreflex corrigeert snel via het autonome zenuwstelsel; ADH, het RAAS en ANH corrigeren trager via het bloedvolume.',
    knopen: {
      bd: { naam: 'de bloeddruk', bron: BDF }, r: { naam: 'de weerstand van de bloedvaten', bron: BDF },
      co: { naam: 'de cardiale output', bron: BDF }, hf: { naam: 'de hartfrequentie', bron: BDR },
      baro: { naam: 'het aantal impulsen van de baroreceptoren', bron: BDR }, symp: { naam: 'de sympathische activiteit', bron: BDR },
      para: { naam: 'de parasympathische activiteit', bron: BDR }, diam: { naam: 'de diameter van de bloedvaten', bron: BDR },
      renine: { naam: 'de reninesecretie', bron: RAAS }, angio: { naam: 'angiotensine II', bron: RAAS }, aldo: { naam: 'de aldosteronsecretie', bron: RAAS },
      anh: { naam: 'de ANH-secretie', bron: ANH }, nacl: { naam: 'de uitscheiding van NaCl en water', bron: ANH },
    },
    ingrepen: [
      {
        id: 'bd-laag', naam: 'Bloeddruk daalt', bron: BDR,
        situatie: 'De bloeddruk daalt.',
        gevolgen: [
          { k: 'baro', r: -1, waarom: 'De baroreceptoren sturen minder impulsen naar het cardiaal centrum.' },
          { k: 'symp', r: 1, waarom: 'De sympathicus wint.' },
          { k: 'hf', r: 1, waarom: 'Het hart gaat sneller: een hoger hartritme is de reactie op een lage bloeddruk.' },
          { k: 'diam', r: -1, waarom: 'De vaten vernauwen (vasoconstrictie).' },
          { k: 'renine', r: 1, later: true, waarom: 'Bij een lage bloeddruk zet het juxtaglomerulair apparaat renine vrij (RAAS).' },
          { k: 'aldo', r: 1, later: true, waarom: 'Angiotensine II zet de bijnierschors aan tot vrijzetting van aldosteron.' },
        ],
      },
      {
        id: 'bd-hoog', naam: 'Bloeddruk stijgt', bron: BDR,
        situatie: 'De bloeddruk stijgt.',
        gevolgen: [
          { k: 'baro', r: 1, waarom: 'De baroreceptoren sturen meer impulsen.' },
          { k: 'para', r: 1, waarom: 'De parasympathicus wint (meer parasympathicus op het hart).' },
          { k: 'hf', r: -1, waarom: 'Het hart vertraagt.' },
          { k: 'diam', r: 1, waarom: 'De vaten verwijden (vasodilatatie).' },
          { k: 'aldo', r: -1, waarom: 'Vrijzetting van aldosteron past niet: dat houdt zout en water vast en zou de bloeddruk nog verhogen (het JGA stopt de reninesecretie).' },
        ],
      },
      {
        id: 'vasodilatatie', naam: 'Vasodilatatie', bron: BDF,
        situatie: 'De bloedvaten verwijden (vasodilatatie).',
        gevolgen: [
          { k: 'r', r: -1, waarom: 'Een grotere diameter verlaagt de weerstand (R ∼ 1/diameter⁴).' },
          { k: 'bd', r: -1, waarom: 'BD = CO × R: met de weerstand daalt de bloeddruk.' },
        ],
      },
      {
        id: 'vasoconstrictie', naam: 'Vasoconstrictie', bron: BDF,
        situatie: 'De bloedvaten vernauwen (vasoconstrictie).',
        gevolgen: [
          { k: 'r', r: 1, waarom: 'Een kleinere diameter verhoogt de weerstand.' },
          { k: 'bd', r: 1, waarom: 'BD = CO × R: de bloeddruk stijgt.' },
        ],
      },
      {
        id: 'slagvolume', naam: 'Verhoogd slagvolume', bron: BDF,
        situatie: 'Het slagvolume van het hart stijgt.',
        gevolgen: [
          { k: 'co', r: 1, waarom: 'CO = slagvolume × hartfrequentie.' },
          { k: 'bd', r: 1, waarom: 'Een hogere CO verhoogt de bloeddruk.' },
        ],
      },
      {
        id: 'bv-hoog', naam: 'Groot bloedvolume (uitgerekt atrium)', bron: ANH,
        situatie: 'Een verhoogd bloedvolume rekt het rechter atrium uit.',
        gevolgen: [
          { k: 'anh', r: 1, waarom: 'Spiercellen van het rechter atrium secreteren ANH.' },
          { k: 'aldo', r: -1, waarom: 'ANH remt de aldosteronsecretie.' },
          { k: 'nacl', r: 1, waarom: 'ANH verhoogt de uitscheiding van NaCl en water.' },
          { k: 'bd', r: -1, waarom: 'Het bloedvolume en de bloeddruk dalen.' },
        ],
      },
    ],
  },
  {
    id: 'adem', titel: 'Ademhaling, pH en zuurstoftransport', hoofdstuk: 'BT8',
    uitleg: 'CO₂ + H₂O ⇌ H₂CO₃ ⇌ H⁺ + HCO₃⁻. De PCO₂ (de pH) stuurt de ademhaling via chemoreceptoren; zuur en warm schuift de dissociatiecurve naar rechts (Bohr).',
    knopen: {
      pco2: { naam: 'de pCO₂', bron: PH }, ph: { naam: 'de pH van het bloed', bron: PH },
      hco3: { naam: 'de bicarbonaatconcentratie', bron: REGELING }, adem: { naam: 'de ademfrequentie', bron: REGELING },
      chemo: { naam: 'de prikkeling van de chemoreceptoren', bron: REGELING },
      afgifte: { naam: 'de O₂-afgifte aan de weefsels', bron: BOHR }, affiniteit: { naam: 'de affiniteit van hemoglobine voor O₂', bron: BOHR },
      po2: { naam: 'de arteriële pO₂', bron: BDR }, hf: { naam: 'de hartfrequentie', bron: BDR }, hb: { naam: 'de hemoglobineconcentratie', bron: BDR },
      ventilatie: { naam: 'de ventilatie', bron: CO2 },
    },
    ingrepen: [
      {
        id: 'hypoventilatie', naam: 'Hypoventilatie', bron: PH,
        situatie: 'Iemand hypoventileert (ademt te weinig).',
        gevolgen: [
          { k: 'pco2', r: 1, waarom: 'CO₂ stapelt op: de PCO₂ stijgt.' },
          { k: 'ph', r: -1, waarom: 'Meer CO₂ geeft meer H⁺: de pH daalt (respiratoire acidose).' },
        ],
      },
      {
        id: 'hyperventilatie', naam: 'Hyperventilatie (paniek)', bron: PH,
        situatie: 'Iemand hyperventileert bij paniek.',
        gevolgen: [
          { k: 'pco2', r: -1, waarom: 'Te veel CO₂ uitgeademd: de PCO₂ daalt.' },
          { k: 'ph', r: 1, waarom: 'De pH stijgt (respiratoire alkalose).' },
          { k: 'afgifte', r: -1, waarom: 'Het bloed wordt minder zuur, de curve schuift naar links: de weefsels krijgen minder O₂.' },
        ],
      },
      {
        id: 'co2-lucht', naam: 'Lucht met meer CO₂ inademen', bron: REGELING,
        situatie: 'Iemand ademt enkele minuten lucht in met meer CO₂ (en gewoon 21% O₂).',
        gevolgen: [
          { k: 'chemo', r: 1, waarom: 'De centrale chemoreceptoren worden sterker geprikkeld.' },
          { k: 'adem', r: 1, waarom: 'Ademvolume en ademfrequentie stijgen.' },
          { k: 'hco3', r: 1, waarom: 'Meer CO₂ geeft meer H₂CO₃ en dus meer HCO₃⁻.' },
          { k: 'ph', r: -1, waarom: 'De pH daalt; een stijgende pH verwacht je niet.' },
        ],
      },
      {
        id: 'sporten', naam: 'Sporten', bron: REGELING,
        situatie: 'Tijdens het sporten maken de spieren meer CO₂.',
        gevolgen: [
          { k: 'pco2', r: 1, waarom: 'De PCO₂ stijgt.' },
          { k: 'ph', r: -1, waarom: 'De pH daalt.' },
          { k: 'chemo', r: 1, waarom: 'De chemoreceptoren worden geprikkeld.' },
          { k: 'adem', r: 1, waarom: 'Je ademt sneller, zodat meer CO₂ uitgeademd wordt (negatieve feedback).' },
        ],
      },
      {
        id: 'ph-daalt', naam: 'pH daalt bij gelijke PO₂ (Bohr)', bron: BOHR,
        situatie: 'Bij gelijke PO₂ daalt de pH van het bloed.',
        gevolgen: [
          { k: 'affiniteit', r: -1, waarom: 'H⁺ bindt aan hemoglobine: de affiniteit voor O₂ daalt (curve naar rechts).' },
          { k: 'afgifte', r: 1, waarom: 'Bij dezelfde PO₂ komt er meer O₂ vrij: meer dissociatie van oxyhemoglobine.' },
        ],
      },
      {
        id: 'koorts', naam: 'Koorts (hogere temperatuur)', bron: BOHR,
        situatie: 'De lichaamstemperatuur stijgt (koorts).',
        gevolgen: [
          { k: 'affiniteit', r: -1, waarom: 'Een hogere temperatuur schuift de curve naar rechts.' },
          { k: 'afgifte', r: 1, waarom: 'Bij dezelfde PO₂ krijgen de weefsels meer O₂.' },
        ],
      },
      {
        id: 'hoogte', naam: 'Enkele uren op grote hoogte', bron: BDR,
        situatie: 'Iemand verblijft sinds enkele uren op grote hoogte.',
        gevolgen: [
          { k: 'po2', r: -1, waarom: 'De arteriële pO₂ is lager.' },
          { k: 'adem', r: 1, waarom: 'De lage PO₂ prikkelt de ademhaling.' },
          { k: 'pco2', r: -1, waarom: 'Door de hyperventilatie daalt de pCO₂.' },
          { k: 'hf', r: 1, waarom: 'Het hart compenseert: een hogere hartfrequentie.' },
          { k: 'hb', r: 0, waarom: 'Er is nog geen tijd geweest om extra rode bloedcellen aan te maken.' },
        ],
      },
      {
        id: 'braken', naam: 'Langdurig braken', bron: CO2,
        situatie: 'Een patiënt braakt langdurig (verlies van maagzuur).',
        gevolgen: [
          { k: 'hco3', r: 1, waarom: 'Te veel bicarbonaat: een metabole alkalose.' },
          { k: 'ph', r: 1, waarom: 'De pH is hoog.' },
          { k: 'ventilatie', r: -1, later: true, waarom: 'De patiënt compenseert gedeeltelijk door minder te ventileren.' },
          { k: 'pco2', r: 1, later: true, waarom: 'Hij houdt CO₂ vast: de pCO₂ stijgt.' },
        ],
      },
    ],
  },
  {
    id: 'spijs', titel: 'Spijsvertering en eetgedrag', hoofdstuk: 'BT11',
    uitleg: 'Elk station geeft een signaal als er voedsel aankomt: gastrine in de maag, GIP, CCK en secretine in het duodenum. Gal emulgeert vet, pancreaslipase verteert het.',
    knopen: {
      galzouten: { naam: 'de galzouten in de darm bij een vetrijke maaltijd', bron: GAL }, emulsie: { naam: 'de emulsie van vet', bron: GAL },
      vetvertering: { naam: 'de vetvertering', bron: GAL }, lipase: { naam: 'het lipase uit de pancreas', bron: GAL },
      lactose: { naam: 'het lactose dat de dikke darm bereikt', bron: DUNNE }, gas: { naam: 'de gasvorming', bron: DUNNE },
      gastrine: { naam: 'gastrine', bron: REGULATIE }, hcl: { naam: 'de secretie van HCl en pepsinogeen', bron: REGULATIE },
      secretine: { naam: 'secretine', bron: REGULATIE }, bicarb: { naam: 'de bicarbonaatsecretie door de pancreas', bron: REGULATIE },
      cck: { naam: 'CCK', bron: REGULATIE }, galblaas: { naam: 'de galblaascontractie', bron: REGULATIE },
      enzymen: { naam: 'de secretie van pancreasenzymen', bron: REGULATIE },
      eten: { naam: 'de voedselinname', bron: EETGEDRAG }, gewicht: { naam: 'het lichaamsgewicht', bron: EETGEDRAG },
      msh: { naam: 'α-MSH in de hypothalamus', bron: EETGEDRAG }, energie: { naam: 'het energieverbruik', bron: EETGEDRAG },
    },
    ingrepen: [
      {
        id: 'geen-galblaas', naam: 'Zonder galblaas', bron: GAL,
        situatie: 'Iemand heeft geen galblaas meer en eet een vetrijke maaltijd.',
        gevolgen: [
          { k: 'galzouten', r: -1, waarom: 'Er is geen voorraad geconcentreerde gal: een gebrek aan galzouten op het moment dat er vet in de darm komt.' },
          { k: 'emulsie', r: -1, waarom: 'Galzouten verdelen grote vetdruppels in kleine; zonder hen is er minder emulsie.' },
          { k: 'vetvertering', r: -1, waarom: 'Minder oppervlak voor lipase: moeite met vetten verteren.' },
          { k: 'lipase', r: 0, waarom: 'Lipase komt uit de pancreas en blijft gewoon aanwezig.' },
        ],
      },
      {
        id: 'lactase', naam: 'Geen lactase (lactose-intolerantie)', bron: DUNNE,
        situatie: 'Een volwassene zonder lactase drinkt melk.',
        gevolgen: [
          { k: 'lactose', r: 1, waarom: 'Het lactose wordt niet gesplitst en bereikt de dikke darm.' },
          { k: 'gas', r: 1, waarom: 'Bacteriën fermenteren het: veel gas.' },
        ],
      },
      {
        id: 'eiwit-maag', naam: 'Eiwitten in de maag', bron: REGULATIE,
        situatie: 'Er komen eiwitten in de maag.',
        gevolgen: [
          { k: 'gastrine', r: 1, waarom: 'Eiwitten in de maag zijn de prikkel voor gastrine.' },
          { k: 'hcl', r: 1, waarom: 'Gastrine stimuleert de secretie van HCl en pepsinogeen.' },
        ],
      },
      {
        id: 'zuur-duodenum', naam: 'Zuur in het duodenum', bron: REGULATIE,
        situatie: 'Zure chymus (lage pH) komt in het duodenum.',
        gevolgen: [
          { k: 'secretine', r: 1, waarom: 'Zuur is de prikkel voor secretine.' },
          { k: 'bicarb', r: 1, waarom: 'Secretine laat de pancreas bicarbonaat secreteren.' },
        ],
      },
      {
        id: 'vet-duodenum', naam: 'Vetten en eiwitten in het duodenum', bron: REGULATIE,
        situatie: 'Chymus met vetten en eiwitten komt in het duodenum.',
        gevolgen: [
          { k: 'cck', r: 1, waarom: 'Vetten en eiwitten in de chymus zijn de prikkel voor CCK.' },
          { k: 'galblaas', r: 1, waarom: 'CCK doet de galblaas samentrekken.' },
          { k: 'enzymen', r: 1, waarom: 'CCK stimuleert de secretie van pancreasenzymen.' },
        ],
      },
      {
        id: 'ob', naam: 'Geen leptine (ob/ob-muis)', bron: EETGEDRAG,
        situatie: 'Een muis met een mutatie in het ob-gen kan geen leptine maken.',
        gevolgen: [
          { k: 'eten', r: 1, waarom: 'De muizen eten de hele dag door.' },
          { k: 'gewicht', r: 1, waarom: 'Ze worden zwaarlijvig.' },
        ],
      },
      {
        id: 'leptine-hoog', naam: 'Veel leptine', bron: EETGEDRAG,
        situatie: 'Het vetweefsel maakt veel leptine.',
        gevolgen: [
          { k: 'msh', r: 1, waarom: 'Veel leptine: de hypothalamus geeft meer α-MSH.' },
          { k: 'eten', r: -1, waarom: 'Verzadiging: minder eten.' },
          { k: 'energie', r: 1, waarom: 'Meer energieverbruik.' },
        ],
      },
    ],
  },
  {
    id: 'afweer', titel: 'Ontsteking en allergie', hoofdstuk: 'BT10',
    uitleg: 'Alarmsignalen (histamine, prostaglandines) geven vasodilatatie en lekkende capillairen: rood, warm, gezwollen, pijnlijk. IL-1 van macrofagen geeft koorts.',
    knopen: {
      histamine: { naam: 'de vrijzetting van histamine', bron: ONTSTEKING }, doorbloeding: { naam: 'de lokale doorbloeding (roodheid, warmte)', bron: ONTSTEKING },
      lek: { naam: 'de capillaire doorlaatbaarheid', bron: ONTSTEKING }, zwelling: { naam: 'de zwelling (oedeem)', bron: ONTSTEKING },
      pijn: { naam: 'de pijn', bron: ONTSTEKING }, temp: { naam: 'de lichaamstemperatuur', bron: ONTSTEKING },
      ijzer: { naam: 'de opslag van ijzer in lever en milt', bron: ONTSTEKING }, afp: { naam: 'de acute-fase-eiwitten in het bloed', bron: ONTSTEKING },
      bd: { naam: 'de bloeddruk', bron: ALLERGIE },
    },
    ingrepen: [
      {
        id: 'snijwonde', naam: 'Snijwonde met bacteriën', bron: ONTSTEKING,
        situatie: 'Je snijdt je met een vuil mes: er komen bacteriën binnen.',
        gevolgen: [
          { k: 'histamine', r: 1, waarom: 'Weefselcellen en mestcellen geven alarmsignalen vrij, zoals histamine.' },
          { k: 'doorbloeding', r: 1, waarom: 'Vasodilatatie: meer bloed, roodheid en warmte.' },
          { k: 'lek', r: 1, waarom: 'De capillaire doorlaatbaarheid stijgt, zodat fagocyten makkelijk de plaats bereiken.' },
          { k: 'zwelling', r: 1, waarom: 'Er lekt vocht uit: lokaal oedeem.' },
          { k: 'pijn', r: 1, waarom: 'Het oedeem drukt op de vrije zenuwuiteinden.' },
        ],
      },
      {
        id: 'il1', naam: 'IL-1 bij een grotere infectie', bron: ONTSTEKING,
        situatie: 'Bij een grotere infectie maken macrofagen interleukine-1 (IL-1).',
        gevolgen: [
          { k: 'temp', r: 1, waarom: 'IL-1 prikkelt de hypothalamus: koorts.' },
          { k: 'ijzer', r: 1, waarom: 'Koorts zorgt dat ijzer opgeslagen wordt in lever en milt.' },
          { k: 'afp', r: 1, waarom: 'De lever zet acute-fase-eiwitten vrij.' },
        ],
      },
      {
        id: 'anafylaxie', naam: 'Systemische anafylaxie', bron: ALLERGIE,
        situatie: 'Een zware allergische reactie gebeurt in meerdere organen tegelijk (systemische anafylaxie).',
        gevolgen: [
          { k: 'histamine', r: 1, waarom: 'Mestcellen en basofielen met IgE zetten histamine vrij.' },
          { k: 'lek', r: 1, waarom: 'De vaten lekken.' },
          { k: 'bd', r: -1, waarom: 'De bloeddruk zakt sterk: een anafylactische shock.' },
        ],
      },
    ],
  },
]

/** in hoofdstukvolgorde (H4, H6, H7, H8, H9, H10, H11) voor de keuzelijst; id's veranderen niet */
export const NETWERKEN: Netwerk[] = [...NETWERKEN_RUW].sort((a, b) => Number(a.hoofdstuk.slice(2)) - Number(b.hoofdstuk.slice(2)))
export const INGREPEN = NETWERKEN.flatMap((n) => n.ingrepen.map((i) => ({ netwerk: n, ingreep: i })))
export const bronSectie = (b: Bron) => sectieVan(b[0], b[1]) ?? ''
export const gevolgTekst = (n: Netwerk, g: { k: string; r: Richting }) => `${hoofdletter(n.knopen[g.k].naam)} ${WERKWOORD[g.r]}`
export const hoofdletter = (t: string) => t.charAt(0).toUpperCase() + t.slice(1)

// ---------- labowaarden → oorzaak ----------
export type Waarde = { naam: string; r: Richting }
export type Patroon = {
  id: string; familie: 'schildklier' | 'bijnier' | 'glucose' | 'adem' | 'nier'
  oorzaak: string; bron: Bron; waarden: Waarde[]; waarom: string
  /** waarden die de oorzaak ook geeft maar die niet gevraagd worden (alleen om geen afleider te kiezen die ook past) */
  ook?: Waarde[]
  /** alleen als afleider: te weinig waarden om zelf gevraagd te worden */
  alleenAfleider?: boolean
}
const v = (naam: string, r: Richting): Waarde => ({ naam, r })

export const PATRONEN: Patroon[] = [
  // schildklier (H6 6.5, negatieve feedback)
  { id: 'hashimoto', familie: 'schildklier', oorzaak: 'Ziekte van Hashimoto', bron: FEEDBACK, waarden: [v('T4', -1), v('TSH', 1), v('TRH', 1)], waarom: 'De schildklier maakt te weinig T4; de remming valt weg, dus TSH en TRH stijgen.' },
  { id: 'tsh-tumor', familie: 'schildklier', oorzaak: 'Hyperthyreoïdie door een hypofysetumor', bron: FEEDBACK, waarden: [v('T4', 1), v('TSH', 1)], waarom: 'De hypofyse maakt te veel TSH; de schildklier volgt met veel T4.' },
  { id: 'graves', familie: 'schildklier', oorzaak: 'Ziekte van Graves', bron: FEEDBACK, waarden: [v('T4', 1), v('TSH', -1), v('TRH', -1)], waarom: 'Hyperthyreoïdie met laag TSH en TRH door de negatieve feedback.' },
  // bijnier
  { id: 'acth-receptor', familie: 'bijnier', oorzaak: 'Tekort aan ACTH-receptoren in de bijnierschors', bron: FEEDBACK, waarden: [v('cortisol', -1), v('ACTH', 1), v('CRH', 1)], waarom: 'De bijnierschors reageert niet op ACTH: weinig cortisol, de feedback valt weg, CRH en ACTH stijgen.' },
  { id: 'acth-tumor', familie: 'bijnier', oorzaak: 'ACTH-producerende tumor van de adenohypofyse', bron: FEEDBACK, waarden: [v('cortisol', 1), v('ACTH', 1), v('CRH', -1)], waarom: 'De tumor maakt autonoom ACTH (reageert nauwelijks op een CRH-injectie); het hoge cortisol remt CRH.' },
  { id: 'bijniertumor', familie: 'bijnier', oorzaak: 'Cortisolproducerende bijniertumor', bron: FEEDBACK, waarden: [v('cortisol', 1), v('ACTH', -1)], waarom: 'Een cortisolproducerende bijniertumor geeft een laag ACTH.' },
  // bloedglucose
  { id: 'type1', familie: 'glucose', oorzaak: 'Diabetes type 1', bron: PANCREAS, waarden: [v('insuline', -1), v('bloedglucose', 1), v('glucose in de urine', 1)], ook: [v('urinevolume', 1)] /* H6: "je plast veel" */, waarom: 'Geen insuline: de glucose blijft hoog en komt in de urine.' },
  { id: 'insuline-overdosis', familie: 'glucose', oorzaak: 'Te veel insuline', bron: PANCREAS, waarden: [v('insuline', 1), v('bloedglucose', -1)], waarom: 'Te veel insuline geeft een sterke daling van de bloedsuiker (hypo).' },
  { id: 'maaltijd', familie: 'glucose', oorzaak: 'Kort na een koolhydraatrijke maaltijd', bron: REGULATIE, waarden: [v('bloedglucose', 1), v('insuline', 1), v('glucagon', -1)], waarom: 'Na de maaltijd stijgt de glucose: insuline ↑ en glucagon ↓.' },
  { id: 'vasten', familie: 'glucose', oorzaak: 'Vasten of inspanning', bron: REGULATIE, waarden: [v('bloedglucose', -1), v('glucagon', 1), v('insuline', -1)], waarom: 'De bloedglucose daalt: glucagon ↑ en insuline ↓.' },
  // ademhaling en bloedgassen
  { id: 'hypoventilatie', familie: 'adem', oorzaak: 'Hypoventilatie', bron: PH, waarden: [v('ademfrequentie', -1), v('pCO₂', 1), v('pH', -1)], waarom: 'Te weinig ademen: CO₂ stapelt op, de pH daalt.' },
  { id: 'hyperventilatie', familie: 'adem', oorzaak: 'Hyperventilatie', bron: PH, waarden: [v('ademfrequentie', 1), v('pCO₂', -1), v('pH', 1)], waarom: 'Te veel CO₂ uitgeademd: de PCO₂ daalt en de pH stijgt.' },
  { id: 'braken', familie: 'adem', oorzaak: 'Langdurig braken', bron: CO2, waarden: [v('pH', 1), v('HCO₃⁻', 1), v('pCO₂', 1)], waarom: 'Verlies van maagzuur: te veel bicarbonaat. De patiënt ventileert minder om te compenseren, zodat de pCO₂ stijgt.' },
  { id: 'co2-lucht', familie: 'adem', oorzaak: 'Enkele minuten lucht met meer CO₂ ingeademd', bron: REGELING, waarden: [v('ademfrequentie', 1), v('HCO₃⁻', 1), v('pH', -1)], waarom: 'Meer CO₂: de chemoreceptoren doen sneller ademen, HCO₃⁻ stijgt en de pH daalt.' },
  { id: 'hoogte', familie: 'adem', oorzaak: 'Sinds enkele uren op grote hoogte', bron: BDR, waarden: [v('arteriële pO₂', -1), v('pCO₂', -1), v('ademfrequentie', 1), v('hartfrequentie', 1), v('hemoglobine', 0)], waarom: 'De lage PO₂ prikkelt de ademhaling (pCO₂ ↓), het hart compenseert, en er was nog geen tijd voor extra rode bloedcellen.' },
  { id: 'bloedverlies', familie: 'adem', oorzaak: 'Acuut bloedverlies', bron: BDR, waarden: [v('hemoglobine', -1)], waarom: 'Bij acuut bloedverlies daalt het hemoglobine.', alleenAfleider: true },
  { id: 'inspanning', familie: 'adem', oorzaak: 'Inspanning', bron: BDR, waarden: [v('arteriële pO₂', 0)], waarom: 'Bij inspanning blijft de arteriële pO₂ normaal.', alleenAfleider: true },
  { id: 'obstructie', familie: 'adem', oorzaak: 'Luchtwegobstructie', bron: BDR, waarden: [v('pCO₂', 1)], waarom: 'Bij een luchtwegobstructie stijgt de pCO₂.', alleenAfleider: true },
  // nier
  { id: 'adh-tekort', familie: 'nier', oorzaak: 'Diabetes insipidus', bron: ADH, waarden: [v('urinevolume', 1), v('urineconcentratie', -1), v('bloeddruk', -1)], waarom: 'Zonder ADH: veel verdunde urine, dehydratatie en een zeer lage bloeddruk.' },
  { id: 'aldo-tekort', familie: 'nier', oorzaak: 'Schade aan de bijnierschors', bron: ANH, waarden: [v('urinevolume', 1), v('K⁺ in het bloed', 1), v('bloeddruk', -1)], waarom: 'Minder Na⁺- en waterreabsorptie (meer urine, lagere bloeddruk) en minder K⁺-uitscheiding.' },
  { id: 'dehydratie', familie: 'nier', oorzaak: 'Zweten en te weinig drinken', bron: H6('6.4 Functie: homeostase en negatieve feedback'), waarden: [v('ADH', 1), v('urinevolume', -1), v('urineconcentratie', 1)], waarom: 'De hoge osmolariteit doet ADH stijgen: minder, meer geconcentreerde urine.' },
]

/** Twee patronen zijn te onderscheiden als ze op een gedeelde waarde verschillen. */
/** Past `q` als afleider ook bij de waarden van `p`? Ja als het een getoonde waarde in dezelfde richting geeft (ook via `ook`) en op geen enkele verschilt. */
export function pastOok(p: Patroon, q: Patroon): boolean {
  const alles = [...q.waarden, ...(q.ook ?? [])]
  return alles.some((y) => p.waarden.some((x) => x.naam === y.naam && x.r === y.r)) && !p.waarden.some((x) => alles.some((y) => y.naam === x.naam && y.r !== x.r))
}

export function verschillen(a: Patroon, b: Patroon): boolean {
  return a.waarden.some((x) => b.waarden.some((y) => y.naam === x.naam && y.r !== x.r))
}
