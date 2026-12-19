// Alle kaarten van de vragenbank en de oude examens van MFP bloedsomloop (fase 2).
// Kaart-id = `bl:<id uit de bank>` (nooit hernoemen: voortgang), bv. `bl:bl-h4-mc-001`, `bl:bl-h9-cs-01-a` (casusdeelvraag),
// `bl:bl-h7-open-01`, `bl:bl-h13-kf-001`, `bl:bl-ex-2012-1-C1.1` (oud examen). De trainers gebruiken `bl:gen:<naam>`.
// Data: data/bank.json (scripts/bloed/import.mjs) en data/oud.json (scripts/bloed/oud.mjs): niet met de hand aanpassen.
// Fase 4 (sessie, proefexamen, rapport) gebruikt BLOED_SPECS: `fsrs` (in de dagelijkse planning), `telt` (proefexamen en
// rapport; false bij onvolledige of betwiste oude vragen), `teControleren`, `klassieker`, `vaardigheid`, `vorm`, `deel`.
import { mulberry32, shuffle, type KaartSpec, type MaakOpties, type Rng, type Vraag } from '../../lib/questions'
import { zetBloedMaker } from './bouwer'
import ruwBank from './data/bank.json'
import ruwOud from './data/oud.json'
import { deelVan, sectieTitel, type Blok } from './inhoud'
import type { Casus, Deelvraag, Kernfeit, Mc, Open, Stelling, Uitzondering } from './schema'
import type { Vaardigheid } from './trainers/types'
import { instellingSleutel } from './trainers/vertaal'

export type OpenMetModel = Open & { model: Blok[] }
export type BankHoofdstuk = { hoofdstuk: number; mc: Mc[]; stellingen: Stelling[]; casussen: Casus[]; open: OpenMetModel[]; kernfeiten: Kernfeit[] }
export type OudeVraag = {
  id: string
  jaar: string
  zit: 1 | 2
  n: string
  deel: string
  partim: 'fysiologie' | 'biofysica' | 'morfologie' | 'hematologie'
  type: 'mc' | 'open' | 'afbeelding' | 'rekenvraag'
  onderwerp: string
  vraag: string
  opties: string[]
  letters: string[]
  juist: number | null
  hoofdstukken: string[]
  hoofdstuk: number | null
  sectie: string | null
  onvolledig: boolean
  betwist: boolean
  optiesOnzeker: boolean
  beeldZonderAfbeelding: boolean
  trainer: { naam: string; instelling: string } | null
  klassieker: string | null
  /** mc = oefenen als meerkeuze (geschud), toon = "toon antwoord"-kaart, beeld = afbeelding niet bewaard (geen kaart) */
  vorm: 'mc' | 'toon' | 'beeld'
  /** false bij onvolledig of betwist: wel oefenen, niet in proefexamen of rapport */
  telt: boolean
  uitwerking: Blok[]
  uitwerkingTekst: string
  z2?: string
  /** eerdere vragen van dezelfde casus (scripts/bloed/oud.mjs), voor een deelvraag die erop steunt */
  casus?: string
}

const bank = ruwBank as unknown as { hoofdstukken: BankHoofdstuk[]; uitzonderingen: Uitzondering[] }
export const BANK = bank.hoofdstukken
export const UITZONDERINGEN = bank.uitzonderingen
export const OUD = (ruwOud as unknown as { vragen: OudeVraag[] }).vragen

export type BloedVorm = 'mc' | 'stelling' | 'casus' | 'open' | 'kernfeit' | 'oud'
export const VORM_LABEL: Record<BloedVorm, string> = { mc: 'Meerkeuze', stelling: 'Juist of fout', casus: 'Casus', open: 'Open vraag', kernfeit: 'Kernfeit (flashcard)', oud: 'Oud examen' }
export const VAARDIGHEID_LABEL: Record<Vaardigheid, string> = { feit: 'Feitenkennis', redeneren: 'Redeneren', rekenen: 'Rekenen', ecg: 'ECG', grafiek: 'Grafiek', 'anatomie-route': 'Anatomie en routes' }
export const PARTIM_LABEL: Record<OudeVraag['partim'], string> = { fysiologie: 'Fysiologie', biofysica: 'Biofysica', morfologie: 'Morfologie', hematologie: 'Hematologie' }
export const OUD_TYPE_LABEL: Record<OudeVraag['type'], string> = { mc: 'Meerkeuze', open: 'Open', afbeelding: 'Afbeelding', rekenvraag: 'Rekenvraag' }

export type BloedSpec = KaartSpec & {
  sectie: string
  /** hoofdstuknummer 1–16 (0 als onbekend) */
  nummer: number
  deel: string
  docent: string
  vorm: BloedVorm
  vaardigheid: Vaardigheid | ''
  klassieker: boolean
  teControleren: boolean
  herkomst: 'bank' | 'oud'
  /** telt mee in proefexamen en rapport (false: onvolledige of betwiste oude vraag) */
  telt: boolean
  /** korte omschrijving voor lijsten */
  tekst: string
  jaar?: string
  zit?: number
  partim?: OudeVraag['partim']
  oudType?: OudeVraag['type']
}

export const bloedId = (bankId: string) => `bl:${bankId}`

type Maker = (opt: MaakOpties) => Vraag
const SPECS: BloedSpec[] = []
const MAKERS = new Map<string, Maker>()

function kaart(spec: Omit<BloedSpec, 'type' | 'hoofdstuk' | 'prof' | 'soort' | 'deel' | 'docent'>, maak: Maker) {
  if (MAKERS.has(spec.id)) throw new Error(`dubbele kaart ${spec.id}`)
  const d = deelVan(`BL${spec.nummer}`)
  MAKERS.set(spec.id, maak)
  SPECS.push({ ...spec, type: 'bloed', hoofdstuk: `BL${spec.nummer}`, prof: d?.docent ?? '', soort: 'overig', deel: d?.deel ?? '', docent: d?.docent ?? '' })
}

const onzeker = 'Deze vraag staat op de lijst te controleren: kijk het antwoord na in de samenvatting.'
const rngVoor = (opt: MaakOpties): Rng => opt.rng ?? mulberry32(Math.floor(Math.random() * 2 ** 31))

function basis(id: string, nummer: number, sectie: string | null, label: string, bron: string, teControleren?: boolean) {
  const d = deelVan(`BL${nummer}`)
  return {
    kaartId: id,
    type: 'bloed' as const,
    hoofdstuk: `BL${nummer}`,
    hoofdstukLabel: nummer ? `H${nummer}${d ? ` · ${d.deel}` : ''}` : 'Oud examen',
    prof: d?.docent ?? '',
    soort: 'overig' as const,
    typeLabel: label,
    lees: sectie ? { sectie, basis: '/bloed' } : undefined,
    bron: bron || (sectie ? `Samenvatting, “${sectieTitel(sectie)}”` : 'Oude examenvragen (Z2)'),
    teControleren: teControleren ? onzeker : undefined,
  }
}

/** Meerkeuze met geschudde opties; bij elke foute optie de "waarom" uit de bank. */
function mc(opties: string[], juist: number, waarom: string[] | null, rng: Rng) {
  const rij = shuffle(opties.map((tekst, i) => ({ tekst, i })), rng).map((x, k) => ({ ...x, id: `o${k}` }))
  const goed = rij.find((x) => x.i === juist)!
  return {
    vorm: 'mc' as const,
    opties: rij.map(({ id, tekst }) => ({ id, tekst })),
    juisteIds: [goed.id],
    antwoordTekst: goed.tekst,
    hints: waarom ? Object.fromEntries(rij.filter((x) => x.i !== juist && waarom[x.i]?.trim()).map((x) => [x.id, waarom[x.i]])) : undefined,
    toonAlleHints: !!waarom,
  }
}

const kortTekst = (t: string) => (t.length > 140 ? `${t.slice(0, 137)}…` : t)

// ---------- vragenbank ----------
for (const h of BANK) {
  const n = h.hoofdstuk
  const algemeen = (v: { id: string; sectie: string; vaardigheid: Vaardigheid; klassieker?: boolean; teControleren?: boolean }, vorm: BloedVorm, tekst: string, fsrs = true) => ({
    id: bloedId(v.id),
    nummer: n,
    sectie: v.sectie,
    vorm,
    vaardigheid: v.vaardigheid,
    klassieker: !!v.klassieker,
    teControleren: !!v.teControleren,
    herkomst: 'bank' as const,
    telt: true,
    tekst: kortTekst(tekst),
    fsrs,
  })
  const klassiek = (v: { klassieker?: boolean }) => (v.klassieker ? ' · klassieker' : '')

  for (const v of h.mc)
    kaart(algemeen(v, 'mc', v.vraag), (opt) => ({
      ...basis(bloedId(v.id), n, v.sectie, `${VORM_LABEL.mc}${klassiek(v)}`, v.bron, v.teControleren),
      prompt: v.vraag,
      uitleg: v.uitleg,
      ...mc(v.opties, v.juist, v.waarom, rngVoor(opt)),
    }))

  for (const v of h.stellingen)
    kaart(algemeen(v, 'stelling', v.stelling), () => ({
      ...basis(bloedId(v.id), n, v.sectie, `${VORM_LABEL.stelling}${klassiek(v)}`, v.bron, v.teControleren),
      vorm: 'mc',
      prompt: v.stelling,
      sub: 'Juist of fout? Is ze fout, bedenk dan hoe ze wel klopt.',
      opties: [{ id: 'juist', tekst: 'Juist' }, { id: 'fout', tekst: 'Fout' }],
      juisteIds: [v.juist ? 'juist' : 'fout'],
      antwoordTekst: v.juist ? 'Juist' : 'Fout',
      uitleg: `${v.juist ? 'Klopt' : 'Juiste versie'}: ${v.verbetering}${v.uitleg && v.uitleg !== v.verbetering ? `\n${v.uitleg}` : ''}`,
    }))

  for (const c of h.casussen)
    for (const d of c.deelvragen as Deelvraag[])
      kaart(algemeen(d, 'casus', `${c.titel}: ${d.vraag}`), (opt) => ({
        ...basis(bloedId(d.id), n, d.sectie, `Casus · ${c.titel}${klassiek(d)}`, d.bron ?? c.bron, d.teControleren),
        prompt: `${c.casus}\n\n${d.vraag}`,
        uitleg: d.uitleg,
        ...mc(d.opties, d.juist, d.waarom, rngVoor(opt)),
      }))

  for (const v of h.open)
    kaart(algemeen(v, 'open', v.vraag), () => ({
      ...basis(bloedId(v.id), n, v.sectie, `${VORM_LABEL.open} (${v.punten} punten)${klassiek(v)}`, v.bron, v.teControleren),
      vorm: 'bespreek',
      prompt: v.vraag,
      sub: `Schrijf (of teken) je antwoord zoals op het examen. Toon daarna het modelantwoord en vink de kernpunten aan die je had.${v.teken ? ' Er hoort een tekening bij.' : ''}`,
      checklist: v.puntenlijst.map((p, i) => ({ label: String(i + 1), tekst: `${p.punt} (${String(p.gewicht).replace('.', ',')} pt)`, gewicht: p.gewicht })),
      antwoordTekst: v.modelantwoord,
      bloedBlokken: { titel: 'Modelantwoord', blokken: v.teken ? [...v.model, { t: 'p', tekst: `**Tekening:** ${v.teken}` }] : v.model },
    }))

  for (const v of h.kernfeiten)
    kaart(algemeen(v, 'kernfeit', v.voor), () => ({
      ...basis(bloedId(v.id), n, v.sectie, `${VORM_LABEL.kernfeit}${klassiek(v)}`, v.bron, v.teControleren),
      vorm: 'kaart',
      prompt: v.voor,
      sub: 'Zeg of schrijf het antwoord, toon het en beoordeel jezelf.',
      antwoordTekst: v.achter,
    }))
}

// ---------- oude examens ----------
export const oudLabel = (v: OudeVraag) => `${v.jaar.replace('-', '–')}${v.zit === 2 ? ' (2e zit)' : ''} · vraag ${v.n}`
const letterLijst = (v: OudeVraag) => v.opties.map((o, i) => `${v.letters[i] ?? String.fromCharCode(65 + i)}) ${o}`)
/** De vraag, met de eerdere vragen van dezelfde casus ervoor als ze erop steunt (controle 19/12). */
const metCasus = (v: OudeVraag) => (v.casus ? `${v.casus}\n\n${v.vraag}` : v.vraag)

for (const v of OUD) {
  if (v.vorm === 'beeld') continue
  const n = v.hoofdstuk ?? 0
  const label = `Oud examen ${oudLabel(v)}${v.klassieker ? ' · klassieker' : ''}${v.onvolledig ? ' · onvolledig' : ''}${v.betwist ? ' · betwist' : ''}`
  const spec = {
    id: bloedId(v.id),
    nummer: n,
    sectie: v.sectie ?? '',
    vorm: 'oud' as const,
    vaardigheid: '' as const,
    klassieker: !!v.klassieker,
    teControleren: false,
    herkomst: 'oud' as const,
    telt: v.telt,
    tekst: kortTekst(v.onderwerp || v.vraag),
    fsrs: v.telt,
    jaar: v.jaar,
    zit: v.zit,
    partim: v.partim,
    oudType: v.type,
  }
  const bron = `Oud examen ${oudLabel(v)} (${PARTIM_LABEL[v.partim].toLowerCase()}), uitwerking uit de samenvatting Z2`
  if (v.vorm === 'mc')
    kaart(spec, (opt) => ({
      ...basis(bloedId(v.id), n, v.sectie, label, bron),
      prompt: metCasus(v),
      sub: `De opties staan in een andere volgorde dan op het examen.${v.onvolledig ? ' De reconstructie is onvolledig.' : ''}${v.betwist ? ' Het antwoord is betwist.' : ''}`,
      ...mc(v.opties, v.juist!, null, rngVoor(opt)),
      bloedBlokken: { titel: 'Uitwerking', blokken: [{ t: 'p', tekst: `Volgorde op het examen: ${letterLijst(v).join(' · ')}` }, ...v.uitwerking] },
    }))
  else
    kaart(spec, () => ({
      ...basis(bloedId(v.id), n, v.sectie, label, bron),
      vorm: 'kaart',
      prompt: v.opties.length ? `${metCasus(v)}\n\n${letterLijst(v).join('\n')}` : metCasus(v),
      sub: `${v.type === 'open' || v.type === 'rekenvraag' ? 'Werk je antwoord uit en vergelijk met de uitwerking.' : 'De opties of het antwoord zijn niet zeker: denk na, toon de uitwerking en beoordeel jezelf.'}${v.onvolledig ? ' De reconstructie is onvolledig.' : ''}${v.betwist ? ' Het antwoord is betwist.' : ''}`,
      antwoordTekst: v.juist !== null && v.opties[v.juist] ? letterLijst(v)[v.juist] : 'Zie de uitwerking hieronder.',
      bloedBlokken: { titel: 'Uitwerking', blokken: v.uitwerking },
    }))
}

export const BLOED_SPECS: readonly BloedSpec[] = SPECS
export const SPEC_BY_ID = new Map(SPECS.map((s) => [s.id, s]))

export function maakBloedKaart(spec: KaartSpec, opt: MaakOpties = {}): Vraag | null {
  return MAKERS.get(spec.id)?.(opt) ?? null
}
zetBloedMaker(maakBloedKaart)

/** Oude vragen per jaar en zit, in de volgorde van het examen. */
export function oudPerZitting(lijst: OudeVraag[] = OUD): { sleutel: string; jaar: string; zit: number; vragen: OudeVraag[] }[] {
  const m = new Map<string, OudeVraag[]>()
  for (const v of lijst) {
    const k = `${v.jaar}/${v.zit}`
    m.set(k, [...(m.get(k) ?? []), v])
  }
  return [...m]
    .sort(([a], [b]) => b.localeCompare(a, 'nl', { numeric: true }))
    .map(([sleutel, vragen]) => ({ sleutel, jaar: vragen[0].jaar, zit: vragen[0].zit, vragen }))
}

/** Link naar de trainer met dezelfde instelling (de trainers lezen `?instelling=`; vertaling in trainers/vertaal.ts). */
export const trainerLink = (t: { naam: string; instelling: string }) => `/bloed/${t.naam}?instelling=${encodeURIComponent(instellingSleutel(t.naam, t.instelling))}`
