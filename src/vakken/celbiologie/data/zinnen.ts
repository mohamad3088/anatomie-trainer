// Aanvulzinnen en volgordes, uit de samenvatting.
type Basis = { id: string; titel: string; hoofdstuk: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8; sectie: string; uitleg: string[]; klassieker?: string }
export type Aanvulzin = Basis & { zin: string; gaten: { juist: string; fout: string; mis?: string }[] }
export type Volgorde = Basis & { vraag: string; stappen: string[] }

export const AANVULZINNEN: Aanvulzin[] = [
  {
    id: 'fluiditeit', titel: 'fluïditeit', hoofdstuk: 2, sectie: 'cb2-fluiditeit-membraan', klassieker: 'tm',
    zin: 'Meer onverzadigde vetzuren {1} de smelttemperatuur en {2} de laterale beweeglijkheid bij 37 °C.',
    gaten: [{ juist: 'verlagen', fout: 'verhogen', mis: 'richting-omgekeerd' }, { juist: 'verhogen', fout: 'verlagen', mis: 'richting-omgekeerd' }],
    uitleg: ['Een cis-dubbele binding geeft een knik: de pakking is losser, Tm daalt en de membraan is fluïder.'],
  },
  {
    id: 'sglt', titel: 'SGLT1', hoofdstuk: 3, sectie: 'cb3-toepassing-glucose-vochtopname-dunne',
    zin: 'SGLT1 vervoert glucose {1} {2} de concentratiegradiënt, in de {3} membraan van de enterocyt.',
    gaten: [{ juist: 'actief', fout: 'passief', mis: 'actief-passief' }, { juist: 'tegen', fout: 'volgens', mis: 'richting-omgekeerd' }, { juist: 'apicale', fout: 'basolaterale', mis: 'eigenschap-verwisseld' }],
    uitleg: ['SGLT1 is secundair actief (Na⁺-gradiënt), zit apicaal en kan glucose tegen zijn gradiënt opnemen.'],
  },
  {
    id: 'ca-pompen', titel: 'Ca²⁺-pompen', hoofdstuk: 3, sectie: 'cb3-primair-actief-transport-pompen',
    zin: 'De PMCA verplaatst {1} Ca²⁺ per ATP en SERCA {2} Ca²⁺ per ATP.',
    gaten: [{ juist: '1', fout: '2', mis: 'stoichiometrie-genegeerd' }, { juist: '2', fout: '3', mis: 'stoichiometrie-genegeerd' }],
    uitleg: ['PMCA: 1 Ca²⁺ per ATP. SERCA: 2 Ca²⁺ per ATP.'],
  },
  {
    id: 'gaba-flux', titel: 'IPSP', hoofdstuk: 4, sectie: 'cb4-postsynaps-ligandgestuurde-ionenkanalen', klassieker: 'epsp',
    zin: 'Bij een lage [Cl⁻] in het neuron geeft GABA een {1} stroom, wat neerkomt op een {2} van Cl⁻ en een {3}.',
    gaten: [{ juist: 'uitwaartse', fout: 'inwaartse', mis: 'stroom-flux-anion' }, { juist: 'influx', fout: 'efflux', mis: 'stroom-flux-anion' }, { juist: 'hyperpolarisatie', fout: 'depolarisatie', mis: 'epsp-ipsp' }],
    uitleg: ['Negatieve ionen naar binnen = positieve (uitwaartse) stroom. Vm gaat omlaag: IPSP.'],
  },
  {
    id: 'ach-nmj', titel: 'acetylcholine in de NMJ', hoofdstuk: 4, sectie: 'cb4-neuromusculaire-junctie',
    zin: 'Acetylcholine opent in de eindplaat een {1}, waardoor vooral {2} binnenstroomt en de spiercel {3}.',
    gaten: [{ juist: 'niet-selectief kationkanaal', fout: 'anionkanaal', mis: 'kanaal-ion' }, { juist: 'Na⁺', fout: 'Cl⁻', mis: 'kanaal-ion' }, { juist: 'depolariseert', fout: 'hyperpolariseert', mis: 'epsp-ipsp' }],
    uitleg: ['De nAChR is een niet-selectief kationkanaal; bij de rustpotentiaal is de netto stroom inwaarts (Na⁺).'],
  },
  {
    id: 'g-cyclus', titel: 'G-eiwit', hoofdstuk: 5, sectie: 'cb5-heterotrimere-g-proteinen-moleculaire',
    zin: 'De actieve GPCR laat Gα {1} loslaten en {2} binden; het signaal stopt door de {3} van Gα.',
    gaten: [{ juist: 'GDP', fout: 'GTP', mis: 'volgorde-omgedraaid' }, { juist: 'GTP', fout: 'GDP', mis: 'volgorde-omgedraaid' }, { juist: 'GTPase-activiteit', fout: 'kinase-activiteit', mis: 'eigenschap-verwisseld' }],
    uitleg: ['GDP uit, GTP in: aan. Hydrolyse van GTP door Gα zelf: uit.'],
  },
  {
    id: 'secretie-golgi', titel: 'transport door het Golgi', hoofdstuk: 6, sectie: 'cb6-golgi-apparaat',
    zin: 'Van ER naar cis-Golgi gaat cargo in {1}-vesikels; van cis naar trans door {2}; terug gaan enzymen in {3}-vesikels.',
    gaten: [{ juist: 'COPII', fout: 'COPI', mis: 'copi-copii' }, { juist: 'cisternale maturatie', fout: 'clathrinevesikels', mis: 'compartiment-golgi' }, { juist: 'COPI', fout: 'COPII', mis: 'copi-copii' }],
    uitleg: ['COPII anterograad uit het ER, maturatie binnen het Golgi, COPI retrograad.'],
  },
  {
    id: 'pc-lipide', titel: 'fosfatidylcholine', hoofdstuk: 2, sectie: 'cb2-membraanlipiden-drie-klassen',
    zin: 'Fosfatidylcholine heeft een {1}-skelet, een netto lading van {2} en zit vooral in het {3} blad van de plasmamembraan.',
    gaten: [{ juist: 'glycerol', fout: 'sfingosine', mis: 'eigenschap-verwisseld' }, { juist: '0', fout: '−1', mis: 'aa-lading' }, { juist: 'exoplasmatische', fout: 'cytosolische', mis: 'eigenschap-verwisseld' }],
    uitleg: ['PC is een fosfoglyceride met een zwitterionische kop (netto 0) en zit overwegend buiten.'],
  },
  {
    id: 'kinesine-vesikel', titel: 'axonaal transport', hoofdstuk: 8, sectie: 'cb8-kinesine-dyneine-motoren-microtubuli', klassieker: 'kinesine',
    zin: 'Vesikels met neurotransmitter worden door {1} over {2} {3} naar de presynaps vervoerd.',
    gaten: [{ juist: 'kinesine', fout: 'dyneine', mis: 'plus-min' }, { juist: 'microtubuli', fout: 'actinefilamenten', mis: 'eigenschap-verwisseld' }, { juist: 'anterograad', fout: 'retrograad', mis: 'plus-min' }],
    uitleg: ['Naar buiten (plus-einde) rijdt kinesine over microtubuli: anterograad transport.'],
  },
]

export const VOLGORDES: Volgorde[] = [
  {
    id: 'g-cyclus', titel: 'cyclus van het trimere G-eiwit', hoofdstuk: 5, sectie: 'cb5-heterotrimere-g-proteinen-moleculaire', klassieker: 'stappen',
    vraag: 'Zet de stappen van de G-eiwitcyclus in de juiste volgorde.',
    stappen: ['Het ligand bindt de GPCR', 'GDP komt los van Gα', 'GTP bindt op Gα', 'Gα-GTP laat Gβγ los en activeert de effector', 'Gα hydrolyseert GTP en bindt weer Gβγ'],
    uitleg: ['De receptor werkt als uitwisselingsfactor; de GTPase van Gα zet het signaal uit.'],
  },
  {
    id: 'insuline', titel: 'insuline naar GLUT4', hoofdstuk: 5, sectie: 'cb5-plcgamma-pi3-kinase-akt', klassieker: 'stappen',
    vraag: 'Insuline stimuleert de glucose-opname in een spiercel. In welke volgorde?',
    stappen: ['Autofosforylering van de insulinereceptor', 'PI3-kinase bindt de receptor en wordt actief', 'Fosforylering van PIP₂ tot PIP₃', 'Activatie van Akt', 'Exocytose van GLUT4-vesikels'],
    uitleg: ['Eerst de receptor, dan de lipidekinase, dan Akt, dan de vesikels.'],
  },
  {
    id: 'mapk', titel: 'RTK tot MAP-kinase', hoofdstuk: 5, sectie: 'cb5-ras-map-kinasecascade', klassieker: 'mapk',
    vraag: 'Zet de MAP-kinasecascade in de juiste volgorde.',
    stappen: ['Dimerisatie en autofosforylering van de RTK', 'GRB2-Sos bindt op fosfotyrosine', 'Ras wisselt GDP voor GTP', 'Raf fosforyleert MEK', 'MEK fosforyleert MAP-kinase', 'MAP-kinase activeert transcriptiefactoren in de kern'],
    uitleg: ['RTK → GRB2-Sos → Ras → Raf → MEK → MAPK → kern.'],
  },
  {
    id: 'no', titel: 'ACh tot vaatverwijding', hoofdstuk: 5, sectie: 'cb5-no-cgmp-vaatwand', klassieker: 'stappen',
    vraag: 'Acetylcholine geeft vaatverwijding. In welke volgorde verlopen de stappen?',
    stappen: ['IP₃ stelt Ca²⁺ vrij in de endotheelcel', 'Ca²⁺-calmoduline activeert NO-synthase', 'NO activeert guanylaatcyclase in de gladde spiercel', 'cGMP activeert proteïnekinase G', 'De gladde spiercel relaxeert'],
    uitleg: ['Endotheel maakt NO; de spiercel maakt cGMP.'],
  },
  {
    id: 'camp', titel: 'adrenaline en glycogeenafbraak', hoofdstuk: 5, sectie: 'cb5-effector-2-adenylaatcyclase-camp',
    vraag: 'Adrenaline activeert een β-receptor. In welke volgorde?',
    stappen: ['Gs wisselt GDP voor GTP', 'Gsα activeert adenylaatcyclase', 'De cAMP-concentratie stijgt', 'cAMP maakt de katalytische subeenheden van PKA vrij', 'PKA fosforyleert doelwiteiwitten'],
    uitleg: ['Receptor → G-eiwit → enzym → second messenger → kinase.'],
  },
  {
    id: 'insuline-route', titel: 'weg van insuline door de cel', hoofdstuk: 6, sectie: 'cb6-secretorische-route', klassieker: 'route',
    vraag: 'Welke weg legt insuline af in de β-cel?',
    stappen: ['Translocatie in het lumen van het ruw ER', 'Transport in COPII-vesikels', 'Aankomst in het cis-Golgi', 'Sortering in het trans-Golgi-netwerk', 'Opslag in een secretorisch vesikel', 'Exocytose na een Ca²⁺-signaal'],
    uitleg: ['Secretorische route met geregelde exocytose.'],
  },
  {
    id: 'nglyc', titel: 'N-glycosylering van een lysosomaal enzym', hoofdstuk: 6, sectie: 'cb6-n-glycosylering', klassieker: 'stappen',
    vraag: 'Zet de bewerking van de suikerketen van een zure hydrolase in volgorde.',
    stappen: ['Mannose wordt in het cytosolische blad aan dolicholfosfaat gekoppeld', 'Flip van de suikerketen naar het ER-lumen', 'Oligosaccharyltransferase zet de keten op een Asn', 'Glucoses worden afgeknipt', 'Mannose wordt tot mannose-6-fosfaat gefosforyleerd in het Golgi'],
    uitleg: ['Opbouw op dolichol, flip, overdracht, trimming, daarna de M6P-tag.'],
  },
  {
    id: 'rme', titel: 'opname van LDL', hoofdstuk: 6, sectie: 'cb6-receptorgemedieerde-endocytose',
    vraag: 'Zet de opname van LDL in de juiste volgorde.',
    stappen: ['LDL bindt de LDL-receptor', 'AP2 bindt NPXY en rekruteert clathrine', 'Dynamine snoert het vesikel af', 'De mantel valt uiteen', 'In het zure endosoom laat LDL los', 'De receptor keert terug naar de plasmamembraan'],
    uitleg: ['Binding, mantel, afsnoering, ontmanteling, aanzuring, recyclage.'],
  },
  {
    id: 'copii', titel: 'vorming van een COPII-vesikel', hoofdstuk: 6, sectie: 'cb6-copii-copi-gtpase-schakelaars', klassieker: 'copii',
    vraag: 'In welke volgorde ontstaat en verdwijnt een COPII-mantel?',
    stappen: ['Sec12 wisselt GDP op Sar1 voor GTP', 'Sar1-GTP zakt in de ER-membraan', 'Sec23/24 selecteert de cargo', 'Sec13/31 vormt het rooster en het vesikel snoert af', 'GTP-hydrolyse door Sar1 laat de mantel uiteenvallen'],
    uitleg: ['Sar1 werkt als timer voor de mantel.'],
  },
  {
    id: 'synaps', titel: 'chemische transmissie', hoofdstuk: 4, sectie: 'cb4-chemische-synaps-overzicht',
    vraag: 'Zet de gebeurtenissen aan de neuromusculaire junctie in volgorde.',
    stappen: ['Actiepotentiaal bereikt het axonuiteinde', 'Ca²⁺ stroomt de presynaps binnen', 'Vesikels met acetylcholine fuseren', 'Acetylcholine opent de nAChR', 'De eindplaatpotentiaal lokt een actiepotentiaal in de spiervezel uit'],
    uitleg: ['Elektrisch → chemisch → elektrisch.'],
  },
  {
    id: 'dwarsbrug', titel: 'dwarsbrugcyclus', hoofdstuk: 8, sectie: 'cb8-dwarsbrugcyclus', klassieker: 'myosine',
    vraag: 'Een myosinehoofdje zit in rigor op actine. Wat gebeurt daarna, in volgorde?',
    stappen: ['ATP bindt en myosine laat los van actine', 'ATP wordt gehydrolyseerd en het hoofdje spant', 'Myosine-ADP·Pi bindt opnieuw actine', 'Pi komt vrij en de power stroke volgt', 'ADP komt vrij: opnieuw rigor'],
    uitleg: ['ATP-binding lost, hydrolyse spant, Pi-afgifte trekt.'],
  },
  {
    id: 'kinesine', titel: 'stap van kinesine', hoofdstuk: 8, sectie: 'cb8-kinesine-dyneine-motoren-microtubuli', klassieker: 'kinesine',
    vraag: 'Zet de stappen van de hand-over-handbeweging van kinesine-1 in volgorde.',
    stappen: ['ATP bindt op het voorste hoofdje', 'De linker verandert en zwaait het achterste hoofdje naar voren', 'Het nieuwe voorste hoofdje bindt de volgende bindingsplaats', 'Het (nu) achterste hoofdje hydrolyseert ATP', 'Het achterste hoofdje laat los van de microtubulus'],
    uitleg: ['Zo blijft altijd één hoofdje gebonden: processiviteit.'],
  },
  {
    id: 'ec', titel: 'excitatie-contractiekoppeling', hoofdstuk: 8, sectie: 'cb8-dwarsbrugcyclus',
    vraag: 'Zet de excitatie-contractiekoppeling in skeletspier in volgorde.',
    stappen: ['De actiepotentiaal loopt de T-tubulus in', 'DHPR verandert van conformatie en opent de RyR', 'Ca²⁺ komt vrij uit het sarcoplasmatisch reticulum', 'Ca²⁺ bindt troponine C', 'Tropomyosine verschuift en dwarsbruggen vormen zich'],
    uitleg: ['Spanning → Ca²⁺-vrijstelling → troponine → tropomyosine.'],
  },
]
