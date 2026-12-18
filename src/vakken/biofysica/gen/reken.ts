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
import { gegevenVan, OPLOSSERS, type G, type Oplosser } from './oplossers'

/** Symbolen die constanten zijn en dus nooit variëren. */
const CONSTANTEN = new Set(['g', 'c', 'k', 'e', 'ε_0', 'ε₀', 'epsilon_0', 'eps_0', 'k_B', 'N_A', 'I_0', 'I₀', 'μ_0', 'h', 'F', 'R_gas', 'm_e', 'v_geluid'])
const LETTERS = 'abcdefgh'
const MIN_VERSCHIL = 0.02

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
  oudExamen: o.herkomst === 'oud examen' ? o.bron : undefined,
  tandContext: (o as { tandContext?: string }).tandContext,
  eigenContext: o.eigenContext,
})

/** De redeneringen bij een rekenoefening: de formules van de bron (sluitend), een benoemde fout (denkfout), half werk (onvolledig). */
function redeneringenVan(o: Oefening): Redenering[] {
  const f = o.formules.filter(Boolean)
  const sluitend: Redenering = {
    soort: 'sluitend',
    tekst: f.length ? `Gebruik ${f.map((x) => `$${x}$`).join(' en ')}${o.oplossing.symbolisch ? `, zodat $${o.oplossing.symbolisch}$` : ''}.` : o.stappen.join(' '),
    waarom: o.stappen.join(' '),
  }
  const denk: Redenering[] = o.klassiekeFouten
    .filter((k) => k.foutFormule)
    .slice(0, 2)
    .map((k) => ({ soort: 'denkfout', tekst: `Gebruik $${k.foutFormule}$.`, waarom: `${foutNaam(k.fout)}: ${k.waarom}`, fout: k.fout.split('#')[0] }))
  const onvolledig: Redenering = {
    soort: 'onvolledig',
    tekst: f.length ? `Vertrek van $${f[0]}$ en vul de getallen in.` : 'Schat de grootte-orde zonder de wet uit te schrijven.',
    waarom: f.length > 1 ? `Eén stap ontbreekt: je hebt ook $${f.slice(1).join('$ en $')}$ nodig.` : 'Juist idee, maar je schrijft niet op welke wet je gebruikt en waarom ze hier geldt.',
  }
  return shuffle([sluitend, onvolledig, ...denk].slice(0, 4), () => 0.37)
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

function rekenVraag(o: Oefening, g: G, id: string, bronversie: boolean, rng: Rng): MkVraag | null {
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
  const gegeven: Gegeven[] = Object.entries(o.gegeven).flatMap(([sym, v]) => (typeof g[sym] === 'number' ? [{ symbool: sym, waarde: getal(g[sym], 3), eenheid: eenheid(v.eenheid), betekenis: v.betekenis }] : []))
  return {
    ...metaVan(o, id, 'numeriek', 2),
    vorm: 'mk',
    titel: o.titel,
    vraag: bronversie ? o.situatie : `${o.titel}. Zelfde situatie als in de les, met andere getallen. Bereken ${o.gevraagd.betekenis} (${o.gevraagd.symbool}).`,
    gegeven: bronversie ? undefined : gegeven,
    gevraagd: `${o.gevraagd.symbool}${o.gevraagd.eenheid ? ` (${eenheid(o.gevraagd.eenheid)})` : ''}: ${o.gevraagd.betekenis}`,
    opties,
    redeneringen: redeneringenVan(o),
    stappen: bronversie ? o.stappen : undefined,
    modelantwoord: `${o.formules.map((f) => `$${f}$`).join(', ')}. Uitkomst: ${metEenheid(juist, e)}.`,
  }
}

/** Andere getallen: elk variabel gegeven × [0,7; 1,4], afgerond op 2 beduidende cijfers; tot 40 pogingen. */
export function variant(o: Oefening, rng: Rng): MkVraag | null {
  const op = OPLOSSERS[o.id]
  if (!op || !isNumeriek(o)) return null
  const vrij = varieerbaar(o, op)
  const basis = gegevenVan(o)
  const teken = Math.sign(op.juist(basis))
  for (let poging = 0; poging < 40 && vrij.length; poging++) {
    const g: G = { ...basis }
    for (const s of vrij) g[s] = rondBeduidend(basis[s] * (0.7 + 0.7 * rng()), 2)
    if (op.geldig && !op.geldig(g)) continue
    const j = op.juist(g)
    if (!Number.isFinite(j) || Math.sign(j) !== teken) continue
    const v = rekenVraag(o, g, `bf:gen:${o.id}`, false, rng)
    if (v) return v
  }
  return null
}

// ---------------------------------------------------------------- symboolversie
const norm = (t: string) => t.replace(/\s+|\\[,;!: ]|\\left|\\right/g, '').replace(/\\tfrac|\\dfrac/g, '\\frac')
const rechts = (t: string) => (t.includes('=') ? t.slice(t.lastIndexOf('=') + 1).trim() : t.trim())
const links = (t: string) => (t.includes('=') ? t.slice(0, t.lastIndexOf('=') + 1) : '')

/** Plausibele foute uitdrukkingen als de bron te weinig foutformules heeft (herkenbaar benoemd, geen klassieke fout). */
function mutaties(tex: string): { tekst: string; waarom: string }[] {
  const l = links(tex)
  const r = rechts(tex)
  const uit: { tekst: string; waarom: string }[] = []
  const frac = r.match(/\\frac\{([^{}]+)\}\{([^{}]+)\}/)
  if (frac) uit.push({ tekst: l + r.replace(frac[0], `\\frac{${frac[2]}}{${frac[1]}}`), waarom: 'Teller en noemer omgewisseld: controleer de eenheden.' })
  if (/\\sin/.test(r)) uit.push({ tekst: l + r.replace(/\\sin/, '\\cos'), waarom: 'Sinus en cosinus verwisseld: kijk welke hoek gegeven is.' })
  else if (/\\cos/.test(r)) uit.push({ tekst: l + r.replace(/\\cos/, '\\sin'), waarom: 'Sinus en cosinus verwisseld: kijk welke hoek gegeven is.' })
  if (/\\sqrt\{/.test(r)) {
    const m = r.match(/\\sqrt\{([^{}]+)\}/)
    if (m) uit.push({ tekst: l + r.replace(m[0], m[1]), waarom: 'De vierkantswortel vergeten.' })
  }
  if (/\^2/.test(r)) uit.push({ tekst: l + r.replace(/\^2/, '^4'), waarom: 'Verkeerde macht.' })
  else if (/\^4/.test(r)) uit.push({ tekst: l + r.replace(/\^4/, '^2'), waarom: 'Verkeerde macht: bij Poiseuille telt de straal tot de vierde.' })
  uit.push({ tekst: `${l}2\\left(${r}\\right)`, waarom: 'Een factor 2 te veel.' })
  uit.push({ tekst: `${l}\\tfrac12\\left(${r}\\right)`, waarom: 'Een factor 2 te weinig.' })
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
    vraag: `${o.situatie}\n\nWelke uitdrukking geeft ${o.gevraagd.betekenis} (${o.gevraagd.symbool})?`,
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
  if (o.symboolversie && o.oplossing.symbolisch) uit.push({ id: `bf:sym:${o.id}`, oefening: o.id, soort: 'symbool', hoofdstuk: o.hoofdstuk as Hfd, sectie: o.sectieId, maak: (rng) => symboolVraag(o, rng) })
  return uit
})
export const BRONVRAGEN: BVraag[] = OEFENINGEN.map((o) => bronVraag(o))
