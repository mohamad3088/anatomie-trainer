// Fase 3b: de oefenvormen trainer (fi:gen:<naam>), argument (fi:arg:<id>), experiment (fi:exp:<id>) en toepassing
// (fi:tp:<id>). Van een oefenbaar item naar een concrete opgave; alle waarheid komt uit de bank (argumenten.json,
// experimenten.json, toepassing.json) of uit de code van de trainers (gen/trainers). Een kaart met meerdere vormen kiest
// de minst geziene vorm (`filo:gezien`, de weergave markeert ze).
import { shuffle, type Rng } from '../../lib/questions'
import { ARGUMENTEN, ARGUMENT_BY_ID, EXPERIMENTEN, EXPERIMENT_BY_ID, TOEPASSINGEN } from './bank'
import { TRAINER_BY_ID } from './gen/trainers'
import type { Item } from './kaarten'
import { minstGezien } from './opslag'
import type { Argument, Experiment, Toepassing } from './schema'
import type { Moeilijkheid } from './types'

export type VormOptie = { id: string; tekst: string; juist: boolean; waarom: string; sleutel?: string }
type Kern = { kaartId: string; label: string; vraag: string; uitleg: string; bron: string; tags: string[]; teControleren: boolean; /** de gekozen vorm van de kaart (voor `filo:gezien`) */ variant: string }
export type KeuzeOpgave = Kern & { soort: 'keuze'; vorm: 'trainer' | 'argument' | 'experiment' | 'toepassing'; situatie: string; opties: VormOptie[]; eigen: boolean }
export type KoppelOpgave = Kern & { soort: 'koppel'; vorm: 'argument'; links: { id: string; tekst: string }[]; doelen: { id: string; label: string; tekst: string }[]; juist: Record<string, string> }
export type VolgordeOpgave = Kern & { soort: 'volgorde'; vorm: 'argument'; stappen: string[]; start: string[] }
export type VormOpgave = KeuzeOpgave | KoppelOpgave | VolgordeOpgave

const norm = (t: string) => t.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim()
const hNr = (h: string) => h.replace('FI', 'H')
export const toepassingKaartId = (id: string) => `fi:tp:${id}`
/** "H9 › kop" → "FI9" */
export const hoofdstukVanBron = (bron: string) => `FI${/^H(\d+)/.exec(bron)?.[1] ?? '0'}`

/** Juiste optie + afleiders (zelfde tekst wordt overgeslagen) → opties met id, geschud. */
function mk(juist: { tekst: string; waarom: string }, afleiders: { tekst: string; waarom: string }[], rng: Rng, max = 3): VormOptie[] {
  const gezien = new Set([norm(juist.tekst)])
  const fout: VormOptie[] = []
  for (const a of afleiders) {
    if (fout.length >= max || gezien.has(norm(a.tekst))) continue
    gezien.add(norm(a.tekst))
    fout.push({ ...a, id: '', juist: false })
  }
  return shuffle([{ ...juist, id: '', juist: true }, ...fout], rng).map((o, i) => ({ ...o, id: `o${i}` }))
}

// ---------------------------------------------------------------- argumenten
export type ArgVorm = 'koppel' | 'valtweg' | 'tegen' | 'conclusie' | 'volgorde'
export const ARG_VORM_LABEL: Record<ArgVorm, string> = { koppel: 'Koppel tegenargument en premisse', valtweg: 'Welke premisse valt weg?', tegen: 'Welk tegenargument hoort erbij?', conclusie: 'Wat is de conclusie?', volgorde: 'Zet de redenering in volgorde' }
const geldigTegen = (a: Argument) => a.tegen.map((t, i) => ({ ...t, i })).filter((t) => t.valtWeg !== null && t.valtWeg < a.premissen.length)
const anderen = (a: Argument, rng: Rng) => [...shuffle(ARGUMENTEN.filter((x) => x.id !== a.id && x.hoofdstuk === a.hoofdstuk), rng), ...shuffle(ARGUMENTEN.filter((x) => x.hoofdstuk !== a.hoofdstuk), rng)]

/** Welke vormen een argument toelaat (zo dat er altijd precies één juist antwoord en 4 opties zijn). */
export function argumentVormen(a: Argument): ArgVorm[] {
  const v: ArgVorm[] = []
  const g = geldigTegen(a)
  if (g.length >= 2 && a.premissen.length >= 2) v.push('koppel')
  if (g.length >= 1) v.push('valtweg')
  if (a.tegen.length >= 1) v.push('tegen')
  v.push('conclusie')
  if (a.volgorde.length >= 3 && new Set(a.volgorde).size === a.volgorde.length) v.push('volgorde')
  return v
}

export function argumentOpgave(a: Argument, vorm: ArgVorm, rng: Rng): VormOpgave {
  const kern: Kern = {
    kaartId: `fi:arg:${a.id}`,
    label: `Argument · ${hNr(a.hoofdstuk)} · ${ARG_VORM_LABEL[vorm]}`,
    vraag: '',
    uitleg: `${a.titel}. Premissen: ${a.premissen.map((p, i) => `(${i + 1}) ${p}`).join(' ')} Conclusie: ${a.conclusie}`,
    bron: a.bron,
    tags: a.concepten,
    teControleren: a.teControleren,
    variant: vorm,
  }
  const premisseLijst = a.premissen.map((p, i) => `(${i + 1}) ${p}`).join('\n')
  if (vorm === 'koppel') {
    const g = shuffle(geldigTegen(a), rng)
    return {
      ...kern,
      soort: 'koppel',
      vorm: 'argument',
      vraag: `«${a.titel}». Sleep elk tegenargument naar de premisse die het onderuit haalt.`,
      links: g.map((t) => ({ id: `t${t.i}`, tekst: t.tekst })),
      doelen: a.premissen.map((p, i) => ({ id: `p${i}`, label: `Premisse ${i + 1}`, tekst: p })),
      juist: Object.fromEntries(g.map((t) => [`t${t.i}`, `p${t.valtWeg}`])),
    }
  }
  if (vorm === 'volgorde') {
    let start = shuffle(a.volgorde, rng)
    for (let k = 0; k < 5 && start.every((s, i) => s === a.volgorde[i]); k++) start = shuffle(a.volgorde, rng)
    return { ...kern, soort: 'volgorde', vorm: 'argument', vraag: `«${a.titel}». Zet de stappen van de redenering in de juiste volgorde.`, stappen: a.volgorde, start }
  }
  const keuze = (situatie: string, vraag: string, opties: VormOptie[]): KeuzeOpgave => ({ ...kern, soort: 'keuze', vorm: 'argument', situatie, vraag, opties, eigen: false })
  if (vorm === 'valtweg') {
    const t = geldigTegen(a)[Math.floor(rng() * geldigTegen(a).length)]
    const eigen = shuffle(a.premissen.map((p, i) => ({ p, i })).filter((x) => x.i !== t.valtWeg), rng).map((x) => ({ tekst: x.p, waarom: `dat is premisse ${x.i + 1}; dit tegenargument raakt premisse ${t.valtWeg! + 1}.` }))
    const vreemd = anderen(a, rng).flatMap((x) => x.premissen.map((p) => ({ tekst: p, waarom: `dat is een premisse van «${x.titel}».` })))
    return keuze(`«${a.titel}». Tegenargument${t.wie ? ` (${t.wie})` : ''}: «${t.tekst}»`, 'Welke premisse haalt dit tegenargument onderuit?', mk({ tekst: a.premissen[t.valtWeg!], waarom: `dit tegenargument raakt premisse ${t.valtWeg! + 1}.` }, [...eigen, ...vreemd], rng))
  }
  if (vorm === 'tegen') {
    const t = a.tegen[Math.floor(rng() * a.tegen.length)]
    const eigenTeksten = new Set(a.tegen.map((x) => norm(x.tekst)))
    const vreemd = anderen(a, rng).flatMap((x) => x.tegen.filter((y) => !eigenTeksten.has(norm(y.tekst))).map((y) => ({ tekst: y.tekst, waarom: `dat is kritiek op «${x.titel}».` })))
    return keuze(`«${a.titel}»\n${premisseLijst}\nConclusie: ${a.conclusie}`, 'Welk tegenargument hoort bij dit argument?', mk({ tekst: t.tekst, waarom: 'dit tegenargument richt zich op dit argument.' }, vreemd, rng))
  }
  const vreemd = anderen(a, rng).map((x) => ({ tekst: x.conclusie, waarom: `dat is de conclusie van «${x.titel}».` }))
  return keuze(`Premissen:\n${premisseLijst}`, 'Welke conclusie volgt uit deze premissen?', mk({ tekst: a.conclusie, waarom: `dat is de conclusie van «${a.titel}».` }, vreemd, rng))
}

// ---------------------------------------------------------------- gedachte-experimenten
export type ExpVorm = 'aantonen' | 'positie' | 'bedenker'
export const EXP_VORM_LABEL: Record<ExpVorm, string> = { aantonen: 'Wat wil het aantonen?', positie: 'Tegen welke positie?', bedenker: 'Wie bedacht het?' }
/** De naam van de bedenker staat al in de beschrijving of de naam: dan is "wie bedacht het?" verklapt. */
const verklaptBedenker = (e: Experiment) => !!e.bedenker && e.bedenker.split(/\s+/).filter((w) => w.length >= 4).some((w) => norm(`${e.naam} ${e.beschrijving}`).split(' ').includes(norm(w)))
export function experimentVormen(e: Experiment): ExpVorm[] {
  const andereBedenkers = new Set(EXPERIMENTEN.filter((x) => x.bedenker && x.bedenker !== e.bedenker).map((x) => x.bedenker))
  return ['aantonen', 'positie', ...(e.bedenker && !verklaptBedenker(e) && andereBedenkers.size >= 3 ? (['bedenker'] as const) : [])]
}
export function experimentOpgave(e: Experiment, vorm: ExpVorm, rng: Rng): KeuzeOpgave {
  const anders = shuffle(EXPERIMENTEN.filter((x) => x.id !== e.id), rng)
  const opties =
    vorm === 'aantonen'
      ? mk({ tekst: e.wilAantonen, waarom: 'dat wil dit experiment aantonen.' }, shuffle(e.afleidersAantonen, rng), rng)
      : vorm === 'positie'
        ? mk({ tekst: e.tegenPositie, waarom: 'tegen die positie is het experiment gericht.' }, anders.map((x) => ({ tekst: x.tegenPositie, waarom: `daartegen is «${x.naam}» gericht.` })), rng)
        : mk({ tekst: e.bedenker!, waarom: `${e.bedenker} bedacht dit experiment.` }, anders.filter((x) => x.bedenker && x.bedenker !== e.bedenker).map((x) => ({ tekst: x.bedenker!, waarom: `${x.bedenker} bedacht «${x.naam}».` })), rng)
  return {
    soort: 'keuze',
    vorm: 'experiment',
    kaartId: `fi:exp:${e.id}`,
    label: `Gedachte-experiment · ${hNr(e.hoofdstuk)} · ${EXP_VORM_LABEL[vorm]}`,
    situatie: `${vorm === 'bedenker' ? 'Dit gedachte-experiment' : e.naam}: ${e.beschrijving}`,
    vraag: vorm === 'aantonen' ? 'Wat wil dit gedachte-experiment aantonen?' : vorm === 'positie' ? 'Tegen welke positie of opvatting is het gericht?' : 'Wie bedacht dit gedachte-experiment?',
    opties,
    uitleg: `${e.naam}${e.bedenker ? ` (${e.bedenker})` : ''}. Wil aantonen: ${e.wilAantonen} Tegen: ${e.tegenPositie}.`,
    bron: e.bron,
    tags: e.concepten,
    teControleren: e.teControleren,
    eigen: false,
    variant: vorm,
  }
}

// ---------------------------------------------------------------- toepassen in de tandartspraktijk
export function toepassingOpgave(t: Toepassing, rng: Rng): KeuzeOpgave {
  return {
    soort: 'keuze',
    vorm: 'toepassing',
    kaartId: toepassingKaartId(t.id),
    label: `Toepassen in de tandartspraktijk · ${hNr(hoofdstukVanBron(t.bron))}`,
    situatie: '',
    vraag: t.vraag,
    opties: shuffle(t.opties, rng).map((o, i) => ({ ...o, id: `o${i}` })),
    uitleg: t.uitleg,
    bron: t.bron,
    tags: t.concepten,
    teControleren: t.teControleren,
    eigen: true,
    variant: 'toepassing',
  }
}

// ---------------------------------------------------------------- trainers
export function trainerOpgave(id: string, rng: Rng, moeilijkheid: Moeilijkheid = 2): KeuzeOpgave | null {
  const g = TRAINER_BY_ID.get(id)
  if (!g) return null
  const o = g.maak(rng, moeilijkheid)
  return { soort: 'keuze', vorm: 'trainer', kaartId: id, label: o.label, situatie: o.situatie, vraag: o.vraag, opties: o.opties, uitleg: o.uitleg, bron: o.bron, tags: o.tags, teControleren: false, eigen: false, variant: 'trainer' }
}

/** Een item van fase 3b → opgave (null voor de andere vormen: die maakt opgaven.ts). */
export function maakVorm(item: Item, rng: Rng): VormOpgave | null {
  const [, soort, ...rest] = item.kaartId.split(':')
  const id = rest.join(':')
  if (item.vorm === 'trainer') return trainerOpgave(item.kaartId, rng)
  if (soort === 'arg') {
    const a = ARGUMENT_BY_ID.get(id)
    return a ? argumentOpgave(a, minstGezien(item.kaartId, argumentVormen(a), rng) as ArgVorm, rng) : null
  }
  if (soort === 'exp') {
    const e = EXPERIMENT_BY_ID.get(id)
    return e ? experimentOpgave(e, minstGezien(item.kaartId, experimentVormen(e), rng) as ExpVorm, rng) : null
  }
  if (soort === 'tp') {
    const t = TOEPASSINGEN.find((x) => x.id === id)
    return t ? toepassingOpgave(t, rng) : null
  }
  return null
}
