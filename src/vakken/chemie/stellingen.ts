// Stellingengroepen (hoofdstuk + onderwerp) als pool van varianten: "welke klopt", "welke klopt niet" en
// "twee stellingen" (alleen 1 / alleen 2 / beide / geen). Een juiste en een foute stelling die elkaars
// spiegelbeeld zijn (grote woordoverlap) staan nooit samen in één vraag.
import type { Rng } from '../../lib/questions'
import { shuffle } from '../../lib/questions'
import { STELLINGEN, type Stelling } from './bank'
import { MISVATTING } from './misvattingen'
import type { ChemHoofdstuk, Opgave, Optie, Redenering } from './types'

export type StellingGroep = { id: string; hoofdstuk: ChemHoofdstuk; onderwerp: string; stellingen: Stelling[] }

/** Leesbare naam van een onderwerp in de stam (de bank gebruikt soms korte sleutels). */
const NAMEN: Record<string, string> = { haber: 'het Haber-Bosch-proces', lechatelier: 'Le Châtelier', gibbs: 'de Gibbs-energie', 'temperatuur-k': 'temperatuur en K', 'sigma-pi': 'σ- en π-bindingen', 'mo-theorie': 'de MO-theorie', enthalpie: 'enthalpie', entropie: 'entropie', evenwicht: 'het chemisch evenwicht', NiTi: 'NiTi-legeringen' }
export const onderwerpNaam = (o: string) => NAMEN[o] ?? o

export const slug = (t: string) => t.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

export const STELLING_GROEPEN: StellingGroep[] = (() => {
  const m = new Map<string, StellingGroep>()
  for (const s of STELLINGEN) {
    const id = `${s.hoofdstuk}-${slug(s.onderwerp)}`
    if (!m.has(id)) m.set(id, { id, hoofdstuk: s.hoofdstuk, onderwerp: s.onderwerp, stellingen: [] })
    m.get(id)!.stellingen.push(s)
  }
  return [...m.values()]
})()

// ---------- spiegels ----------
const woorden = (t: string) => new Set(t.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').split(/[^a-z0-9₀-₉⁺⁻]+/).filter((w) => w.length >= 4))
/** Een juiste en een foute stelling met grote woordoverlap (Jaccard ≥ 0,5) zijn elkaars spiegel. */
export function isSpiegel(a: Stelling, b: Stelling): boolean {
  if (a.juist === b.juist) return false
  const x = woorden(a.tekst)
  const y = woorden(b.tekst)
  const gedeeld = [...x].filter((w) => y.has(w)).length
  const samen = new Set([...x, ...y]).size
  return samen > 0 && gedeeld / samen >= 0.5
}
const vrijVanSpiegels = (l: Stelling[]) => l.every((a, i) => l.every((b, j) => j <= i || !isSpiegel(a, b)))

function combinaties<T>(a: T[], k: number): T[][] {
  if (k === 0) return [[]]
  if (a.length < k) return []
  const [eerste, ...rest] = a
  return [...combinaties(rest, k - 1).map((c) => [eerste, ...c]), ...combinaties(rest, k)]
}

/** Alle variant-sleutels van een groep: k|juist|f1,f2,f3 · n|fout|j1,j2,j3 · t|a|b */
export function variantSleutels(g: StellingGroep): string[] {
  const juist = g.stellingen.filter((s) => s.juist)
  const fout = g.stellingen.filter((s) => !s.juist)
  const uit: string[] = []
  for (const j of juist) for (const c of combinaties(fout, 3)) if (vrijVanSpiegels([j, ...c])) uit.push(`k|${j.id}|${c.map((s) => s.id).join(',')}`)
  for (const f of fout) for (const c of combinaties(juist, 3)) if (vrijVanSpiegels([f, ...c])) uit.push(`n|${f.id}|${c.map((s) => s.id).join(',')}`)
  for (const [a, b] of combinaties(g.stellingen, 2)) if (!isSpiegel(a, b)) uit.push(`t|${a.id}|${b.id}`)
  return uit
}

export const TWEE_OPTIES = ['Alleen stelling 1 is juist', 'Alleen stelling 2 is juist', 'Beide stellingen zijn juist', 'Geen van beide is juist']

const kort = (t: string, n = 70) => (t.length > n ? t.slice(0, n - 1).replace(/\s+\S*$/, '') + ' …' : t)
const misUitleg = (s: Stelling) => (s.misvatting ? MISVATTING.get(s.misvatting) : undefined)

/** Bouw de opgave van één variant-sleutel (deterministisch; de volgorde van de opties wordt later geschud). */
export function maakStellingOpgave(g: StellingGroep, sleutel: string, rng: Rng): Opgave {
  const per = new Map(g.stellingen.map((s) => [s.id, s]))
  const [vorm, a, rest] = sleutel.split('|')
  const basis = (hoofd: Stelling, alle: Stelling[]) => ({
    variant: sleutel,
    hoofdstuk: g.hoofdstuk,
    sectie: hoofd.sectie,
    vaardigheid: 'stellingen' as const,
    moeilijkheid: 2 as const,
    bron: [...new Set(alle.map((s) => s.bron))].join('; '),
    teControleren: alle.some((s) => s.teControleren) || undefined,
  })

  if (vorm === 't') {
    const s1 = per.get(a)!
    const s2 = per.get(rest)!
    const [een, twee] = rng() < 0.5 ? [s1, s2] : [s2, s1]
    const juisteIndex = een.juist && twee.juist ? 2 : een.juist ? 0 : twee.juist ? 1 : 3
    const oordeel = (s: Stelling, n: number) => `Stelling ${n} is ${s.juist ? 'juist' : 'fout'}: ${s.waarom}`
    // optie i beweert: 0 = (1 juist, 2 fout), 1 = (1 fout, 2 juist), 2 = beide juist, 3 = geen
    const beweert = [[true, false], [false, true], [true, true], [false, false]]
    const opties: Optie[] = TWEE_OPTIES.map((tekst, i) => ({
      tekst,
      juist: i === juisteIndex,
      waarom: `${oordeel(een, 1)} ${oordeel(twee, 2)}`,
      misvatting: i === juisteIndex ? undefined : [een, twee].find((s, k) => !s.juist && beweert[i][k])?.misvatting,
    }))
    const besluit = `Besluit: ${TWEE_OPTIES[juisteIndex].toLowerCase()}.`
    const fout1 = !een.juist ? een : !twee.juist ? twee : null
    const redeneringen: Redenering[] = [
      { tekst: `Stelling 1 is ${een.juist ? 'juist' : 'fout'} (${kort(een.waarom, 90)}); stelling 2 is ${twee.juist ? 'juist' : 'fout'} (${kort(twee.waarom, 90)}). ${besluit}`, juist: true },
      { tekst: `Beide stellingen gaan over ${g.onderwerp}; stellingen over hetzelfde onderwerp zijn samen juist of samen fout, dus ${juisteIndex === 2 || juisteIndex === 3 ? 'dat is hier zo' : 'kies je beide'}.`, juist: false, soort: 'fouteReden', waarom: 'Elke stelling moet je apart toetsen aan de leerstof; het onderwerp zegt niets over juist of fout.' },
      { tekst: `Stelling 1 is ${een.juist ? 'juist' : 'fout'} en stelling 2 is ${twee.juist ? 'juist' : 'fout'}, dus: ${TWEE_OPTIES[(juisteIndex + 1) % 4].toLowerCase()}.`, juist: false, soort: 'laatsteStap', waarom: 'De beoordeling van de stellingen klopt, maar het besluit volgt er niet uit.' },
    ]
    const mis = fout1 ? misUitleg(fout1) : undefined
    if (mis) redeneringen.push({ tekst: `${mis.naam}; daarom ${fout1 === een ? 'is stelling 1' : 'is stelling 2'} juist.`, juist: false, soort: 'verwisseld', waarom: mis.uitleg })
    return {
      ...basis(een, [een, twee]),
      stam: `Over ${onderwerpNaam(g.onderwerp)}. Stelling 1: ${een.tekst} Stelling 2: ${twee.tekst}`,
      opties,
      vasteVolgorde: true,
      stappen: [`Toets stelling 1 aan de leerstof: ${een.juist ? 'juist' : 'fout'}.`, `Toets stelling 2 aan de leerstof: ${twee.juist ? 'juist' : 'fout'}.`, besluit],
      redeneringen,
      rubriek: [{ tekst: `Stelling 1 ${een.juist ? 'juist' : 'fout'}, met de reden` }, { tekst: `Stelling 2 ${twee.juist ? 'juist' : 'fout'}, met de reden` }, { tekst: 'Juist besluit uit beide oordelen' }],
      modelantwoord: `${oordeel(een, 1)} ${oordeel(twee, 2)} ${besluit}`,
    }
  }

  // welke klopt (k) / welke klopt niet (n)
  const hoofd = per.get(a)!
  const andere = rest.split(',').map((id) => per.get(id)!)
  const klopt = vorm === 'k'
  const alle = shuffle([hoofd, ...andere], rng)
  const opties: Optie[] = alle.map((s) => ({
    tekst: s.tekst,
    juist: s === hoofd,
    waarom: s === hoofd ? s.waarom : klopt ? s.waarom : `Deze stelling klopt: ${s.waarom}`,
    misvatting: s !== hoofd && !s.juist ? s.misvatting : undefined,
  }))
  const ander = andere[Math.floor(rng() * andere.length)]
  const metMis = andere.find((s) => !s.juist && misUitleg(s)) ?? (!hoofd.juist && misUitleg(hoofd) ? hoofd : undefined)
  const redeneringen: Redenering[] = [
    { tekst: `"${kort(hoofd.tekst)}" ${klopt ? 'klopt' : 'klopt niet'}: ${hoofd.waarom}`, juist: true },
    { tekst: `"${kort(hoofd.tekst)}" ${klopt ? 'klopt' : 'klopt niet'}, want ${ander.waarom.charAt(0).toLowerCase() + ander.waarom.slice(1)}`, juist: false, soort: 'fouteReden', waarom: `Juiste keuze, maar die reden gaat over een andere stelling ("${kort(ander.tekst, 50)}").` },
    { tekst: `${hoofd.waarom} Dus is "${kort(ander.tekst)}" de stelling die ${klopt ? 'klopt' : 'niet klopt'}.`, juist: false, soort: 'laatsteStap', waarom: 'De uitleg klopt, maar het besluit wijst een andere stelling aan.' },
  ]
  if (metMis) {
    const m = misUitleg(metMis)!
    redeneringen.push({ tekst: `${m.naam}: daarom ${klopt ? 'klopt' : 'klopt niet'} "${kort(metMis === hoofd ? ander.tekst : metMis.tekst)}".`, juist: false, soort: 'verwisseld', waarom: m.uitleg })
  }
  return {
    ...basis(hoofd, alle),
    stam: klopt ? `Over ${onderwerpNaam(g.onderwerp)}: welke stelling klopt?` : `Over ${onderwerpNaam(g.onderwerp)}: welke stelling klopt NIET?`,
    opties,
    stappen: [
      'Toets elke stelling apart aan de leerstof: welk principe hoort erbij?',
      `De andere stellingen ${klopt ? 'kloppen niet' : 'kloppen'}: ${andere.map((s) => `"${kort(s.tekst, 50)}"`).join('; ')}.`,
      `Dus ${klopt ? 'klopt' : 'klopt niet'}: "${kort(hoofd.tekst, 60)}", want ${hoofd.waarom.charAt(0).toLowerCase() + hoofd.waarom.slice(1)}`,
    ],
    redeneringen,
    rubriek: [{ tekst: `De stelling die ${klopt ? 'klopt' : 'niet klopt'} aangeduid, met het principe erachter` }, { tekst: `Bij de andere stellingen gezegd waarom ze ${klopt ? 'fout' : 'juist'} zijn` }],
    modelantwoord: `"${hoofd.tekst}" ${klopt ? 'klopt' : 'klopt niet'}: ${hoofd.waarom} ${andere.map((s) => `"${kort(s.tekst, 60)}" ${s.juist ? 'klopt' : 'klopt niet'}.`).join(' ')}`,
  }
}
