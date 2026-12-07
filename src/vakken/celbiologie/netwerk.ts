// Oorzaak-gevolgnetwerken. Elke route is een gerichte graaf zonder lussen; het teken van een
// effect volgt uit de code (product van de tekens langs de paden), nooit uit een taalmodel.

export type Teken = 1 | -1
export type Kant = [van: string, naar: string, teken: Teken]
export type Ingreep = {
  naam: string
  knoop: string
  /** +1 = meer of actiever, -1 = minder of geblokkeerd */
  richting: Teken
  werking: string
  mutatie?: boolean
}
export type Module = {
  id: string
  titel: string
  context: string
  hoofdstuk: 3 | 4 | 5 | 6
  sectie: string
  klassieker?: string
  /** id → naam van een meetbare grootheid */
  knopen: Record<string, string>
  kanten: Kant[]
  /** zijingangen: enzymen die een stap afremmen (fosfatasen, afbraak) */
  zij?: string[]
  ingrepen: Ingreep[]
}

export const MODULES: Module[] = [
  {
    id: 'camp',
    titel: 'cAMP-cascade (darmepitheel)',
    context: 'Een secretoire darmcel met een Gs-gekoppelde en een Gi-gekoppelde receptor; beide cascades zijn matig actief.',
    hoofdstuk: 5,
    sectie: 'cb5-effector-2-adenylaatcyclase-camp',
    klassieker: 'cholera',
    knopen: {
      rs: 'activiteit van de Gs-gekoppelde receptor', gs: 'hoeveelheid Gsα-GTP', gtpase: 'GTPase-activiteit van Gsα',
      ri: 'activiteit van de Gi-gekoppelde receptor', gi: 'hoeveelheid Giα-GTP', ac: 'activiteit van adenylaatcyclase',
      pde: 'activiteit van fosfodiësterase', camp: 'cAMP-concentratie', pka: 'PKA-activiteit', cftr: 'openingskans van CFTR',
      cl: 'Cl⁻-secretie naar het lumen', water: 'watersecretie',
    },
    kanten: [
      ['rs', 'gs', 1], ['gtpase', 'gs', -1], ['gs', 'ac', 1], ['ri', 'gi', 1], ['gi', 'ac', -1], ['ac', 'camp', 1],
      ['pde', 'camp', -1], ['camp', 'pka', 1], ['pka', 'cftr', 1], ['cftr', 'cl', 1], ['cl', 'water', 1],
    ],
    zij: ['gtpase', 'pde'],
    ingrepen: [
      { naam: 'choleratoxine', knoop: 'gtpase', richting: -1, werking: 'blokkeert de GTPase van Gsα, zodat Gsα actief blijft' },
      { naam: 'cafeïne (een methylxanthine)', knoop: 'pde', richting: -1, werking: 'remt fosfodiësterase' },
      { naam: 'een agonist van de Gs-gekoppelde receptor', knoop: 'rs', richting: 1, werking: 'activeert de receptor' },
      { naam: 'een antagonist van de Gs-gekoppelde receptor', knoop: 'rs', richting: -1, werking: 'bezet de receptor zonder te activeren' },
      { naam: 'een agonist van de Gi-gekoppelde receptor', knoop: 'ri', richting: 1, werking: 'activeert Gi, dat adenylaatcyclase remt' },
      { naam: 'een remmer van adenylaatcyclase', knoop: 'ac', richting: -1, werking: 'maakt minder cAMP' },
      { naam: 'een PKA-remmer', knoop: 'pka', richting: -1, werking: 'blokkeert het kinase' },
      { naam: 'een blokker van CFTR', knoop: 'cftr', richting: -1, werking: 'sluit het Cl⁻-kanaal' },
      { naam: 'een Gsα-mutatie zonder GTPase-activiteit', knoop: 'gtpase', richting: -1, werking: 'Gsα blijft GTP-gebonden', mutatie: true },
      { naam: 'een constitutief actieve Gs-gekoppelde receptor', knoop: 'rs', richting: 1, werking: 'actief zonder ligand', mutatie: true },
      { naam: 'een inactiverende CFTR-mutatie', knoop: 'cftr', richting: -1, werking: 'geen werkend Cl⁻-kanaal', mutatie: true },
    ],
  },
  {
    id: 'gq',
    titel: 'Gq, PLCβ en Ca²⁺ (gladde spier)',
    context: 'Een vasculaire gladde spiercel die via een α₁-receptor matig gestimuleerd wordt.',
    hoofdstuk: 5,
    sectie: 'cb5-signaaltransductie-fosfolipase-cbeta-ip3',
    klassieker: 'adrenerg',
    knopen: {
      r: 'activiteit van de α₁-receptor', gq: 'hoeveelheid Gqα-GTP', plc: 'PLCβ-activiteit', ip3: 'IP₃-concentratie', dag: 'DAG-concentratie',
      ip3r: 'Ca²⁺-vrijstelling uit het ER', trpc: 'Ca²⁺-influx via TRPC', pkc: 'PKC-activiteit', ca: 'cytosolische Ca²⁺-concentratie',
      cam: 'hoeveelheid Ca²⁺-calmoduline', contractie: 'contractie van de spiercel', diameter: 'diameter van het bloedvat',
    },
    kanten: [
      ['r', 'gq', 1], ['gq', 'plc', 1], ['plc', 'ip3', 1], ['plc', 'dag', 1], ['ip3', 'ip3r', 1], ['dag', 'trpc', 1], ['dag', 'pkc', 1],
      ['ip3r', 'ca', 1], ['trpc', 'ca', 1], ['ca', 'pkc', 1], ['ca', 'cam', 1], ['cam', 'contractie', 1], ['contractie', 'diameter', -1],
    ],
    ingrepen: [
      { naam: 'een α₁-agonist', knoop: 'r', richting: 1, werking: 'activeert de receptor' },
      { naam: 'een α₁-antagonist', knoop: 'r', richting: -1, werking: 'blokkeert de receptor' },
      { naam: 'een PLC-remmer', knoop: 'plc', richting: -1, werking: 'PIP₂ wordt niet gesplitst' },
      { naam: 'een blokker van de IP₃-receptor', knoop: 'ip3r', richting: -1, werking: 'geen vrijstelling uit het ER' },
      { naam: 'een TRPC-blokker', knoop: 'trpc', richting: -1, werking: 'geen influx via TRPC' },
      { naam: 'een mutatie die Gq constitutief actief maakt', knoop: 'gq', richting: 1, werking: 'Gqα blijft actief', mutatie: true },
      { naam: 'een inactiverende mutatie van PLCβ', knoop: 'plc', richting: -1, werking: 'geen IP₃ en DAG', mutatie: true },
      { naam: 'een stof die calmoduline wegvangt', knoop: 'cam', richting: -1, werking: 'Ca²⁺ kan zijn doelwit niet activeren' },
    ],
  },
  {
    id: 'no',
    titel: 'NO en cGMP (vaatwand)',
    context: 'Een bloedvat met intact endotheel dat matig door acetylcholine en shear stress gestimuleerd wordt.',
    hoofdstuk: 5,
    sectie: 'cb5-no-cgmp-vaatwand',
    knopen: {
      m3: 'activatie van de M3-receptor op het endotheel', ca: 'Ca²⁺ in de endotheelcel', enos: 'activiteit van NO-synthase', no: 'hoeveelheid NO',
      gc: 'activiteit van guanylaatcyclase', pde5: 'activiteit van cGMP-fosfodiësterase', cgmp: 'cGMP in de gladde spiercel', pkg: 'PKG-activiteit',
      relax: 'relaxatie van de gladde spier', bd: 'bloeddruk',
    },
    kanten: [['m3', 'ca', 1], ['ca', 'enos', 1], ['enos', 'no', 1], ['no', 'gc', 1], ['gc', 'cgmp', 1], ['pde5', 'cgmp', -1], ['cgmp', 'pkg', 1], ['pkg', 'relax', 1], ['relax', 'bd', -1]],
    zij: ['pde5'],
    ingrepen: [
      { naam: 'sildenafil', knoop: 'pde5', richting: -1, werking: 'remt de afbraak van cGMP' },
      { naam: 'acetylcholine op het intacte endotheel', knoop: 'm3', richting: 1, werking: 'geeft via Gq een Ca²⁺-signaal' },
      { naam: 'een muscarine-antagonist (atropine)', knoop: 'm3', richting: -1, werking: 'blokkeert de M3-receptor' },
      { naam: 'een remmer van NO-synthase', knoop: 'enos', richting: -1, werking: 'er wordt geen NO gemaakt' },
      { naam: 'een NO-donor', knoop: 'no', richting: 1, werking: 'levert rechtstreeks NO' },
      { naam: 'een remmer van guanylaatcyclase', knoop: 'gc', richting: -1, werking: 'NO kan geen cGMP vormen' },
      { naam: 'een PKG-remmer', knoop: 'pkg', richting: -1, werking: 'cGMP heeft geen effect' },
      { naam: 'een inactiverende mutatie van eNOS', knoop: 'enos', richting: -1, werking: 'geen NO-synthese', mutatie: true },
    ],
  },
  {
    id: 'mapk',
    titel: 'RTK, Ras en MAP-kinase',
    context: 'Een delende cel die door een groeifactor via een receptortyrosinekinase gestimuleerd wordt.',
    hoofdstuk: 5,
    sectie: 'cb5-ras-map-kinasecascade',
    klassieker: 'mapk',
    knopen: {
      rtk: 'activiteit van de receptortyrosinekinase', sos: 'GRB2-Sos aan de membraan', gap: 'GAP-activiteit', ras: 'hoeveelheid Ras-GTP', raf: 'Raf-activiteit',
      mekp: 'activiteit van de MEK-fosfatase', mek: 'MEK-activiteit', mapkp: 'activiteit van de MAP-kinasefosfatase', mapk: 'MAP-kinase-activiteit',
      cdk: 'hoeveelheid CDK-cycline', rbp: 'fosforylering van Rb', e2f: 'hoeveelheid vrij E2F', prolif: 'celproliferatie',
    },
    kanten: [
      ['rtk', 'sos', 1], ['sos', 'ras', 1], ['gap', 'ras', -1], ['ras', 'raf', 1], ['raf', 'mek', 1], ['mekp', 'mek', -1], ['mek', 'mapk', 1],
      ['mapkp', 'mapk', -1], ['mapk', 'cdk', 1], ['cdk', 'rbp', 1], ['rbp', 'e2f', 1], ['e2f', 'prolif', 1],
    ],
    zij: ['gap', 'mekp', 'mapkp'],
    ingrepen: [
      { naam: 'een blokkerend antilichaam tegen de receptor', knoop: 'rtk', richting: -1, werking: 'het ligand kan de receptor niet activeren' },
      { naam: 'een remmer van de interactie tussen GRB2 en Sos', knoop: 'sos', richting: -1, werking: 'Sos komt niet bij Ras' },
      { naam: 'een Raf-remmer', knoop: 'raf', richting: -1, werking: 'blokkeert Raf' },
      { naam: 'een MEK-remmer', knoop: 'mek', richting: -1, werking: 'blokkeert MEK' },
      { naam: 'een activator van de MEK-fosfatase', knoop: 'mekp', richting: 1, werking: 'MEK wordt sneller gedefosforyleerd' },
      { naam: 'een activator van de MAP-kinasefosfatase', knoop: 'mapkp', richting: 1, werking: 'MAP-kinase wordt sneller uitgeschakeld' },
      { naam: 'een remmer van de MAP-kinasefosfatase', knoop: 'mapkp', richting: -1, werking: 'MAP-kinase blijft langer actief' },
      { naam: 'een remmer van CDK-cycline', knoop: 'cdk', richting: -1, werking: 'Rb blijft ongefosforyleerd' },
      { naam: 'een Ras-mutatie zonder GTPase-activiteit', knoop: 'ras', richting: 1, werking: 'Ras blijft GTP-gebonden', mutatie: true },
      { naam: 'een constitutief actieve Raf-mutant', knoop: 'raf', richting: 1, werking: 'Raf is altijd actief', mutatie: true },
      { naam: 'een getrunceerde receptor die spontaan dimeriseert', knoop: 'rtk', richting: 1, werking: 'het kinase is altijd actief', mutatie: true },
      { naam: 'een inactiverende mutatie van GAP', knoop: 'gap', richting: -1, werking: 'GTP wordt traag gehydrolyseerd', mutatie: true },
    ],
  },
  {
    id: 'pi3k',
    titel: 'Insuline, PI3K en Akt',
    context: 'Een spiercel na een maaltijd: insuline stimuleert de insulinereceptor.',
    hoofdstuk: 5,
    sectie: 'cb5-plcgamma-pi3-kinase-akt',
    knopen: {
      ir: 'activiteit van de insulinereceptor', pi3k: 'PI3-kinase-activiteit', pip3: 'hoeveelheid PIP₃', akt: 'Akt-activiteit',
      glut4: 'aantal GLUT4 in de plasmamembraan', opname: 'glucose-opname', glyc: 'bloedglucose', bad: 'activiteit van Bad', apo: 'apoptose', tor: 'TOR-activiteit', syn: 'eiwitsynthese',
    },
    kanten: [['ir', 'pi3k', 1], ['pi3k', 'pip3', 1], ['pip3', 'akt', 1], ['akt', 'glut4', 1], ['glut4', 'opname', 1], ['opname', 'glyc', -1], ['akt', 'bad', -1], ['bad', 'apo', 1], ['akt', 'tor', 1], ['tor', 'syn', 1]],
    ingrepen: [
      { naam: 'insuline-toediening', knoop: 'ir', richting: 1, werking: 'activeert de receptor' },
      { naam: 'een PI3-kinaseremmer', knoop: 'pi3k', richting: -1, werking: 'PIP₂ wordt niet tot PIP₃ gefosforyleerd' },
      { naam: 'een Akt-remmer', knoop: 'akt', richting: -1, werking: 'blokkeert Akt' },
      { naam: 'een TOR-remmer', knoop: 'tor', richting: -1, werking: 'blokkeert TOR' },
      { naam: 'een constitutief actieve Akt-mutant', knoop: 'akt', richting: 1, werking: 'Akt is altijd actief', mutatie: true },
      { naam: 'een inactiverende mutatie van de insulinereceptor', knoop: 'ir', richting: -1, werking: 'het kinase werkt niet', mutatie: true },
      { naam: 'een mutatie die de exocytose van GLUT4 verhindert', knoop: 'glut4', richting: -1, werking: 'GLUT4 bereikt de membraan niet', mutatie: true },
    ],
  },
  {
    id: 'nmj',
    titel: 'Neuromusculaire junctie',
    context: 'Een α-motorneuron wordt gestimuleerd en prikkelt een skeletspiervezel.',
    hoofdstuk: 4,
    sectie: 'cb4-neuromusculaire-junctie',
    klassieker: 'epp',
    knopen: {
      ap: 'actiepotentialen in het motorneuron', cav: 'Ca²⁺-influx in de presynaps', ves: 'vrijstelling van acetylcholine', ache: 'activiteit van acetylcholinesterase',
      ach: 'acetylcholine in de synaptische spleet', nachr: 'opening van de nAChR', epp: 'grootte en duur van de eindplaatpotentiaal', sr: 'Ca²⁺-vrijstelling uit het SR', contr: 'spiercontractie',
    },
    kanten: [['ap', 'cav', 1], ['cav', 'ves', 1], ['ves', 'ach', 1], ['ache', 'ach', -1], ['ach', 'nachr', 1], ['nachr', 'epp', 1], ['epp', 'sr', 1], ['sr', 'contr', 1]],
    zij: ['ache'],
    ingrepen: [
      { naam: 'tetrodotoxine', knoop: 'ap', richting: -1, werking: 'blokkeert de Na⁺-kanalen: geen actiepotentiaal' },
      { naam: 'een blokker van de presynaptische Ca²⁺-kanalen', knoop: 'cav', richting: -1, werking: 'geen Ca²⁺-signaal in de presynaps' },
      { naam: 'botulinumtoxine', knoop: 'ves', richting: -1, werking: 'knipt SNAREs: de vesikels fuseren niet' },
      { naam: 'een acetylcholinesteraseremmer', knoop: 'ache', richting: -1, werking: 'acetylcholine wordt trager afgebroken' },
      { naam: 'tubocurarine', knoop: 'nachr', richting: -1, werking: 'antagonist van de nAChR' },
    ],
  },
  {
    id: 'beta',
    titel: 'Insulinesecretie in de β-cel',
    context: 'Een β-cel bij een normale tot verhoogde bloedglucose.',
    hoofdstuk: 6,
    sectie: 'cb6-exocytose-constitutief-geregeld',
    knopen: {
      glu: 'bloedglucose', opn: 'glucose-opname via GLUT2', atp: 'ATP-concentratie in de cel', katp: 'openingskans van het ATP-gevoelige K⁺-kanaal',
      vm: 'membraanpotentiaal (depolarisatie)', cav: 'Ca²⁺-influx', ins: 'insulinesecretie',
    },
    kanten: [['glu', 'opn', 1], ['opn', 'atp', 1], ['atp', 'katp', -1], ['katp', 'vm', -1], ['vm', 'cav', 1], ['cav', 'ins', 1]],
    ingrepen: [
      { naam: 'een stijging van de bloedglucose', knoop: 'glu', richting: 1, werking: 'meer glucose-opname' },
      { naam: 'een blokker van het ATP-gevoelige K⁺-kanaal', knoop: 'katp', richting: -1, werking: 'de cel depolariseert' },
      { naam: 'een opener van het ATP-gevoelige K⁺-kanaal', knoop: 'katp', richting: 1, werking: 'de cel hyperpolariseert' },
      { naam: 'een remmer van de glucosestofwisseling', knoop: 'atp', richting: -1, werking: 'er wordt minder ATP gevormd' },
      { naam: 'een blokker van spanningsafhankelijke Ca²⁺-kanalen', knoop: 'cav', richting: -1, werking: 'geen Ca²⁺-signaal' },
    ],
  },
  {
    id: 'statine',
    titel: 'Statines, CYP3A4 en cholesterol',
    context: 'Een patiënt neemt dagelijks simvastatine, dat door CYP3A4 afgebroken wordt.',
    hoofdstuk: 6,
    sectie: 'cb6-lipidesynthese-er',
    klassieker: 'statine',
    knopen: {
      cyp: 'activiteit van CYP3A4', spiegel: 'plasmaconcentratie van simvastatine', red: 'activiteit van HMG-CoA-reductase', mev: 'mevalonaatvorming', chol: 'cholesterolsynthese',
    },
    kanten: [['cyp', 'spiegel', -1], ['spiegel', 'red', -1], ['red', 'mev', 1], ['mev', 'chol', 1]],
    ingrepen: [
      { naam: 'een CYP3A4-remmer (bv. pompelmoessap)', knoop: 'cyp', richting: -1, werking: 'simvastatine wordt trager afgebroken' },
      { naam: 'een CYP3A4-inductor (bv. fenobarbital)', knoop: 'cyp', richting: 1, werking: 'simvastatine wordt sneller afgebroken' },
      { naam: 'een hogere dosis simvastatine', knoop: 'spiegel', richting: 1, werking: 'meer remming van het reductase' },
      { naam: 'stoppen met simvastatine', knoop: 'spiegel', richting: -1, werking: 'het reductase wordt niet meer geremd' },
    ],
  },
  {
    id: 'digitalis',
    titel: 'Na⁺/K⁺-pomp en hartspier',
    context: 'Een hartspiercel waarin de Na⁺/K⁺-pomp en de Na⁺/Ca²⁺-uitwisselaar werken.',
    hoofdstuk: 3,
    sectie: 'cb3-primair-actief-transport-pompen',
    klassieker: 'digitalis',
    knopen: { pomp: 'activiteit van de Na⁺/K⁺-pomp', nai: 'intracellulaire [Na⁺]', ncx: 'Ca²⁺-uitvoer via de Na⁺/Ca²⁺-uitwisselaar', cai: 'intracellulaire [Ca²⁺]', kracht: 'contractiekracht' },
    kanten: [['pomp', 'nai', -1], ['nai', 'ncx', -1], ['ncx', 'cai', -1], ['cai', 'kracht', 1]],
    ingrepen: [
      { naam: 'digitalis (ouabaïne)', knoop: 'pomp', richting: -1, werking: 'remt de Na⁺/K⁺-pomp' },
      { naam: 'een blokker van de Na⁺/Ca²⁺-uitwisselaar', knoop: 'ncx', richting: -1, werking: 'Ca²⁺ wordt minder uitgevoerd' },
      { naam: 'een stimulator van de Na⁺/K⁺-pomp', knoop: 'pomp', richting: 1, werking: 'meer Na⁺ wordt uitgepompt' },
    ],
  },
  {
    id: 'prikkel',
    titel: 'Prikkelbaarheid van een neuron',
    context: 'Een neuron met een lage intracellulaire [Cl⁻] dat excitatorische input krijgt.',
    hoofdstuk: 4,
    sectie: 'cb4-gaba-a-receptor-inhibitie',
    klassieker: 'epsp',
    knopen: {
      gaba: 'activiteit van de GABA_A-receptor', gcl: 'Cl⁻-conductantie', gk: 'K⁺-conductantie', nav: 'aantal beschikbare Na⁺-kanalen',
      drempel: 'stroom die nodig is om de drempel te halen', vuur: 'aantal actiepotentialen',
    },
    kanten: [['gaba', 'gcl', 1], ['gcl', 'drempel', 1], ['gk', 'drempel', 1], ['nav', 'drempel', -1], ['drempel', 'vuur', -1]],
    ingrepen: [
      { naam: 'een benzodiazepine', knoop: 'gaba', richting: 1, werking: 'versterkt de werking van GABA' },
      { naam: 'een barbituraat', knoop: 'gaba', richting: 1, werking: 'activeert de GABA_A-receptor' },
      { naam: 'propofol', knoop: 'gaba', richting: 1, werking: 'GABA_A-agonist' },
      { naam: 'een K⁺-kanaalopener', knoop: 'gk', richting: 1, werking: 'meer K⁺-conductantie' },
      { naam: 'lidocaïne', knoop: 'nav', richting: -1, werking: 'blokkeert spanningsgeschakelde Na⁺-kanalen' },
      { naam: 'tetrodotoxine', knoop: 'nav', richting: -1, werking: 'blokkeert spanningsgeschakelde Na⁺-kanalen' },
    ],
  },
]

export const MODULE_BY_ID = new Map(MODULES.map((m) => [m.id, m]))

/** Effect op alle knopen stroomafwaarts. 0 = twee paden werken elkaar tegen. */
export function propageer(m: Module, bron: string, richting: Teken): Map<string, number> {
  const uit = new Map<string, number>([[bron, richting]])
  const wachtrij = [bron]
  while (wachtrij.length) {
    const van = wachtrij.shift()!
    const s = uit.get(van)!
    for (const [a, b, teken] of m.kanten) {
      if (a !== van) continue
      const nieuw = s * teken
      const oud = uit.get(b)
      if (oud === undefined) uit.set(b, nieuw)
      else if (oud !== nieuw && oud !== 0) uit.set(b, 0)
      else continue
      wachtrij.push(b)
    }
  }
  return uit
}

/** Loopt er een pad van a naar b zonder de knoop `zonder`? */
export function pad(m: Module, a: string, b: string, zonder?: string): boolean {
  if (a === zonder || b === zonder) return false
  const gezien = new Set([a])
  const stapel = [a]
  while (stapel.length) {
    const x = stapel.pop()!
    if (x === b) return true
    for (const [van, naar] of m.kanten)
      if (van === x && naar !== zonder && !gezien.has(naar)) {
        gezien.add(naar)
        stapel.push(naar)
      }
  }
  return false
}

/**
 * Heft `ingreep` het effect van `mutatie` op `meting` op?
 * Ja als ze stroomafwaarts van het defect op élk pad naar de meting ingrijpt, in de andere richting.
 * 'twijfel' (niet als optie gebruiken) als de ingreep op het gemuteerde eiwit zelf werkt, of een
 * rem versterkt terwijl de route al te weinig signaal heeft.
 */
export function herstelt(m: Module, mutatie: Ingreep, ingreep: Ingreep, meting: string): 'ja' | 'nee' | 'twijfel' {
  const zij = (k: string) => (m.zij?.includes(k) ? m.kanten.find(([a]) => a === k) : undefined)
  const zm = zij(mutatie.knoop)
  const defect = zm ? zm[1] : mutatie.knoop
  const richting = (zm ? mutatie.richting * zm[2] : mutatie.richting) as Teken
  if (ingreep.knoop === defect || ingreep.knoop === mutatie.knoop) return 'twijfel'
  const verstoord = propageer(m, defect, richting).get(meting)
  if (!verstoord || propageer(m, ingreep.knoop, ingreep.richting).get(meting) !== -verstoord) return 'nee'
  const zi = zij(ingreep.knoop)
  if (zi && richting < 0) return 'twijfel'
  const punt = zi ? zi[1] : ingreep.knoop
  if (zi && punt === defect) return 'nee'
  if (!pad(m, defect, punt)) return 'nee'
  return punt === meting || !pad(m, defect, meting, punt) ? 'ja' : 'nee'
}

/** Diepte (rij) per knoop voor de tekening. */
export function lagen(m: Module): string[][] {
  const diepte = new Map<string, number>()
  const bereken = (k: string): number => {
    const al = diepte.get(k)
    if (al !== undefined) return al
    const d = Math.max(0, ...m.kanten.filter(([, b]) => b === k).map(([a]) => bereken(a) + 1))
    diepte.set(k, d)
    return d
  }
  Object.keys(m.knopen).forEach(bereken)
  // zijingangen (fosfatasen, enzymen) vlak boven hun doelwit zetten
  for (const k of Object.keys(m.knopen)) {
    if (m.kanten.some(([, b]) => b === k)) continue
    const doelen = m.kanten.filter(([a]) => a === k).map(([, b]) => diepte.get(b)!)
    if (doelen.length) diepte.set(k, Math.max(0, Math.min(...doelen) - 1))
  }
  const rijen: string[][] = []
  for (const k of Object.keys(m.knopen)) (rijen[diepte.get(k)!] ??= []).push(k)
  return rijen.filter(Boolean)
}
