// Vragen bij eigen schematische tekeningen (geen echte foto's).
import { shuffle, type Rng } from '../../../lib/questions'
import { geheel, kies, neem, tekstOpties } from '../basis'
import type { CelVisual, Generator, Opgave, Optie } from '../types'

const lettersOpties = (letters: string[], juist: string, mis: string, uitleg: (l: string) => string | undefined): Optie[] =>
  letters.map((l) => ({ tekst: l, juist: l === juist, mis: l === juist ? undefined : mis, waarom: l === juist ? undefined : uitleg(l) }))

// ---------- P-type pomp ----------
const STAPPEN = ['1 → 2', '2 → 3', '3 → 4', '4 → 1']
const E1E2_VRAGEN = [
  { vraag: 'In welke stap gebeurt de autofosforylering van de pomp?', juist: 1, uitleg: 'Van E1·ATP·X naar E1~P·X draagt ATP zijn fosfaat over op een aspartaat van de pomp.' },
  { vraag: 'In welke stap wijst de bindingsplaats voor het eerst naar de andere kant van de membraan?', juist: 2, uitleg: 'Bij de overgang van E1~P naar E2–P draait de bindingsplaats en daalt de affiniteit voor X.' },
  { vraag: 'In welke stap wordt het fosfaat van de pomp afgesplitst?', juist: 3, uitleg: 'Defosforylering brengt E2 spontaan terug naar E1.' },
  { vraag: 'Bij de Na⁺/K⁺-pomp: in welke stap wordt K⁺ aan de cytosolische kant vrijgegeven?', juist: 3, uitleg: 'K⁺ bindt op E2 buiten en komt vrij wanneer de pomp terug naar E1 gaat.' },
  { vraag: 'Bij de Ca²⁺-pomp van het ER: in welke stap komt Ca²⁺ in het lumen terecht?', juist: 2, uitleg: 'In E2 wijst de plaats naar het lumen en is de affiniteit voor Ca²⁺ laag.' },
]

function e1e2(rng: Rng): Opgave {
  const v = kies(E1E2_VRAGEN, rng)
  return {
    vorm: 'letters',
    vraag: v.vraag,
    visual: { soort: 'e1e2', x: '?', y: '?' },
    vast: true,
    opties: STAPPEN.map((s, i) => ({ tekst: `Stap ${s}`, juist: i === v.juist, mis: i === v.juist ? undefined : 'volgorde-omgedraaid' })),
    uitleg: [v.uitleg, 'Cyclus: E1 bindt ATP en X → autofosforylering (E1~P) → conformatieverandering (E2–P, X naar de overkant) → defosforylering terug naar E1.'],
  }
}

// ---------- dwarsbrug ----------
const TOESTAND: Record<string, string> = {
  rigor: 'vast aan actine zonder nucleotide (rigor)',
  atp: 'ATP gebonden en losgelaten van actine',
  adppi: 'ADP en Pi gebonden, kop gespannen',
  kracht: 'gebonden aan actine tijdens de krachtslag',
}
const MYO_VRAGEN = [
  { vraag: 'Welke toestand ontstaat onmiddellijk nadat ATP bindt?', juist: 'atp' },
  { vraag: 'Welke toestand overheerst bij rigor mortis?', juist: 'rigor' },
  { vraag: 'Welke toestand ontstaat door de hydrolyse van ATP?', juist: 'adppi' },
  { vraag: 'In welke toestand heeft het hoofdje net zijn Pi losgelaten en trekt het aan actine?', juist: 'kracht' },
  { vraag: 'Welke toestand heeft de hoogste opgeslagen energie in het hoofdje?', juist: 'adppi' },
]
const KRING = ['rigor', 'atp', 'adppi', 'kracht']

function dwarsbrug(rng: Rng): Opgave {
  const sleutels = shuffle(KRING, rng)
  const letter = (s: string) => 'PQRS'[sleutels.indexOf(s)]
  const visual: CelVisual = { soort: 'dwarsbrug', letters: sleutels }
  const uitleg = KRING.map((s) => `${letter(s)}: ${TOESTAND[s]}.`)
  if (rng() < 0.3) {
    const start = geheel(0, 3, rng)
    const code = (volg: string[]) => volg.map(letter).join(' → ')
    const juist = [0, 1, 2, 3].map((i) => KRING[(start + i) % 4])
    const fouten = [[juist[0], juist[3], juist[2], juist[1]], [juist[0], juist[2], juist[1], juist[3]], [juist[0], juist[1], juist[3], juist[2]]]
    return {
      vorm: 'volgorde',
      vraag: `In welke volgorde doorloopt een myosinehoofdje deze toestanden, te beginnen bij ${letter(juist[0])}?`,
      visual,
      opties: tekstOpties(code(juist), fouten.map((f) => ({ tekst: code(f), mis: 'volgorde-omgedraaid' }))),
      uitleg: [...uitleg, 'Rigor → ATP bindt (los) → hydrolyse (gespannen) → binding en krachtslag → rigor.'],
    }
  }
  const v = kies(MYO_VRAGEN, rng)
  return {
    vorm: 'letters',
    vraag: v.vraag,
    visual,
    vast: true,
    opties: lettersOpties(['P', 'Q', 'R', 'S'], letter(v.juist), 'atp-binding-hydrolyse', (l) => `${l} is: ${TOESTAND[sleutels['PQRS'.indexOf(l)]]}.`),
    uitleg,
  }
}

// ---------- kinesine ----------
const KIN_DELEN = ['een hoofdje (motordomein)', 'de steel (coiled coil)', 'de staart', 'de cargo']
const KIN_VRAGEN = [
  { vraag: 'Welke letter duidt het deel aan dat ATP bindt en hydrolyseert?', juist: 0 },
  { vraag: 'Welke letter duidt het deel aan dat de microtubulus bindt?', juist: 0 },
  { vraag: 'Welke letter duidt het deel aan dat bepaalt welke vracht vervoerd wordt?', juist: 2 },
  { vraag: 'Welke letter duidt de vervoerde vracht aan?', juist: 3 },
  { vraag: 'Welke letter duidt het deel aan waar twee ketens als coiled coil om elkaar draaien?', juist: 1 },
]

function kinesine(rng: Rng): Opgave {
  const letters = shuffle(['A', 'B', 'C', 'D'], rng) as [string, string, string, string]
  const v = kies(KIN_VRAGEN, rng)
  return {
    vorm: 'letters',
    vraag: `Schema van kinesine-1 op een microtubulus. ${v.vraag}`,
    visual: { soort: 'kinesine', letters },
    vast: true,
    opties: lettersOpties(['A', 'B', 'C', 'D'], letters[v.juist], 'eigenschap-verwisseld', (l) => `${l} is ${KIN_DELEN[letters.indexOf(l)]}.`),
    uitleg: KIN_DELEN.map((d, i) => `${letters[i]}: ${d}.`),
  }
}

// ---------- sarcomeer ----------
const ZONES = ['de Z-schijf', 'de I-band', 'de A-band', 'de H-zone', 'de M-lijn']
const SAR_VRAGEN: { vraag: string; juist: number; uit?: number[] }[] = [
  { vraag: 'Welke zone behoudt exact dezelfde lengte tijdens contractie?', juist: 2 },
  { vraag: 'Welke letter duidt de zone aan die alleen dunne filamenten bevat?', juist: 1 },
  { vraag: 'Welke letter duidt de zone aan die alleen dikke filamenten bevat?', juist: 3 },
  { vraag: 'Op welke structuur zit het plus-einde van de dunne filamenten vast?', juist: 0 },
  { vraag: 'Op welke structuur zijn de dikke filamenten in het midden verankerd?', juist: 4 },
  { vraag: 'Welke van deze zones wordt korter bij contractie?', juist: 1, uit: [3] },
  { vraag: 'Welke van deze zones wordt korter bij contractie?', juist: 3, uit: [1] },
]

function sarcomeer(rng: Rng): Opgave {
  const letters = shuffle(['V', 'W', 'X', 'Y', 'Z'], rng)
  const v = kies(SAR_VRAGEN, rng)
  const andere = neem([0, 1, 2, 3, 4].filter((i) => i !== v.juist && !v.uit?.includes(i) && !(v.uit && (i === 0 || i === 4))), 3, rng)
  const keuze = v.uit ? [v.juist, ...[2, 0, 4]] : [v.juist, ...andere]
  const naam = (i: number) => letters[i]
  return {
    vorm: 'letters',
    vraag: v.vraag,
    visual: { soort: 'sarcomeer', merken: letters },
    opties: keuze.map((i) => ({
      tekst: `${naam(i)}`,
      juist: i === v.juist,
      mis: i === v.juist ? undefined : 'a-band',
      waarom: i === v.juist ? undefined : `${naam(i)} is ${ZONES[i]}.`,
    })),
    uitleg: [...ZONES.map((z, i) => `${naam(i)}: ${z}.`), 'Bij contractie schuiven de filamenten: A blijft gelijk, I en H worden korter, de Z-schijven naderen elkaar.'],
  }
}

// ---------- axoneem ----------
const ARMEN = [
  { vraag: 'Bij welke doorsnede ontbreken alleen de buitenste dyneine-armen?', buiten: false, binnen: true },
  { vraag: 'Bij welke doorsnede ontbreken alleen de binnenste dyneine-armen?', buiten: true, binnen: false },
  { vraag: 'Welke doorsnede is normaal?', buiten: true, binnen: true },
  { vraag: 'Welke doorsnede past bij een cilium zonder enige dyneine-arm (het buigt niet)?', buiten: false, binnen: false },
]

function axoneem(rng: Rng): Opgave {
  const combos = shuffle([[true, true], [true, false], [false, true], [false, false]], rng)
  const cellen = combos.map(([buiten, binnen], i) => ({ label: 'ABCD'[i], buiten, binnen }))
  const v = kies(ARMEN, rng)
  return {
    vorm: 'letters',
    vraag: `Vier doorsneden van een axonema. ${v.vraag}`,
    visual: { soort: 'axoneem', cellen },
    vast: true,
    opties: cellen.map((c) => {
      const ok = c.buiten === v.buiten && c.binnen === v.binnen
      return { tekst: c.label, juist: ok, mis: ok ? undefined : 'eigenschap-verwisseld' }
    }),
    uitleg: ['Op de A-tubulus van elk perifeer doublet zitten een buitenste en een binnenste dyneine-arm.', ...cellen.map((c) => `${c.label}: buitenarm ${c.buiten ? 'aanwezig' : 'afwezig'}, binnenarm ${c.binnen ? 'aanwezig' : 'afwezig'}.`)],
  }
}

// ---------- fluorescentiebeelden ----------
type FotoVraag = { variant: Extract<CelVisual, { soort: 'foto' }>['variant']; vraag: string; juist: string; fout: string[]; uitleg: string }
const FOTOS: FotoVraag[] = [
  { variant: 'golgi', vraag: 'De kern is blauw. Welke structuur is groen gekleurd?', juist: 'Het Golgi-apparaat', fout: ['Het endoplasmatisch reticulum', 'De mitochondriën', 'De microtubuli'], uitleg: 'Een stapel cisternae naast de kern (perinucleair) is het Golgi.' },
  { variant: 'golgi', vraag: 'Wat is een hoofdfunctie van de groen gekleurde structuur?', juist: 'Modificeren en sorteren van eiwitten', fout: ['ATP-synthese', 'Afbraak van macromoleculen bij pH 5', 'Transcriptie van rRNA'], uitleg: 'Het Golgi (perinucleaire stapel) modificeert en sorteert.' },
  { variant: 'mtoc', vraag: 'Microtubuli zijn groen. Wat ligt er in de gele zone naast de kern?', juist: 'Het centrosoom met de min-einden', fout: ['De plus-einden van de microtubuli', 'Het lamellipodium', 'Een lysosoom'], uitleg: 'Het MTOC (centrosoom) verankert de min-einden.' },
  { variant: 'mtoc', vraag: 'Welk motoreiwit vervoert een vesikel van de celrand naar de gele zone?', juist: 'Dyneine', fout: ['Kinesine-1', 'Myosine II', 'Dynamine'], uitleg: 'Naar het min-einde (centrosoom) rijdt dyneine.' },
  { variant: 'er', vraag: 'ER is rood, Golgi is groen. In welke richting gaat anterograad transport?', juist: 'Van rood naar groen', fout: ['Van groen naar rood', 'Van de kern naar rood', 'Van groen naar de kern'], uitleg: 'Anterograad: ER → Golgi.' },
  { variant: 'er', vraag: 'ER is rood, Golgi is groen. Welke mantel gebruiken de vesikels van rood naar groen?', juist: 'COPII', fout: ['COPI', 'Clathrine met AP1', 'Clathrine met AP2'], uitleg: 'COPII verlaat het ER.' },
  { variant: 'stressvezels', vraag: 'Welke structuren zijn de rode bundels?', juist: 'Stressvezels van actine en myosine', fout: ['Microtubuli', 'Intermediaire filamenten van de kernlamina', 'Axonemale doubletten'], uitleg: 'Lange evenwijdige bundels dwars door de cel zijn stressvezels (geactiveerd door Rho).' },
  { variant: 'stressvezels', vraag: 'Welk G-eiwit bevordert vooral de vorming van de rode bundels?', juist: 'Rho', fout: ['Rac', 'Cdc42', 'Sar1'], uitleg: 'Rho activeert formine: stressvezels.' },
  { variant: 'groeiconus', vraag: 'Een groeiconus. Wat is rood (de vingervormige uitlopers) en wat is groen (de schacht)?', juist: 'Rood: actine in filopodia; groen: microtubuli', fout: ['Rood: microtubuli; groen: actine', 'Rood: intermediaire filamenten; groen: actine', 'Rood: microtubuli; groen: intermediaire filamenten'], uitleg: 'Filopodia bestaan uit actinebundels; de as van het axon uit microtubuli.' },
  { variant: 'lamellipodium', vraag: 'De rode rand ligt aan de voorkant van een migrerende cel. Wat zit daar vooral?', juist: 'Een vertakt actinenetwerk, gevormd met Arp2/3', fout: ['Parallelle microtubuli met min-einden naar buiten', 'Antiparallelle actine in stressvezels', 'Een netwerk van keratinefilamenten'], uitleg: 'Het lamellipodium is een vertakt netwerk (Rac → WAVE → Arp2/3).' },
]

function foto(rng: Rng): Opgave {
  const f = kies(FOTOS, rng)
  return {
    vorm: 'mc',
    vraag: f.vraag,
    visual: { soort: 'foto', variant: f.variant },
    opties: tekstOpties(f.juist, f.fout.map((t) => ({ tekst: t, mis: 'eigenschap-verwisseld' }))),
    uitleg: [f.uitleg],
  }
}

// ---------- plaats van transporters in epitheel ----------
type Plaats = 'apicaal' | 'basolateraal'
const EPITHEEL: { waar: string; sectie: string; delen: [string, Plaats][] }[] = [
  { waar: 'een enterocyt die glucose opneemt', sectie: 'cb3-toepassing-glucose-vochtopname-dunne', delen: [['SGLT1', 'apicaal'], ['GLUT2', 'basolateraal'], ['Na⁺/K⁺-pomp', 'basolateraal']] },
  { waar: 'een secretoire cel in een darmcrypte', sectie: 'cb5-toepassing-cholera', delen: [['CFTR', 'apicaal'], ['NKCC', 'basolateraal'], ['Na⁺/K⁺-pomp', 'basolateraal']] },
]

function epitheel(rng: Rng): Opgave {
  const e = kies(EPITHEEL, rng)
  const delen = shuffle(e.delen, rng)
  const toon = (a: Plaats[]) => delen.map(([n], i) => `${n}: ${a[i]}`).join('; ')
  const juist = delen.map(([, p]) => p)
  const wissel = (p: Plaats): Plaats => (p === 'apicaal' ? 'basolateraal' : 'apicaal')
  const fouten = shuffle([[0], [1], [2], [0, 1], [0, 2], [1, 2], [0, 1, 2]], rng).slice(0, 3)
  return {
    vorm: 'tabel',
    vraag: `Waar liggen deze transporteiwitten in ${e.waar}?`,
    sectie: e.sectie,
    opties: tekstOpties(toon(juist), fouten.map((f) => ({ tekst: toon(juist.map((p, i) => (f.includes(i) ? wissel(p) : p))), mis: 'eigenschap-verwisseld' }))),
    uitleg: e.delen.map(([n, p]) => `${n} zit ${p}.`),
  }
}

const gen = (id: string, titel: string, hoofdstuk: Generator['hoofdstuk'], sectie: string, klassieker: string, maak: Generator['maak'], vaardigheid: Generator['vaardigheid'] = 'figuur'): Generator => ({
  id: `cb:gen:${id}`,
  titel,
  hoofdstuk,
  vaardigheid,
  vormen: ['letters'],
  sectie,
  klassieker,
  maak,
})

export const FIGUUR_GENERATOREN: Generator[] = [
  gen('fig-e1e2', 'Cyclus van een P-type pomp', 3, 'cb3-primair-actief-transport-pompen', 'e1e2', e1e2),
  gen('fig-dwarsbrug', 'Dwarsbrugcyclus', 8, 'cb8-dwarsbrugcyclus', 'myosine', dwarsbrug),
  gen('fig-kinesine', 'Onderdelen van kinesine', 8, 'cb8-kinesine-dyneine-motoren-microtubuli', 'kinesine', kinesine),
  gen('fig-sarcomeer', 'Sarcomeer', 8, 'cb8-myosine-skeletspier', 'sarcomeer', sarcomeer),
  gen('fig-axoneem', 'Doorsnede van een axonema', 8, 'cb8-cilia-flagella', 'axoneem', axoneem),
  gen('fig-foto', 'Microscoopbeelden herkennen', 7, 'cb7-architectuur-microfilamenten', 'foto', foto),
  gen('fig-epitheel', 'Transporters in epitheel', 3, 'cb3-toepassing-glucose-vochtopname-dunne', 'bacterie', epitheel, 'vergelijken'),
]
