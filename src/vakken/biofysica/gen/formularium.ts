// Formulariumtrainer, gegenereerd: welk traagheidsmoment, welke modulus, welke formule. Alles komt letterlijk uit
// FORMULARIUM.json (overgetypt formularium); de situaties voor de moduli komen uit H3 › Vier soorten belasting.
// Kaart-id's bf:gen:form-<naam>.
import { shuffle, type Rng } from '../../../lib/questions'
import { FORMULARIUM } from '../bank'
import type { Hfd, MkVraag, Optie } from '../types'

export type FormMaak = Omit<MkVraag, 'sectie' | 'concept'>
export type FormGen = { id: string; naam: string; hoofdstuk: Hfd; sectieKop: string | null; maak: (rng: Rng) => FormMaak }

const LETTERS = 'abcdef'
const kies = <T,>(rng: Rng, a: readonly T[]) => a[Math.floor(rng() * a.length)]
const norm = (t: string) => t.replace(/\s+|\\,|\\;/g, '').replace(/\\tfrac|\\dfrac/g, '\\frac')
const meta = (id: string, hoofdstuk: Hfd, bron: string) => ({ id: `bf:gen:form-${id}`, hoofdstuk, vaardigheid: 'formularium' as const, vraagsoort: 1, bron, vorm: 'mk' as const })

/** Kies tot n afleiders met een andere (genormaliseerde) tekst dan het juiste antwoord en dan elkaar. */
function andere<T>(rng: Rng, pool: T[], juist: string, tekst: (x: T) => string, n = 3): T[] {
  const gezien = new Set([norm(juist)])
  const uit: T[] = []
  for (const x of shuffle(pool, rng)) {
    const t = norm(tekst(x))
    if (gezien.has(t)) continue
    gezien.add(t)
    uit.push(x)
    if (uit.length === n) break
  }
  return uit
}

const TM = FORMULARIUM.traagheidsmomenten
const FORMULES = FORMULARIUM.rubrieken.flatMap((r) => r.formules.filter((f) => !f.latex.startsWith('\\text')).map((f) => ({ ...f, rubriek: r.titel })))

const BELASTING = [
  { situatie: 'Een orthodontische draad wordt in zijn lengte uitgerekt.', juist: 'E', bron: 'H3 › Vier soorten belasting (trek)' },
  { situatie: 'Een kolom (of een tand bij het bijten) wordt in zijn lengte samengedrukt.', juist: 'E', bron: 'H3 › Vier soorten belasting (druk)' },
  { situatie: 'Een kracht evenwijdig met het bovenvlak duwt een blok schuin (een beugel die een tand zijdelings belast).', juist: 'G', bron: 'H3 › Vier soorten belasting (afschuiving)' },
  { situatie: 'Een voorwerp wordt diep onder water van alle kanten even hard samengedrukt.', juist: 'K', bron: 'H3 › Vier soorten belasting (uniforme druk)' },
] as const
const MODULI: Record<string, { tekst: string; waarom: string }> = {
  E: { tekst: 'Modulus van Young $E$: $\\Delta L = \\frac{1}{E}\\frac{F}{A}L_0$', waarom: 'Trek of druk loodrecht op het oppervlak, in de lengterichting.' },
  G: { tekst: 'Glijdingsmodulus $G$: $\\Delta L = \\frac{1}{G}\\frac{F}{A}L_0$', waarom: 'Afschuiving: de kracht werkt evenwijdig met het oppervlak.' },
  K: { tekst: 'Compressiemodulus $K$: $\\frac{\\Delta V}{V_0} = -\\frac{1}{K}\\Delta P$', waarom: 'Uniforme druk van alle kanten: het volume verandert.' },
  C: { tekst: 'Compliantie $C$: $C = \\frac{\\Delta V}{\\Delta P}$', waarom: 'Compliantie beschrijft een hol orgaan (long, bloedvat), geen materiaal onder belasting.' },
}

export const FORMULARIUM_GENERATOREN: FormGen[] = [
  {
    id: 'traagheidsmoment',
    naam: 'Welk traagheidsmoment?',
    hoofdstuk: 'H2',
    sectieKop: 'De tweede wet van Newton voor rotaties',
    maak: (rng) => {
      const t = kies(rng, TM)
      const afl = andere(rng, TM.filter((x) => x !== t), t.latex, (x) => x.latex)
      const opties: Optie[] = shuffle(
        [{ tekst: t.latex, tex: true, juist: true, waarom: `Formularium: ${t.voorwerp}, as ${t.as}.` }, ...afl.map((x) => ({ tekst: x.latex, tex: true, juist: false, waarom: `Dat is ${x.voorwerp}, as ${x.as}.`, fout: 'verkeerd-traagheidsmoment' }))],
        rng,
      ).map((o, i) => ({ ...o, id: LETTERS[i] }))
      return { ...meta('traagheidsmoment', 'H2', 'formularium › traagheidsmomenten'), vraag: `Welk traagheidsmoment hoort bij een ${t.voorwerp}, rond een as ${t.as}?`, opties }
    },
  },
  {
    id: 'modulus',
    naam: 'Welke modulus?',
    hoofdstuk: 'H3',
    sectieKop: 'Vier soorten belasting',
    maak: (rng) => {
      const b = kies(rng, BELASTING)
      const opties: Optie[] = shuffle(
        (['E', 'G', 'K', 'C'] as const).map((k) => ({ tekst: MODULI[k].tekst, juist: k === b.juist, waarom: MODULI[k].waarom, fout: k !== b.juist && b.juist === 'G' && k === 'E' ? 'E-ipv-G' : undefined })),
        rng,
      ).map((o, i) => ({ ...o, id: LETTERS[i] }))
      return { ...meta('modulus', 'H3', b.bron), vraag: `${b.situatie} Welke grootheid van het formularium gebruik je voor de vervorming?`, opties }
    },
  },
  {
    id: 'formule',
    naam: 'Welke formule?',
    hoofdstuk: 'H1',
    sectieKop: null,
    maak: (rng) => {
      const f = kies(rng, FORMULES)
      const zelfde = FORMULES.filter((x) => x !== f && x.rubriek === f.rubriek)
      let afl = andere(rng, zelfde, f.latex, (x) => x.latex)
      if (afl.length < 3) afl = [...afl, ...andere(rng, FORMULES.filter((x) => x !== f && !afl.includes(x)), f.latex, (x) => x.latex, 3 - afl.length).filter((x) => !afl.some((a) => norm(a.latex) === norm(x.latex)))]
      const opties: Optie[] = shuffle(
        [{ tekst: f.latex, tex: true, juist: true, waarom: `Formularium › ${f.rubriek}.` }, ...afl.map((x) => ({ tekst: x.latex, tex: true, juist: false, waarom: `Dat is: ${x.naam} (${x.rubriek}).` }))],
        rng,
      ).map((o, i) => ({ ...o, id: LETTERS[i] }))
      const h: Hfd = /Rotationele/.test(f.rubriek) ? 'H2' : /Elasticiteit/.test(f.rubriek) ? 'H3' : /fluïda/.test(f.rubriek) ? 'H4' : /Golven/.test(f.rubriek) ? 'H5' : /Elektriciteit/.test(f.rubriek) ? 'H6' : 'H1'
      return { ...meta('formule', h, `formularium › ${f.rubriek}`), vraag: `Waar staat op het formularium: ${f.naam.charAt(0).toLowerCase()}${f.naam.slice(1)}?`, opties }
    },
  },
]
