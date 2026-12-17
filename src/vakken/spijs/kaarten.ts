// Alle kaarten van Ziekteleer spijsvertering. Id's beginnen met "sp:" en zijn stabiel (nooit hernoemen: voortgang):
//   sp:v:<id>        bankvraag (vraag-id zonder "sp-", bv. sp:v:h18-001)
//   sp:mis:<id>      misvatting (id zonder "sp-mis-"; varianten: welke is juist / welke is NIET juist)
//   sp:ex:<zitting>-<nr>  oude examenvraag uit Z2
//   sp:gen:<generator-id>  gegenereerde opgave (casusmotor, rekenen, drempels, tekens, beelden): gen/
//   sp:concept:<fiche-of-sectie>  het enige dat FSRS plant (zoals biostatistiek/epidemiologie)
// De bouw is een zuivere functie van de data (`bouwKaarten`), zodat de tests met eigen data kunnen werken.
import { mulberry32, shuffle, type KaartSpec, type MaakOpties, type Rng, type Vraag, type VraagType } from '../../lib/questions'
import { docentVan, kort, sectieTitel } from './inhoud'
import ruwAlg from './inhoud/algoritmes.json'
import ruwBeelden from './inhoud/beelden.json'
import ruwFiches from './inhoud/fiches.json'
import ruwMis from './inhoud/misvattingen.json'
import ruwOud from './inhoud/oud.json'
import ruwVragen from './inhoud/vragen.json'
import { alleGeneratoren } from './gen'
import type { FicheVol } from './gen/casus'
import type { BeeldItem } from './gen/beelden'
import type { Generator, Opgave } from './gen/types'
import { PERIODE, VAARDIGHEID_LABEL, VRAAGSOORT_LABEL, ZITTINGEN, type BankVraag, type Data, type Fiche, type Misvatting, type OudeVraag, type Vaardigheid } from './types'

/** Het vraagtype van dit vak (eigen runner: maakVraagVoor geeft null). */
export const SPIJS_TYPE = 'spijs' as const satisfies VraagType
export const MAP = 'figs-spijs' as const

export type Herkomst = 'bank' | 'mis' | 'oud' | 'gen' | 'concept'
export const HERKOMST_LABEL: Record<Exclude<Herkomst, 'concept'>, string> = { bank: 'Bankvragen', mis: 'Misvattingen', oud: 'Oude examens', gen: 'Casussen, rekenen en tekens' }

export type SpijsSpec = KaartSpec & {
  herkomst: Herkomst
  /** H-nummer (0 = niet te koppelen oude vraag) */
  nr: number
  sectie: string
  docent: string
  vaardigheid: Vaardigheid | ''
  /** het concept dat FSRS plant: fiche, anders de sectie */
  concept: string
  fiche: string
  klassieker: boolean
  beeld: boolean
  /** oude vraag die betwist is: wel oefenen, niet in sessie, proefexamen of rapport */
  betwist: boolean
  teControleren: boolean
  /** beeldvraag waarvan een label in de figuur het antwoord verklapt en (nog) niet is afgedekt: niet in het proefexamen */
  beeldVerklapt?: boolean
  zitting?: string
}

type Beeld = { bestand: string; maskers: { x: number; y: number; b: number; h: number }[] }

export const conceptKaartId = (c: string) => `sp:concept:${c}`
export const genKaartId = (g: string) => `sp:gen:${g}`
export const bankKaartId = (id: string) => `sp:v:${id.replace(/^sp-/, '')}`
export const misKaartId = (id: string) => `sp:mis:${id.replace(/^sp-mis-/, '')}`
export const oudKaartId = (id: string) => `sp:ex:${id.replace(/^sp-ex-/, '')}`

/** Z2-verwijzing ("Z2 A1") van een oude vraag */
export const z2Ref = (o: Pick<OudeVraag, 'zitting' | 'nr' | 'z2'>) => {
  if (o.z2) return o.z2
  const deel = ZITTINGEN.find((z) => z.id === o.zitting)?.deel
  return deel ? `Z2 ${deel}${o.nr}` : `${o.zitting} ${o.nr}`
}

/** Concepten (OUD.concept) die in minstens `min` verschillende examenperiodes terugkomen (PERIODE: twee momenten
 *  in dezelfde januari tellen als één; voorbeeldvragen tellen niet). */
export function klassiekersVan(oud: OudeVraag[], min = 3): Map<string, number> {
  const per = new Map<string, Set<string>>()
  for (const o of oud) {
    const periode = PERIODE[o.zitting] ?? null
    if (!periode) continue
    if (!per.has(o.concept)) per.set(o.concept, new Set())
    per.get(o.concept)!.add(periode)
  }
  return new Map([...per].filter(([, z]) => z.size >= min).map(([c, z]) => [c, z.size] as [string, number]).sort((a, b) => b[1] - a[1]))
}

/** De gedeelde VraagRunner toont geen Markdown: **vet** en *cursief* uit de bron weghalen. */
const p = (t: string) => t.replace(/\*\*([^*]+)\*\*/g, '$1').replace(/(^|[\s(])\*([^*\s][^*]*)\*/g, '$1$2')
const conceptVan = (fiche: string, sectie: string, extra = '') => fiche || sectie || extra
const rngVoor = (opt: MaakOpties) => opt.rng ?? mulberry32(Math.floor(Math.random() * 2 ** 31))

type Rij = { tekst: string; juist: boolean; waarom: string }
/** meerkeuze: elke foute optie krijgt haar "waarom" als hint */
function mc(rij: Rij[], rng: Rng, schud = true) {
  const lijst = (schud ? shuffle(rij, rng) : rij).map((x, i) => ({ tekst: p(x.tekst), juist: x.juist, waarom: p(x.waarom), id: `o${i}` }))
  const juist = lijst.find((x) => x.juist)!
  return {
    vorm: 'mc' as const,
    opties: lijst.map(({ id, tekst }) => ({ id, tekst })),
    juisteIds: [juist.id],
    antwoordTekst: juist.tekst,
    // "Juist." alleen leert niets: noem dan het antwoord en verwijs naar de uitleg bij de andere opties
    uitleg: /^juist[.!]?$/i.test(juist.waarom.trim())
      ? `Het juiste antwoord is “${juist.tekst}”.${lijst.some((x) => !x.juist && x.waarom) ? ' Hieronder staat waarom de andere opties niet kloppen.' : ''}`
      : juist.waarom.replace(/^Juist:\s*/i, '') || undefined,
    hints: Object.fromEntries(lijst.filter((x) => !x.juist && x.waarom).map((x) => [x.id, x.waarom])),
    toonAlleHints: true,
  }
}

export function bouwKaarten(data: Data & { beelden?: Beeld[] }, generatoren: Generator[] = []) {
  const specs: SpijsSpec[] = []
  const makers = new Map<string, (opt: MaakOpties) => Vraag>()
  const tekst = new Map<string, string>()
  const klassiekers = klassiekersVan(data.oud)
  const z2Sleutel = (t: string) => t.replace(/\s*[-–]\s*/g, '-').trim()
  const oudPerRef = new Map(data.oud.map((o) => [z2Sleutel(z2Ref(o)), o]))
  const oudPerId = new Map(data.oud.map((o) => [o.id, o]))
  const maskers = new Map((data.beelden ?? []).map((b) => [b.bestand, b.maskers]))
  const fiches = new Map<string, Fiche>(data.fiches.map((f) => [f.id, f]))

  const figuur = (bestand: string, titel: string) =>
    bestand
      ? {
          figuur: {
            id: bestand,
            bestand,
            titel,
            map: MAP,
            maskers: (maskers.get(bestand) ?? []).map((m) => ({ x: m.x, y: m.y, w: m.b, h: m.h })),
          },
        }
      : {}

  function voeg(s: Omit<SpijsSpec, 'type' | 'hoofdstuk' | 'prof' | 'soort' | 'fsrs'> & { soort?: string }, maak: (opt: MaakOpties) => Vraag, kort?: string) {
    if (makers.has(s.id)) throw new Error(`dubbele kaart ${s.id}`)
    makers.set(s.id, maak)
    if (kort) tekst.set(s.id, kort)
    specs.push({ type: SPIJS_TYPE, hoofdstuk: `SP${s.nr}`, prof: s.docent || 'onbekend', fsrs: s.herkomst === 'concept', ...s, soort: (s.soort ?? s.vaardigheid ?? 'overig') as KaartSpec['soort'] })
  }

  const basis = (id: string, nr: number, docent: string, sectie: string, label: string, bron: string) => ({
    kaartId: id,
    type: SPIJS_TYPE,
    hoofdstuk: `SP${nr}`,
    hoofdstukLabel: nr ? `H${nr}${docent ? ` · ${docent}` : ''}` : 'Oud examen',
    prof: docent || 'onbekend',
    soort: 'overig' as const,
    typeLabel: label,
    lees: sectie ? { sectie, basis: '/spijs' } : undefined,
    bron: bron || (sectie ? `Samenvatting ${kort(`SP${nr}`)}, “${sectieTitel(sectie)}”` : 'Oude examenvragen (Z2)'),
  })
  const twijfel = 'Dit antwoord is nog niet zeker: kijk de uitleg en de samenvatting na.'

  // ---------- bankvragen ----------
  for (const v of data.vragen as BankVraag[]) {
    const id = bankKaartId(v.id)
    const oud = v.oudId ? oudPerId.get(v.oudId) : v.oudConcept ? oudPerRef.get(z2Sleutel(v.oudConcept)) : undefined
    voeg({ id, herkomst: 'bank', nr: v.hoofdstuk, sectie: v.sectie, docent: v.docent, vaardigheid: v.vaardigheid, soort: v.vaardigheid, concept: conceptVan(v.fiche, v.sectie), fiche: v.fiche, klassieker: !!oud && klassiekers.has(oud.concept), beeld: v.vaardigheid === 'beeld' || !!v.beeld, betwist: false, teControleren: v.teControleren, beeldVerklapt: !!v.beeldVerklapt && !maskers.get(v.beeld)?.length }, (opt) => ({
      ...basis(id, v.hoofdstuk, v.docent, v.sectie, [...new Set([VRAAGSOORT_LABEL[v.soort], VAARDIGHEID_LABEL[v.vaardigheid]])].join(' · '), v.bron),
      prompt: p(v.vraag),
      ...figuur(v.beeld, 'Beeld bij de vraag'),
      sub: v.beeldVerklapt && !maskers.get(v.beeld)?.length ? 'Let op: een label in de figuur kan het antwoord verklappen (nog niet afgedekt).' : undefined,
      teControleren: v.teControleren ? twijfel : undefined,
      ...mc(v.opties.map((t, i) => ({ tekst: t, juist: i === v.juist, waarom: v.waarom[i] ?? '' })), rngVoor(opt)),
    }), v.vraag)
  }

  // ---------- misvattingen: "welke uitspraak is juist" of "welke is NIET juist" ----------
  const mis = data.misvattingen as Misvatting[]
  /** andere misvattingen om mee te combineren: eerst dezelfde fiche, dan hetzelfde hoofdstuk; nooit de eigen spiegel */
  const anderen = (m: Misvatting, rng: Rng) => {
    const rang = (x: Misvatting) => (m.fiche && x.fiche === m.fiche ? 0 : x.hoofdstuk === m.hoofdstuk ? 1 : 2)
    const g = new Set([m.misvatting, m.juist])
    return shuffle(mis.filter((x) => x.id !== m.id && x.hoofdstuk === m.hoofdstuk), rng).sort((a, b) => rang(a) - rang(b)).filter((x) => !g.has(x.misvatting) && !g.has(x.juist) && (g.add(x.misvatting), g.add(x.juist), true))
  }
  for (const m of mis) {
    const id = misKaartId(m.id)
    const docent = docentVan(m.hoofdstuk)
    voeg({ id, herkomst: 'mis', nr: m.hoofdstuk, sectie: m.sectie, docent, vaardigheid: 'niet', soort: 'niet', concept: conceptVan(m.fiche, m.sectie), fiche: m.fiche, klassieker: false, beeld: false, betwist: false, teControleren: m.teControleren }, (opt) => {
      const rng = rngVoor(opt)
      const b = basis(id, m.hoofdstuk, docent, m.sectie, 'Misvatting', m.bron)
      const andere = anderen(m, rng).slice(0, 3)
      if (andere.length < 3)
        return { ...b, vorm: 'kaart' as const, prompt: `Klopt deze uitspraak?\n“${p(m.misvatting)}”`, sub: 'Denk na, toon het antwoord en beoordeel jezelf.', antwoordTekst: `Nee. ${p(m.juist)}`, uitleg: p(m.waarom) }
      // welke NIET juist: 3 juiste uitspraken van andere misvattingen + deze misvatting; welke juist: omgekeerd
      const niet = rng() < 0.5
      const rij: Rij[] = niet
        ? [{ tekst: m.misvatting, juist: true, waarom: `Fout, dus het antwoord: ${m.waarom}` }, ...andere.map((x) => ({ tekst: x.juist, juist: false, waarom: 'Deze uitspraak klopt.' }))]
        : [{ tekst: m.juist, juist: true, waarom: m.waarom }, ...andere.map((x) => ({ tekst: x.misvatting, juist: false, waarom: x.waarom }))]
      return { ...b, prompt: niet ? 'Welke uitspraak is NIET juist?' : 'Welke uitspraak is juist?', teControleren: m.teControleren ? twijfel : undefined, ...mc(rij, rng) }
    }, m.misvatting)
  }

  // ---------- oude examenvragen ----------
  for (const o of data.oud as OudeVraag[]) {
    const id = oudKaartId(o.id)
    const docent = o.docent || (o.hoofdstuk ? docentVan(o.hoofdstuk) : '')
    const klassiek = klassiekers.get(o.concept)
    const label = `Oud examen · ${o.zittingNaam} · vraag ${o.nr}${klassiek ? ` · klassieker (${klassiek} examenperiodes)` : ''}${o.betwist ? ' · betwist' : ''}`
    const prompt = p(o.beeldBeschrijving ? `${o.vraag}\n\nBeeld: ${o.beeldBeschrijving}` : o.vraag)
    const zeker = o.opties.length >= 2 && o.juist !== null && !o.betwist
    voeg({ id, herkomst: 'oud', nr: o.hoofdstuk, sectie: o.sectie, docent, vaardigheid: o.vaardigheid, soort: o.vaardigheid, concept: conceptVan(o.fiche, o.sectie, `oud-${o.concept}`), fiche: o.fiche, klassieker: !!klassiek, beeld: o.vaardigheid === 'beeld' || !!o.beeld, betwist: o.betwist, teControleren: false, zitting: o.zitting }, (opt) => {
      const b = { ...basis(id, o.hoofdstuk, docent, o.sectie, label, o.bron || `Z2, ${o.zittingNaam}, vraag ${o.nr}`), ...figuur(o.beeld, 'Beeld dat het best past bij deze oude vraag') }
      if (zeker) {
        // volgorde van de opties behouden: de uitleg noemt soms letters
        const m = mc(o.opties.map((t, i) => ({ tekst: t, juist: i === o.juist, waarom: o.waarom[i] ?? '' })), rngVoor(opt), false)
        return { ...b, prompt, ...m, uitleg: p(o.antwoord) }
      }
      // geen (zekere) opties of betwist: "toon antwoord"-kaart, geen optie telt als juist of fout
      const opties = o.opties.length ? `\n\n${o.opties.map((x, i) => `${String.fromCharCode(65 + i)}. ${p(x)}`).join('\n')}` : ''
      return { ...b, vorm: 'kaart' as const, prompt: prompt + opties, sub: o.betwist ? 'Betwiste vraag: het antwoord is niet zeker. Denk na en toon de uitleg.' : 'Denk na, toon het antwoord en beoordeel jezelf.', antwoordTekst: p(o.antwoord) }
    }, o.vraag)
  }

  // ---------- gegenereerde opgaven ----------
  const opgaven = new Map<string, Generator>()
  for (const g of generatoren) {
    const id = genKaartId(g.id)
    opgaven.set(id, g)
    voeg({ id, herkomst: 'gen', nr: g.nr, sectie: g.sectie, docent: g.docent, vaardigheid: g.vaardigheid, soort: g.vaardigheid, concept: g.concept, fiche: g.fiche, klassieker: false, beeld: g.beeld, betwist: false, teControleren: !!g.teControleren }, (opt) => {
      const o = g.maak(rngVoor(opt))
      const b = basis(id, g.nr, g.docent, o.sectie, `${o.titel} · ${VAARDIGHEID_LABEL[g.vaardigheid]}`, o.bron)
      const stam = [o.elementen.map((e) => `• ${e.tekst}`).join('\n'), o.vraag].filter(Boolean).join('\n\n')
      const tc = g.teControleren ? { teControleren: twijfel } : {}
      if (!o.opties.length) return { ...b, ...tc, vorm: 'kaart' as const, prompt: stam, antwoordTekst: o.uitleg }
      return { ...b, ...tc, prompt: stam, ...figuur(o.figuur?.bestand ?? '', 'Beeld'), ...mc(o.opties.map((x) => ({ tekst: x.tekst, juist: x.juist, waarom: x.waarom })), rngVoor(opt), false), uitleg: o.uitleg || undefined }
    }, g.naam)
  }

  // ---------- concepten (het enige met een FSRS-schema) ----------
  const vragen = specs.filter((s) => s.herkomst !== 'concept')
  const pool = new Map<string, SpijsSpec[]>()
  for (const s of vragen) if (!s.betwist) pool.set(s.concept, [...(pool.get(s.concept) ?? []), s])
  for (const [c, lijst] of pool) {
    const eerste = lijst[0]
    voeg({ id: conceptKaartId(c), herkomst: 'concept', nr: eerste.nr, sectie: eerste.sectie, docent: eerste.docent, vaardigheid: '', soort: 'overig', concept: c, fiche: fiches.has(c) ? c : '', klassieker: lijst.some((s) => s.klassieker), beeld: false, betwist: false, teControleren: false }, (opt) => {
      const rng = rngVoor(opt)
      return makers.get(lijst[Math.floor(rng() * lijst.length)].id)!(opt)
    })
  }
  const byId = new Map(specs.map((s) => [s.id, s]))
  return {
    specs: specs as readonly SpijsSpec[],
    vragen: vragen as readonly SpijsSpec[],
    concepten: specs.filter((s) => s.herkomst === 'concept') as readonly SpijsSpec[],
    pool,
    klassiekers,
    byId,
    tekst: (id: string) => tekst.get(id) ?? id,
    conceptNaam: (c: string) => fiches.get(c)?.naam ?? (c.startsWith('oud-') ? c.slice(4).replace(/-/g, ' ') : sectieTitel(c)),
    maak: (spec: KaartSpec, opt: MaakOpties = {}): Vraag | null => makers.get(spec.id)?.(opt) ?? null,
    /** gegenereerde opgave met doorslaggevende elementen (eigen weergave: ui/OpgaveKaart) */
    opgave: (id: string, rng?: Rng): Opgave | null => opgaven.get(id)?.maak(rng ?? mulberry32(Math.floor(Math.random() * 2 ** 31))) ?? null,
    generator: (id: string) => opgaven.get(id),
  }
}

export const DATA: Data & { beelden: Beeld[]; algoritmes: unknown[] } = {
  vragen: ruwVragen as unknown as BankVraag[],
  misvattingen: ruwMis as unknown as Misvatting[],
  oud: ruwOud as unknown as OudeVraag[],
  fiches: ruwFiches as unknown as Fiche[],
  beelden: ruwBeelden as unknown as Beeld[],
  algoritmes: ruwAlg as unknown[],
}
export const GENERATOREN = alleGeneratoren(DATA.fiches as FicheVol[], DATA.beelden as unknown as BeeldItem[])
export const K = bouwKaarten(DATA, GENERATOREN)

/** leesbare naam van een examenconcept: de tekst van de eerste oude vraag erover (in de volgorde van OUD.json) (het concept-id is een sleutelwoordenreeks) */
const CONCEPT_NAAM = (() => {
  const m = new Map<string, string>()
  for (const o of DATA.oud) if (!m.has(o.concept)) m.set(o.concept, p(o.vraag).replace(/\s+/g, ' ').trim())
  return m
})()
export const conceptNaam = (c: string) => {
  const t = CONCEPT_NAAM.get(c) ?? c.replace(/-/g, ' ')
  return t.length > 110 ? `${t.slice(0, 107).trimEnd()}…` : t
}
export const maakSpijsVraag = K.maak
