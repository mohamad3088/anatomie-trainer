// Vergelijkingstabellen (/thk-bio/vergelijken). ALLES komt uit de samenvatting:
//  - `uitTabel`: een tabel die al in de samenvatting staat (sectie + volgnummer van de tabel in die sectie), woordelijk;
//  - `samengesteld`: een tabel die de samenvatting niet als tabel heeft, maar waarvan elke cel een LETTERLIJK citaat is
//    uit de opgegeven sectie (zonder ** en *). De test (biologie-thk.test.ts) controleert dat elk citaat er echt staat.
// De titels en rijnamen zijn alleen labels. Uit dezelfde cellen worden later vragen gemaakt (welke rij hoort bij deze cel?).
import { SECTIES, HOOFDSTUK_VAN_SECTIE, kort } from './inhoud'

/** Eén cel: een of meer citaten uit één sectie; null = staat niet in de samenvatting (daar wordt niet op gevraagd). */
export type Cel = { tekst: string[]; sectie: string } | null
export type Vergelijking = {
  id: string
  titel: string
  /** hoofdstuk (BT1–BT11) of 'VB' voor vergelijkende biologie */
  groep: string
  /** de cel linksboven (wat de rijen zijn), mag leeg */
  hoek: string
  kolommen: string[]
  rijen: { label: string; cellen: Cel[] }[]
  /** de secties waar de cellen vandaan komen */
  bronnen: string[]
  /** woordelijk overgenomen tabel of samengesteld uit citaten */
  soort: 'tabel' | 'samengesteld'
  /** uit de opdracht: deze tabellen staan bovenaan */
  kern?: boolean
}

function uitTabel(id: string, titel: string, sectie: string, nr = 0, kern = false): Vergelijking {
  const s = SECTIES.get(sectie)
  const tabel = s?.blokken.filter((b) => b.t === 'tabel')[nr]
  if (!s || !tabel || tabel.t !== 'tabel') throw new Error(`vergelijk: tabel ${nr} ontbreekt in sectie ${sectie}`)
  const [kop, ...rest] = tabel.rijen
  return {
    id, titel, groep: HOOFDSTUK_VAN_SECTIE.get(sectie)!, hoek: kop[0], kolommen: kop.slice(1),
    rijen: rest.map((r) => ({ label: r[0], cellen: r.slice(1).map((c) => (c.trim() ? { tekst: [c], sectie } : null)) })),
    bronnen: [sectie], soort: 'tabel', kern: kern || undefined,
  }
}

type Rij = [label: string, ...cellen: Cel[]]
function samengesteld(id: string, titel: string, groep: string, hoek: string, kolommen: string[], rijen: Rij[]): Vergelijking {
  const bronnen = [...new Set(rijen.flatMap(([, ...c]) => c.filter((x): x is NonNullable<Cel> => !!x).map((x) => x.sectie)))]
  return { id, titel, groep, hoek, kolommen, rijen: rijen.map(([label, ...cellen]) => ({ label, cellen })), bronnen, soort: 'samengesteld', kern: true }
}
const c = (sectie: string, ...tekst: string[]): Cel => ({ tekst, sectie })

export const VERGELIJKINGEN: Vergelijking[] = [
  // H1
  uitTabel('biomolecules', 'De vier soorten biomolecules', 'bt1-1-2-vier-soorten'),
  uitTabel('gen-delen', 'Delen van een gen', 'bt1-centrale-dogma-gen-tot'),
  uitTabel('rna', 'Soorten RNA', 'bt1-soorten-rna'),
  uitTabel('structuurverlies', 'Verlies van eiwitstructuur', 'bt1-verlies-structuur'),
  uitTabel('diffusie-osmose', 'Diffusie vs osmose', 'bt1-transport-over-membraan'),
  samengesteld('pro-eukaryoot', 'Prokaryoot vs eukaryoot', 'BT1', '', ['Prokaryoot', 'Eukaryoot'], [
    ['Wie?', c('bt1-levensboom', 'prokaryoten: bacteriën en archaea'), c('bt1-levensboom', 'eukaryoten: protisten, fungi (schimmels), planten en dieren')],
    ['Sinds wanneer?', c('bt1-prokaryoot-naar-eukaryoot', 'Prokaryoten waren minstens 1 miljard jaar de enige levensvorm.'), c('bt1-prokaryoot-naar-eukaryoot', 'Pas ±1,5 miljard jaar geleden verschijnen eukaryote cellen in de fossielen.')],
    ['Grootte', c('bt1-prokaryoten-bacterien-archaea', 'klein: ±1 µm, ongeveer 10× kleiner dan een eukaryote cel'), c('bt1-virussen', 'een eukaryote lichaamscel 5–10 µm')],
    ['Kern en DNA', c('bt1-prokaryoten-bacterien-archaea', 'geen kern en geen kernmembraan: één circulair chromosoom in een nucleoïde-regio'), null],
    ['Membranen', c('bt1-prokaryoten-bacterien-archaea', 'wel ribosomen en soms membraanplooien (bv. voor fotosynthese), maar geen membraanrijke organellen'), c('bt1-prokaryoot-naar-eukaryoot', 'Eukaryoten kunnen groter worden, hebben veel meer interne membranen')],
    ['Meercellig?', c('bt1-prokaryoten-bacterien-archaea', 'eencellig, maar soms in groep, bv. als biofilm'), c('bt1-prokaryoot-naar-eukaryoot', 'zijn de enigen die tot meercellig leven leidden')],
    ['Deling', c('bt1-prokaryoten-bacterien-archaea', 'delen door fissie (niet door mitose of meiose)'), null],
  ]),
  // H2–H3
  uitTabel('communicatie', 'Soorten celcommunicatie', 'bt2-communicatie'),
  uitTabel('kiembladen', 'Kiembladen en hun derivaten', 'bt2-gastrulatie-bouwplan', 0, true),
  uitTabel('tandontwikkeling', 'Tandontwikkeling: oorsprong van de delen', 'bt2-tandontwikkeling-voorbeeld-opeenvolgende-wederzijdse'),
  uitTabel('potentie', 'Stamcelpotentie', 'bt3-potentie-wat-kan-stamcel', 0, true),
  uitTabel('crispr-herstel', 'Herstel na een knip door Cas9', 'bt3-3-5-genome-editing'),
  uitTabel('tandstamcellen', 'Adulte stamcellen uit de tand', 'bt3-adulte-stamcellen-alleen-delen'),
  // H4–H5
  uitTabel('glia', 'Gliacellen', 'bt4-gliale-cellen'),
  uitTabel('potentialen', 'Graduele potentiaal vs actiepotentiaal', 'bt4-kenmerken', 0, true),
  uitTabel('synapsen', 'Elektrische vs chemische synaps', 'bt4-4-7-synaps'),
  uitTabel('hersenen', 'Embryonale indeling van de hersenen', 'bt4-basisindeling-hersenen'),
  uitTabel('autonoom', 'Sympathicus vs parasympathicus', 'bt4-autonoom-zenuwstelsel', 0, true),
  uitTabel('autonoom-organen', 'Sympathicus vs parasympathicus per orgaan', 'bt4-autonoom-zenuwstelsel', 1, true),
  uitTabel('receptoren', 'Soorten sensorische receptoren', 'bt5-5-1-soorten-sensorische'),
  uitTabel('oog', 'Bouw van het oog', 'bt5-bouw-oog'),
  uitTabel('staafjes-kegeltjes', 'Staafjes vs kegeltjes', 'bt5-retina-staafjes-kegeltjes'),
  // H6
  uitTabel('boodschappers', 'Chemische boodschappers', 'bt6-6-1-chemische-boodschappers'),
  uitTabel('hormoonklassen', 'Klassen van hormonen', 'bt6-6-2-soorten-hormonen'),
  uitTabel('lipofiel-hydrofiel', 'Lipofiele vs hydrofiele hormonen', 'bt6-hydrofiele-hormonen-peptiden-eiwitten', 0, true),
  uitTabel('hypofyse', 'Neurohypofyse vs adenohypofyse', 'bt6-6-5-hypothalamus-hypofyse', 0, true),
  uitTabel('assen', 'Hypothalamus → adenohypofyse → doelwit', 'bt6-hypothalamus-stuurt-adenohypofyse'),
  uitTabel('bijnier', 'Bijniermerg vs bijnierschors', 'bt6-bijnieren'),
  uitTabel('diabetes', 'Diabetes type 1 vs type 2', 'bt6-pancreas-direct-endocrien-systeem'),
  // H7–H9
  uitTabel('tonie', 'Hypertoon, isotoon, hypotoon', 'bt7-begrippen'),
  uitTabel('osmoregulatie', 'Osmoregulatie bij vissen', 'bt7-7-2-osmoconformers-osmoregulators', 0, true),
  uitTabel('stikstofafval', 'Stikstofhoudende afvalstoffen', 'bt7-7-3-stikstofhoudende-afvalstoffen', 0, true),
  uitTabel('nierhormonen', 'ADH, aldosteron en ANH', 'bt7-anh-zout-water-lozen'),
  uitTabel('partiele-druk', 'Partiële drukken in lucht', 'bt8-partiele-druk'),
  uitTabel('longen', 'Longen: van kikker tot vogel', 'bt8-kikker-tot-vogel', 0, true),
  uitTabel('po2-pco2', 'PO₂ en PCO₂ in long en weefsel', 'bt8-gasuitwisseling-long-weefsel'),
  uitTabel('longaandoeningen', 'Obstructieve vs restrictieve aandoeningen', 'bt8-8-7-ademhalingsaandoeningen'),
  uitTabel('harten', 'De evolutie van het hart', 'bt9-9-2-evolutie-hart', 0, true),
  uitTabel('bloedvaten', 'Arterie, vene en capillair', 'bt9-9-4-bloedvaten'),
  uitTabel('oedeem', 'Oorzaken van oedeem', 'bt9-oedeem'),
  // H10
  uitTabel('bloedcellen', 'De bloedcellen', 'bt10-bloedcellen'),
  samengesteld('aangeboren-verworven', 'Aangeboren vs verworven immuniteit', 'BT10', '', ['Aangeboren', 'Verworven'], [
    ['Wat is het?', c('bt10-10-3-aangeboren-immuunsysteem', 'snelle, automatische respons op een pathogeen'), c('bt10-10-4-verworven-immuunsysteem', 'komt tot stand na contact met een antigen')],
    ['Specifiek?', c('bt10-waar-dit-hoofdstuk-over', 'Het aangeboren immuunsysteem is snel, automatisch en niet-specifiek.'), c('bt10-10-4-verworven-immuunsysteem', 'is specifiek gericht tegen dat antigen')],
    ['Geheugen', c('bt10-10-3-aangeboren-immuunsysteem', 'Het heeft geen geheugen'), c('bt10-10-4-verworven-immuunsysteem', 'legt een herinnering vast, zodat een nieuw contact een snellere en sterkere respons geeft')],
    ['In de evolutie', c('bt10-10-3-aangeboren-immuunsysteem', 'Het is evolutionair het oudst (sommige molecules vind je al bij neteldieren).'), c('bt10-10-4-verworven-immuunsysteem', 'Niet alle dieren hebben het (veel ongewervelden niet).')],
    ['Cellen', c('bt10-cellen-aangeboren-systeem', 'Neutrofiel', 'Macrofaag', 'Natural killer (NK-)cel'), c('bt10-lymfocyten-b-cellen-t', 'De cellen van de verworven immuniteit zijn de lymfocyten')],
  ]),
  uitTabel('aangeboren-cellen', 'Cellen van het aangeboren systeem', 'bt10-cellen-aangeboren-systeem'),
  uitTabel('b-t', 'B-cel vs T-cel', 'bt10-lymfocyten-b-cellen-t', 0, true),
  samengesteld('mhc', 'MHC klasse I vs klasse II', 'BT10', '', ['MHC klasse I', 'MHC klasse II'], [
    ['Op welke cellen?', c('bt10-mhc-vingerafdruk-zelf', 'op alle lichaamscellen (met een kern)'), c('bt10-mhc-vingerafdruk-zelf', 'alleen op antigeenpresenterende cellen (dendritische cellen, macrofagen, B-cellen)')],
    ['Wat tonen ze?', c('bt10-mhc-vingerafdruk-zelf', 'Een cel toont er stukjes van haar eigen eiwitten op, en dus ook van virale of afwijkende eiwitten als ze geïnfecteerd of kankerachtig is.'), c('bt10-mhc-vingerafdruk-zelf', 'die er stukjes van gefagocyteerde pathogenen op tonen')],
    ['Herkend door', c('bt10-celgemedieerde-immuniteit-t-cellen', 'Cytotoxische T-cel', 'CD8'), c('bt10-celgemedieerde-immuniteit-t-cellen', 'Helper-T-cel', 'CD4')],
  ]),
  uitTabel('tc-th', 'Cytotoxische T-cel vs helper-T-cel', 'bt10-celgemedieerde-immuniteit-t-cellen', 0, true),
  uitTabel('ig-klassen', 'De vijf klassen antilichamen', 'bt10-humorale-immuniteit-b-cellen', 0, true),
  uitTabel('bloedgroepen', 'Bloedgroepen', 'bt10-bloedgroepen-rhesusfactor'),
  uitTabel('covidtests', 'Diagnostische tests (covid)', 'bt10-diagnostische-tests-voorbeeld-covid'),
  // H11
  uitTabel('spijs-delen', 'Delen van het spijsverteringsstelsel', 'bt11-11-2-bouw-spijsverteringsstelsel'),
  uitTabel('maagcellen', 'Cellen van de maag', 'bt11-11-4-slokdarm-maag'),
  uitTabel('enzymen', 'Vertering per plaats: mond, maag, pancreas, borstelzoom', 'bt11-jejunum-ileum-laatste-vertering', 0, true),
  uitTabel('spijshormonen', 'Hormonen van de spijsvertering', 'bt11-11-7-regulatie-spijsvertering'),
  uitTabel('bmi', 'BMI-klassen', 'bt11-11-9-voedselenergie-essentiele'),
  // vergelijkende biologie: per diergroep, met citaten uit H7–H9
  samengesteld('diergroepen', 'Vergelijkende biologie: vis, amfibie, reptiel, vogel, zoogdier', 'VB', 'Diergroep', ['Ademhaling', 'Hart en bloedsomloop', 'Stikstofafval'], [
    ['Vis (beenvis)', c('bt8-kieuwen-beenvissen', 'tegenstroomuitwisseling', 'Kieuwen zijn daardoor het meest efficiënte ademhalingssysteem, maar alleen in water.'), c('bt9-9-2-evolutie-hart', 'tweekamerhart', 'enkele bloedsomloop: hart → kieuwen → lichaam → hart'), c('bt7-7-3-stikstofhoudende-afvalstoffen', 'Ammoniak', 'de meeste beenvissen')],
    ['Amfibie', c('bt8-kikker-tot-vogel', 'positieve-drukademhaling', 'Ademen daarnaast door de huid'), c('bt9-9-2-evolutie-hart', 'twee atria, één ventrikel', 'zuurstofrijke en zuurstofarme bloed mengen'), c('bt7-7-3-stikstofhoudende-afvalstoffen', 'Ureum', 'adulte amfibieën')],
    ['Reptiel', c('bt8-kikker-tot-vogel', 'negatieve-drukademhaling: lucht wordt aangezogen door de ribben te heffen'), c('bt9-9-2-evolutie-hart', 'twee atria, ventrikel met een onvolledig septum (volledig bij krokodillen)'), c('bt7-7-3-stikstofhoudende-afvalstoffen', 'Urinezuur', 'reptielen, vogels, insecten')],
    ['Vogel', c('bt8-kikker-tot-vogel', 'longen met parabronchi + luchtzakken', 'eenrichtingsstroom'), c('bt9-9-2-evolutie-hart', 'twee atria en twee ventrikels', 'volledig gescheiden kleine en grote bloedsomloop: geen menging'), c('bt7-7-3-stikstofhoudende-afvalstoffen', 'Urinezuur', 'reptielen, vogels, insecten')],
    ['Zoogdier', c('bt8-kikker-tot-vogel', 'alveolen: enorme oppervlakte', 'negatieve-drukademhaling (diafragma en tussenribspieren)'), c('bt9-9-2-evolutie-hart', 'twee atria en twee ventrikels', 'volledig gescheiden kleine en grote bloedsomloop: geen menging'), c('bt7-7-3-stikstofhoudende-afvalstoffen', 'Ureum', 'zoogdieren')],
  ]),
]

/** Naam van een groep: "H4" of "Vergelijkende biologie". */
export const groepNaam = (g: string) => (g === 'VB' ? 'Vergelijkende biologie' : kort(g))

/** De ingevulde cellen van een tabel, voor overhoren en later voor vragen. */
export const cellen = (v: Vergelijking) =>
  v.rijen.flatMap((r, i) => r.cellen.map((cel, j) => ({ rij: i, kolom: j, label: r.label, kop: v.kolommen[j], cel })).filter((x) => x.cel !== null))
