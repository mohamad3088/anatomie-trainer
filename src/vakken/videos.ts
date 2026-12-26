import type { VideoVerwijzing } from '../components/VideoUitleg'
import NEFRO from './nefro/inhoud/videos.json'
import ADEM from './adem/inhoud/videos.json'
import EPI from './epidemiologie/inhoud/videos.json'
import ZORG from './zorgtraject/inhoud/videos.json'
import THKBIO from './biologie-thk/inhoud/videos.json'
import MPV from './mpv/inhoud/videos.json'
import BIOFYS from './biofysica/inhoud/videos.json'
import BLOED from './bloedsomloop/inhoud/videos.json'

/**
 * YouTube-uitleg per sectie van de samenvattingen (sleutel = sectie-id, uniek over alle vakken) en per begrip.
 * Alleen kanalen die de gebruiker goedkeurde (nu: Ninja Nerd, Kenhub, Professor Dave Explains). `start` en `einde` (seconden) zetten de speler op het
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

// ——— Tweede en derde kanaal: Kenhub (anatomie/histologie) en Professor Dave Explains (algemeen).
// Titels uit de zoekresultaten van het kanaal; geen starttijden (korte video's, of gewoon vanaf het begin).
const kh = (id: string, titel: string, opmerking?: string): VideoVerwijzing => ({ id, titel, kanaal: 'Kenhub', opmerking })
const pd = (id: string, titel: string, opmerking?: string): VideoVerwijzing => ({ id, titel, kanaal: 'Professor Dave Explains', opmerking })
const PREVIEW = 'Korte voorproef (± 3 min) van Kenhub.'

const EXTRA: Record<string, VideoVerwijzing[]> = {
  // Anatomie (Kenhub)
  'an1-termen-voor-beweging': [kh('KySZ-WQZ5j4', 'Types of body movements', PREVIEW)],
  'an1-skelet-botten': [kh('e33A3IWrG3g', 'Types of bones in the human skeleton'), kh('yIJ0dHmkMwE', 'Skeletal system: anatomical terminology')],
  'an1-arthrologie-botverbindingen': [kh('bfiUnhAHt8Q', 'Soorten gewrichten in het menselijk lichaam')],
  'an1-synoviale-gewricht': [kh('S3pdFxXQNiY', 'Types of synovial joints', PREVIEW)],
  'an1-huid-fasciae': [kh('whO2ndoMnsQ', 'Integumentary system: anatomical terminology')],
  'an1-myologie-spieren': [kh('VUzhweM2YDQ', 'Muscular system: anatomical terminology'), kh('1h5l78st7wQ', 'Hoe worden spieren benoemd?')],
  'an1-zenuwstelsel-andere-orgaanstelsels': [kh('FNYn3HhLw8U', 'Nervous system: anatomical terminology')],
  'an2-krommingen-wervelkolom': [kh('n8PNzmZoAWI', 'What would happen if your spine had no curves?')],
  'an2-gemeenschappelijke-kenmerken-wervel': [kh('PM8-C6Lzpso', 'Thoracic vertebrae vs. lumbar vertebrae')],
  'an2-2-3-syndesmologie-verbindingen': [kh('hEjdBY6CZr8', 'Craniovertebral ligaments and joints', PREVIEW), kh('nwmf-jV6N7Y', 'Costovertebral joints and ligaments', PREVIEW)],
  'an2-2-4-bewegingen-wervelkolom': [kh('hruccsw8nQE', 'Wervelkolom: anatomie en functie')],
  'an5-bewegingen-scapula': [kh('f3I0288WoDM', 'Shoulder girdle: muscles and movements')],
  'an5-bewegingen-nek-hoofd': [kh('hcDHwSs9DI0', 'Scalene muscles of the neck', PREVIEW)],
  'an7-functie-bezenuwing-buikspieren': [kh('_G__kbKFRFg', 'Muscles of the abdominal wall')],
  'an7-lieskanaal': [kh('kyysICQWXH4', 'Anatomy of the inguinal canal')],
  'an7-dijkanaal-lendendriehoek': [kh('8yZBBpOx-mU', 'Boundaries of the adductor canal')],
  'an8-os-hyoideum': [kh('YBDWOm1RSOk', 'Hyoid bone: cartilages, membranes and ligaments'), kh('0AxsGqGY1qw', 'Muscles attached to the hyoid bone')],
  // Mechanica (Professor Dave)
  'an4-wetten-newton': [pd('1XSyyjcEHo0', 'De eerste bewegingswet van Newton'), pd('xzA6IBWUEDE', "Newton's second law: F = ma"), pd('y61_VPKH2B4', "Newton's third law")],
  'an4-krachtmoment': [pd('jNc2SflUl9U', 'Angular motion and torque')],
  'an4-arbeid-vectoren': [pd('KBSCMTYaH1s', 'Inleiding tot vectoren'), pd('zVRH9d5PW8g', 'Arbeid en energie')],
  // Histologie (Kenhub)
  'hs1-kleuren-coupes': [kh('1wiQsGNg0T0', 'Basic histological staining methods', PREVIEW)],
  'hs1-lichtmicroscoop': [kh('P4ZVFc3K6nM', 'How to examine histology slides', PREVIEW)],
  'hs4-algemene-kenmerken': [kh('J-U51Z4Pr7o', '4 basic tissue types'), kh('2EhySgXAX9A', 'Simple epithelium', PREVIEW)],
  'hs4-indeling-epithelen': [kh('2EhySgXAX9A', 'Simple epithelium', PREVIEW), kh('ZzAKjxqVHlA', 'What is stratified epithelium?', PREVIEW)],
  'hs5-exocriene-klieren': [kh('OCwFj9ow-Tk', 'What is a gland?'), kh('QdGjw1mDADU', 'Sweat glands', PREVIEW)],
  'hs5-wat-is-kliercel': [kh('OCwFj9ow-Tk', 'What is a gland?')],
  'hs6-vezels': [kh('YZINLeviTIs', 'Reticular connective tissue', PREVIEW)],
  'hs6-gewone-bindweefsels': [kh('uMNYOTJqsHs', 'What is loose connective tissue?', PREVIEW), kh('R76OZQaCcrw', 'Dense connective tissue', PREVIEW)],
  'hs6-kraakbeen': [kh('YXXi8JaSxLg', 'Hyaline cartilage', PREVIEW), kh('Qshz_deDO0Y', 'Elastic cartilage', PREVIEW), kh('jf1ymnvVX7s', 'Fibrocartilage', PREVIEW)],
  'hs7-histologische-types': [kh('4AmOnF0V4Vw', 'Bone tissue: structure and histology', PREVIEW)],
  'hs7-samenstelling': [kh('4AmOnF0V4Vw', 'Bone tissue: structure and histology', PREVIEW)],
  'hs7-histogenese-vier-types-beenvorming': [kh('b3S39a_ESlE', 'Histology of intramembranous ossification'), kh('3WBz2S9_mn8', 'Histology of endochondral ossification')],
  'hs8-hartspierweefsel': [kh('KJ6GNcN8Ggc', 'Histology of cardiomyocytes')],
  'hs9-perifeer-zenuwstelsel': [kh('q1qpOvy-q7s', 'Peripheral nerves', PREVIEW), kh('gP-udTSPeK0', 'Histology of ganglion cells')],
  'hs9-centraal-zenuwstelsel': [kh('nm3jPxNYajI', 'Cerebral cortex', PREVIEW)],
  // Biochemie (Professor Dave)
  'h2-s2': [pd('ULiLt2rtpAg', 'Koolstof: het element van het leven')],
  'h3-s2': [pd('EweuU2fEgjw', 'Protein structure')],
  'h3-s3': [pd('J6R8zDAl_vw', 'Amino acids')],
  'h3-s4': [pd('EweuU2fEgjw', 'Protein structure')],
  'h3-s5': [pd('EweuU2fEgjw', 'Protein structure')],
  'h3-s6': [pd('EweuU2fEgjw', 'Protein structure')],
  'h3-s10': [pd('wFYsufJ9XMM', 'Carbohydrates part 1: simple sugars')],
  'h3-s11': [pd('FILqt0nSiRo', 'Carbohydrates part 2: polysaccharides')],
  'h3-s12': [pd('kNDh1Ba0U9k', 'Lipids part 1: TAGs and fatty acids'), pd('3z4XNWCnY-I', 'Lipids part 2: steroids')],
  'h5-s4': [pd('8N1BxHgsoOw', 'De wetten van de thermodynamica, entropie en Gibbs-vrije energie')],
  'h5-s5': [pd('8N1BxHgsoOw', 'De wetten van de thermodynamica, entropie en Gibbs-vrije energie')],
  'h6-s2': [pd('fEXq_RvnYgI', 'Energy diagrams, catalysts and reaction mechanisms')],
  'h6-s3': [pd('H_1ULIKzwfA', 'Enzymen: de fabrieksarbeiders van de natuur')],
  'h17-s8': [pd('sX6LncNjTFU', 'Mechanismen van DNA-schade en -herstel')],
  'h17-s9': [pd('sX6LncNjTFU', 'Mechanismen van DNA-schade en -herstel')],
  'h17-s11': [pd('IiPL5HgPehs', 'CRISPR-Cas9-technologie voor genoomeditie')],
  'h20-s2': [pd('J9jhg90A7Lw', 'Regulatie van genexpressie: operons, epigenetica en transcriptiefactoren')],
  'h24-s7': [pd('Ft-2LCqmdQY', 'Apoptose: geprogrammeerde celdood')],
  'h25-s3': [pd('k2DBsovDXxE', 'Meiose, gameten en de menselijke levenscyclus')],
  'h25-s6': [pd('mKnbGnEQO8M', 'Verandering van het aantal chromosomen en de structuur ervan')],
  'h25-s8': [pd('3f_eisNPpnc', 'Mendeliaanse genetica en Punnett-vierkanten')],
  'h25-s9': [pd('wrtLyLwt51o', 'Genkoppeling en genetische kaarten')],
  // Celbiologie (Professor Dave)
  'cb1-drie-levensdomeinen': [pd('EC-U6tv6Wf4', 'Eencellig leven deel 1: bacteriën'), pd('viJhnEJhj54', 'Eencellig leven deel 2: archaea en protisten')],
  'cb3-osmolariteit-versus-toniciteit': [pd('AcrqIxt8am8', 'Structure of the cell membrane: active and passive transport')],
  'cb4-neurotransmitters': [pd('LOHKVp8hn7o', 'Neurotransmitters: type, structuur en functie')],
  'cb4-synaptische-communicatie': [pd('zHJ3h675nNk', 'Neurale geleiding, actiepotentiaal en synaptische transmissie')],
  'cb5-g-proteinegekoppelde-receptoren': [pd('VatdTJka3_M', 'Receptors: signal transduction and phosphorylation cascade')],
  // Psychologie (Professor Dave)
  'ps1-voorlopers-psychologie': [pd('_qqwq8EmTY4', 'Een korte geschiedenis van de psychologie')],
  'ps1-eerste-scholen-psychologie': [pd('_qqwq8EmTY4', 'Een korte geschiedenis van de psychologie')],
  'ps1-onderzoeksmethoden-psychologie': [pd('DcxL7hhVruk', 'Methods of testing in psychology')],
  'ps1-psychotherapeutische-orientaties': [pd('Tj78hi1c9Bk', 'Klinische psychologie deel 1: Freud en de psychoanalyse'), pd('Z6D_epfNxQ4', 'Clinical psychology part 2: present-day therapy')],
  'ps2-kindertijd-b2-cognitieve-ontwikkeling': [pd('eJTIo_MhG3M', 'Inleiding tot de ontwikkelingspsychologie: Piagets stadia')],
  'ps3-waarom-hebben-we-emoties': [pd('DpNHiR1DIKc', 'De psychologie van emotie')],
  'ps3-theorieen-over-hoe-emotie': [pd('DpNHiR1DIKc', 'De psychologie van emotie')],
  'ps4-geheugenmodel-atkinson-shiffrin': [pd('PQDiUKwXLVI', 'Informatieopslag en de hersenen: leren en geheugen')],
  'ps4-werkgeheugen': [pd('PQDiUKwXLVI', 'Informatieopslag en de hersenen: leren en geheugen')],
  'ps8-a4-psychologische-dimensies-stress': [pd('zUafO9dJYlY', 'De fysiologie van emotie en stress')],
}
// Extra koppelingen met hoofdstuktijden uit YouTube (hoofdstukindeling van de Ninja Nerd-video's), seconden.
const nn = (id: string, titel: string, start: number, einde?: number, opmerking?: string) => v(id, titel, start, einde, opmerking)
const TR = (onderdeel: string, start: number, einde: number) => nn(TRANSPORT, `${TRANSPORT_TITEL}: ${onderdeel}`, start, einde)
const AP = (onderdeel: string, start: number, einde: number) => nn(RUSTPOTENTIAAL, `Rustmembraan, gegradeerd en actiepotentialen: ${onderdeel}`, start, einde)
const EXTRA2: Record<string, VideoVerwijzing[]> = {
  'cb3-macroscopische-diffusie-eerste-wet': [TR('eenvoudige diffusie', 31, 637)],
  'cb3-indeling-membraantransport': [TR('overzicht van passief en actief transport', 31, 3429)],
  'cb3-mechanisme-uniporter': [TR('gefaciliteerde diffusie', 637, 1606)],
  'cb3-eigenschappen-carriertransport-specificiteit-saturatie': [TR('gefaciliteerde diffusie', 637, 1606)],
  'cb3-asymmetrische-ionenverdeling-vereist-actief': [TR('primair actief transport (Na⁺/K⁺-ATPase)', 1606, 2397)],
  'cb3-toepassing-glucose-vochtopname-dunne': [TR('secundair actief transport', 2397, 3429)],
  'cb3-geladen-deeltjes-elektrochemische-gradient': [AP('Nernst-potentiaal', 743, 1024)],
  'cb4-passieve-voortgeleiding-kabelmodel': [AP('gegradeerde potentialen', 1024, 1521)],
  'cb4-hoe-wordt-drempel-bereikt': [AP('sommatie en actiepotentiaal', 1521, 2742)],
  'cb4-stimulatie-onder-boven-drempel': [AP('mechanisme van het actiepotentiaal', 1885, 2742)],
  'cb4-elektrische-synaps': [nn('gmlA8V2zMv4', 'Celverbindingen: gap junctions', 2286, 2724)],
  'cb4-presynaps-aanmaak-opslag-vrijstelling': [nn('OGTMvG7fN-M', 'Neuromusculaire verbinding: calcium, acetylcholine en vesikels', 435, 1438)],
  'cb6-aanmeren-fusie-rab-snare': [nn('OGTMvG7fN-M', 'Neuromusculaire verbinding: SNARE-eiwitten en vrijstelling', 984, 1438)],
  'cb6-botulinumtoxine': [nn('OGTMvG7fN-M', 'Neuromusculaire verbinding: SNARE-eiwitten en vrijstelling', 984, 1438)],
  'cb3-zuur-basestoornissen': [nn('tW1oXP9sw98', 'Acid-base disorders', 11, undefined, 'Klinisch en uitgebreid (± 90 min): kijk vooral naar de pathofysiologie per stoornis.')],
  'an4-hefbomen': [nn('uZ5Sm2NFuGM', 'Spiermechanica: hefbomen en voorbeelden in het lichaam', 844, 2123)],
  'an4-krachtmoment': [nn('uZ5Sm2NFuGM', 'Spiermechanica: principes van hefbomen', 844, 1401)],
  'an1-spieractie-beweging': [nn('uZ5Sm2NFuGM', 'Spiermechanica: isometrische en isotone contracties', 68, 844)],
  'h9-s2': [pd('-6VyMFQ7rRo', 'Metabolisme en ATP')],
  'h6-s4': [pd('H_1ULIKzwfA', 'Enzymen: de fabrieksarbeiders van de natuur')],
  'h6-s6': [pd('H_1ULIKzwfA', 'Enzymen: de fabrieksarbeiders van de natuur')],
  'h16-s3': [pd('ma7MVU8sjkI', 'Menselijk immunodeficiëntievirus (hiv)', 'Retrovirus: omgekeerde transcriptie.')],
  'hs4-functies-morfologie': [pd('oe-Z9t0KBfU', 'Types of tissue part 1: epithelial tissue')],
  'hs6-functies-oorsprong': [pd('ec0PT0UQ_zo', 'Soorten weefsel deel 2: bindweefsel')],
  'hs6-extracellulaire-matrix': [pd('ec0PT0UQ_zo', 'Soorten weefsel deel 2: bindweefsel')],
  'hs5-endocriene-klieren': [pd('8TveCTps_Xw', 'Het endocriene stelsel')],
  'ps8-b2-routes-hoe-kan': [pd('zUafO9dJYlY', 'De fysiologie van emotie en stress')],
  'h25-s12': [nn('mg6tXQaiBaI', 'Bacteriële genetica: conjugatie', 147, 869)],
}
for (const [id, lijst] of [...Object.entries(EXTRA), ...Object.entries(EXTRA2)]) {
  const bestaand = VIDEOS[id] ?? []
  VIDEOS[id] = [...bestaand, ...lijst.filter(x => !bestaand.some(b => b.id === x.id && b.start === x.start))]
}

// Verfijning per sectie: waar de video past (`bij`), wat hij behandelt (`dekt`) en wat van de samenvatting er níét in zit (`mist`).
// `dekt` en `mist` zijn gebaseerd op de hoofdstukindeling/beschrijving op YouTube, niet op het volledige transcript. Een lijst hier vervangt de lijst van die sectie.
const ZUURBASE = 'jdmHjFp_35I'
const HH_OEFENING = '7BU2yTYKm0c'
const THERMO = '8N1BxHgsoOw'
const verfijn = (b: VideoVerwijzing, x: Partial<VideoVerwijzing>): VideoVerwijzing => ({ ...b, ...x })
const VERFIJN: Record<string, VideoVerwijzing[]> = {
  'h2-s3': [
    { ...pd(ZUURBASE, 'Zuur-base-evenwichten en buffers'), start: 163, bij: 'log ([A', dekt: 'Buffers en de Henderson-Hasselbalch-vergelijking (algemene scheikunde).', mist: 'De koppeling met biologische groepen: die staat alleen in de samenvatting.' },
    { ...pd(HH_OEFENING, 'Henderson-Hasselbalch: rekenvoorbeeld'), bij: 'log ([A', dekt: 'Eén berekening met de Henderson-Hasselbalch-vergelijking, stap voor stap.' },
  ],
  'h3-s2': [
    { ...pd('J6R8zDAl_vw', 'Aminozuren: bouw'), start: 56, einde: 141, bij: 'α-koolstofatoom', dekt: 'De bouw van een aminozuur.' },
    { ...pd(ZUURBASE, 'Zuur-base-evenwichten en buffers'), start: 163, bij: 'zwitterionen', dekt: 'Buffers en de Henderson-Hasselbalch-vergelijking (algemene scheikunde).', mist: 'De toepassing op de carboxyl- en aminogroep van aminozuren (pKa ≈ 2 en ≈ 9): alleen in de samenvatting.' },
    { ...pd(HH_OEFENING, 'Henderson-Hasselbalch: rekenvoorbeeld'), bij: 'zwitterionen', dekt: 'Eén berekening met de Henderson-Hasselbalch-vergelijking, stap voor stap.' },
    { ...pd('EweuU2fEgjw', 'Protein structure'), dekt: 'Primaire tot en met quaternaire eiwitstructuur.', mist: 'De eigenschappen van aminozuren en de lading bij een bepaalde pH.' },
  ],
  'h3-s3': [
    { ...pd('J6R8zDAl_vw', 'Amino acids'), dekt: 'De bouw van een aminozuur, essentiële en niet-essentiële aminozuren, en pH en polymerisatie.', mist: 'De twintig aminozuren afzonderlijk en de pKa van histidine.' },
  ],
  'h5-s5': [
    { ...pd(THERMO, 'Gibbs-vrije energie en spontaniteit'), start: 223, einde: 431, bij: 'T is in kelvin', dekt: 'Gibbs-vrije energie en spontaniteit, spontane orde (zeep) en een controlevraag.', mist: 'Voorbeelden uit de cel (oxidatie van glucose, eiwitvouwing).' },
    { ...pd('fICs5vjBuX0', 'Rekenvoorbeeld: de vrije-energieverandering berekenen'), bij: 'T is in kelvin', dekt: 'ΔG berekenen uit ΔH, ΔS en de temperatuur.' },
  ],
  'h5-s7': [
    { ...pd('1GiZzCzmO5Q', 'Chemisch evenwicht en reactiequotiënt'), bij: 'prevailing', dekt: 'Evenwicht en reactiequotiënt (algemene scheikunde).', mist: 'ΔG′ = ΔG°′ + RT ln(…) en ΔG°′ = −RT ln K′eq: voor deze formules is geen video gevonden.' },
  ],
  'h5-s8': [
    { ...pd('-6VyMFQ7rRo', 'ATP als energiemunt'), start: 130, bij: 'ATP + H₂O → ADP', dekt: 'ATP en cellulaire energie.', mist: 'Het optellen van ΔG°′-waarden (koppeling) en de regel van 1,36 kcal/mol: geen video gevonden.' },
  ],
  'h6-s8': [
    verfijn(MM, { bij: 'Km is de substraatconcentratie', dekt: 'De afleiding van de Michaelis-Menten-vergelijking (steady state) en wat Km zegt over affiniteit.', mist: 'De Lineweaver-Burk-grafiek: zie de volgende video.' }),
    verfijn(MM_LB, { bij: 'Lineweaver-Burk-grafiek', dekt: 'Michaelis-Menten-kinetiek en de Lineweaver-Burk-grafiek (volgens titel en beschrijving; geen hoofdstukken).' }),
  ],
  'h6-s9': [
    verfijn(INHIB, { opmerking: undefined, start: 110, einde: 584, bij: 'Bij competitieve inhibitie', dekt: 'Competitieve inhibitie.' }),
    verfijn(INHIB, { opmerking: undefined, start: 584, einde: 1103, bij: 'zuiver niet-competitieve', dekt: 'Niet-competitieve inhibitie.' }),
    verfijn(INHIB, { opmerking: undefined, start: 1103, einde: 1640, bij: 'oncompetitieve', dekt: 'Oncompetitieve (unconcurrente) inhibitie.' }),
    verfijn(INHIB, { opmerking: undefined, start: 1640, bij: 'Onomkeerbare inhibitoren', dekt: 'Onomkeerbare inhibitie.' }),
  ],
  'h10-s8': [
    verfijn(ETC_1, { start: 293, bij: 'Complex I (NADH-dehydrogenase)', dekt: 'De complexen I tot en met IV, het pompen van protonen en de gradiënt.', mist: 'ΔG°′ = −nFΔE₀′ en de reductiepotentialen: niet in de hoofdstukindeling.' }),
    verfijn(ETC_OVER, { dekt: 'Overzicht van de keten en, vanaf 26:05, de berekening van de ATP-opbrengst.' }),
  ],
  // Celbiologie: de transportvideo's leggen het mechanisme uit, de formules en rekenvoorbeelden uit de samenvatting zitten er niet in.
  'cb3-eenvoudige-diffusie-random-walk': [
    { ...v(TRANSPORT, TRANSPORT_TITEL + ': eenvoudige diffusie', 31, 637), bij: 'Brownse b', dekt: 'Eenvoudige diffusie: wat het is en wat de snelheid bepaalt.', mist: 'De formule voor de gemiddelde afstand (√(2Dt)) en het rekenvoorbeeld met glucose: niet in de hoofdstukindeling.' },
  ],
  'cb3-macroscopische-diffusie-eerste-wet': [
    { ...v(TRANSPORT, TRANSPORT_TITEL + ': eenvoudige diffusie', 31, 637), bij: 'eerste wet van Fick', dekt: 'Eenvoudige diffusie: wat het is en wat de snelheid bepaalt.', mist: 'De wet van Fick (J = −D·dC/dx), de partitiecoëfficiënt en permeabiliteit, en de gaswisseling in de long: niet in de hoofdstukindeling.' },
  ],
  'cb3-geladen-deeltjes-elektrochemische-gradient': [
    { ...v(RUSTPOTENTIAAL, 'Resting Membrane, Graded & Action Potentials: Nernst-potentiaal', 743, 1024), bij: 'De wet van Fick houdt', dekt: 'Het berekenen van de Nernst-potentiaal.', mist: 'ΔG = RT·ln(Cᵢ/Cₒ) + zFVₘ en de voorbeelden met K⁺ en Na⁺: niet in de hoofdstukindeling.' },
  ],
  'cb3-eigenschappen-carriertransport-specificiteit-saturatie': [
    { ...v(TRANSPORT, TRANSPORT_TITEL + ': gefaciliteerde diffusie', 637, 1606), bij: 'Omdat er een eiwit', dekt: 'Gefaciliteerde diffusie: kanalen en carriers.', mist: 'De Michaelis-Menten-formule voor transport en de oefening over Vmax en Km: niet in de hoofdstukindeling.' },
    { ...MM, bij: 'Hier is v de', dekt: 'Dezelfde formule, uitgelegd voor enzymen: de afleiding en wat Km zegt over affiniteit.', mist: 'Toepassing op transporters: de formule is hetzelfde, de uitleg gaat over enzymen.' },
  ],
  'cb3-primair-actief-transport-pompen': [
    { ...v(TRANSPORT, TRANSPORT_TITEL + ': primair actief transport', 1606, 2397), bij: 'Post-Albers', dekt: 'Primair actief transport, met de Na⁺/K⁺-pomp.', mist: 'ABC-transporters en multidrugresistentie (MDR1), V- en F-type pompen: niet in de hoofdstukindeling.' },
  ],
  'cb3-toepassing-glucose-vochtopname-dunne': [
    { ...v(TRANSPORT, TRANSPORT_TITEL + ': secundair actief transport', 2397, 3429), bij: 'darmepitheel', dekt: 'Secundair actief transport, onder meer de Na⁺/glucose-cotransporter.', mist: 'De berekening tot welke luminale concentratie glucose wordt opgenomen (formule met n en Vₘ) en het gekoppelde vochttransport: niet in de hoofdstukindeling.' },
  ],
  'cb3-evenwichtspotentiaal': [
    { ...v(RUSTPOTENTIAAL, 'Resting Membrane, Graded & Action Potentials: Nernst-potentiaal', 743, 1024), bij: 'Stel ΔG', dekt: 'Het berekenen van de Nernst-potentiaal.', mist: 'De afleiding uit ΔG = 0 en het condensator-argument (hoeveel ionen moeten bewegen): niet in de hoofdstukindeling.' },
  ],
  'cb3-rustpotentiaal': [
    { ...v(RUSTPOTENTIAAL, 'Resting Membrane, Graded & Action Potentials: rustmembraanpotentiaal', 36, 743), bij: 'Vₘ verandert zolang', dekt: 'De rustmembraanpotentiaal.', mist: 'De formule met gewogen conductanties (Eₘ = Σ g·E / Σ g) en de oefening met kanalen en γ: niet in de hoofdstukindeling.' },
  ],
  // Anatomie: de modelvideo's zijn kort en lopen over het hele onderwerp; de details per structuur (origo, insertie, innervatie) staan in de samenvatting.
  'an2-2-5-myologie-rugspieren': [
    { ...v('ZpJFOn-9NCs', 'Muscles of the back: anatomy model'), dekt: 'De rugspieren aan een anatomisch model (± 11 min, geen hoofdstukken).', mist: 'Origo, insertie en innervatie per spier staan alleen in de samenvatting.' },
  ],
  'an3-3-1-osteologie-syndesmologie': [
    { ...v('tdlmHi0n0Ss', 'Hip bone & pelvis'), dekt: 'Het heupbeen en het bekken aan een model (± 5 min, geen hoofdstukken).', mist: 'De details van de ligamenten van de bekkenwand en het verschil tussen man en vrouw staan alleen in de samenvatting.' },
  ],
  'an3-3-2-bekkenbodem': [
    { ...v('LVazkGgtlfA', 'Muscles of the male and female pelvic floor: model'), dekt: 'De bekkenbodemspieren bij man en vrouw aan een model (± 4 min, geen hoofdstukken).', mist: 'Origo, insertie en innervatie per spier staan alleen in de samenvatting.' },
  ],
  'an8-spieren-hals-nek': [
    { ...v('F_O0Rj3IWn8', 'Muscles of the head & neck: anatomy model'), dekt: 'De spieren van hoofd en hals aan een model (± 10 min, geen hoofdstukken).', mist: 'Origo, insertie en innervatie per spier staan alleen in de samenvatting.' },
  ],
  'an7-schuine-buikspieren': [
    { ...v('QisaWVtTC4E', 'Muscles of the thorax & abdomen: abdominal wall muscles', 487), bij: 'M. obliquus externus abdominis', dekt: 'De buikwandspieren, oppervlakkig en diep (vanaf 8:07).', mist: 'De rectusschede en de fascia transversalis: niet in de hoofdstukindeling.' },
  ],
  'an2-2-6-zenuwstelsel-rug': [
    { ...v('6XtPzcXAqBc', 'Spinal cord and spinal nerves: overview and segments', 0, 377), bij: 'Indeling van het zenuwstelsel', dekt: 'Inleiding en de segmenten van het ruggenmerg.' },
    { ...v('6XtPzcXAqBc', 'Spinal cord and spinal nerves: aantal zenuwen, einde en verdikkingen', 377, 1056), bij: 'Nummering en de cauda equina', dekt: 'Spinale zenuwen en hun aantal, de terminale structuren en de verdikkingen van het ruggenmerg.' },
    { ...v('6XtPzcXAqBc', 'Spinal cord and spinal nerves: de spinale zenuw', 1763, 2080), bij: 'De spinale zenuw', dekt: 'De bouw van een spinale zenuw.', mist: 'De zenuwen per niveau (cervicaal, thoracaal, lumbaal) en de plexus lumbalis: niet in de hoofdstukindeling.' },
  ],
  'an3-3-3-zenuwstelsel-bekken': [
    { ...v('f7Zig8eBCqY', 'Sacral plexus: de takken', 0, 1232), bij: 'De plexus sacralis', dekt: 'De takken: n. glutealis superior en inferior, n. obturatorius internus, n. cutaneus femoris posterior, n. ischiadicus met n. tibialis en n. fibularis communis, en de zenuw naar de m. piriformis.', mist: 'De pathologie van de gluteale zenuwen en het cauda-equinasyndroom: niet in de hoofdstukindeling.' },
    { ...v('f7Zig8eBCqY', 'Sacral plexus: de n. pudendus', 1232, 1452), bij: 'De n. pudendus', dekt: 'De n. pudendus.' },
    { ...v('f7Zig8eBCqY', 'Sacral plexus: de plexus coccygeus', 1452, 1523), bij: 'De plexus coccygeus', dekt: 'De plexus coccygeus.' },
  ],
  'an8-schedel': [
    { ...v('qKz3LmaxKuE', 'Skull anatomy: os frontale', 126, 249), bij: 'Vooraanzicht', dekt: 'Het os frontale.' },
    { ...v('qKz3LmaxKuE', 'Skull anatomy: os zygomaticum, maxilla en neusholte', 1275, 1640), bij: 'Vooraanzicht', dekt: 'Het jukbeen en de jukboog, de maxilla en de neusholte.' },
    { ...v('qKz3LmaxKuE', 'Skull anatomy: mandibula', 1640, 1925), bij: 'De mandibula in detail', dekt: 'De mandibula en een samenvatting ervan.', mist: 'Het kaakgewricht (articulatio temporomandibularis): niet in de hoofdstukindeling.' },
    { ...v('qKz3LmaxKuE', 'Skull anatomy: schedelbasis, os temporale, sphenoidale en ethmoidale', 358, 1275), bij: 'Onderaanzicht en schedelbasis', dekt: 'De schedelbasis, het os temporale, het os sphenoidale (foramina en markeringen) en het os ethmoidale.', mist: 'De twaalf hersenzenuwen: niet in de hoofdstukindeling.' },
  ],
  // Psychologie: de video's van Professor Dave zijn korte overzichten; de details (begrippen, namen, studies) staan in de samenvatting.
  'ps1-voorlopers-psychologie': [{ ...pd('_qqwq8EmTY4', 'Een korte geschiedenis van de psychologie'), dekt: 'Overzicht van de geschiedenis van de psychologie (± 12 min, geen hoofdstukken).', mist: 'De details per voorloper uit de samenvatting.' }],
  'ps1-eerste-scholen-psychologie': [{ ...pd('_qqwq8EmTY4', 'Een korte geschiedenis van de psychologie'), dekt: 'Overzicht van de geschiedenis van de psychologie (± 12 min, geen hoofdstukken).', mist: 'De details per school uit de samenvatting.' }],
  'ps1-onderzoeksmethoden-psychologie': [{ ...pd('DcxL7hhVruk', 'Methods of testing in psychology'), dekt: 'Onderzoeksmethoden in de psychologie (± 8 min, geen hoofdstukken).', mist: 'De details uit de samenvatting.' }],
  'ps1-psychotherapeutische-orientaties': [
    { ...pd('Tj78hi1c9Bk', 'Klinische psychologie deel 1: Freud en de psychoanalyse'), dekt: 'Freud en de psychoanalyse (± 14 min, geen hoofdstukken).' },
    { ...pd('Z6D_epfNxQ4', 'Clinical psychology part 2: present-day therapy'), dekt: 'Hedendaagse therapievormen (± 10 min, geen hoofdstukken).', mist: 'De volledige indeling in oriëntaties uit de samenvatting.' },
  ],
  'ps2-kindertijd-b2-cognitieve-ontwikkeling': [{ ...pd('eJTIo_MhG3M', 'Inleiding tot de ontwikkelingspsychologie: Piagets stadia'), dekt: 'Inleiding tot de ontwikkelingspsychologie en de stadia van Piaget (± 12 min, geen hoofdstukken).' }],
  'ps3-waarom-hebben-we-emoties': [{ ...pd('DpNHiR1DIKc', 'De psychologie van emotie'), dekt: 'Overzicht van de psychologie van emotie (± 12 min, geen hoofdstukken).' }],
  'ps3-theorieen-over-hoe-emotie': [{ ...pd('DpNHiR1DIKc', 'De psychologie van emotie'), dekt: 'Overzicht van de psychologie van emotie (± 12 min, geen hoofdstukken).', mist: 'De details per theorie uit de samenvatting.' }],
  'ps4-geheugenmodel-atkinson-shiffrin': [{ ...pd('PQDiUKwXLVI', 'Informatieopslag en de hersenen: soorten geheugen'), start: 57, einde: 269, dekt: 'Soorten geheugen, amnesie en expliciet geheugen.', mist: 'Het model van Atkinson-Shiffrin (sensorisch, kortetermijn- en langetermijngeheugen): niet in de hoofdstukindeling.' }],
  'ps4-werkgeheugen': [{ ...pd('PQDiUKwXLVI', 'Informatieopslag en de hersenen: inleiding'), einde: 98, dekt: 'Inleiding en soorten geheugen.', mist: 'Het werkgeheugen zelf: niet in de hoofdstukindeling.' }],
  'ps8-a3-fysiologie-stress': [
    { ...v('rk2b3X6CU4w', 'Adrenal gland: cortisol'), dekt: 'Cortisol: synthese, effecten, stimuli, chronische stress en feedback (± 29 min).' },
    { ...v('afzWLmd72Rk', 'Adrenal medulla: catecholamines'), dekt: 'Het bijniermerg: bouw, zenuwregeling, effecten en de fysiologische stressreactie (± 26 min).' },
  ],
  'ps8-a4-psychologische-dimensies-stress': [{ ...pd('zUafO9dJYlY', 'De fysiologie van emotie en stress: de stressreactie'), start: 639, dekt: 'De stressreactie en stressstoornissen.', mist: 'Controleerbaarheid en voorspelbaarheid, Henry & Meehan en het Job Demand-Control-model: niet in de hoofdstukindeling.' }],
  'ps8-b2-routes-hoe-kan': [{ ...pd('zUafO9dJYlY', 'De fysiologie van emotie en stress: de stressreactie'), start: 639, bij: '1. De fysiologische route', dekt: 'De stressreactie en stressstoornissen.', mist: 'De gedragsroute, de sociale route en de tekst "Stressen over stress": niet in de hoofdstukindeling.' }],
  'ps10-pijn': [
    { ...v('8IhN6T3mT04', 'Pain modulation: de poortcontroletheorie', 83, 726), bij: 'De pijnpoort op cel-niveau', dekt: 'De poortcontroletheorie.', mist: 'De twee pijnsystemen, sickness behaviour en de invloed van emoties op pijn: niet in de hoofdstukindeling.' },
    { ...v('8IhN6T3mT04', 'Pain modulation: het dalende analgetische systeem', 726, 1267), bij: 'Dalende antinociceptieve banen', dekt: 'Het dalende analgetische systeem.' },
  ],
  // Histologie
  'hs3-celjuncties': [{ ...v('gmlA8V2zMv4', 'Cell junctions', 141), dekt: 'Tight junctions, adherens junctions, desmosomen, hemidesmosomen en gap junctions (± 43 min).' }],
  'hs4-functies-morfologie': [{ ...pd('oe-Z9t0KBfU', 'Types of tissue part 1: epithelial tissue'), start: 64, einde: 295, dekt: 'De kenmerken van epitheelweefsel.' }],
  'hs4-indeling-epithelen': [...VIDEOS['hs4-indeling-epithelen'], { ...pd('oe-Z9t0KBfU', 'Types of tissue part 1: classificatie van epitheel'), start: 295, einde: 503, dekt: 'De indeling van epitheel.' }],
  'hs5-endocriene-klieren': [{ ...pd('8TveCTps_Xw', 'Het endocriene stelsel'), dekt: 'Overzicht van de endocriene organen en hun hormonen (± 13 min).', mist: 'De histologie van de endocriene klieren (celtypes, bouw): niet in de hoofdstukindeling.' }],
  'hs6-functies-oorsprong': [{ ...pd('ec0PT0UQ_zo', 'Soorten weefsel deel 2: bindweefsel'), start: 0, einde: 259, dekt: 'Inleiding, de componenten van weefsel, onrijpe en rijpe cellen.' }],
  'hs6-extracellulaire-matrix': [{ ...pd('ec0PT0UQ_zo', 'Soorten weefsel deel 2: bindweefsel'), start: 66, einde: 259, dekt: 'De componenten van weefsel: cellen en matrix.' }],
  'hs8-skeletspierweefsel-bouw-spier': [{ ...v('UKgbfxPTn_s', 'Skeletal muscle structure and function'), dekt: 'Eigenschappen en functies van skeletspier, macroscopische bouw, pezen en aanhechting (± 32 min).' }],
  'hs8-skeletspiervezel-dwarsstreping': [{ ...v('Nrf_g5m8fVM', 'Sarcomere structure: actin & myosin'), dekt: 'Het sarcomeer: zones, A- en I-banden, dunne en dikke filamenten, H-zone en dystrofine (± 36 min).' }],
  'hs8-sarcoplasmatisch-reticulum-triaden': [{ ...v('A96kAMPZXv8', 'Excitation-contraction coupling: T-tubuli, triaden en calciumvrijgave', 1406, 2056), dekt: 'T-tubuli en triaden, en de vrijgave van calcium.' }],
  'hs8-types-skeletspiervezels': [{ ...v('EH_Eem-VBZg', 'Muscle fibers: type I'), dekt: 'Type I-vezels: bouw, doorbloeding, metabolisme, snelheid en vermoeidheid (± 23 min).', mist: 'De type II-vezels: alleen type I wordt behandeld.' }],
  'hs8-glad-spierweefsel': [{ ...v('2EeUy7xopdo', 'Smooth muscle', 107), dekt: 'Microscopische bouw en soorten gladde spier, regulatie, pacemakeractiviteit, calciumsignalering, contractie en relaxatie (± 44 min).' }],
  'hs9-neuronen': [{ ...v('qOmmqu6_g3s', 'Neuron Anatomy & Function'), dekt: 'De bouw van een neuron, soma en dendrieten, axonaal transport en de structurele en functionele indeling van neuronen (± 45 min).' }],
}
Object.assign(VIDEOS, VERFIJN)
// Nier en urinewegen: uit scripts/nefro/extract.mjs (sectie-id's beginnen met "nu", dus geen overlap)
Object.assign(VIDEOS, NEFRO)
// Ademhalingsstelsel: uit scripts/adem/extract.mjs (sectie-id's beginnen met "ad")
Object.assign(VIDEOS, ADEM)
// Epidemiologie: uit scripts/epi/import.mjs (sectie-id's beginnen met "ep")
Object.assign(VIDEOS, EPI)
// Heelkundig zorgtraject: uit scripts/zorg/import.mjs (sectie-id's beginnen met "zt"; nu nog leeg)
Object.assign(VIDEOS, ZORG)
// Biologie THK: uit scripts/thkbio/videos.mjs (sectie-id's beginnen met "bt")
Object.assign(VIDEOS, THKBIO)
// Medische praktijkvoering: uit scripts/mpv/import.mjs (sectie-id's beginnen met "mp")
Object.assign(VIDEOS, MPV)
// Biofysica (tandheelkunde): uit scripts/biofys/import.mjs (sectie-id's beginnen met "bf")
Object.assign(VIDEOS, BIOFYS)
// MFP bloedsomloop: uit scripts/bloed/videos.mjs (sectie-id's beginnen met "bl"; `mist` noemt ook waar de video afwijkt van de cursus)
Object.assign(VIDEOS, BLOED)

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

/** Samenvattingsvideo van de gebruiker zelf (eigen kanaal) van een heel hoofdstuk. `duur` in seconden. */
const eigen = (id: string, titel: string, duur: number, dekt: string): VideoVerwijzing => ({ id, titel, kanaal: 'Ghbcommunity', duur, dekt })

/**
 * Vak → hoofdstuk-id → samenvattingsvideo's van het hele hoofdstuk. Ze horen niet bij één sectie en staan daarom niet in `VIDEOS`:
 * `VideosPage` zet ze bovenaan het hoofdstuk met het label "Samenvatting van het hele hoofdstuk in 1 video" (of "deel 1 van 4" als er meer zijn: zet ze in volgorde). Per vak, want H1 bestaat in meer dan één vak.
 */
export const HOOFDSTUK_VIDEOS: Record<string, Record<string, VideoVerwijzing[]>> = {
  anatomie: {
    H1: [eigen('2cwGJ6RSh-0', 'Algemene anatomische begrippen', 2476, 'Latijnse en Griekse termen, de anatomische positie, assen en vlakken, termen voor ligging, bewegingen, botten en botverbindingen, synoviale gewrichten, spieren en contracties, het zenuwstelsel en de andere stelsels; met oefenvragen op het einde.')],
    H2: [
      eigen('ROZit-yl7TE', 'De rug, deel 1: de botten', 1403, 'de wervelkolom en haar krommingen, de tussenwervelschijf, de bouw van een wervel, halswervels met atlas en axis, borstwervels, lendenwervels, het sacrum en het staartbeen; met oefenvragen op het einde.'),
      eigen('18wmmDP9wX0', 'De rug, deel 2: balans, banden en beweging', 1545, 'pelvic incidence, pelvic tilt en sacral slope, de lordose, hernia en lumbago, de banden van de wervelkolom, de verbindingen van schedel, atlas en axis, de facetgewrichten en de bewegingen van rug en hoofd; met oefenvragen op het einde.'),
      eigen('6iij4g3aR_0', 'De rug, deel 3: de rugspieren', 1378, 'de trapezius en de latissimus dorsi, de schuine rugspieren, de erector spinae met haar drie kolommen, de korte rugspieren, de fascia thoracolumbalis, doorsneden van de onderrug en de nek, en de spiertjes onder de schedel; met oefenvragen op het einde.'),
      eigen('tH86M9WrvSQ', 'De rug, deel 4: de zenuwen', 1395, 'het ruggenmerg, de spinale zenuw en haar takken, de reflexboog, de cauda equina, de plexus cervicalis, de nervus phrenicus, de nervi thoracici en de plexus lumbalis met de nervus obturatorius en de nervus femoralis; met oefenvragen op het einde.'),
    ],
    H3: [eigen('s6_y7MkmsUA', 'Het bekken', 2100, 'de bekkenring, het bekken bij man en vrouw, het heupbeen, de ligamenten en poorten, de drie lagen van de bekkenbodem, de plexus sacralis, het teken van Trendelenburg, de nervus pudendus en het cauda-equinasyndroom; met oefenvragen op het einde.')],
    H4: [eigen('_ot4E6F3r4Y', 'Biomechanica: krachten en hefbomen in je lichaam', 1921, 'arbeid, krachten als vectoren, de drie wetten van Newton, het krachtmoment, de drie soorten hefbomen, twee rekenvoorbeelden (de onderarm en tillen met de rug) en stabiliteit; met oefenvragen op het einde.')],
    H5: [eigen('U3MI8dwk-rY', 'Schoudergordel en nek: spieren en bewegingen', 1788, 'de zes bewegingen van de schoudergordel en hun spieren, oefeningen zoals de scapular push-up en roeien, de bewegingen en spieren van de nek, de ademhaling en een casus over pijn in de nek; met oefenvragen op het einde.')],
    H6: [eigen('zLUOdZSeDr4', 'De thoraxwand: ribben, diafragma en ademhaling', 1621, 'de opbouw van de thorax, ribben, sternum en hun gewrichten, de intercostale spieren en de intercostale bundel, het diafragma met zijn openingen, de nervus phrenicus en de ademhaling, met schema’s om mee te tekenen; met oefenvragen op het einde.')],
    H7: [eigen('Iepbj7-Q2eM', 'De buikwand en het lieskanaal', 1811, 'de lagen van de buikwand, de buikspieren, de rectusschede boven en onder de linea arcuata, de bezenuwing, de achterste buikwand, het lieskanaal, liesbreuken en de plexus lumbalis; met oefenvragen op het einde.')],
    H8: [eigen('v4NGAEmnGVo', 'Hoofd en hals', 2615, 'de holtes van het hoofd, de schedel van alle kanten, de onderkaak, het kaakgewricht, het os hyoideum, de lagen, driehoeken en spieren van de hals, de plexus cervicalis en de mimische spieren; met oefenvragen op het einde.')],
  },
  biochemie: {
    H1: [eigen('Q1Lq6u6qGno', 'De cel, microscopen, GFP en modelorganismen', 1623, 'de celtheorie, hoe groot cellen, eiwitten en atomen zijn, het verschil tussen de microscopen (helderveld, fasecontrast, fluorescentie, confocaal, TEM en SEM), GFP en antilichamen, waar de erfelijke informatie zit, een goede proef opzetten, in vitro, in vivo en in silico, en de modelorganismen; met drie testvragen op het einde.')],
    H2: [eigen('SvJmccb2m8E', 'De chemie van de cel: atoom, water, pH en membraan', 2150, 'atomen, covalente bindingen en waterstofbruggen, koolstof, de functionele groepen, L en D, water als polaire stof, hydrofiel, hydrofoob en amfipathisch, rekenen met pH en pKa, het hydrofoob effect en het membraan, polymeren, en hoe een eiwit zich vouwt (Anfinsen en chaperonen); met drie testvragen op het einde.')],
    H3: [
      eigen('-xPdEc50DBU', 'Macromoleculen, deel 1: eiwitten', 2094, 'de bouw van een aminozuur, de twintig aminozuren in vier groepen, de peptideketen, de vier niveaus van een eiwit met de alfa-helix en de bèta-plaat, denaturatie, haar, zijde en collageen, sikkelcelanemie, scheurbuik, brozebottenziekte en alzheimer, en hoe je de vorm van een eiwit meet of voorspelt; met drie testvragen op het einde.'),
      eigen('Tzc6XE96cPw', 'Macromoleculen, deel 2: DNA, suikers en vetten', 1814, 'DNA en RNA, het nucleotide en de vijf basen, de dubbele helix, glucose tekenen met alfa en bèta, maltose, lactose en sucrose, zetmeel, glycogeen, cellulose, chitine en peptidoglycaan, verzadigd en onverzadigd vet, fosfolipiden en cholesterol; met drie testvragen op het einde.'),
    ],
    H5: [eigen('IJtHOdWm5h0', 'Bio-energetica: ΔG, entropie, evenwicht en ATP', 2041, 'waarvoor een cel energie nodig heeft, fototroof, chemotroof, autotroof en heterotroof, oxidatie en reductie, de twee hoofdwetten, enthalpie, entropie en vrije energie, evenwicht en K′eq, ΔG°′ en ΔG′ uitrekenen, de steady state en reacties koppelen aan ATP; met drie testvragen op het einde.')],
    H6: [
      eigen('nol-xpLKDBY', 'Enzymen, deel 1: hoe een enzym werkt', 1364, 'substraat en product, activeringsenergie en transitietoestand, wat een enzym wel en niet verandert, de actieve site, chymotrypsine, cofactoren, co-enzymen en vitaminen, temperatuur, zuurgraad en zout, en de zeven klassen van enzymen; met drie testvragen op het einde.'),
      eigen('atB7SY_rluo', 'Enzymen, deel 2: Km, Vmax, remmers en regeling', 1298, 'beginsnelheid, Vmax en Km, rekenen met Michaelis-Menten, de grafiek van Lineweaver-Burk, onomkeerbare, competitieve en niet-competitieve remmers, aspirine, ibuprofen, penicilline en statines, allosterie en feedbackremming, regeling met een fosfaatgroep, en ribozymen; met drie testvragen op het einde.'),
    ],
    H9: [
      eigen('yO4sh5GCw2g', 'Glycolyse stap voor stap: energie uit suiker', 1557, 'waarvoor ATP en NADH dienen, de drie fasen (investeren, splitsen, opbrengen), de tien stappen van de glycolyse met telkens het enzym, en de balans van ATP en NADH; met drie testvragen op het einde.'),
      eigen('jp6KegKYwI0', 'Fermentatie en gluconeogenese', 1588, 'waarom een cel NAD⁺ terug nodig heeft, lactaat in de spier, alcohol en CO₂ bij gist, de gluconeogenese in de lever met haar drie omwegen en vier enzymen, wat dat kost, en de regeling met AMP, ATP, citraat, glucagon en insuline; met drie testvragen op het einde.'),
    ],
    H10: [
      eigen('FVbL9PHwOMw', 'Aerobe ademhaling, deel 1: de citroenzuurcyclus', 1638, 'waar de cyclus in het mitochondrion gebeurt, van pyruvaat naar acetyl-CoA, elke stap van de citroenzuurcyclus met het enzym, de balans van NADH, FADH₂, GTP en CO₂, de bèta-oxidatie en de ketonlichamen; met drie testvragen op het einde.'),
      eigen('HUQSbkDJ1u0', 'Aerobe ademhaling, deel 2: elektronentransport en ATP-synthase', 1415, 'de vier complexen en hoeveel protonen ze pompen, de protonengradiënt, ATP-synthase, hoeveel ATP één glucose en een vetzuur opleveren, cyanide en ontkoppelaars; met drie testvragen op het einde.'),
    ],
    H16: [
      eigen('Q5871Cy5jog', 'DNA en de celkern, deel 1: DNA als erfelijk materiaal', 1805, 'de proeven van Griffith, Avery en Hershey en Chase, bacteriofagen, het centrale dogma, hiv en reverse transcriptase, de bouw van DNA, de regel van Chargaff, de grote groeve, B-, A- en Z-DNA, supercoiling en de smeltcurve; met drie testvragen op het einde.'),
      eigen('QUuDDTh-eGU', 'DNA en de celkern, deel 2: chromosomen, genoom en celkern', 1805, 'het DNA van een bacterie, nucleosoom, linker en histon H1, van nucleosoom tot mitotisch chromosoom, euchromatine en heterochromatine, acetyl en methyl op histonen, repetitief DNA en transposons, de bouw van de celkern, progeria, de kernporie, en import en export met Ran; met drie testvragen op het einde.'),
    ],
    H17: [
      eigen('J-xId3dhnm0', 'DNA kopiëren, deel 1: replicatie en telomeren', 1693, '5′ en 3′, semiconservatief (Meselson en Stahl), DNA-polymerase en nalezen, helicase, topo-isomerase, primase, de klem en ligase, Okazaki-fragmenten, het verschil tussen een bacterie en jouw cellen, telomeren en telomerase, en PCR; met drie testvragen op het einde.'),
      eigen('VaUUsNfc_Ow', 'DNA herstellen, deel 2: mutaties, herstel en CRISPR', 1410, 'mutatie en schade, depurinering, deaminering en oxidatie, uv-licht, X-stralen en aflatoxine, de herstelwegen BER, NER en MMR, breuken herstellen met NHEJ, SDSA en homologe recombinatie, CRISPR/Cas9 en transposons; met drie testvragen op het einde.'),
    ],
    H18: [
      eigen('7sAGtSlx5Ok', 'Transcriptie, deel 1: van DNA naar RNA', 1633, 'wat een gen is, mRNA, rRNA en tRNA, de matrijsstreng en de coderende streng, de promotor, de vier fasen bij een bacterie, stoppen met een haarspeld of Rho, de drie RNA-polymerasen van de mens, TBP, TFIID en TFIIH, en de staart van polymerase II; met drie testvragen op het einde.'),
      eigen('4uFWyNCn8g4', 'Transcriptie, deel 2: kap, splicing en staart', 1203, 'waarvoor de kap en de poly-A-staart dienen, exonen en intronen, het spliceosoom, ziektes door foute splicing, alternatieve splicing, hoe rRNA en tRNA gemaakt worden, snoRNA en de levensduur van mRNA; met drie testvragen op het einde.'),
    ],
    H19: [
      eigen('Ahjmg4dw4N8', 'Translatie, deel 1: de genetische code', 1519, 'waarom een codon drie letters heeft, de codontabel lezen, startcodon en stopcodons, het leesraam, ontaard en eenduidig, tRNA met codon en anticodon, wobble, de aminoacyl-tRNA-synthetase met haar dubbele zeef, en de bouw van het ribosoom met A, P en E; met drie testvragen op het einde.'),
      eigen('lKt0LeV2ozE', 'Translatie, deel 2: hoe een ribosoom een eiwit bouwt', 1741, 'de start bij een bacterie en bij de mens, startfactoren, de drie stappen van het verlengen, stoppen, de energiekost, antibiotica en resistentie, chaperonnes, soorten mutaties, hoe je cel fout mRNA opruimt en wat er na de translatie gebeurt; met drie testvragen op het einde.'),
    ],
    H20: [
      eigen('COFF70M7IlI', 'Genregulatie, deel 1: operons en het genoom', 2055, 'promotor, operator en repressor, het lac-operon met CAP en cAMP, mutanten zoals Oc en Is, het trp-operon en attenuatie, de vijf niveaus van genregeling bij de mens, klonen en iPS-cellen, antilichamen, en epigenetica met histonacetylering, DNA-methylering, imprinting en X-inactivatie; met drie testvragen op het einde.'),
      eigen('sLyqo4T2Q78', 'Genregulatie, deel 2: van transcriptiefactor tot eiwitafbraak', 1982, 'promotor, enhancer, silencer en insulator, activators op afstand, de DNA-bindende motieven, vier wegen van een signaal naar een gen (steroïdhormoon, cAMP, STAT en hitte), alternatieve splicing, ferritine en de transferrinereceptor, siRNA, miRNA en piRNA, en ubiquitine met het proteasoom; met drie testvragen op het einde.'),
    ],
    H24: [eigen('Rc3n-lxh1gI', 'De celcyclus en mitose', 1670, 'chromosoom, chromatide en centromeer, G1, S, G2, M en G0, de vijf stappen van de mitose, de spoelfiguur en haar motoreiwitten, anafase A en B, cycline en Cdk, het APC, Rb en E2F, de controlepunten, p53, groeifactoren, apoptose en necrose, en hoe kanker ontstaat; met drie testvragen op het einde.')],
    H25: [eigen('3KrNwCkzVsQ', 'Meiose, voortplanting en recombinatie', 1844, 'homologen, zusterchromatiden, genen en allelen, diploïd en haploïd met n en C, de stappen van de meiose naast de mitose, profase I en crossing-over, cohesine, separase en shugoshin, Down, Klinefelter en Turner, zaadcel en eicel, kruisingsschema’s, gekoppelde genen en genetische kaarten, de Holliday-junctie, en hoe bacteriën DNA doorgeven; met drie testvragen op het einde.')],
  },
  histologie: {
    HS1: [eigen('rlqeLOfOQ8k', 'Van biopt tot microscoop: fixeren, snijden en kleuren', 1710, 'wat een biopsie is, de vijf stappen (fixeren, ontwateren, inbedden, snijden, kleuren), paraffinecoupe en vriescoupe, H&E en de andere kleuringen, immunohistochemie, FISH en CISH, artefacten, de lichtmicroscoop, TEM en SEM; met testvragen op het einde.')],
    HS3: [eigen('y4LX3X3aoRE', 'Wat houdt je cellen bij elkaar? De vier juncties en de matrix', 1192, 'de extracellulaire matrix, glycoproteïnen, GAG’s en proteoglycanen, cadherine en integrine, de basale membraan, zonula occludens, zonula adhaerens, desmosoom en nexus, het hemidesmosoom, pemphigus vulgaris en de vier basisweefsels; met testvragen op het einde.')],
    HS4: [eigen('ftE2PwPVE4g', 'Epitheel: de acht types herkennen en begrijpen', 1564, 'apicaal, basaal en polariteit, de basale membraan, hoe je een epitheel een naam geeft, de acht types en waar ze zitten, microvilli en trilharen, types die op elkaar lijken, overgangsepitheel, regeneratie en metaplasie; met testvragen op het einde.')],
    HS5: [eigen('vuDEWtcd2Bc', 'Klierweefsel: sereus, muceus en de drie manieren van afgeven', 1066, 'exocrien en endocrien, de kliercel en de slijmbekercel, klieren een naam geven, sereus, muceus en gemengd, afvoergangen herkennen, merocrien, apocrien en holocrien, myoepitheelcellen en endocriene klieren; met testvragen op het einde.')],
    HS6: [eigen('4E6GZWVNU_c', 'Bindweefsel, vetweefsel en kraakbeen herkennen', 1751, 'de grondsubstantie, de drie soorten vezels en hun kleuringen, collageen type 1 tot 4, de cellen, de soorten bindweefsel, pees tegenover glad spierweefsel, scheurbuik en Marfan, wit en bruin vet, en hyalien, elastisch en fibreus kraakbeen; met testvragen op het einde.')],
    HS7: [eigen('jdMZhy3AA0w', 'Beenweefsel: van osteon en groeischijf tot een genezen breuk', 1451, 'waaruit bot bestaat, de vier botcellen, compact en spongieus bot, het osteon met de kanalen van Havers en Volkmann, fibreus en lamellair bot, periost en endost, botvorming en de groeischijf, ombouw, PTH en calcitonine, het gewricht en het herstel van een breuk; met testvragen op het einde.')],
    HS8: [eigen('cg0wvUcxLxQ', 'Spierweefsel: skelet, hart en glad herkennen en begrijpen', 1470, 'de bouw van een skeletspier, endomysium, perimysium en epimysium, het sarcomeer en zijn banden, de triade, de vezeltypes, motorische eenheid en spierspoel, hypertrofie en herstel, de intercalaire schijf, glad spierweefsel en de verschillen op foto’s; met testvragen op het einde.')],
    HS9: [eigen('XJZCgKgmuLI', 'Zenuwweefsel: neuronen, hulpcellen en myeline herkennen', 1477, 'de bouw van een neuron, afferent en efferent, de zes hulpcellen, de bloed-hersenbarrière, myeline, grijze en witte stof, de hersenschors en de kleine hersenen, de bouw van een zenuw, het ganglion, en Meissner en Vater-Pacini; met testvragen op het einde.')],
  },
  celbiologie: {
    CB1: [eigen('-44CQ8N60L4', 'De cel als basiseenheid', 790, 'het ontstaan van de eerste cel, de drie levensdomeinen, waarom cellen klein blijven, alle organellen naast elkaar en het cytoskelet in het kort; met oefenvragen op het einde.')],
    CB2: [eigen('UCftx2XQ4XA', 'Biomembranen: lipiden en eiwitten', 1104, 'de functies van een membraan, waarom een dubbellaag vanzelf ontstaat, het fluid mosaic model, de drie klassen membraaneiwitten, topologie en suikers, de drie klassen membraanlipiden, cholesterol, het verschil tussen binnen- en buitenblad en de vloeibaarheid; met oefenvragen op het einde.')],
    CB3: [eigen('d9VvGB3WgIo', 'Membraantransport: van diffusie tot rustpotentiaal', 1872, 'diffusie en de wet van Fick, carriers en kanalen, GLUT, de natrium-kaliumpomp, secundair actief transport, de evenwichtspotentiaal, de drijvende kracht en de rustpotentiaal, osmose, celvolume, pH en buffers; met oefenvragen op het einde.')],
    CB4: [eigen('CGgK1nmhjgw', 'Actiepotentiaal en synaps', 1275, 'het neuron, de rustpotentiaal en de drempel, het natriumkanaal, de actiepotentiaal, voortgeleiding en myeline, gif en verdoving, de synaps, neurotransmitters, EPSP en IPSP, en de stap van zenuw naar spier; met oefenvragen op het einde.')],
    CB5: [eigen('rTEj6AWGu8g', 'Chemische signaaltransductie', 1532, 'de soorten signalen en receptoren, Kd en saturatie, agonist en antagonist, GPCR en G-proteïnen, cyclisch AMP en proteïnekinase A, Gq en calcium, NO, receptoren met een eigen kinase, Ras en de MAP-kinasen, insuline, Akt en SMAD, en wat er misloopt bij kanker; met oefenvragen op het einde.')],
    CB6: [eigen('v5uM7tRsaQg', 'Het endomembraansysteem', 1483, 'ruw en glad ER, hoe een eiwit het ER in gaat, vouwen en kwaliteitscontrole, vesikels, het Golgi en de sortering, versmelten van blaasjes, fagocytose, LDL opnemen, het endosoom, het lysosoom en het peroxisoom; met oefenvragen op het einde.')],
    CB7: [eigen('VxBaayQX_H4', 'Het cytoskelet', 887, 'de drie soorten filamenten, microtubuli en dynamische instabiliteit, het centrosoom, geneesmiddelen op microtubuli, actine en de eiwitten die het sturen, Rho, Rac en Cdc42, en Listeria; met oefenvragen op het einde.')],
    CB8: [eigen('TQMKGsbclIA', 'Motoreiwitten: kinesine, dyneïne en myosine', 872, 'hoe kinesine en dyneïne stappen, trilharen en zweepstaarten, het sarcomeer, de dwarsbrugcyclus, calcium als startsein en celmigratie; met oefenvragen op het einde.')],
  },
}

export function videosVoorHoofdstuk(vak: string, hoofdstuk: string): VideoVerwijzing[] {
  return HOOFDSTUK_VIDEOS[vak]?.[hoofdstuk] ?? []
}

export function videosVoorSectie(sectie: string): VideoVerwijzing[] {
  return VIDEOS[sectie] ?? []
}
