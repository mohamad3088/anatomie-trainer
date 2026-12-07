// Vergelijkingstabellen. Elke cel is ja (1), nee (0) of onbepaald (·, dan komt ze niet in vragen).

export type Tabel = {
  id: string
  titel: string
  /** meervoud, voor "Welke van deze …" */
  wat: string
  hoofdstuk: 1 | 2 | 3 | 6 | 7 | 8
  sectie: string
  klassieker?: string
  /** eigenschap als werkwoordsgroep: "<naam> <eigenschap>" */
  eigenschappen: string[]
  rijen: [naam: string, waarden: string][]
}

export const TABELLEN: Tabel[] = [
  {
    id: 'transporters', titel: 'Pompen, carriers en kanalen', wat: 'transporteiwitten', hoofdstuk: 3, sectie: 'cb3-indeling-membraantransport', klassieker: 'bacterie',
    eigenschappen: [
      'verbruikt zelf rechtstreeks ATP voor het transport',
      'vormt tijdens zijn cyclus een gefosforyleerd tussenproduct',
      'is een kanaal',
      'is een secundair actieve of gekoppelde carrier',
      'behoort tot de ABC-familie',
      'heeft een spanningssensor (S4)',
      'vervoert netto lading over de membraan',
      'kan Ca²⁺ vervoeren',
    ],
    rijen: [
      ['GLUT', '00000000'],
      ['SGLT1', '00010010'],
      ['De Na⁺/K⁺-pomp', '11000010'],
      ['De PMCA', '110000·1'],
      ['SERCA', '110000·1'],
      ['De H⁺/K⁺-pomp', '110000·0'],
      ['De V-type H⁺-pomp', '10000010'],
      ['MDR1', '100010·0'],
      ['CFTR', '·0101010'],
      ['De Na⁺/Ca²⁺-uitwisselaar (NCX)', '00010011'],
      ['De Na⁺/H⁺-wisselaar (NHE)', '00010000'],
      ['De Cl⁻/HCO₃⁻-wisselaar', '00010000'],
      ['De Na⁺-K⁺-2Cl⁻-cotransporter (NKCC)', '00010000'],
      ['De K⁺/Cl⁻-cotransporter (KCC)', '00010000'],
      ['Een aquaporine', '00100000'],
      ['Een spanningsgeschakeld Na⁺-kanaal', '00100110'],
      ['Een spanningsgeschakeld K⁺-kanaal', '00100110'],
      ['Een spanningsgeschakeld Ca²⁺-kanaal', '00100111'],
      ['TRPV1', '00100·11'],
      ['De nAChR', '0010001·'],
      ['De GABA_A-receptor', '00100010'],
      ['LRRC8', '00100010'],
    ],
  },
  {
    id: 'lipiden', titel: 'Membraanlipiden', wat: 'membraanlipiden', hoofdstuk: 2, sectie: 'cb2-membraanlipiden-drie-klassen',
    eigenschappen: [
      'heeft glycerol als ruggengraat',
      'heeft sfingosine als ruggengraat',
      'bevat een fosfaatgroep',
      'heeft bij pH 7 een netto negatieve lading',
      'zit in de plasmamembraan vooral in het exoplasmatische blad',
      'zit in de plasmamembraan vooral in het cytosolische blad',
      'bevat een suikerhoofdje',
    ],
    rijen: [
      ['Fosfatidylcholine', '1010100'],
      ['Fosfatidylethanolamine', '1010010'],
      ['Fosfatidylserine', '1011010'],
      ['Fosfatidylinositol', '1011010'],
      ['Sfingomyeline', '0110100'],
      ['Een cerebroside', '0100101'],
      ['Een ganglioside', '0101101'],
      ['Cholesterol', '0000··0'],
    ],
  },
  {
    id: 'organellen', titel: 'Organellen', wat: 'celstructuren', hoofdstuk: 1, sectie: 'cb1-organellen-vogelvlucht',
    eigenschappen: [
      'is omgeven door een dubbele membraan',
      'bevat eigen DNA',
      'hoort bij het endomembraansysteem',
      'is omgeven door een enkele membraan',
      'heeft een duidelijk zuur lumen (pH rond 5)',
      'kan eiwitsynthese ondersteunen met ribosomen',
    ],
    rijen: [
      ['De kern', '110000'],
      ['Een mitochondrion', '110001'],
      ['Het ruw endoplasmatisch reticulum', '001101'],
      ['Het glad endoplasmatisch reticulum', '001100'],
      ['Het Golgi-apparaat', '0011·0'],
      ['Een lysosoom', '001110'],
      ['Een peroxisoom', '00·100'],
    ],
  },
  {
    id: 'cytoskelet', titel: 'Filamenten en motoren', wat: 'filamenten', hoofdstuk: 7, sectie: 'cb7-inleiding',
    eigenschappen: [
      'is gepolariseerd (heeft een plus- en een min-einde)',
      'bindt GTP',
      'bindt ATP',
      'dient als spoor voor kinesine en dyneine',
      'dient als spoor voor myosine',
      'is een holle buis',
    ],
    rijen: [
      ['Een microtubulus', '110101'],
      ['Een actinefilament', '101010'],
      ['Een intermediair filament', '000000'],
    ],
  },
  {
    id: 'mantels', titel: 'Manteleiwitten en GTPasen', wat: 'transportvesikels', hoofdstuk: 6, sectie: 'cb6-manteleiwitten-cargoselectie', klassieker: 'copii',
    eigenschappen: [
      'gaat van het ER naar het Golgi',
      'verzorgt retrograad transport naar het ER',
      'heeft een mantel van clathrine',
      'ontstaat aan de plasmamembraan',
      'ontstaat aan het trans-Golgi-netwerk',
      'gebruikt Sar1 als schakelaar',
      'gebruikt ARF als schakelaar',
    ],
    rijen: [
      ['Een COPII-vesikel', '1000010'],
      ['Een COPI-vesikel', '0100·01'],
      ['Een clathrine/AP1-vesikel', '0010101'],
      ['Een clathrine/AP2-vesikel', '001100·'],
    ],
  },
]

export const heeft = (t: Tabel, rij: number, eig: number): boolean | null => {
  const c = t.rijen[rij][1][eig]
  return c === '1' ? true : c === '0' ? false : null
}

export const metWaarde = (t: Tabel, eig: number, waarde: boolean): string[] => t.rijen.filter((_, i) => heeft(t, i, eig) === waarde).map(([n]) => n)
