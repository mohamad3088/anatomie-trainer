// Vergelijkvragen uit de tabellen: wie heeft de eigenschap, wie niet, wat is gemeenschappelijk.
import type { Rng } from '../../../lib/questions'
import { STELLING_OPTIES, kans, kies, neem } from '../basis'
import { TABELLEN, heeft, metWaarde, type Tabel } from '../matrix'
import type { Generator, Opgave, Optie } from '../types'

const hoofd = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)
const zin = (naam: string, eig: string, ja: boolean) => (ja ? `${naam} ${eig}.` : `Voor ${naam.replace(/^(De|Een|Het) /, (x) => x.toLowerCase())} geldt NIET: ${eig}.`)

function welke(t: Tabel, rng: Rng, niet: boolean): Opgave | null {
  const kandidaten = t.eigenschappen.map((_, i) => i).filter((i) => metWaarde(t, i, !niet).length >= 1 && metWaarde(t, i, niet).length >= 3)
  if (!kandidaten.length) return null
  const e = kies(kandidaten, rng)
  const juist = kies(metWaarde(t, e, !niet), rng)
  const fout = neem(metWaarde(t, e, niet), 3, rng)
  const eig = t.eigenschappen[e]
  return {
    vorm: niet ? 'niet' : 'mc',
    vraag: niet ? `Drie van deze ${t.wat} delen een eigenschap: ze ${meervoud(eig)}. Welke NIET?` : kies([`Welke van deze ${t.wat} ${eig}?`, `Voor welke van deze ${t.wat} geldt: “${eig}”?`], rng),
    opties: [juist, ...fout].map((n) => ({
      tekst: hoofd(n),
      juist: n === juist,
      mis: n === juist ? undefined : 'eigenschap-verwisseld',
      waarom: n === juist ? undefined : zin(hoofd(n), eig, niet),
    })),
    uitleg: [zin(hoofd(juist), eig, !niet), ...fout.map((n) => zin(hoofd(n), eig, niet))],
  }
}

/** "verbruikt zelf …" → "verbruiken zelf …" voor de meervoudsvorm. */
function meervoud(eig: string): string {
  const vervang: Record<string, string> = {
    verbruikt: 'verbruiken', vormt: 'vormen', is: 'zijn', behoort: 'behoren', heeft: 'hebben', vervoert: 'vervoeren', kan: 'kunnen',
    bevat: 'bevatten', zit: 'zitten', hoort: 'horen', bindt: 'binden', dient: 'dienen', gaat: 'gaan', verzorgt: 'verzorgen', ontstaat: 'ontstaan', gebruikt: 'gebruiken',
  }
  const [eerste, ...rest] = eig.split(' ')
  return [vervang[eerste] ?? eerste, ...rest].join(' ')
}

/** Wat hebben twee gemeen? */
function gemeen(t: Tabel, rng: Rng): Opgave | null {
  const paren: { a: number; b: number; goed: number[]; fout: number[] }[] = []
  for (let a = 0; a < t.rijen.length; a++)
    for (let b = a + 1; b < t.rijen.length; b++) {
      const goed: number[] = []
      const fout: number[] = []
      t.eigenschappen.forEach((_, e) => {
        const x = heeft(t, a, e)
        const y = heeft(t, b, e)
        if (x === true && y === true) goed.push(e)
        else if (x === false || y === false) fout.push(e)
      })
      if (goed.length && fout.length >= 3) paren.push({ a, b, goed, fout })
    }
  if (!paren.length) return null
  const p = kies(paren, rng)
  const juist = kies(p.goed, rng)
  // liefst afleiders die voor één van de twee wél gelden
  const half = p.fout.filter((e) => heeft(t, p.a, e) === true || heeft(t, p.b, e) === true)
  const fout = [...neem(half, 3, rng), ...neem(p.fout.filter((e) => !half.includes(e)), 3, rng)].slice(0, 3)
  const [na, nb] = [t.rijen[p.a][0], t.rijen[p.b][0]]
  return {
    vorm: 'gemeen',
    vraag: `Wat hebben ${klein(na)} en ${klein(nb)} gemeen?`,
    opties: [juist, ...fout].map((e) => ({
      tekst: `Beide: ${meervoud(t.eigenschappen[e])}`,
      juist: e === juist,
      mis: e === juist ? undefined : 'eigenschap-verwisseld',
      waarom: e === juist ? undefined : [p.a, p.b].filter((r) => heeft(t, r, e) === false).map((r) => zin(hoofd(t.rijen[r][0]), t.eigenschappen[e], false)).join(' '),
    })),
    uitleg: [zin(hoofd(na), t.eigenschappen[juist], true), zin(hoofd(nb), t.eigenschappen[juist], true)],
  }
}
const klein = (n: string) => n.replace(/^(De|Een|Het) /, (x) => x.toLowerCase())

/** Twee stellingen uit de tabel. */
function stellingen(t: Tabel, rng: Rng): Opgave {
  const maak = () => {
    for (;;) {
      const r = Math.floor(rng() * t.rijen.length)
      const e = Math.floor(rng() * t.eigenschappen.length)
      const echt = heeft(t, r, e)
      if (echt === null) continue
      // vaker een eigenschap die geldt, zodat de stellingen niet triviaal fout zijn
      if (!echt && kans(0.5, rng)) continue
      const draai = kans(0.3, rng) && echt === false
      return { r, e, t: `${hoofd(t.rijen[r][0])} ${t.eigenschappen[e]}.`, w: echt, draai }
    }
  }
  const a = maak()
  let b = maak()
  while (b.r === a.r && b.e === a.e) b = maak()
  const juist = a.w ? (b.w ? 2 : 0) : b.w ? 1 : 3
  const opties: Optie[] = STELLING_OPTIES.map((tekst, i) => ({ tekst, juist: i === juist, mis: i === juist ? undefined : 'eigenschap-verwisseld' }))
  return {
    vorm: 'stellingen',
    vraag: kies([`Twee stellingen over ${t.wat}:`, `Beschouw de volgende stellingen over ${t.wat}.`], rng),
    sub: `Stelling 1: ${a.t}\nStelling 2: ${b.t}`,
    vast: true,
    opties,
    uitleg: [a, b].map((s, i) => `Stelling ${i + 1} is ${s.w ? 'juist' : 'fout'}.`),
  }
}

export const MATRIX_GENERATOREN: Generator[] = TABELLEN.map((t) => ({
  id: `cb:gen:verg-${t.id}`,
  titel: `Vergelijk: ${t.titel.toLowerCase()}`,
  hoofdstuk: t.hoofdstuk,
  vaardigheid: 'vergelijken',
  vormen: ['mc', 'niet', 'gemeen', 'stellingen'],
  sectie: t.sectie,
  klassieker: t.klassieker,
  maak: (rng) => {
    const makers = [() => welke(t, rng, false), () => welke(t, rng, true), () => gemeen(t, rng), () => stellingen(t, rng)]
    const eerste = Math.floor(rng() * makers.length)
    for (let i = 0; i < makers.length; i++) {
      const o = makers[(eerste + i) % makers.length]()
      if (o) return o
    }
    return stellingen(t, rng)
  },
}))
