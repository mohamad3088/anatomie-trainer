import type { VideoVerwijzing } from '../components/VideoUitleg'

/**
 * YouTube-uitleg per sectie van de samenvattingen (sleutel = sectie-id, uniek over alle vakken) en per begrip.
 * Alleen kanalen die de gebruiker goedkeurde (nu: Ninja Nerd). `start` en `einde` (seconden) zetten de speler op het
 * juiste onderwerp. Tijden komen uit het transcript en zijn bij benadering: klopt een starttijd niet, pas ze hier aan.
 * Per video nakijken wat erin zit: lange video's (replicatie, transcriptie, translatie) bevatten meerdere onderwerpen.
 */
const NN = 'Ninja Nerd'
const v = (id: string, titel: string, start?: number, einde?: number, opmerking?: string): VideoVerwijzing => ({ id, titel, kanaal: NN, start, einde, opmerking })

// ——— Biochemie
const MM = v('4eLjRcHnMCk', 'Michaelis-Menten Equation')
const MM_LB = v('y43pIHUtjeM', 'Michaelis-Menten & Lineweaver-Burk Plot')
const INHIB = v('jJUoQMLMV2E', 'Enzyme Inhibition', undefined, undefined, 'Competitief, niet-competitief, unconcurrent en irreversibele remming.')
const GLYCOLYSE = v('gggC9vctvBQ', 'Glycolysis')
const FERMENTATIE = v('gggC9vctvBQ', 'Glycolysis: NADH en lactaat', 1680, undefined, 'Het laatste deel van de glycolyse-video: wat er met NADH en pyruvaat gebeurt zonder zuurstof.')
const GLUCONEO = v('YpV96faQOZc', 'Gluconeogenesis')
const REG_GLYC = v('xoqyF6DJZ-Y', 'Regulation of Glycolysis')
const REG_GNG = v('ORIx2WYNWqs', 'Regulation of Gluconeogenesis')
const MITO = v('FXDkK-eZeuk', 'Mitochondria: structure and function')
const OVERGANG = v('5WHFJ0ypeFE', 'Transition phase (pyruvaat naar acetyl-CoA)')
const REG_OVERGANG = v('U1nK68V3SeA', 'Regulation of the transition phase')
const KREBS = v('rr7IRYLqleg', 'Krebs cycle')
const FA_OX1 = v('OyQ1cgBw8HA', 'Fatty acid oxidation: part 1')
const FA_OX2 = v('jxylGoJP9jY', 'Fatty acid oxidation: part 2')
const AMINOZUUR = v('0M-B2dOfcUo', 'Amino acid metabolism')
const ETC_OVER = v('AsD0hOkVZXU', 'Electron transport chain: overview')
const ETC_1 = v('UyTto4Aegss', 'Electron transport chain: detailed, part 1')
const ETC_3_CHEMI = v('leMbiVQlhEo', 'Electron transport chain, part 3: ATP-synthase en chemiosmose', 440, 620)
const ETC_3_ATPS = v('leMbiVQlhEo', 'Electron transport chain, part 3: ATP-synthase', 15, 480)
const DNA_STRUCT = v('S6LXyzZn5Ls', 'DNA Structure & Organization', 1256, 2270, 'Suiker-fosfaatruggengraat, stikstofbasen (purines en pyrimidines), waterstofbruggen, de fosfodiësterbinding en de dubbele helix. Hij zegt soms "ribose" waar hij deoxyribose bedoelt. RNA, ATP en de stabiliteit van DNA versus RNA komen er niet in voor.')
const DNA_CHROMATINE = v('S6LXyzZn5Ls', 'DNA Structure & Organization: de kern, histonen en chromatine', 340, 1230)
const KERN = v('u5MozvAH32c', 'Nucleus: structure and function')
const REPLICATIE_VORK = v('xvWdIi6_fGg', 'DNA Replication: helicase, primase, polymerase en de replicatievork', 1060, 2900)
const REPLICATIE_ORIGIN = v('xvWdIi6_fGg', 'DNA Replication: origins of replication', 555, 730)
const TELOMEREN = v('xvWdIi6_fGg', 'DNA Replication: telomeren en telomerase', 3115, 4000)
const TRANSCRIPTIE_PRO = v('ZrCx98CtJ_4', 'DNA Transcription: RNA-polymerase en sigmafactor', 95)
const TRANSCRIPTIE_EU = v('ZrCx98CtJ_4', 'DNA Transcription: initiatie, elongatie en terminatie (eukaryoot)', 1383, 2940)
const PRE_MRNA = v('ZrCx98CtJ_4', 'DNA Transcription: capping, poly-A-staart en splicing', 3320, 4890)
const TRANSCRIPTIE_REG = v('ZrCx98CtJ_4', 'DNA Transcription: enhancers, silencers en transcriptiefactoren', 880, 1340)
const CODE = v('80kxa1zApUM', 'Translation: de genetische code', 170, 1340)
const TRNA_RIBO = v('80kxa1zApUM', 'Translation: tRNA, aminoacyl-tRNA-synthetase en het ribosoom', 1470, 2290)
const INITIATIE = v('80kxa1zApUM', 'Translation: initiatie', 2295, 3130)
const ELONGATIE = v('80kxa1zApUM', 'Translation: elongatie en terminatie', 3140, 4110)
const NA_TRANSLATIE = v('80kxa1zApUM', 'Translation: modificaties na de translatie', 5140, 5580)
const CELCYCLUS_FASEN = v('LUDws4JrIiI', 'Cell Cycle: G1, S en G2', 165, 1230)
const MITOSE = v('LUDws4JrIiI', 'Cell Cycle: mitose', 1235, 2540)
const CYCLINE_RB = v('9ZoZx2FK9DE', 'Cell Cycle Regulation: cyclines, Cdk en Rb', 1040, 1520)
const P53_CHECK = v('9ZoZx2FK9DE', 'Cell Cycle Regulation: p53 en controlepunten', 1525)
const GROEIFACTOREN = v('9ZoZx2FK9DE', 'Cell Cycle Regulation: groeifactoren en mitogenen', 290, 1200)
const SPERMATOGENESE = v('mjROZrxBdv4', 'Male reproductive system: spermatogenesis', undefined, undefined, 'Gaat over de spermatogenese bij de man; meiose zelf wordt vooral in de samenvatting uitgelegd.')
const UREUM = v('XZEJ5PNvjkk', 'Urea cycle')
const PPP = v('eXXpUxg9vn4', 'Pentose phosphate pathway')

// ——— Celbiologie
const CEL_STRUCTUUR = v('t5DvF5OVr1Y', 'Cell Structure & Function', 25)
const TRANSPORT = 'xHIzfkbj82U'
const TRANSPORT_TITEL = 'Passive & Active Transport | Endocytosis & Exocytosis'
const RUSTPOTENTIAAL = 'Jk_9IhHVOTk'
const RECEPTORPADEN = 'RMV130vU8gA'
const ER = v('X1n2ggpzBbc', 'Endoplasmic Reticulum: structure and function')
const GOLGI = v('TPgyv2411Xo', 'Golgi Apparatus: structure and function')
const LYSOSOOM = v('QtGMAgxv72Y', 'Lysosomes: structure and function')
const CYTOSKELET = 'Msn9eOa2i8I'
const KRUISBRUG = v('UW47uSLcM2g', 'Sliding filament theory, part 3: de dwarsbrugcyclus', 925, 2480)
const NMJ = v('OGTMvG7fN-M', 'Neuromuscular transmission: part 1')

/** Sectie-id → video's. */
export const VIDEOS: Record<string, VideoVerwijzing[]> = {
  // Biochemie
  'h2-s4': [v('iYG_GH1EdEc', 'Cell Membrane Structure & Function: fosfolipiden en cholesterol', 65, 540)],
  'h3-s9': [DNA_STRUCT],
  'h6-s8': [MM, MM_LB],
  'h6-s9': [INHIB],
  'h9-s4': [GLYCOLYSE],
  'h9-s5': [FERMENTATIE],
  'h9-s7': [GLUCONEO],
  'h9-s8': [REG_GLYC, REG_GNG],
  'h10-s3': [MITO],
  'h10-s4': [OVERGANG, REG_OVERGANG],
  'h10-s5': [KREBS],
  'h10-s6': [FA_OX1, FA_OX2, AMINOZUUR],
  'h10-s8': [ETC_OVER, ETC_1],
  'h10-s9': [ETC_3_CHEMI],
  'h10-s10': [ETC_3_ATPS],
  'h16-s4': [DNA_STRUCT],
  'h16-s6': [DNA_CHROMATINE],
  'h16-s8': [KERN],
  'h17-s3': [v('xvWdIi6_fGg', 'DNA Replication: semiconservatieve replicatie', 160, 555)],
  'h17-s4': [REPLICATIE_VORK],
  'h17-s5': [REPLICATIE_ORIGIN],
  'h17-s6': [REPLICATIE_ORIGIN],
  'h17-s7': [TELOMEREN],
  'h18-s3': [TRANSCRIPTIE_PRO],
  'h18-s4': [TRANSCRIPTIE_EU],
  'h18-s6': [PRE_MRNA],
  'h19-s3': [CODE],
  'h19-s4': [TRNA_RIBO],
  'h19-s5': [INITIATIE],
  'h19-s6': [ELONGATIE],
  'h19-s9': [NA_TRANSLATIE],
  'h20-s5': [TRANSCRIPTIE_REG],
  'h24-s2': [CELCYCLUS_FASEN],
  'h24-s3': [MITOSE],
  'h24-s4': [CYCLINE_RB],
  'h24-s5': [P53_CHECK],
  'h24-s6': [GROEIFACTOREN],
  'h25-s7': [SPERMATOGENESE],

  // Celbiologie
  'cb1-architectuur-eukaryote-cel': [CEL_STRUCTUUR],
  'cb1-organellen-vogelvlucht': [CEL_STRUCTUUR],
  'cb2-fluid-mosaic-model': [v('iYG_GH1EdEc', 'Cell Membrane Structure & Function', 15)],
  'cb2-membraaneiwitten-drie-klassen': [v('iYG_GH1EdEc', 'Cell Membrane Structure & Function: integrale en perifere eiwitten', 515, 700)],
  'cb2-topologie-functie-glycosylering': [v('iYG_GH1EdEc', 'Cell Membrane Structure & Function: glycocalyx en glycoproteïnen', 640, 810)],
  'cb2-membraanlipiden-drie-klassen': [v('iYG_GH1EdEc', 'Cell Membrane Structure & Function: fosfolipiden, sfingolipiden en cholesterol', 65, 540)],
  'cb2-asymmetrische-verdeling-lipiden': [v('iYG_GH1EdEc', 'Cell Membrane Structure & Function: flip-flop van lipiden', 1610, 1740)],
  'cb2-fluiditeit-membraan': [v('iYG_GH1EdEc', 'Cell Membrane Structure & Function: fluïditeit en cholesterol', 1065, 1440)],
  'cb3-eenvoudige-diffusie-random-walk': [v(TRANSPORT, 'Passive & Active Transport: eenvoudige diffusie', 30, 640)],
  'cb3-gefaciliteerde-diffusie-carriers-versus': [v(TRANSPORT, 'Passive & Active Transport: kanalen en carriers', 640, 1495)],
  'cb3-toepassing-glucosetransport-glut': [v(TRANSPORT, 'Passive & Active Transport: GLUT en glucosetransport', 1490, 1600)],
  'cb3-primair-actief-transport-pompen': [v(TRANSPORT, 'Passive & Active Transport: primair actief transport en de Na⁺/K⁺-pomp', 1600, 2390)],
  'cb3-secundair-actief-transport': [v(TRANSPORT, 'Passive & Active Transport: secundair actief transport', 2390, 2790)],
  'cb3-na-glucose-cotransporter': [v(TRANSPORT, 'Passive & Active Transport: de Na⁺/glucose-cotransporter (SGLT)', 2810, 3030)],
  'cb3-rustpotentiaal': [v(RUSTPOTENTIAAL, 'Resting Membrane, Graded & Action Potentials: rustmembraanpotentiaal', 15, 735)],
  'cb3-evenwichtspotentiaal': [v(RUSTPOTENTIAAL, 'Resting Membrane, Graded & Action Potentials: evenwichtspotentiaal (Nernst)', 735, 1000)],
  'cb4-neuronen-begrippen-bouw': [v('qOmmqu6_g3s', 'Neuron Anatomy & Function')],
  'cb4-ionale-basis-actiepotentiaal': [v(RUSTPOTENTIAAL, 'Resting Membrane, Graded & Action Potentials: de actiepotentiaal', 2170, 3290)],
  'cb4-integratie-epsp-ipsp-czs': [v(RUSTPOTENTIAAL, 'Resting Membrane, Graded & Action Potentials: EPSP en IPSP', 1160, 2130)],
  'cb4-neuromusculaire-junctie': [NMJ],
  'cb5-membraanreceptoren-versus-intracellulaire-receptoren': [v(RECEPTORPADEN, 'Receptor Pathways', 5)],
  'cb5-informatiestroom-first-second-messengers': [v(RECEPTORPADEN, 'Receptor Pathways: second messengers', 120, 330)],
  'cb5-heterotrimere-g-proteinen-moleculaire': [v(RECEPTORPADEN, 'Receptor Pathways: G-eiwitten', 310, 890)],
  'cb5-effector-2-adenylaatcyclase-camp': [v(RECEPTORPADEN, 'Receptor Pathways: Gs, cAMP en proteïnekinase', 310, 890)],
  'cb5-signaaltransductie-fosfolipase-cbeta-ip3': [v(RECEPTORPADEN, 'Receptor Pathways: Gq, fosfolipase C en IP₃', 860, 1360)],
  'cb5-ca-als-second-messenger': [v(RECEPTORPADEN, 'Receptor Pathways: calcium en calmoduline', 1215, 1350)],
  'cb5-adrenerge-receptoren': [v('ZLW8V7bwW4U', 'Adrenergic receptors')],
  'cb5-nicotine-versus-muscarinereceptor': [v('lvahHd0Bmx4', 'Cholinergic receptors')],
  'cb6-endoplasmatisch-reticulum': [ER],
  'cb6-lipidesynthese-er': [v('X1n2ggpzBbc', 'Endoplasmic Reticulum: lipidesynthese', 850, 1290)],
  'cb6-cytochroom-p450-geneesmiddelen': [v('X1n2ggpzBbc', 'Endoplasmic Reticulum: cytochroom P450', 1320)],
  'cb6-golgi-apparaat': [GOLGI],
  'cb6-modificatie-golgi': [v('TPgyv2411Xo', 'Golgi Apparatus: modificaties', 360)],
  'cb6-sortering-retentie-retrograad-transport': [v('TPgyv2411Xo', 'Golgi Apparatus: retrograad transport', 650)],
  'cb6-endocytotische-route': [v(TRANSPORT, TRANSPORT_TITEL + ': endocytose', 3420)],
  'cb6-fagocytose': [v(TRANSPORT, TRANSPORT_TITEL + ': fagocytose', 3660, 3990)],
  'cb6-receptorgemedieerde-endocytose': [v(TRANSPORT, TRANSPORT_TITEL + ': receptorgemedieerde endocytose en clathrine', 4055, 4540)],
  'cb6-lysosomen': [LYSOSOOM],
  'cb6-aanvoer-cargo-fagocytose-endocytose': [v('QtGMAgxv72Y', 'Lysosomes: fagocytose, endocytose en autofagie', 680, 1330)],
  'cb6-lysosomale-stapelingsziekten': [v('yXLBuy38jQM', 'Tay-Sachs, Fabry, Gaucher, Niemann-Pick')],
  'cb6-peroxisomen': [v('ntM9tyaZJsc', 'Peroxisomes: structure and function')],
  'cb7-microfilamenten-actine': [v(CYTOSKELET, 'Cytoskeleton: actine en microfilamenten', 60, 860)],
  'cb7-microtubuli-opbouw': [v(CYTOSKELET, 'Cytoskeleton: microtubuli', 1165, 1720)],
  'cb7-mtoc-centrosoom': [v(CYTOSKELET, 'Cytoskeleton: het centrosoom', 2385, 2570)],
  'cb8-kinesine-dyneine-motoren-microtubuli': [v(CYTOSKELET, 'Cytoskeleton: kinesine en dyneïne', 1670, 1850)],
  'cb8-cilia-flagella': [v(CYTOSKELET, 'Cytoskeleton: cilia en flagellen', 1845, 2290)],
  'cb8-celmigratie': [v(CYTOSKELET, 'Cytoskeleton: celmigratie', 120, 370)],
  'cb8-myosine-skeletspier': [KRUISBRUG],
  'cb8-dwarsbrugcyclus': [KRUISBRUG],

  // Anatomie
  'an1-anatomische-positie-assen-vlakken': [v('d4qHVe6xmWM', 'Body planes and sections'), v('gfC4t6iyFVc', 'Anatomical orientation, regional and directional terminology')],
  'an1-termen-voor-ligging': [v('gfC4t6iyFVc', 'Anatomical orientation, regional and directional terminology')],
  'an1-regionale-termen': [v('gfC4t6iyFVc', 'Anatomical orientation, regional and directional terminology')],
  'an2-2-1-osteologie-bouw': [v('f3Yruz2VekM', 'Anatomy of the Spine: model')],
  'an2-cervicale-wervels': [v('4Tmjq0K36DY', 'Cervical vertebrae (C3-C7)')],
  'an2-atlas-axis': [v('U3wx14CWPCQ', 'Atlas & Axis (C1-C2)')],
  'an2-thoracale-wervels': [v('0iagFm23eFQ', 'Thoracic vertebrae (T1-T12)')],
  'an2-lumbale-wervels': [v('w0O1cb1kxK8', 'Lumbar vertebrae (L1-L5)')],
  'an2-os-sacrum-os-coccygis': [v('yzjnbOP_x4E', 'Sacrum')],
  'an2-2-5-myologie-rugspieren': [v('ZpJFOn-9NCs', 'Muscles of the back: anatomy model')],
  'an2-2-6-zenuwstelsel-rug': [v('6XtPzcXAqBc', 'Anatomy of the spinal cord and spinal nerves')],
  'an3-3-1-osteologie-syndesmologie': [v('tdlmHi0n0Ss', 'Hip bone & pelvis')],
  'an3-3-2-bekkenbodem': [v('LVazkGgtlfA', 'Muscles of the male and female pelvic floor: model')],
  'an3-3-3-zenuwstelsel-bekken': [v('f7Zig8eBCqY', 'Sacral plexus')],
  'an5-ademhaling': [v('LewPdsjzEic', 'Mechanics of breathing: inspiration, part 2')],
  'an6-opbouw': [v('c-2Yk9rBCcA', 'Anatomy of the thoracic wall', 30)],
  'an6-ribben': [v('dNIq1V8Ph84', 'Rib and sternum anatomy'), v('c-2Yk9rBCcA', 'Anatomy of the thoracic wall: ribben', 125, 440)],
  'an6-sternum': [v('dNIq1V8Ph84', 'Rib and sternum anatomy'), v('c-2Yk9rBCcA', 'Anatomy of the thoracic wall: sternum', 55, 150)],
  'an6-gewrichten': [v('c-2Yk9rBCcA', 'Anatomy of the thoracic wall: gewrichten', 455, 560)],
  'an6-spieren': [v('c-2Yk9rBCcA', 'Anatomy of the thoracic wall: intercostale spieren', 540, 640), v('QisaWVtTC4E', 'Muscles of the thorax & abdomen: model')],
  'an6-diafragma': [v('LewPdsjzEic', 'Mechanics of breathing: inspiration, part 2')],
  'an7-voorste-verticale-buikspieren': [v('QisaWVtTC4E', 'Muscles of the thorax & abdomen: model')],
  'an7-schuine-buikspieren': [v('QisaWVtTC4E', 'Muscles of the thorax & abdomen: model')],
  'an7-plexus-lumbalis': [v('CZ0t2mZL3os', 'Lumbar plexus')],
  'an8-schedel': [v('qKz3LmaxKuE', 'Skull anatomy with labels', 14)],
  'an8-spieren-hals-nek': [v('F_O0Rj3IWn8', 'Muscles of the head & neck: anatomy model')],
  'an8-spieren-hoofd-gelaat': [v('F_O0Rj3IWn8', 'Muscles of the head & neck: anatomy model')],
  'an8-bezenuwing-plexus-cervicalis': [v('c_4BUO6Tdnk', 'Cervical plexus')],

  // Histologie
  'hs3-celjuncties': [v('gmlA8V2zMv4', 'Cell junctions')],
  'hs8-skeletspierweefsel-bouw-spier': [v('UKgbfxPTn_s', 'Skeletal muscle structure and function')],
  'hs8-skeletspiervezel-dwarsstreping': [v('Nrf_g5m8fVM', 'Sarcomere structure: actin & myosin')],
  'hs8-sarcoplasmatisch-reticulum-triaden': [v('A96kAMPZXv8', 'Excitation-contraction coupling, part 2')],
  'hs8-types-skeletspiervezels': [v('EH_Eem-VBZg', 'Muscle fibers: type I')],
  'hs8-bezenuwing-skeletspier': [NMJ],
  'hs8-glad-spierweefsel': [v('2EeUy7xopdo', 'Smooth muscle')],
  'hs9-neuronen': [v('qOmmqu6_g3s', 'Neuron Anatomy & Function')],
  'hs9-neuroglia-overzicht': [v('w2gI-IAokJg', 'Glial cells: astrocytes, oligodendrocytes, Schwann cells, ependymal cells, microglia', 15)],
  'hs9-macroglia-centraal-zenuwstelsel': [v('w2gI-IAokJg', 'Glial cells: astrocyten, oligodendrocyten en ependymcellen', 85, 1520)],
  'hs9-macroglia-perifeer-zenuwstelsel': [v('w2gI-IAokJg', 'Glial cells: satellietcellen en Schwann-cellen', 1535, 2690)],
  'hs9-microglia': [v('w2gI-IAokJg', 'Glial cells: microglia', 3040)],

  // Psychologie
  'ps8-a3-fysiologie-stress': [v('rk2b3X6CU4w', 'Adrenal gland: cortisol'), v('afzWLmd72Rk', 'Adrenal medulla: catecholamines')],
  'ps10-pijn': [v('8IhN6T3mT04', 'Pain modulation: gate control theory')],
}

/** Begrippen waarbij een video past; de eerste regel die past wint (max. 2 video's per begrip). */
const BEGRIP_REGELS: [RegExp, VideoVerwijzing[]][] = [
  [/glycolyse/i, [GLYCOLYSE, REG_GLYC]],
  [/gluconeogenese/i, [GLUCONEO]],
  [/citroenzuurcyclus|krebs|\bcac\b/i, [KREBS]],
  [/pyruvaatdehydrogenase|acetyl-?coa/i, [OVERGANG]],
  [/elektronentransport|ademhalingsketen/i, [ETC_OVER, ETC_1]],
  [/atp-?synthase|chemiosmo|protonengradiënt|protonenmotieve/i, [ETC_3_ATPS]],
  [/mitochondri/i, [MITO]],
  [/michaelis|\bvmax\b|\bk[ₘm]\b|lineweaver/i, [MM, MM_LB]],
  [/competitie|inhibitor|enzymremming/i, [INHIB]],
  [/β-oxidatie|vetzuuroxidatie|carnitine/i, [FA_OX1, FA_OX2]],
  [/ureum/i, [UREUM]],
  [/pentosefosfaat/i, [PPP]],
  [/nucleosoom|histon|chromatine|heterochromatine|euchromatine/i, [DNA_CHROMATINE]],
  [/dubbele helix|nucleotide|purine|pyrimidine|fosfodi[eë]ster|glycosidebinding|stikstofbase/i, [DNA_STRUCT]],
  [/celkern|kernporie|kernmembraan|nucleolus/i, [KERN]],
  [/telomeer|telomerase/i, [TELOMEREN]],
  [/replicatie|okazaki|helicase|primase|topo-?isomerase|dna-polymerase|replicatievork/i, [REPLICATIE_VORK]],
  [/splicing|spliceosoom|intron|exon|poly-?a|capping/i, [PRE_MRNA]],
  [/transcriptie|promotor|rna-polymerase|sigmafactor|enhancer/i, [TRANSCRIPTIE_EU]],
  [/aminoacyl|trna|ribosoom/i, [TRNA_RIBO]],
  [/genetische code|codon|wobble/i, [CODE]],
  [/translatie|initiatiefactor|elongatiefactor/i, [INITIATIE, ELONGATIE]],
  [/mitose|metafase|anafase|kinetochoor|spoelfiguur/i, [MITOSE]],
  [/cycline|cdk|retinoblastoom|p53|controlepunt/i, [CYCLINE_RB, P53_CHECK]],
  [/groeifactor|mitogeen/i, [GROEIFACTOREN]],
  [/spermatogenese/i, [SPERMATOGENESE]],
]

export function videosVoorBegrip(term: string): VideoVerwijzing[] {
  for (const [re, lijst] of BEGRIP_REGELS) if (re.test(term)) return lijst.slice(0, 2)
  return []
}

export function videosVoorSectie(sectie: string): VideoVerwijzing[] {
  return VIDEOS[sectie] ?? []
}
