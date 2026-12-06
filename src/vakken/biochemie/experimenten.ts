// Klassieke en denkbeeldige experimenten uit de samenvatting.
// Het lac-operon wordt in code gesimuleerd (H20).

import { kies, tekstOpties, type Generator } from './types'

export type LacMutatie = 'wildtype' | 'I−' | 'Iˢ' | 'Oᶜ' | 'P−'
export type LacNiveau = 'geen' | 'laag' | 'hoog'

const MUTATIE_TEKST: Record<LacMutatie, string> = {
  wildtype: 'een wildtype E. coli',
  'I−': 'een I⁻-mutant (defecte repressor)',
  'Iˢ': 'een Iˢ-mutant (superrepressor die geen inducer bindt)',
  'Oᶜ': 'een Oᶜ-mutant (repressor kan niet op de operator binden)',
  'P−': 'een P⁻-mutant (defecte promotor)',
}

export function lacOperon(m: LacMutatie, lactose: boolean, glucose: boolean): LacNiveau {
  if (m === 'P−') return 'geen'
  const repressorGebonden = m !== 'I−' && m !== 'Oᶜ' && (m === 'Iˢ' || !lactose)
  if (repressorGebonden) return 'geen'
  return glucose ? 'laag' : 'hoog'
}

const NIVEAU: Record<LacNiveau, string> = {
  geen: 'geen (of nauwelijks) transcriptie',
  laag: 'lage transcriptie',
  hoog: 'sterke transcriptie',
}

const lac: Generator = {
  id: 'exp-lac',
  titel: 'Mutanten van het lac-operon',
  vaardigheid: 'experimenten',
  sectie: 'h20-s2',
  maak: (rng) => {
    const m = kies(rng, ['wildtype', 'I−', 'Iˢ', 'Oᶜ', 'P−'] as const)
    const lactose = rng() < 0.5
    const glucose = rng() < 0.5
    const juist = lacOperon(m, lactose, glucose)
    const medium = `${lactose ? 'met' : 'zonder'} lactose en ${glucose ? 'met' : 'zonder'} glucose`
    return {
      vraag: `Wat gebeurt er met de transcriptie van lacZ, Y en A in ${MUTATIE_TEKST[m]} in een medium ${medium}?`,
      opties: tekstOpties(NIVEAU[juist], [
        ...(['geen', 'laag', 'hoog'] as const).filter((x) => x !== juist).map((x) => NIVEAU[x]),
        'transcriptie die alleen afhangt van de tryptofaanconcentratie',
      ]),
      uitleg:
        juist === 'geen'
          ? m === 'P−'
            ? 'Zonder werkende promotor bindt RNA-polymerase niet.'
            : m === 'Iˢ'
              ? 'De superrepressor laat de operator nooit los, ook niet met lactose.'
              : 'Zonder lactose zit de repressor op de operator.'
          : `De operator is vrij (${m === 'I−' ? 'geen werkende repressor' : m === 'Oᶜ' ? 'de repressor kan niet binden' : 'allolactose maakt de repressor los'}). ${glucose ? 'Met glucose is er weinig cAMP, dus CAP helpt niet: laag.' : 'Zonder glucose is er veel cAMP en CAP-cAMP versterkt de transcriptie: hoog.'}`,
    }
  },
}

type Vast = { id: string; titel: string; sectie: string; vraag: string; opties: string[]; uitleg: string }

/** Eerste optie is juist. */
export const EXPERIMENTEN: Vast[] = [
  {
    id: 'anfinsen',
    titel: 'Anfinsen',
    sectie: 'h3-s6',
    vraag: 'Anfinsen denatureerde ribonuclease met ureum en β-mercapto-ethanol en verwijderde daarna beide. Het enzym werd weer actief. Wat bewijst dit?',
    opties: [
      'De primaire structuur bevat alle informatie voor de 3D-structuur',
      'Disulfidebruggen worden willekeurig gevormd en doen er niet toe',
      'Eiwitten hebben altijd chaperonnes nodig om te vouwen',
      'Ureum verbreekt peptidebindingen omkeerbaar',
    ],
    uitleg: 'Zonder hulp vouwt het enzym terug tot de actieve vorm: de aminozuurvolgorde bepaalt de structuur.',
  },
  {
    id: 'anfinsen-volgorde',
    titel: 'Anfinsen: volgorde van wegnemen',
    sectie: 'h3-s6',
    vraag: 'Ribonuclease heeft 8 cysteïnes. Op hoeveel manieren kunnen die 4 disulfidebruggen vormen?',
    opties: ['105', '8', '16', '40 320'],
    uitleg: '7 × 5 × 3 = 105, en maar één ervan is juist.',
  },
  {
    id: 'griffith',
    titel: 'Griffith',
    sectie: 'h16-s2',
    vraag: 'Griffith mengde hitte-gedode virulente pneumokokken met levende onschuldige. Wat zag hij en wat volgde daaruit?',
    opties: [
      'De levende bacteriën werden virulent: er is een transformerend agens',
      'De dode bacteriën kwamen weer tot leven: hitte is omkeerbaar',
      'Niets: virulentie zit alleen in het eiwit',
      'Hij bewees daarmee rechtstreeks dat het agens DNA is',
    ],
    uitleg: 'Griffith toonde het transformerende agens aan; Avery, MacLeod en McCarty toonden later dat het DNA is.',
  },
  {
    id: 'hershey-chase',
    titel: 'Hershey en Chase',
    sectie: 'h16-s2',
    vraag: 'Stel dat Hershey en Chase na infectie ³⁵S in de bacteriën hadden gevonden en geen ³²P. Wat had dat betekend?',
    opties: [
      'Dat het eiwit van de faag het genetisch materiaal is',
      'Dat DNA het genetisch materiaal is',
      'Dat de faag een retrovirus is',
      'Dat de bacterie het faag-DNA afbreekt vóór het binnenkomt, en dat eiwit niets doet',
    ],
    uitleg: '³⁵S merkt eiwit, ³²P merkt DNA. In het echte experiment kwam alleen ³²P binnen.',
  },
  {
    id: 'meselson-conservatief',
    titel: 'Meselson-Stahl: modellen uitsluiten',
    sectie: 'h17-s3',
    vraag: 'Welk resultaat na één generatie in ¹⁴N sluit conservatieve replicatie uit?',
    opties: ['Alle DNA vormt één band van hybride dichtheid', 'Er is een zware en een lichte band', 'Alle DNA blijft zwaar', 'Alle DNA is licht'],
    uitleg: 'Conservatief zou een zware en een lichte band geven.',
  },
  {
    id: 'nirenberg',
    titel: 'Nirenberg en Matthaei',
    sectie: 'h19-s3',
    vraag: 'In een celvrij translatiesysteem voeg je synthetisch poly-U toe. Wat wordt gemaakt?',
    opties: ['Polyfenylalanine', 'Polylysine', 'Polyproline', 'Niets, want er is geen cap'],
    uitleg: 'UUU codeert voor Phe; zo werd het eerste codon gekraakt.',
  },
  {
    id: 'crick-brenner',
    titel: 'Crick en Brenner',
    sectie: 'h19-s3',
    vraag: 'Een faagmutant met drie inserties van één nucleotide vlak bij elkaar werkt weer, mutanten met één of twee niet. Wat volgt daaruit?',
    opties: [
      'De code wordt per drie nucleotiden gelezen',
      'De code is overlappend',
      'Drie inserties worden door proeflezing verwijderd',
      'De code is niet gedegenereerd',
    ],
    uitleg: 'Drie inserties herstellen het leesraam.',
  },
  {
    id: 'ran-ntf2',
    titel: 'NTF2 uitgeschakeld',
    sectie: 'h16-s8',
    vraag: 'Je schakelt NTF2 uit. Wat gebeurt er eerst?',
    opties: [
      'Ran-GTP in de kern daalt, waardoor eerst de Ran-afhankelijke export stilvalt',
      'Ran-GTP in de kern stijgt, waardoor de export versnelt',
      'Eiwitten van 10 kDa geraken niet meer in de kern',
      'Het mRNA-transport valt als eerste stil',
    ],
    uitleg: 'NTF2 brengt Ran-GDP terug naar de kern. Zonder Ran-GDP daar kan GEF geen Ran-GTP maken. mRNA-export is Ran-onafhankelijk.',
  },
  {
    id: 'nls-fusie',
    titel: 'Een NLS aantonen',
    sectie: 'h16-s8',
    vraag: 'Je wilt aantonen dat een peptidesequentie een nucleair lokalisatiesignaal is. Welk experiment bewijst dat ze voldoende is?',
    opties: [
      'Ze aan een cytosolisch eiwit fuseren en kijken of dat eiwit nu naar de kern gaat',
      'Ze uit het kerneiwit verwijderen en kijken of het eiwit in het cytosol blijft',
      'De moleculaire massa van het eiwit meten',
      'Het mRNA van het eiwit sequencen',
    ],
    uitleg: 'Verwijderen toont dat de sequentie nodig is; fusie aan een ander eiwit toont dat ze voldoende is.',
  },
  {
    id: 'rnai',
    titel: 'siRNA gebruiken',
    sectie: 'h20-s7',
    vraag: 'Je brengt dubbelstrengig RNA met de sequentie van gen X in cellen. Wat verwacht je?',
    opties: [
      'Het mRNA van gen X wordt afgebroken en het eiwit daalt; het DNA blijft ongewijzigd',
      'Gen X wordt uit het genoom geknipt',
      'Alle mRNA’s van de cel worden afgebroken',
      'Er wordt meer eiwit X gemaakt omdat het RNA als matrijs dient',
    ],
    uitleg: 'Dicer knipt het dsRNA tot siRNA; met Argonaute in RISC wordt het complementaire mRNA afgebroken.',
  },
  {
    id: 'celfusie-s',
    titel: 'Celfusie: S-fase met G1',
    sectie: 'h24-s4',
    vraag: 'Je fuseert een cel in S-fase met een cel in G1. Wat doet de G1-kern?',
    opties: ['Ze begint DNA te repliceren', 'Ze blijft wachten tot haar eigen G1 voorbij is', 'Ze condenseert haar chromosomen en gaat in mitose', 'Ze gaat in apoptose'],
    uitleg: 'Het cytoplasma van de S-fasecel bevat een overdraagbaar signaal (S-Cdk) dat replicatie start.',
  },
  {
    id: 'celfusie-m',
    titel: 'Celfusie: M-fase met G1',
    sectie: 'h24-s4',
    vraag: 'Je fuseert een cel in mitose met een cel in G1. Wat doet de G1-kern?',
    opties: ['Ze wordt in mitose gedwongen', 'Ze repliceert eerst haar DNA', 'Ze blijft in G1', 'Ze remt de mitose van de andere kern'],
    uitleg: 'MPF (Cdk1 + mitotisch cycline) uit de M-fasecel drijft ook de G1-kern in mitose.',
  },
  {
    id: 'gfp',
    titel: 'GFP-fusie-eiwit',
    sectie: 'h19-s9',
    vraag: 'Waarvoor gebruik je een GFP-fusie-eiwit?',
    opties: ['Om te zien waar een eiwit in de cel zit', 'Om de DNA-bindingsplaats te beschermen tegen DNase', 'Om mRNA in cDNA om te zetten', 'Om het aantal chromosomen te tellen'],
    uitleg: 'Muteer je daarna aminozuren, dan zie je welke nodig zijn voor de lokalisatie.',
  },
  {
    id: 'chip',
    titel: 'ChIP',
    sectie: 'h18-s4',
    vraag: 'Je wilt weten op welke plaatsen in het hele genoom een transcriptiefactor in levende cellen bindt. Welke techniek kies je?',
    opties: ['ChIP-seq', 'EMSA', 'DNA-footprinting', 'Flowcytometrie'],
    uitleg: 'ChIP fixeert eiwit op DNA in de cel; sequencen geeft alle bindingsplaatsen.',
  },
  {
    id: 'flow',
    titel: 'Flowcytometrie',
    sectie: 'h24-s2',
    vraag: 'Bij flowcytometrie met propidiumjodide heeft een celpopulatie dubbel zoveel fluorescentie als de G1-piek. Waar zitten die cellen?',
    opties: ['In G2 of M', 'In G0', 'In G1', 'Vroeg in S'],
    uitleg: 'Na replicatie is er dubbel zoveel DNA.',
  },
  {
    id: 'blebbistatine',
    titel: 'Blebbistatine',
    sectie: 'h24-s3',
    vraag: 'Cellen krijgen blebbistatine (een myosineremmer). Wat zie je na een celcyclus?',
    opties: ['Cellen met twee kernen', 'Cellen die in metafase vastzitten', 'Cellen zonder kern', 'Normale dochtercellen'],
    uitleg: 'De mitose heeft geen myosine nodig, de cytokinese wel.',
  },
  {
    id: 'arsenaat',
    titel: 'Arsenaat',
    sectie: 'h9-s4',
    vraag: 'Arsenaat vervangt fosfaat in stap 6 van de glycolyse. Wat is de netto ATP-opbrengst per glucose?',
    opties: ['0', '2', '4', '1'],
    uitleg: 'Het arseenverbindingsproduct hydrolyseert meteen, zodat de ATP van stap 7 wegvalt: 4 − 2 − 2 = 0.',
  },
  {
    id: 'kunstmatige-gradient',
    titel: 'Chemiosmose bewijzen',
    sectie: 'h10-s9',
    vraag: 'Je geeft mitochondriale vesikels een kunstmatige pH-gradiënt, zonder NADH of O₂. Wat verwacht je volgens het chemiosmotisch model?',
    opties: ['Er wordt toch ATP gemaakt', 'Er wordt geen ATP gemaakt zonder elektronentransport', 'ATP wordt alleen gehydrolyseerd', 'Er ontstaat water uit O₂'],
    uitleg: 'ATP-synthase heeft alleen de protonengradiënt nodig.',
  },
  {
    id: 'scnt',
    titel: 'Klonen',
    sectie: 'h20-s4',
    vraag: 'Waarom bewijst het klonen van Dolly genomische equivalentie?',
    opties: [
      'De kern van een gedifferentieerde cel bevat nog alle informatie voor een volledig organisme',
      'Gedifferentieerde cellen hebben genen verloren die de eicel aanvult',
      'Mitochondriaal DNA is bij donor en kloon identiek',
      'De eicel levert het kern-DNA',
    ],
    uitleg: 'Anders had de kern geen volledig organisme kunnen opleveren.',
  },
]

const vast = (e: Vast): Generator => ({
  id: `exp-${e.id}`,
  titel: e.titel,
  vaardigheid: 'experimenten',
  sectie: e.sectie,
  maak: () => ({ vraag: e.vraag, opties: tekstOpties(e.opties[0], e.opties.slice(1)), uitleg: e.uitleg }),
})

export const EXPERIMENT_GENERATOREN: Generator[] = [lac, ...EXPERIMENTEN.map(vast)]
