// Herkennen (fase 3, punt 8): embryostadia en hun potentie, structuurformules. De tekeningen zijn eigen SVG
// (ui/Visueel.tsx); de herkenningspunten komen uit de samenvatting (H1 Let op, H2 Klieving, H3 Potentie).
import { shuffle } from '../../../lib/questions'
import { kies, opgave, type Gen, type Keuze } from './basis'
import type { MoleculeId, Stadium, Visueel } from './visueel'

// ---------- embryostadia (H2 › Klieving, De blastocyst) ----------
type Naam = 'Zygote' | 'Klievingsstadium (blastomeren)' | 'Morula' | 'Blastocyst'
const STADIUM_NAAM: Record<Stadium, Naam> = { zygote: 'Zygote', twee: 'Klievingsstadium (blastomeren)', vier: 'Klievingsstadium (blastomeren)', acht: 'Klievingsstadium (blastomeren)', morula: 'Morula', blastocyst: 'Blastocyst' }
const HERKEN: Record<Naam, string> = {
  Zygote: 'Eén cel in de zona pellucida.',
  'Klievingsstadium (blastomeren)': 'Twee tot vier duidelijke cellen in de zona: blastomeren (het embryo groeit niet, de cellen worden kleiner).',
  Morula: 'Een massieve, framboosvormige bol van ±16 blastomeren.',
  Blastocyst: 'Een bol met een vochtholte (blastocoel), een buitenste laag (trofoblast) en een celhoop aan één pool (ICM).',
}
// 8 cellen (compactie) niet in de herkenningsvraag: H2 noemt "twee tot vier duidelijke cellen = blastomeren" en een compacterend
// 8-cellig embryo lijkt op een morula. Voor de potentievraag blijft het 8-cellig stadium.
const STADIA = (Object.keys(STADIUM_NAAM) as Stadium[]).filter((s) => s !== 'acht')
const stadium: Gen = {
  id: 'bt:hk:stadium', herkomst: 'herken', hoofdstuk: 'BT2', klassieker: true,
  maak: (rng) => {
    const s = kies(STADIA, rng)
    const juist = STADIUM_NAAM[s]
    return opgave({
      id: 'bt:hk:stadium', herkomst: 'herken', hoofdstuk: 'BT2', kop: 'Klieving', soort: 'beeld', label: 'Herkennen · embryo',
      stam: 'Welk stadium van de vroege embryonale ontwikkeling zie je?', visueel: { soort: 'embryo', stadium: s }, uitleg: HERKEN[juist],
    }, (Object.keys(HERKEN) as Naam[]).map((n) => ({ tekst: n, juist: n === juist, waarom: HERKEN[n] })), rng, false)
  },
}

type Potentie = 'Totipotent' | 'Pluripotent' | 'Multipotent' | 'Unipotent'
const POTENTIE: Record<Potentie, string> = {
  Totipotent: 'Alles: het volledige embryo én de extra-embryonale weefsels (zygote en blastomeren tot het 8-cellig stadium).',
  Pluripotent: 'Cellen van alle drie de kiembladen, geen extra-embryonale weefsels (ICM, embryonale stamcellen, iPS-cellen).',
  Multipotent: 'Verschillende celtypes binnen één kiemblad of orgaan (adulte stamcellen, bv. de hematopoëtische stamcel).',
  Unipotent: 'Eén celtype, maar kan nog delen (progenitor- of voorlopercellen).',
}
const GEVALLEN: { stam: string; visueel?: Visueel; juist: Potentie }[] = [
  { stam: 'Zijn deze cellen totipotent, pluripotent, multipotent of unipotent?', visueel: { soort: 'embryo', stadium: 'zygote' }, juist: 'Totipotent' },
  { stam: 'Zijn deze cellen totipotent, pluripotent, multipotent of unipotent?', visueel: { soort: 'embryo', stadium: 'twee' }, juist: 'Totipotent' },
  { stam: 'Zijn deze cellen totipotent, pluripotent, multipotent of unipotent?', visueel: { soort: 'embryo', stadium: 'vier' }, juist: 'Totipotent' },
  { stam: 'Zijn deze cellen totipotent, pluripotent, multipotent of unipotent?', visueel: { soort: 'embryo', stadium: 'acht' }, juist: 'Totipotent' },
  { stam: 'Welke potentie hebben de aangeduide cellen (de celhoop aan één pool)?', visueel: { soort: 'embryo', stadium: 'blastocyst', nadruk: 'icm' }, juist: 'Pluripotent' },
  { stam: 'Welke potentie hebben embryonale stamcellen?', juist: 'Pluripotent' },
  { stam: 'Welke potentie hebben iPS-cellen (gereprogrammeerde lichaamscellen)?', juist: 'Pluripotent' },
  { stam: 'Welke potentie heeft de hematopoëtische stamcel in het beenmerg?', juist: 'Multipotent' },
  { stam: 'Welke potentie heeft een progenitor- of voorlopercel?', juist: 'Unipotent' },
]
const potentie: Gen = {
  id: 'bt:hk:potentie', herkomst: 'herken', hoofdstuk: 'BT3', klassieker: true,
  maak: (rng) => {
    const g = kies(GEVALLEN, rng)
    return opgave({
      id: 'bt:hk:potentie', herkomst: 'herken', hoofdstuk: 'BT3', kop: 'Potentie: wat kan een stamcel nog maken?', soort: 'beeld', label: 'Herkennen · potentie',
      stam: g.stam, visueel: g.visueel, uitleg: POTENTIE[g.juist],
    }, (Object.keys(POTENTIE) as Potentie[]).map((p) => ({ tekst: p, juist: p === g.juist, waarom: POTENTIE[p] })), rng, false)
  },
}

// ---------- structuurformules (H1, H6) ----------
export const MOLECULE: Record<MoleculeId, { naam: string; kenmerk: string; h: string; kop: string }> = {
  steroid: { naam: 'Steroïd', kenmerk: 'vier gefuseerde ringen (drie zesringen en één vijfring)', h: 'BT1', kop: 'Cholesterol en steroïden' },
  schildklier: { naam: 'Schildklierhormoon (T4)', kenmerk: 'twee aromatische ringen via een O verbonden, vier jodiumatomen (I) en een aminozuurdeel', h: 'BT6', kop: '6.2 Soorten hormonen' },
  aminozuur: { naam: 'Aminozuur', kenmerk: 'H₂N–CH(R)–COOH: een α-C met aminogroep, carboxylgroep, H en zijgroep R', h: 'BT1', kop: 'Aminozuren en de peptidebinding' },
  nucleotide: { naam: 'Nucleotide', kenmerk: 'fosfaat, een suiker met vijf C-atomen en een stikstofbase (ring met N-atomen)', h: 'BT1', kop: 'Bouw van nucleotiden en van DNA' },
  monosacharide: { naam: 'Monosacharide', kenmerk: 'een zesring met vijf C en één O, met veel –OH-groepen', h: 'BT1', kop: '1.3 Koolhydraten' },
  triglyceride: { naam: 'Triglyceride', kenmerk: 'glycerol met drie lange vetzuurketens', h: 'BT1', kop: 'Triglyceriden en vetzuren' },
  fosfolipide: { naam: 'Fosfolipide', kenmerk: 'glycerol met twee vetzuurstaarten en een fosfaatkop met een polaire groep', h: 'BT1', kop: 'Fosfolipiden' },
}
const MOLECULEN = Object.keys(MOLECULE) as MoleculeId[]
function molecule(m: MoleculeId): Gen {
  const id = `bt:hk:mol:${m}`
  const i = MOLECULE[m]
  return {
    id, herkomst: 'herken', hoofdstuk: i.h, klassieker: m === 'steroid' || m === 'schildklier',
    maak: (rng) => {
      const andere = shuffle(MOLECULEN.filter((x) => x !== m), rng).slice(0, 3)
      const k = (x: MoleculeId, juist: boolean): Keuze => ({ tekst: MOLECULE[x].naam, juist, waarom: juist ? `Herkenningspunt: ${i.kenmerk}.` : `Een ${MOLECULE[x].naam.toLowerCase()} herken je aan ${MOLECULE[x].kenmerk}.` })
      return opgave({
        id, herkomst: 'herken', hoofdstuk: i.h, kop: i.kop, soort: 'beeld', label: 'Herkennen · structuur',
        stam: 'Welke soort molecule is dit?', visueel: { soort: 'molecule', id: m }, uitleg: `${i.naam}: ${i.kenmerk}. Je moet de structuur herkennen, niet tekenen.`,
      }, [k(m, true), ...andere.map((x) => k(x, false))], rng)
    },
  }
}

export const HERKENNEN: Gen[] = [stadium, potentie, ...MOLECULEN.map(molecule)]
