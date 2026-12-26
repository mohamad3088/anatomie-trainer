/**
 * Korte bronvermelding onder de eigen video's (`VideosPage`, regel "Bronnen: ..."). Kort houden: de makers van de
 * foto's (histologie) staan één voor één in de beschrijving van de video op YouTube.
 * De naamsvermelding is verplicht bij CC BY en CC BY-SA. Namen en licenties worden vanzelf klikbaar (`BRON_LINKS`).
 */
const Z = '3D-lichaam: Z-Anatomy (CC BY-SA 4.0), op basis van BodyParts3D, © DBCLS (CC BY 4.0)'
const BP = '3D-organen: BodyParts3D, © DBCLS (CC BY 4.0)'
const HRA = '3D-organen: Human Reference Atlas (CC BY 4.0)'
const BP_HRA = '3D-organen: BodyParts3D, © DBCLS, en Human Reference Atlas (CC BY 4.0)'
const PDB = 'Eiwitten: Protein Data Bank'
const foto = (van: string) => `Foto’s: ${van} (CC BY en vrij van rechten)`

/** YouTube-id → bronnen, elk een kort stukje tekst. */
export const VIDEO_BRONNEN: Record<string, string[]> = {
  // anatomie
  '2cwGJ6RSh-0': [Z],
  'ROZit-yl7TE': [Z],
  '18wmmDP9wX0': [Z],
  '6iij4g3aR_0': [Z],
  tH86M9WrvSQ: [Z],
  s6_y7MkmsUA: [Z, 'Vrouwelijk bekken: Human Reference Atlas (CC BY 4.0)'],
  _ot4E6F3r4Y: [Z],
  'U3MI8dwk-rY': [Z],
  zLUOdZSeDr4: [Z],
  'Iepbj7-Q2eM': [Z],
  v4NGAEmnGVo: [Z],
  // biochemie
  Q1Lq6u6qGno: [BP_HRA, PDB],
  SvJmccb2m8E: [Z, HRA, PDB],
  '-xPdEc50DBU': [Z, PDB],
  Tzc6XE96cPw: [BP, PDB],
  IJtHOdWm5h0: [Z, PDB],
  'nol-xpLKDBY': [Z, PDB],
  atB7SY_rluo: [Z, HRA, PDB],
  yO4sh5GCw2g: [Z, PDB],
  jp6KegKYwI0: [Z, HRA, PDB],
  FVbL9PHwOMw: [Z, HRA, PDB],
  HUQSbkDJ1u0: [Z, HRA, PDB],
  Q5871Cy5jog: [PDB],
  'QUuDDTh-eGU': [PDB],
  'J-xId3dhnm0': [Z, PDB],
  VaUUsNfc_Ow: [BP, PDB],
  '7sAGtSlx5Ok': [BP, PDB],
  '4uFWyNCn8g4': [BP, PDB],
  Ahjmg4dw4N8: [PDB],
  lKt0LeV2ozE: [PDB],
  COFF70M7IlI: [BP_HRA, PDB],
  sLyqo4T2Q78: [BP, PDB],
  'Rc3n-lxh1gI': [Z, PDB],
  '3KrNwCkzVsQ': [Z, PDB],
  // histologie
  rlqeLOfOQ8k: [foto('Wellcome Collection, PLOS ONE en Wikimedia Commons'), BP_HRA],
  y4LX3X3aoRE: [foto('Wikimedia Commons, Wellcome Collection en Cell Image Library'), Z, PDB],
  ftE2PwPVE4g: [foto('Wellcome Collection en Wikimedia Commons'), Z],
  vuDEWtcd2Bc: [foto('Wellcome Collection, PLOS ONE en Wikimedia Commons'), Z],
  '4E6GZWVNU_c': [foto('Wellcome Collection, PLOS ONE en Wikimedia Commons'), Z],
  jdMZhy3AA0w: [foto('Wellcome Collection, PLOS ONE en Wikimedia Commons'), Z],
  cg0wvUcxLxQ: [foto('Wellcome Collection, PLOS ONE en Cell Image Library'), Z, 'Personen: Microsoft Rocketbox (MIT)'],
  XJZCgKgmuLI: [foto('Wellcome Collection, PLOS ONE en Wikimedia Commons'), Z, 'Hersenen: Allen Institute, Human Reference Atlas (CC BY 4.0)'],
  // celbiologie
  '-44CQ8N60L4': [HRA, PDB],
  UCftx2XQ4XA: [PDB],
  d9VvGB3WgIo: [HRA, PDB],
  CGgK1nmhjgw: [PDB],
  rTEj6AWGu8g: [BP_HRA, 'Eiwitten: Protein Data Bank en AlphaFold (CC BY 4.0)'],
  v5uM7tRsaQg: [PDB],
  VxBaayQX_H4: [PDB],
  TQMKGsbclIA: [PDB],
}

const BRON_LINKS: Record<string, string> = {
  'Z-Anatomy': 'https://www.z-anatomy.com',
  BodyParts3D: 'https://dbarchive.biosciencedbc.jp/en/bodyparts3d/download.html',
  'Human Reference Atlas': 'https://humanatlas.io/3d-reference-library',
  'Protein Data Bank': 'https://www.rcsb.org',
  AlphaFold: 'https://alphafold.ebi.ac.uk',
  'Wellcome Collection': 'https://wellcomecollection.org',
  'PLOS ONE': 'https://journals.plos.org/plosone/',
  'Wikimedia Commons': 'https://commons.wikimedia.org',
  'Cell Image Library': 'https://www.cellimagelibrary.org',
  'Microsoft Rocketbox': 'https://github.com/microsoft/Microsoft-Rocketbox',
  'CC BY 4.0': 'https://creativecommons.org/licenses/by/4.0/',
  'CC BY-SA 4.0': 'https://creativecommons.org/licenses/by-sa/4.0/',
}

/** Knipt een bronregel in stukjes; bekende namen en licenties krijgen een link. */
export function bronStukken(tekst: string): { tekst: string; url?: string }[] {
  const namen = Object.keys(BRON_LINKS).sort((a, b) => b.length - a.length)
  return tekst.split(new RegExp(`(${namen.map((n) => n.replace(/[.]/g, '\\.')).join('|')})`)).filter(Boolean).map((t) => ({ tekst: t, url: BRON_LINKS[t] }))
}
