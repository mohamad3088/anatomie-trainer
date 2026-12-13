// Alle kaarten van "Nier en urinewegen". Id = "nu:" + vraag-id zonder "nu-" (bv. nu:h1-001): nooit hernoemen (voortgang).
import { mulberry32, shuffle, type KaartSpec, type MaakOpties, type Vraag } from '../../lib/questions'
import { maskersVoor } from './data/maskers'
import { kort, sectieTitel } from './inhoud'
import ruw from './inhoud/vragen.json'
import type { BronVraag, NefroSoort } from './types'

export const VRAGEN = ruw as unknown as BronVraag[]

export const TYPE_LABEL: Record<NefroSoort, string> = { juistfout: 'Juist of fout', mc: 'Meerkeuze', beeld: 'Beeldvraag', reken: 'Rekenvraag', tekenen: 'Tekenvraag' }
export const NEFRO_SOORTEN = Object.keys(TYPE_LABEL) as NefroSoort[]
export const soortVan = (v: BronVraag): NefroSoort => (v.type === 'open' ? 'tekenen' : v.type)

const PROF: Record<number, string> = { 1: 'Govaere', 2: 'De Vlieger', 3: 'De Vlieger', 4: 'Bammens', 5: 'Bammens', 6: 'De Vlieger', 7: 'De Vlieger', 8: 'De Vlieger', 9: 'Bammens', 10: 'Bammens', 11: 'Everaerts', 12: 'Bammens' }

export const kaartIdVan = (v: BronVraag) => `nu:${v.id.replace(/^nu-/, '')}`

export type NefroSpec = KaartSpec & { sectie: string; kaartSoort: NefroSoort; casusId?: string }

export const VRAAG_BIJ_KAART = new Map(VRAGEN.map((v) => [kaartIdVan(v), v]))

export const NEFRO_SPECS: readonly NefroSpec[] = VRAGEN.map((v) => ({
  id: kaartIdVan(v), type: 'nefro', hoofdstuk: `NU${v.hoofdstuk}`, prof: PROF[v.hoofdstuk], soort: soortVan(v),
  sectie: v.sectie, kaartSoort: soortVan(v), casusId: v.casusId, fsrs: true,
}))
export const SPEC_BY_ID = new Map(NEFRO_SPECS.map((s) => [s.id, s]))

export function maakNefroVraag(spec: KaartSpec, opt: MaakOpties = {}): Vraag | null {
  const v = VRAAG_BIJ_KAART.get(spec.id)
  if (!v) return null
  const rng = opt.rng ?? mulberry32(Math.floor(Math.random() * 2 ** 31))
  const soort = soortVan(v)
  const basis = {
    kaartId: spec.id,
    type: 'nefro' as const,
    hoofdstuk: `NU${v.hoofdstuk}`,
    hoofdstukLabel: kort(`NU${v.hoofdstuk}`),
    prof: PROF[v.hoofdstuk],
    soort,
    typeLabel: v.casus ? `Casus · ${TYPE_LABEL[soort]}` : TYPE_LABEL[soort],
    prompt: v.casus ? `${v.casus}\n\n${v.vraag}` : v.vraag,
    nefroBeeld: v.figuur ? { bestand: v.figuur, maskers: maskersVoor(v.id) } : undefined,
    lees: { sectie: v.sectie, basis: '/nefro' },
    bron: `Samenvatting ${kort(`NU${v.hoofdstuk}`)}, “${sectieTitel(v.sectie)}”`,
    teControleren: v.teControleren ? 'Dit antwoord is nog niet zeker: kijk de uitleg en de samenvatting na.' : undefined,
  }
  // tekenvraag: eerst zelf tekenen, daarna afvinken wat erop stond
  if (v.type === 'open') {
    const delen = v.modelantwoord ?? []
    return { ...basis, vorm: 'bespreek', checklist: delen.map((tekst, i) => ({ label: String(i + 1), tekst })), antwoordTekst: delen.join(' · ') }
  }
  // juist/fout houdt zijn volgorde; bij meerkeuze worden de opties geschud
  const rij = v.opties.map((tekst, i) => ({ tekst, waarom: v.waarom[i], juist: i === v.juist }))
  const lijst = (v.type === 'juistfout' ? rij : shuffle(rij, rng)).map((x, i) => ({ ...x, id: `o${i}` }))
  const juist = lijst.find((x) => x.juist)!
  return {
    ...basis,
    vorm: 'mc',
    opties: lijst.map(({ id, tekst }) => ({ id, tekst })),
    juisteIds: [juist.id],
    antwoordTekst: juist.tekst,
    uitleg: juist.waarom,
    // bij juist/fout zegt de uitleg van de foute keuze hetzelfde als die van de juiste
    hints: v.type === 'juistfout' ? undefined : Object.fromEntries(lijst.filter((x) => !x.juist).map((x) => [x.id, x.waarom])),
    toonAlleHints: v.type !== 'juistfout',
  }
}
