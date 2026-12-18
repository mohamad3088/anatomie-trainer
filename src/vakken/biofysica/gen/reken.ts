// Generatoren uit OEFENINGEN.json: per oefening (les, werkzitting, oud examen, Z2, cursus) maximaal drie vormen.
//   bf:oef:<id>  de opgave met de getallen van de bron (rekenoefening als meerkeuze, conceptvraag met de opties uit de bron,
//                of een toon-antwoordkaart als de bron geen opties heeft)
//   bf:gen:<id>  dezelfde oefening met andere getallen: de waarheid komt uit gen/oplossers.ts (fysica.ts), de afleiders
//                uit de benoemde klassieke fouten van die oefening (FOUTEN.json), aangevuld met factor-2/10-fouten
//   bf:sym:<id>  de symboolversie: welke uitdrukking geeft de gevraagde grootheid? (KaTeX-opties)
// Elke generator is (rng) => MkVraag met precies één juiste optie; gen.test.ts draait ze over 300 seeds.
import { shuffle, type Rng } from '../../../lib/questions'
import { concept, foutNaam, OEFENINGEN, type Oefening } from '../bank'
import { relVerschil } from '../fysica'
import { eenheid, getal, metEenheid, rondBeduidend } from '../getal'
import type { BVraag, Gegeven, Hfd, KaartVraag, MkVraag, Optie, Redenering } from '../types'
import { symTex, wiskunde } from '../tex'
import { gegevenVan, OPLOSSERS, type G, type Oplosser } from './oplossers'

/** Symbolen die constanten zijn en dus nooit variëren. */
const CONSTANTEN = new Set(['g', 'c', 'k', 'e', 'ε_0', 'ε₀', 'epsilon_0', 'eps_0', 'k_B', 'N_A', 'I_0', 'I₀', 'μ_0', 'h', 'F', 'R_gas', 'm_e', 'v_geluid'])
const LETTERS = 'abcdefgh'
const MIN_VERSCHIL = 0.02

export const norm = (t: string) => t.replace(/\s+|\\[,;!: ]|\\left|\\right/g, '').replace(/\\tfrac|\\dfrac/g, '\\frac')
export const rechts = (t: string) => (t.includes('=') ? t.slice(t.lastIndexOf('=') + 1).trim() : t.trim())
export const links = (t: string) => (t.includes('=') ? t.slice(0, t.lastIndexOf('=') + 1) : '')

export const isNumeriek = (o: Oefening) => typeof o.oplossing.waarde === 'number' && !!OPLOSSERS[o.id]

function varieerbaar(o: Oefening, op: Oplosser): string[] {
  if (op.nietVarieren) return []
  return Object.entries(o.gegeven).flatMap(([sym, v]) => {
    if (typeof v.waarde !== 'number' || v.waarde === 0) return []
    if (v.eenheid.includes('°') || CONSTANTEN.has(sym) || op.vast?.includes(sym)) return []
    if (Number.isInteger(v.waarde) && !v.eenheid.trim()) return []
    return [sym]
  })
}
export const kanVarieren = (o: Oefening) => { const op = OPLOSSERS[o.id]; return !!op && isNumeriek(o) && varieerbaar(o, op).length > 0 }

const metaVan = (o: Oefening, id: string, vaardigheid: MkVraag['vaardigheid'], vraagsoort: number) => ({
  id,
  hoofdstuk: o.hoofdstuk as Hfd,
  sectie: o.sectieId,
  concept: concept(o.sectieId, o.hoofdstuk),
  vaardigheid,
  vraagsoort,
  bron: o.bron,
  teControleren: o.teControleren,
  twijfel: (o as { twijfel?: string }).twijfel,
  oudExamen: o.herkomst === 'oud examen' && id.startsWith('bf:oef:') ? o.bron : undefined,
  /** gebaseerd op een oude examenvraag, maar met andere getallen of als symboolversie */
  naarOudExamen: o.herkomst === 'oud examen' && !id.startsWith('bf:oef:') ? o.bron : undefined,
  tandContext: (o as { tandContext?: string }).tandContext,
  eigenContext: o.eigenContext,
})

/**
 * De redeneringen bij een rekenoefening, alle in dezelfde vorm "Ik gebruik $…$ met de gegevens." zodat de lengte niets
 * verraadt: de eindrelatie van de bron (sluitend), een benoemde foute formule of een plausibele mutatie (denkfout) en, als
 * de oefening meer dan één formule heeft, een tussenformule die alleen niet volstaat (onvolledig). Zonder formules: geen
 * redeneringsstap (de bank geeft dan alleen de uitwerking).
 */
export function redeneringenVan(o: Oefening): Redenering[] | undefined {
  const f = o.formules.filter(Boolean)
  const kern = o.oplossing.symbolisch?.trim() || f[f.length - 1]
  if (!kern) return undefined
  const zin = (x: string) => `Ik gebruik $${x}$ met de gegevens.`
  const gezien = new Set([norm(kern)])
  const uit: Redenering[] = [{ soort: 'sluitend', tekst: zin(kern), waarom: o.stappen.join(' ') }]
  if (f.length > 1 && !gezien.has(norm(f[0]))) {
    gezien.add(norm(f[0]))
    uit.push({ soort: 'onvolledig', tekst: zin(f[0]), waarom: `Deze formule is juist, maar ze volstaat niet: je hebt ook $${f.slice(1).join('$ en $')}$ nodig.` })
  }
  const denk = (tekst: string, waarom: string, fout?: string) => {
    if (uit.length >= 4 || gezien.has(norm(tekst))) return
    gezien.add(norm(tekst))
    uit.push({ soort: 'denkfout', tekst: zin(tekst), waarom, fout })
  }
  for (const k of o.klassiekeFouten) if (k.foutFormule && uit.filter((x) => x.soort === 'denkfout').length < 2) denk(k.foutFormule, `${foutNaam(k.fout)}: ${k.waarom}`, k.fout.split('#')[0])
  for (const m of mutaties(kern)) if (uit.length < 3) denk(m.tekst, m.waarom)
  return uit.length >= 2 ? uit : undefined
}

type Kandidaat = { waarde: number; fout?: string; waarom: string }

/** Afleiders: eerst de benoemde fouten, dan factor 2 en 10. Alleen waarden die > 2 % van het juiste en van elkaar verschillen. */
function afleiders(juist: number, fouten: Kandidaat[], e: string, nodig = 3): Kandidaat[] {
  const extra: Kandidaat[] = [
    { waarde: juist * 2, waarom: 'Een factor 2 te veel: kijk na welke ½ of 2 in de formule hoort.' },
    { waarde: juist / 2, waarom: 'Een factor 2 te weinig: kijk na welke ½ of 2 in de formule hoort.' },
    { waarde: juist * 10, waarom: 'Een factor 10 fout: zet alle gegevens eerst om naar SI-eenheden.' },
    { waarde: juist / 10, waarom: 'Een factor 10 fout: zet alle gegevens eerst om naar SI-eenheden.' },
  ]
  const uit: Kandidaat[] = []
  const tekst = new Set([metEenheid(juist, e)])
  for (const k of [...fouten, ...extra]) {
    if (uit.length >= nodig) break
    if (!Number.isFinite(k.waarde)) continue
    if (relVerschil(k.waarde, juist) <= MIN_VERSCHIL || uit.some((u) => relVerschil(u.waarde, k.waarde) <= MIN_VERSCHIL)) continue
    const t = metEenheid(k.waarde, e)
    if (tekst.has(t)) continue
    tekst.add(t)
    uit.push(k)
  }
  return uit
}

function foutKandidaten(o: Oefening, op: Oplosser, g: G): Kandidaat[] {
  const keer = new Map<string, number>()
  return o.klassiekeFouten.flatMap((k) => {
    const n = (keer.get(k.fout) ?? 0) + 1
    keer.set(k.fout, n)
    const f = op.fouten?.[n > 1 ? `${k.fout}#${n}` : k.fout]
    if (!f) return []
    return [{ waarde: f(g), fout: k.fout, waarom: k.waarom }]
  })
}

/** Betekenis zonder bronwaarden tussen haakjes ("druk (20 mmHg)" → "druk"), zodat ze de gevarieerde waarde niet tegenspreekt. */
export const zonderGetallen = (t: string) => t.replace(/\s*\([^()]*\d[^()]*\)/g, '').replace(/[\s.?:;,]+$/, '').trim()
/** "betekenis ($symbool$)" of alleen de betekenis. */
const metSymbool = (betekenis: string, sym: string) => {
  const t = symTex(sym)
  return t ? `${wiskunde(betekenis)} ($${t}$)` : wiskunde(betekenis)
}
/** Eenheid "-" of "–" (dimensieloos) wordt niet getoond. */
const zichtbareEenheid = (e: string) => (/^\s*[-–]?\s*$/.test(e) ? '' : eenheid(e))

// Getallen in de opgavetekst: "1,88·10⁴", "2,0·10⁻⁵", "−10", "55,50", "50 000", "210·10^{-6}".
const SUP_NAAR: Record<string, string> = { '⁻': '-', '⁰': '0', '¹': '1', '²': '2', '³': '3', '⁴': '4', '⁵': '5', '⁶': '6', '⁷': '7', '⁸': '8', '⁹': '9' }
const GETAL_RE = /(?<![\w.,{}^_\u2080-\u2089\u00b2\u00b3\u00b9\u2070-\u2079])([−-]?)(\d{1,3}(?:[ \u202f]\d{3})+|\d+)(?:([.,]|\{,\})(\d+))?(?:\s*[·×]\s*10(?:\^\{?([−-]?\d+)\}?|([⁻⁰¹²³⁴⁵⁶⁷⁸⁹]+)))?(?![\d\u2080-\u2089])/g
type Treffer = { start: number; eind: number; waarde: number; sci: boolean; teken: string }
function getallenIn(t: string): Treffer[] {
  const uit: Treffer[] = []
  for (const m of t.matchAll(GETAL_RE)) {
    const mant = Number(`${m[2].replace(/[ \u202f]/g, '')}${m[4] ? `.${m[4]}` : ''}`)
    const exp = m[5] ?? (m[6] ? m[6].split('').map((c) => SUP_NAAR[c]).join('') : null)
    const w = (m[1] ? -1 : 1) * mant * (exp !== null ? 10 ** Number(exp.replace('−', '-')) : 1)
    uit.push({ start: m.index!, eind: m.index! + m[0].length, waarde: w, sci: exp !== null, teken: m[1] })
  }
  return uit
}
/** Factor 10^k (eenheidsvoorvoegsel) tussen het getal in de tekst en de waarde in de gegevens, of null. */
function schaal(tekst: number, waarde: number): number | null {
  if (tekst === 0 || waarde === 0) return null
  for (let k = -9; k <= 9; k++) if (Math.abs(tekst * 10 ** k - waarde) <= 1e-9 * Math.abs(waarde)) return 10 ** k
  return null
}
const gegevenWaarden = (o: Oefening) => Object.entries(o.gegeven).flatMap(([s, v]) => (typeof v.waarde === 'number' && v.waarde !== 0 ? [[s, v.waarde] as [string, number]] : []))

/** Per variabel gegeven: welk getal in de opgave het is (alleen als dat ondubbelzinnig is). */
function plaatsen(o: Oefening, vrij: string[]): Map<string, { t: Treffer; factor: number }> {
  const treffers = getallenIn(o.situatie)
  const alle = gegevenWaarden(o)
  const uit = new Map<string, { t: Treffer; factor: number }>()
  for (const sym of vrij) {
    const w = alle.find(([s]) => s === sym)?.[1]
    if (w === undefined) continue
    const kand = treffers.filter((t) => schaal(t.waarde, w) !== null)
    if (kand.length !== 1) continue
    // het getal mag niet ook bij een ander gegeven passen
    if (alle.some(([s, x]) => s !== sym && schaal(kand[0].waarde, x) !== null)) continue
    uit.set(sym, { t: kand[0], factor: schaal(kand[0].waarde, w)! })
  }
  return uit
}
export const plaatsbaar = (o: Oefening, vrij: string[]) => [...plaatsen(o, vrij).keys()]

function wetenschappelijk(x: number): string {
  const [m, e] = x.toExponential(1).split('e')
  return `${String(Number(m)).replace('.', ',')}·10${String(Number(e)).split('').map((c) => ({ '-': '⁻', '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹' })[c] ?? c).join('')}`
}
/** De opgave met de nieuwe getallen (alleen de plaatsbare gegevens), in de eenheid en notatie van de opgave. */
export function situatieMet(o: Oefening, g: G, syms: string[]): string {
  const p = plaatsen(o, syms)
  const lijst = [...p.entries()].sort((a, b) => b[1].t.start - a[1].t.start)
  let t = o.situatie
  for (const [sym, { t: tr, factor }] of lijst) {
    const x = g[sym] / factor
    const tekst = tr.sci ? wetenschappelijk(x) : getal(x, 3)
    t = t.slice(0, tr.start) + (x < 0 && tr.teken ? tekst.replace('-', tr.teken) : tekst) + t.slice(tr.eind)
  }
  return t
}

function rekenVraag(o: Oefening, g: G, id: string, bronversie: boolean, rng: Rng, gevarieerd: string[] = [], inOpgave: string[] = []): MkVraag | null {
  const op = OPLOSSERS[o.id]
  const juist = op.juist(g)
  if (!Number.isFinite(juist)) return null
  const e = o.oplossing.eenheid
  const afl = afleiders(juist, foutKandidaten(o, op, g), e)
  if (afl.length < 2) return null
  const opties: Optie[] = shuffle(
    [
      { tekst: metEenheid(juist, e), juist: true, waarom: o.stappen.join(' ') },
      ...afl.map((a) => ({ tekst: metEenheid(a.waarde, e), juist: false, waarom: a.fout ? `${foutNaam(a.fout)}. ${a.waarom}` : a.waarom, fout: a.fout?.split('#')[0] })),
    ],
    rng,
  ).map((x, i) => ({ ...x, id: LETTERS[i] }))
  const gegeven: Gegeven[] = [
    ...Object.entries(o.gegeven).flatMap(([sym, v]) =>
      typeof g[sym] === 'number'
        ? [{ symbool: `$${symTex(sym)}$`, waarde: getal(g[sym], 3), eenheid: zichtbareEenheid(v.eenheid), betekenis: wiskunde(gevarieerd.includes(sym) ? zonderGetallen(v.betekenis) : v.betekenis.replace(/[\s.?:;,]+$/, '')) }]
        : [],
    ),
    ...(op.toon ?? []),
  ]
  const ge = o.gevraagd
  const zonderSituatie = !bronversie && !inOpgave.length
  const betekenis = zonderGetallen(ge.betekenis)
  const sym = symTex(ge.symbool)
  const eh = zichtbareEenheid(ge.eenheid)
  return {
    ...metaVan(o, id, 'numeriek', 2),
    vorm: 'mk',
    titel: o.titel,
    vraag: bronversie ? o.situatie : zonderSituatie ? `${o.titel}: bereken ${metSymbool(betekenis, ge.symbool)} met de gegevens hieronder.` : situatieMet(o, g, inOpgave),
    gegeven: bronversie ? undefined : gegeven,
    gevraagd: `${sym ? `$${sym}$` : ''}${eh ? ` (${eh})` : ''}${sym || eh ? ': ' : ''}${wiskunde(betekenis)}`,
    opties,
    redeneringen: redeneringenVan(o),
    stappen: bronversie ? o.stappen : undefined,
    modelantwoord: `${o.formules.map((f) => `$${f}$`).join(', ')}. Uitkomst: ${metEenheid(juist, e)}.`,
    zonderSituatie: zonderSituatie || undefined,
  }
}

/** Andere getallen: elk plaatsbaar gegeven × [0,7; 1,4], afgerond op 2 beduidende cijfers; tot 40 pogingen. */
export function variant(o: Oefening, rng: Rng): MkVraag | null {
  const op = OPLOSSERS[o.id]
  if (!op || !isNumeriek(o)) return null
  const alle = varieerbaar(o, op)
  const plek = plaatsbaar(o, alle)
  // Staat geen enkel gegeven herkenbaar in de opgave, dan variëren ze allemaal en tonen we alleen de gegevenslijst
  // (zonderSituatie: niet in het proefexamen).
  const vrij = plek.length ? plek : alle
  const basis = gegevenVan(o)
  const teken = Math.sign(op.juist(basis))
  for (let poging = 0; poging < 40 && vrij.length; poging++) {
    const g: G = { ...basis }
    for (const s of vrij) g[s] = rondBeduidend(basis[s] * (0.7 + 0.7 * rng()), 2)
    if (op.geldig && !op.geldig(g)) continue
    const j = op.juist(g)
    if (!Number.isFinite(j) || Math.sign(j) !== teken) continue
    const v = rekenVraag(o, g, `bf:gen:${o.id}`, false, rng, vrij, plek)
    if (v) return v
  }
  return null
}

// ---------------------------------------------------------------- symboolversie

/** Een uitspraak (pijl, evenredigheid, ongelijkheid, tekst) en geen formule: daar hebben factoren 2 of ½ geen betekenis. */
export const isUitspraak = (tex: string) => /\\Rightarrow|\\to\b|\\propto|<|>|\\[lg]eq?\b|\\[lg]t\b|\\text|\\uparrow|\\downarrow|\\approx|\\sim/.test(tex)

/**
 * Plausibele foute uitdrukkingen als de bron te weinig foutformules heeft: verkeerde macht, wortel of factor vergeten,
 * teller en noemer omgewisseld, sinus en cosinus verwisseld, teken fout; bij uitspraken de richting omgekeerd. Hooguit
 * één schaalfout (×2), en nooit bij uitspraken: anders verraden 2× en ½× samen het juiste antwoord in het midden.
 */
export function mutaties(tex: string): { tekst: string; waarom: string }[] {
  const l = links(tex)
  const r = rechts(tex)
  const uit: { tekst: string; waarom: string }[] = []
  const zet = (nieuw: string, waarom: string) => { if (nieuw !== r) uit.push({ tekst: l + nieuw, waarom }) }
  if (isUitspraak(tex)) {
    const paren: [RegExp, string, string][] = [[/\\uparrow/, '\\uparrow', '\\downarrow'], [/\\downarrow/, '\\downarrow', '\\uparrow'], [/neemt toe/, 'neemt toe', 'neemt af'], [/neemt af/, 'neemt af', 'neemt toe'], [/groter/, 'groter', 'kleiner'], [/kleiner/, 'kleiner', 'groter'], [/ < /, ' < ', ' > '], [/ > /, ' > ', ' < ']]
    const p = paren.find(([re]) => re.test(tex))
    if (p) uit.push({ tekst: tex.replace(p[1], p[2]), waarom: 'De richting omgekeerd: ga na wat er met de andere grootheden gebeurt.' })
  }
  const frac = r.match(/\\frac\{([^{}]+)\}\{([^{}]+)\}/)
  if (frac && !/^1$|^2$/.test(frac[1])) zet(r.replace(frac[0], `\\frac{${frac[2]}}{${frac[1]}}`), 'Teller en noemer omgewisseld: controleer de eenheden.')
  if (/\\sin/.test(r)) zet(r.replace(/\\sin/, '\\cos'), 'Sinus en cosinus verwisseld: kijk welke hoek gegeven is.')
  else if (/\\cos/.test(r)) zet(r.replace(/\\cos/, '\\sin'), 'Sinus en cosinus verwisseld: kijk welke hoek gegeven is.')
  const wortel = r.match(/\\sqrt\{([^{}]+)\}/)
  if (wortel) zet(r.replace(wortel[0], wortel[1]), 'De vierkantswortel vergeten.')
  if (/\^4/.test(r)) zet(r.replace(/\^4/, '^2'), 'Verkeerde macht: bij Poiseuille telt de straal tot de vierde.')
  else if (/\^3/.test(r)) zet(r.replace(/\^3/, '^2'), 'Verkeerde macht.')
  else if (/\^2/.test(r)) {
    zet(r.replace(/\^2/, ' '), 'Het kwadraat vergeten.')
    zet(r.replace(/\^2/, '^3'), 'Verkeerde macht.')
  }
  const coef = r.match(/^(\\tfrac12|\\frac12|\\frac\{1\}\{2\}|\\dfrac\{1\}\{2\}|\d+(?:[.,]\d+)?\s*(?=\\|[A-Za-z(]))\s*/)
  if (coef) zet(r.slice(coef[0].length), 'De getalfactor vooraan vergeten.')
  const min = r.match(/ - /)
  if (min && !/^-/.test(r)) zet(r.replace(' - ', ' + '), 'Teken fout: het verschil werd een som.')
  if (!isUitspraak(tex) && !coef) uit.push({ tekst: `${l}2\\left(${r}\\right)`, waarom: 'Een factor 2 te veel.' })
  return uit
}

export function symboolVraag(o: Oefening, rng: Rng): MkVraag | null {
  const s = o.oplossing.symbolisch
  if (!o.symboolversie || !s) return null
  const gezien = new Set([norm(s)])
  const afl: Optie[] = []
  const neem = (tekst: string, waarom: string, fout?: string) => {
    const n = norm(tekst)
    if (afl.length >= 3 || gezien.has(n) || !tekst.trim()) return
    gezien.add(n)
    afl.push({ id: '', tekst, tex: true, juist: false, waarom, fout })
  }
  for (const k of o.klassiekeFouten) if (k.foutFormule) neem(k.foutFormule, `${foutNaam(k.fout)}. ${k.waarom}`, k.fout.split('#')[0])
  for (const m of mutaties(s)) neem(m.tekst, m.waarom)
  if (afl.length < 2) return null
  const opties = shuffle([{ id: '', tekst: s, tex: true, juist: true, waarom: o.stappen.join(' ') }, ...afl], rng).map((x, i) => ({ ...x, id: LETTERS[i] }))
  return {
    ...metaVan(o, `bf:sym:${o.id}`, 'symbolisch', 1),
    vorm: 'mk',
    titel: o.titel,
    vraag: `${o.situatie}\n\nWelke uitdrukking geeft ${metSymbool(zonderGetallen(o.gevraagd.betekenis), o.gevraagd.symbool)}?`,
    opties,
    redeneringen: redeneringenVan(o),
    modelantwoord: o.stappen.join(' '),
  }
}

// ---------------------------------------------------------------- de bronversie
/** Opties "(a) … (b) …" uit de opgave halen; het juiste antwoord staat in oplossing.antwoord of .symbolisch. */
export function optiesUitTekst(o: Oefening): { stam: string; opties: { letter: string; tekst: string }[]; juist: string } | null {
  const delen = o.situatie.split(/\s*\(([a-f])\)\s*/)
  if (delen.length < 5) return null
  const opties: { letter: string; tekst: string }[] = []
  for (let i = 1; i < delen.length; i += 2) opties.push({ letter: delen[i], tekst: delen[i + 1].trim().replace(/[;,.]$/, '') })
  const ant = (o.oplossing.antwoord ?? o.oplossing.symbolisch ?? '').trim()
  const m = ant.match(/^\(?([a-f])\)/)
  if (!m || !opties.some((x) => x.letter === m[1])) return null
  return { stam: delen[0].trim(), opties, juist: m[1] }
}

export function bronVraag(o: Oefening, rng: Rng = () => 0.5): BVraag {
  if (isNumeriek(o)) {
    const v = rekenVraag(o, gegevenVan(o), `bf:oef:${o.id}`, true, rng)
    if (v) return v
  }
  const t = optiesUitTekst(o)
  const vaardigheid = o.vraagsoort === 6 ? 'grafiek' : o.vraagsoort === 3 ? 'rangschikken' : o.vraagsoort === 1 ? 'symbolisch' : o.vraagsoort === 2 ? 'numeriek' : 'concept'
  if (t) {
    const fouten = o.klassiekeFouten
    return {
      ...metaVan(o, `bf:oef:${o.id}`, vaardigheid, o.vraagsoort),
      vorm: 'mk',
      titel: o.titel,
      vraag: t.stam,
      opties: t.opties.map((x, i) => ({ id: LETTERS[i], tekst: x.tekst, juist: x.letter === t.juist, waarom: x.letter === t.juist ? o.stappen.join(' ') : (fouten[0] ? `${foutNaam(fouten[0].fout)}? ${fouten[0].waarom}` : 'Zie de uitwerking.'), fout: x.letter === t.juist ? undefined : fouten[0]?.fout })),
      redeneringen: redeneringenVan(o),
      modelantwoord: o.stappen.join(' '),
    }
  }
  const k: KaartVraag = {
    ...metaVan(o, `bf:oef:${o.id}`, vaardigheid, o.vraagsoort),
    vorm: 'kaart',
    voor: `${o.titel}\n\n${o.situatie}`,
    achter: [o.oplossing.antwoord, o.oplossing.symbolisch ? `$${o.oplossing.symbolisch}$` : '', typeof o.oplossing.waarde === 'number' ? metEenheid(o.oplossing.waarde, o.oplossing.eenheid) : ''].filter(Boolean).join('  ·  '),
    stappen: o.stappen,
  }
  return k
}

// ---------------------------------------------------------------- register
export type Generator = { id: string; oefening: string; soort: 'variant' | 'symbool'; hoofdstuk: Hfd; sectie: string | null; maak: (rng: Rng) => MkVraag | null }
export const GENERATOREN: Generator[] = OEFENINGEN.flatMap((o) => {
  const uit: Generator[] = []
  if (kanVarieren(o)) uit.push({ id: `bf:gen:${o.id}`, oefening: o.id, soort: 'variant', hoofdstuk: o.hoofdstuk as Hfd, sectie: o.sectieId, maak: (rng) => variant(o, rng) })
  // alleen als er genoeg echte afleiders zijn (anders geen symboolversie)
  if (o.symboolversie && o.oplossing.symbolisch && symboolVraag(o, () => 0.5)) uit.push({ id: `bf:sym:${o.id}`, oefening: o.id, soort: 'symbool', hoofdstuk: o.hoofdstuk as Hfd, sectie: o.sectieId, maak: (rng) => symboolVraag(o, rng) })
  return uit
})
export const BRONVRAGEN: BVraag[] = OEFENINGEN.map((o) => bronVraag(o))
