// Alle kaarten van "MFP ademhalingsstelsel". Id = "ad:" + bron-id zonder "ad-" (bv. ad:h3-001): nooit hernoemen (voortgang).
import { mulberry32, shuffle, type KaartSpec, type MaakOpties, type Rng, type Vraag } from '../../lib/questions'
import { FIGUREN, VRAAGMASKERS, type Figuurkaart } from './data/figuren'
import { tekeningenVoor } from './data/modellen'
import { GENERATOREN } from './generatoren'
import { kort, sectieTitel } from './inhoud'
import ruwMis from './inhoud/misvattingen.json'
import ruwOef from './inhoud/oefeningen.json'
import ruwOpen from './inhoud/open.json'
import ruwOud from './inhoud/oud.json'
import ruwVragen from './inhoud/vragen.json'
import type { AdemSoort, BronVraag, Generator, Misvatting, Oefening, OpenVraag, OudeMc, OudeOpen, Voorbeeldvraag } from './types'

export const VRAGEN = ruwVragen as unknown as BronVraag[]
export const MISVATTINGEN = ruwMis as unknown as Misvatting[]
export const OEFENINGEN = ruwOef as unknown as Oefening[]
export const OPEN = ruwOpen as unknown as OpenVraag[]
const oud = ruwOud as unknown as { mc: OudeMc[]; open: OudeOpen[]; voorbeeld: Voorbeeldvraag[] }
export const OUDE_MC = oud.mc
export const OUDE_OPEN = oud.open
export const VOORBEELD = oud.voorbeeld

export const TYPE_LABEL: Record<AdemSoort, string> = {
  juistfout: 'Juist of fout',
  mc: 'Meerkeuze',
  beeld: 'Beeldvraag',
  misvatting: 'Misvatting',
  oefening: 'Volgorde, koppel of tabel',
  oud: 'Oud examen',
  open: 'Open vraag (op papier)',
  figuur: 'Figuur benoemen',
  reken: 'Redeneren en rekenen',
}
export const ADEM_SOORTEN = Object.keys(TYPE_LABEL) as AdemSoort[]
/** Open vragen waar de gebruiker zelf op papier werkt. */
export const isTekenSoort = (s: AdemSoort) => s === 'open'

/** Morfologie (H1–H4) is van prof. Weynand, fysiologie (H5–H15) van prof. Neyrinck. */
export const profVan = (hoofdstuk: number) => (hoofdstuk >= 1 && hoofdstuk <= 4 ? 'Weynand' : 'Neyrinck')

export const kaartIdVan = (bronId: string) => `ad:${bronId.replace(/^ad-/, '')}`
export const oudKaartId = (ovId: string) => `ad:oud-${ovId.replace(/^OV-/, '').toLowerCase()}`
export const figKaartId = (naam: string) => `ad:fig-${naam}`

export type AdemSpec = KaartSpec & { sectie: string; kaartSoort: AdemSoort; /** oud examen: hoe vaak gevraagd */ keer?: number }

type Bron =
  | { k: 'vraag'; v: BronVraag }
  | { k: 'mis'; v: Misvatting }
  | { k: 'oef'; v: Oefening }
  | { k: 'open'; v: OpenVraag }
  | { k: 'oudmc'; v: OudeMc }
  | { k: 'oudopen'; v: OudeOpen }
  | { k: 'fig'; v: Figuurkaart }
  | { k: 'gen'; v: Generator }

export const BRON_BIJ_KAART = new Map<string, Bron>()
const specs: AdemSpec[] = []

function voeg(id: string, bron: Bron, soort: AdemSoort, hoofdstuk: number, sectie: string, keer?: number) {
  BRON_BIJ_KAART.set(id, bron)
  specs.push({ id, type: 'adem', hoofdstuk: `AD${hoofdstuk}`, prof: profVan(hoofdstuk), soort, kaartSoort: soort, sectie, keer, fsrs: true })
}

for (const v of VRAGEN) voeg(kaartIdVan(v.id), { k: 'vraag', v }, v.type, v.hoofdstuk, v.sectie)
for (const v of MISVATTINGEN) voeg(kaartIdVan(v.id), { k: 'mis', v }, 'misvatting', v.hoofdstuk, v.sectie)
for (const v of OEFENINGEN) voeg(kaartIdVan(v.id), { k: 'oef', v }, 'oefening', v.hoofdstuk, v.sectie)
for (const v of FIGUREN) voeg(figKaartId(v.naam), { k: 'fig', v }, 'figuur', v.hoofdstuk, v.sectie)
for (const v of OPEN) voeg(kaartIdVan(v.id), { k: 'open', v }, 'open', v.hoofdstuk, v.sectie)
// oude examenvragen: klassiekers eerst, zo komen ze ook eerst als nieuwe kaart aan bod
for (const v of [...OUDE_MC].sort((a, b) => b.keer - a.keer)) voeg(oudKaartId(v.id), { k: 'oudmc', v }, 'oud', v.hoofdstuk, v.sectie, v.keer)
for (const v of [...OUDE_OPEN].filter((q) => !q.geenKaart).sort((a, b) => b.keer - a.keer)) voeg(oudKaartId(v.id), { k: 'oudopen', v }, 'open', v.hoofdstuk, v.sectie, v.keer)
for (const v of GENERATOREN) voeg(v.id, { k: 'gen', v }, 'reken', v.hoofdstuk, v.sectie)

export const ADEM_SPECS: readonly AdemSpec[] = specs
export const SPEC_BY_ID = new Map(ADEM_SPECS.map((s) => [s.id, s]))

export const klassiekerLabel = (keer: number) => (keer > 1 ? `klassieker ${keer}×` : '1× gevraagd')
const REEKS_LABEL = { leuven: 'Leuven', kulak: 'Kulak', 'oud-curriculum': 'oud curriculum' } as const

const opLabel = (b: Bron): string => {
  switch (b.k) {
    case 'vraag': return b.v.vraag
    case 'mis': return b.v.misvatting
    case 'oef': return b.v.titel
    case 'open': return b.v.vraag
    case 'oudmc': return b.v.titel
    case 'oudopen': return b.v.titel
    case 'fig': return b.v.vraag
    case 'gen': return b.v.titel
  }
}
/** Korte omschrijving van een kaart, voor lijsten in het rapport. */
export const kaartTekst = (id: string) => { const b = BRON_BIJ_KAART.get(id); return b ? opLabel(b) : id }

/** De langste (meestal volledigste) formulering van een oude open vraag. */
export const volledigsteVersie = (q: OudeOpen) => [...q.versies].sort((a, b) => b.vraag.length - a.vraag.length)[0]

/** Eigen open vragen die dezelfde oude examenvraag uitwerken. */
export const openBijOud = (ovId: string) => OPEN.filter((o) => o.bronOud.includes(ovId))

const rondPunten = (x: number) => String(x).replace('.', ',')

export function maakAdemVraag(spec: KaartSpec, opt: MaakOpties = {}): Vraag | null {
  const b = BRON_BIJ_KAART.get(spec.id)
  const s = SPEC_BY_ID.get(spec.id)
  if (!b || !s) return null
  const rng: Rng = opt.rng ?? mulberry32(Math.floor(Math.random() * 2 ** 31))
  const code = s.hoofdstuk
  const basis = {
    kaartId: spec.id,
    type: 'adem' as const,
    hoofdstuk: code,
    hoofdstukLabel: kort(code) || 'Algemeen',
    prof: s.prof,
    soort: s.kaartSoort,
    typeLabel: TYPE_LABEL[s.kaartSoort],
    lees: s.sectie ? { sectie: s.sectie, basis: '/adem' } : undefined,
    bron: s.sectie ? `Samenvatting ${kort(code)}, “${sectieTitel(s.sectie)}”` : 'Oude examenvragen',
  }
  const onzeker = 'Dit antwoord is nog niet zeker: kijk de uitleg en de samenvatting na.'

  /** meerkeuze: opties schudden (juist/fout houdt zijn volgorde) */
  const mc = (rij: { tekst: string; juist: boolean; waarom: string }[], schud: boolean) => {
    const lijst = (schud ? shuffle(rij, rng) : rij).map((x, i) => ({ ...x, id: `o${i}` }))
    const juist = lijst.find((x) => x.juist)!
    return {
      vorm: 'mc' as const,
      opties: lijst.map(({ id, tekst }) => ({ id, tekst })),
      juisteIds: [juist.id],
      antwoordTekst: juist.tekst,
      uitleg: juist.waarom || undefined,
      hints: Object.fromEntries(lijst.filter((x) => !x.juist && x.waarom).map((x) => [x.id, x.waarom])),
      toonAlleHints: true,
    }
  }

  switch (b.k) {
    case 'vraag': {
      const v = b.v
      const rij = v.opties.map((tekst, i) => ({ tekst, waarom: v.waarom[i], juist: i === v.juist }))
      return {
        ...basis,
        prompt: v.vraag,
        ademBeeld: v.figuur ? { bestand: v.figuur, maskers: VRAAGMASKERS[v.id] ?? [] } : undefined,
        teControleren: v.teControleren ? onzeker : undefined,
        ...mc(rij, v.type !== 'juistfout'),
        // bij juist/fout zegt de uitleg van de foute keuze hetzelfde als die van de juiste
        ...(v.type === 'juistfout' ? { hints: undefined, toonAlleHints: false } : {}),
      }
    }
    case 'mis': {
      const v = b.v
      return {
        ...basis,
        prompt: 'Welke van deze twee uitspraken klopt?',
        ...mc([{ tekst: v.juist, juist: true, waarom: v.waarom }, { tekst: v.misvatting, juist: false, waarom: '' }], true),
        hints: undefined,
        toonAlleHints: false,
      }
    }
    case 'oef': {
      const v = b.v
      const extra = { ...basis, uitleg: v.uitleg, teControleren: v.teControleren ? onzeker : undefined }
      if (v.type === 'volgorde') {
        let items = shuffle(v.items, rng)
        if (items.join() === v.items.join()) items = [...items.slice(1), items[0]]
        return { ...extra, vorm: 'volgorde', prompt: `${v.titel}: zet in de juiste volgorde.`, items, juisteVolgorde: v.items, antwoordTekst: v.items.map((x, i) => `${i + 1}. ${x}`).join('\n') }
      }
      if (v.type === 'koppel') {
        const opties = shuffle([...new Set(v.paren.map((p) => p.rechts))], rng)
        return { ...extra, vorm: 'matrix', prompt: `${v.titel}: koppel.`, matrix: v.paren.map((p) => ({ label: p.links, opties, juist: p.rechts })), antwoordTekst: v.paren.map((p) => `${p.links} → ${p.rechts}`).join('\n') }
      }
      const matrix = v.kolommen.slice(1).flatMap((kolom, k) => {
        const opties = shuffle([...new Set(v.rijen.map((r) => r[k + 1]))], rng)
        return v.rijen.map((r) => ({ label: `${r[0]} · ${kolom}`, opties, juist: r[k + 1] }))
      })
      return { ...extra, vorm: 'matrix', prompt: `${v.titel}: vul de tabel in.`, matrix, antwoordTekst: v.rijen.map((r) => r.join(' · ')).join('\n') }
    }
    case 'fig': {
      const v = b.v
      return {
        ...basis,
        vorm: 'bespreek',
        prompt: v.vraag,
        sub: 'Zeg of schrijf de namen, toon dan de figuur en vink af wat je had.',
        ademBeeld: { bestand: v.bestand, maskers: v.maskers },
        // geen nummers: de figuren zelf hebben er geen
        checklist: v.labels.map((tekst) => ({ label: '', tekst })),
        antwoordTekst: v.labels.join(' · '),
      }
    }
    case 'open': {
      const v = b.v
      return {
        ...basis,
        typeLabel: v.tekenen ? 'Tekenvraag (op papier)' : TYPE_LABEL.open,
        vorm: 'bespreek',
        prompt: v.vraag,
        sub: `${v.tekenen ? 'Teken en schrijf eerst op papier.' : 'Werk je antwoord eerst uit op papier.'} Toon daarna het model en vink af wat je had. (${v.punten} punten)`,
        checklist: v.puntenlijst.map((p, i) => ({ label: String(i + 1), tekst: `${p.punt} (${rondPunten(p.gewicht)} pt)`, gewicht: p.gewicht })),
        ademModel: { tekeningen: tekeningenVoor(v.id), beschrijving: v.modeltekening ?? undefined, antwoord: v.modelantwoord, figuren: v.figuur },
        antwoordTekst: v.modelantwoord,
        teControleren: v.teControleren ? onzeker : undefined,
      }
    }
    case 'oudopen': {
      const v = b.v
      const eigen = openBijOud(v.id)
      const versie = v.kaart?.versie === undefined ? volledigsteVersie(v) : v.versies[v.kaart.versie]
      const buiten = v.kaart?.buiten.length ? ` Niet afvinken: ${v.kaart.buiten.join(' ').replace(/\*/g, '')}` : ''
      const punten = v.kaart?.punten ?? v.punten
      return {
        ...basis,
        typeLabel: `Oud examen · ${klassiekerLabel(v.keer)}${v.onzeker ? ' · antwoord onzeker' : ''}`,
        vorm: 'bespreek',
        prompt: versie.vraag,
        sub: `${REEKS_LABEL[v.reeks]} · ${versie.bron}. Werk eerst op papier uit (teken waar dat kan), toon dan het model en vink af.${buiten}`,
        checklist: punten.map((tekst, i) => ({ label: String(i + 1), tekst: tekst.replace(/\*/g, '') })),
        ademModel: {
          tekeningen: tekeningenVoor(v.id, ...eigen.map((o) => o.id)),
          beschrijving: eigen.find((o) => o.modeltekening)?.modeltekening ?? undefined,
          figuren: [...new Set(eigen.flatMap((o) => o.figuur))],
        },
        antwoordTekst: punten.join(' · '),
        bron: `Oude examenvragen ${v.id}: ${v.bronnen}`,
        teControleren: v.onzeker ? 'Antwoord onzeker: een deel van dit antwoord staat niet vast.' : undefined,
      }
    }
    case 'oudmc': {
      const v = b.v
      const extra = {
        ...basis,
        typeLabel: `Oud examen · ${klassiekerLabel(v.keer)}${v.onzeker ? ' · antwoord onzeker' : ''}`,
        bron: `Oude examenvragen ${v.id}: ${v.bronnen}`,
        // geen juistTekst: die noemt optieletters die na het schudden niets betekenen
        teControleren: v.onzeker ? 'Antwoord onzeker: de reconstructies of bronnen zijn het niet eens. Lees de uitleg en de samenvatting.' : undefined,
      }
      if (v.kaart) {
        const bewaard = v.versies[v.kaart.versie]
        return {
          ...extra,
          prompt: v.kaart.vraag,
          sub: `${REEKS_LABEL[v.reeks]} · ${v.kaart.bron}${bewaard.onvolledig ? ' · onvolledig gereconstrueerd' : ''} · woordelijk uit studentenreconstructies`,
          ...mc(v.kaart.opties, true),
        }
      }
      // opties niet bewaard of antwoord onbekend: eerst zelf antwoorden, dan het antwoord bekijken
      const versie = v.versies.find((x) => x.opties.length) ?? v.versies[0]
      const stam = versie.vraag.split('=>')[0].trim() || v.titel
      return {
        ...extra,
        vorm: 'kaart',
        prompt: versie.opties.length ? `${stam}\n\n${versie.opties.map((o, i) => `${String.fromCharCode(65 + i)}) ${o}`).join('\n')}` : stam,
        sub: `${REEKS_LABEL[v.reeks]} · ${versie.bron} · geen meerkeuzekaart, want de opties of het antwoord staan niet vast`,
        antwoordTekst: v.juistTekst.replace(/\*/g, ''),
        uitleg: v.waarom,
      }
    }
    case 'gen': {
      const g = b.v
      const o = g.maak(rng)
      const extra = { ...basis, typeLabel: `${TYPE_LABEL.reken} · ${g.titel}`, prompt: o.vraag, ademVisual: o.visual, teControleren: o.teControleren, bron: `${basis.bron} · getallen door de site berekend` }
      if (o.matrix) return { ...extra, vorm: 'matrix', matrix: o.matrix, antwoordTekst: o.matrix.map((r) => `${r.label}: ${r.juist}`).join('\n'), uitleg: o.uitleg.join('\n') }
      const rij = o.opties.map((x) => ({ tekst: x.tekst, juist: !!x.juist, waarom: x.juist ? o.uitleg.join('\n') : x.waarom ?? '' }))
      // getallen staan al oplopend; tekstopties zijn al geschud
      return { ...extra, ...mc(rij, false) }
    }
  }
}
