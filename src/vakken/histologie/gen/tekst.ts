// Generatoren zonder foto: stellingenmachine, eigenschappentabellen, volgordes en H1-casussen.
// De waarheid zit in data/feiten, matrices.ts, volgordes.ts en techniek.ts.
import { geheel, kans, kies, neem, tweeStellingen, volgordeVraag, type Uitspraak } from '../../celbiologie/basis'
import { shuffle, type Rng } from '../../../lib/questions'
import { H1_5 } from '../data/feiten/h1-5'
import { H6_9 } from '../data/feiten/h6-9'
import type { Feitengroep } from '../data/feiten/types'
import { MATRICES, type Matrix } from '../data/matrices'
import { TECHNIEK } from '../data/techniek'
import { VOLGORDES } from '../data/volgordes'
import type { Generator, Moeilijkheid, Opgave, Optie } from '../types'

export const FEITENGROEPEN: Feitengroep[] = [...H1_5, ...H6_9]

const uitspraken = (g: Feitengroep): Uitspraak[] => [
  ...g.juist.map((t) => ({ t, w: true })),
  ...g.fout.map(([t, waarom]) => ({ t, w: false, waarom })),
]

const COMBI_CODES = [[0], [1], [2], [3], [0, 1], [0, 2], [0, 3], [1, 2], [1, 3], [2, 3], [0, 1, 2], [0, 1, 3], [0, 2, 3], [1, 2, 3], [0, 1, 2, 3]]
const codeTekst = (c: number[]) => {
  if (c.length === 4) return 'Alle vier de stellingen'
  const n = c.map((i) => i + 1)
  return `Enkel ${n.length > 1 ? n.slice(0, -1).join(', ') + ' en ' + n[n.length - 1] : n[0]}`
}

/** Vier genummerde stellingen, antwoord als "Enkel 1 en 4". */
function combinatie(g: Feitengroep, rng: Rng): Opgave {
  const alle = uitspraken(g)
  const nJuist = geheel(1, Math.min(3, g.juist.length), rng)
  const gekozen = shuffle([...neem(alle.filter((u) => u.w), nJuist, rng), ...neem(alle.filter((u) => !u.w), 4 - nJuist, rng)], rng)
  const juist = gekozen.flatMap((u, i) => (u.w ? [i] : []))
  // afleiders die zo weinig mogelijk van de juiste code verschillen
  const afstand = (c: number[]) => [0, 1, 2, 3].filter((i) => c.includes(i) !== juist.includes(i)).length
  const fout = shuffle(COMBI_CODES.filter((c) => afstand(c) > 0), rng).sort((a, b) => afstand(a) - afstand(b)).slice(0, 3)
  return {
    vorm: 'stellingen',
    vraag: `Welke van deze stellingen over ${g.onderwerp} zijn juist?`,
    sub: gekozen.map((u, i) => `${i + 1}. ${u.t}`).join('\n'),
    vast: true,
    opties: shuffle(
      [
        { tekst: codeTekst(juist), juist: true } as Optie,
        ...fout.map((c) => ({
          tekst: codeTekst(c),
          waarom: [0, 1, 2, 3].filter((i) => c.includes(i) !== juist.includes(i)).map((i) => `stelling ${i + 1} is ${gekozen[i].w ? 'wel' : 'niet'} juist`).join(', ') + '.',
        })),
      ],
      rng,
    ),
    uitleg: gekozen.map((u, i) => `Stelling ${i + 1} is ${u.w ? 'juist' : 'fout'}.${u.waarom ? ' ' + u.waarom : ''}`),
  }
}

function stellingVraag(g: Feitengroep, rng: Rng, m: Moeilijkheid): Opgave {
  const alle = uitspraken(g)
  const waar = alle.filter((u) => u.w)
  const vals = alle.filter((u) => !u.w)
  const vormen: ('welke' | 'niet' | 'twee' | 'combi')[] = []
  if (vals.length >= 3) vormen.push('welke')
  if (waar.length >= 3 && vals.length >= 1) vormen.push('niet', 'niet')
  if (m > 1) vormen.push('twee')
  if (m === 3 && vals.length >= 3 && waar.length >= 3) vormen.push('combi')
  const vorm = kies(vormen, rng)
  if (vorm === 'combi') return combinatie(g, rng)
  if (vorm === 'twee') {
    const [a, b] = neem(alle, 2, rng)
    return tweeStellingen(a, b, `Twee stellingen over ${g.onderwerp}:`)
  }
  if (vorm === 'welke') {
    const juist = kies(waar, rng)
    return {
      vorm: 'mc',
      vraag: `Welke uitspraak over ${g.onderwerp} is juist?`,
      opties: [{ tekst: juist.t, juist: true }, ...neem(vals, 3, rng).map((u) => ({ tekst: u.t, waarom: u.waarom }))],
      uitleg: [`Juist: ${juist.t}`],
    }
  }
  const fout = kies(vals, rng)
  return {
    vorm: 'niet',
    vraag: `Welke uitspraak over ${g.onderwerp} is NIET juist?`,
    opties: [{ tekst: fout.t, juist: true }, ...neem(waar, 3, rng).map((u) => ({ tekst: u.t, waarom: 'Deze uitspraak is juist.' }))],
    uitleg: [`Fout is: ${fout.t}`, fout.waarom!],
  }
}

const stellingGeneratoren: Generator[] = FEITENGROEPEN.map((g) => ({
  id: `hs:gen:st:${g.id}`,
  titel: `Stellingen: ${g.onderwerp}`,
  hoofdstuk: g.hoofdstuk,
  vaardigheid: g.hoofdstuk === 1 ? 'techniek' : 'stellingen',
  sectie: g.sectie,
  bron: g.bron,
  klassieker: g.klassieker,
  maak: (rng, m) => stellingVraag(g, rng, m),
}))

// ---------- eigenschappentabellen ----------
const opsom = (a: string[]) => (a.length > 1 ? a.slice(0, -1).join(', ') + ' en ' + a[a.length - 1] : a[0])

function welkeHebben(mx: Matrix, rng: Rng): Opgave {
  const eigenschap = kies(mx.heeft!, rng)
  const n = mx.items.length
  const sleutel = (s: number[]) => [...s].sort((a, b) => a - b).join(',')
  const tekst = (s: number[]) => (s.length === n ? 'Allemaal' : `Enkel ${opsom([...s].sort((a, b) => a - b).map((i) => mx.items[i]))}`)
  const juist = eigenschap.items
  const gezien = new Set([sleutel(juist)])
  const fout: number[][] = []
  for (let k = 0; k < 80 && fout.length < 3; k++) {
    const s = new Set(juist)
    const wissel = Math.floor(rng() * n)
    if (s.has(wissel)) s.delete(wissel)
    else s.add(wissel)
    if (kans(0.4, rng)) {
      const w2 = Math.floor(rng() * n)
      if (s.has(w2)) s.delete(w2)
      else s.add(w2)
    }
    if (!s.size || gezien.has(sleutel([...s]))) continue
    gezien.add(sleutel([...s]))
    fout.push([...s])
  }
  return {
    vorm: 'tabel',
    vraag: `Welke ${mx.wat} hebben ${eigenschap.label}?`,
    opties: [
      { tekst: tekst(juist), juist: true },
      ...fout.map((s) => {
        const teveel = s.filter((i) => !juist.includes(i)).map((i) => mx.items[i])
        const mist = juist.filter((i) => !s.includes(i)).map((i) => mx.items[i])
        return { tekst: tekst(s), waarom: [teveel.length ? `Niet bij: ${opsom(teveel)}.` : '', mist.length ? `Ontbreekt: ${opsom(mist)}.` : ''].filter(Boolean).join(' ') }
      }),
    ],
    uitleg: [`${eigenschap.label}: ${tekst(juist).toLowerCase()}.`],
  }
}

function juisteCombinatie(mx: Matrix, rng: Rng): Opgave {
  const rij = kies(mx.rijen, rng)
  const verschillend = (i: number) => rij.waarden.some((w) => w !== rij.waarden[i])
  const paar = (i: number, w: string) => `${mx.items[i]} — ${w}`
  const fouteVoor = (i: number) => [...new Set(rij.waarden.filter((w) => w !== rij.waarden[i]))]
  const indices = shuffle(mx.items.map((_, i) => i).filter(verschillend), rng)
  const juistI = indices[0]
  // vier opties: één juiste combinatie en drie omgewisselde (bij weinig items meerdere per item)
  const fout: Optie[] = []
  const gezien = new Set<string>()
  const volgorde = [...indices.slice(1), juistI]
  for (let ronde = 0; ronde < 4 && fout.length < 3; ronde++) {
    for (const i of volgorde) {
      if (fout.length >= 3) break
      const w = shuffle(fouteVoor(i), rng).find((x) => !gezien.has(paar(i, x)))
      if (!w) continue
      gezien.add(paar(i, w))
      fout.push({ tekst: paar(i, w), waarom: `${mx.items[i]}: ${rij.waarden[i]}.` })
    }
  }
  // te weinig items voor drie foute combinaties met één eigenschap: meng eigenschappen
  if (fout.length < 3 || !indices.length) return gemengdeCombinatie(mx, rng)
  return {
    vorm: 'tabel',
    vraag: `${mx.titel} — ${rij.label.toLowerCase()}: welke combinatie is juist?`,
    opties: [{ tekst: paar(juistI, rij.waarden[juistI]), juist: true }, ...fout],
    uitleg: mx.items.map((it, i) => paar(i, rij.waarden[i])),
  }
}

function gemengdeCombinatie(mx: Matrix, rng: Rng): Opgave {
  const cellen = mx.rijen.flatMap((r) => r.waarden.map((w, i) => ({ r, w, i }))).filter((c) => c.r.waarden.some((x) => x !== c.w))
  const tekst = (i: number, label: string, w: string) => `${mx.items[i]} — ${label.toLowerCase()}: ${w}`
  const juist = kies(cellen, rng)
  const alleFout = cellen.flatMap((c) => [...new Set(c.r.waarden.filter((x) => x !== c.w))].map((w) => ({ ...c, fout: w })))
  const fout: Optie[] = []
  const gezien = new Set([tekst(juist.i, juist.r.label, juist.w)])
  for (const c of shuffle(alleFout, rng)) {
    if (fout.length >= 3) break
    const t = tekst(c.i, c.r.label, c.fout)
    if (gezien.has(t)) continue
    gezien.add(t)
    fout.push({ tekst: t, waarom: `${mx.items[c.i]}: ${c.w}.` })
  }
  return {
    vorm: 'tabel',
    vraag: `${mx.titel}: welke combinatie is juist?`,
    opties: [{ tekst: tekst(juist.i, juist.r.label, juist.w), juist: true }, ...fout],
    uitleg: mx.rijen.map((r) => `${r.label}: ${r.waarden.map((w, i) => `${mx.items[i]} = ${w}`).join('; ')}.`),
  }
}

const matrixGeneratoren: Generator[] = MATRICES.map((mx) => ({
  id: `hs:gen:mx:${mx.id}`,
  titel: `Tabel: ${mx.titel}`,
  hoofdstuk: mx.hoofdstuk,
  vaardigheid: mx.hoofdstuk === 1 ? 'techniek' : 'stellingen',
  sectie: mx.sectie,
  bron: mx.bron,
  klassieker: mx.klassieker,
  maak: (rng) => (mx.heeft?.length && kans(0.5, rng) ? welkeHebben(mx, rng) : juisteCombinatie(mx, rng)),
}))

// ---------- volgordes ----------
const volgordeGeneratoren: Generator[] = VOLGORDES.map((v) => ({
  id: `hs:gen:vg:${v.id}`,
  titel: 'Volgorde',
  hoofdstuk: v.hoofdstuk,
  vaardigheid: 'volgorde',
  sectie: v.sectie,
  bron: v.bron,
  klassieker: v.klassieker,
  maak: (rng) => volgordeVraag(v.stappen, v.vraag, rng, [], ''),
}))

// ---------- H1: casussen en rekenvragen ----------
const casusGeneratoren: Generator[] = TECHNIEK.map((c) => ({
  id: `hs:gen:tech:${c.id}`,
  titel: c.titel,
  hoofdstuk: 1,
  vaardigheid: 'techniek',
  sectie: c.sectie,
  bron: c.bron,
  klassieker: c.klassieker,
  maak: (rng) => {
    const g = kies(c.gevallen, rng)
    const fout = neem(Object.keys(c.keuzes).filter((k) => k !== g.juist), 3, rng)
    return {
      vorm: 'mc',
      vraag: c.vraag,
      sub: g.situatie,
      opties: [{ tekst: g.juist, juist: true }, ...fout.map((k) => ({ tekst: k, waarom: c.keuzes[k] }))],
      uitleg: [`${g.juist}: ${g.reden}`],
    }
  },
}))

const rekenGeneratoren: Generator[] = [
  {
    id: 'hs:gen:tech:vergroting', titel: 'Totale vergroting', hoofdstuk: 1, vaardigheid: 'techniek', sectie: 'hs1-lichtmicroscoop', bron: 'H1 dia 28–35', klassieker: true,
    maak: (rng) => {
      const oc = kies([8, 10, 12], rng)
      const ob = kies([4, 10, 20, 40, 100], rng)
      const fouten = [
        { w: oc + ob, waarom: 'Je moet vermenigvuldigen, niet optellen.' },
        { w: ob, waarom: 'Het oculair vergroot ook.' },
        { w: ob * oc * 10, waarom: 'Een factor 10 te veel.' },
        { w: (ob * oc) / 10, waarom: 'Een factor 10 te weinig.' },
      ]
      const gezien = new Set([ob * oc])
      const fout = shuffle(fouten, rng).filter((f) => !gezien.has(f.w) && gezien.add(f.w)).slice(0, 3)
      return {
        vorm: 'mc',
        vraag: `Je kijkt met een objectief ${ob}× en een oculair ${oc}×. Wat is de totale vergroting?`,
        opties: [{ tekst: `${ob * oc}×`, juist: true }, ...fout.map((f) => ({ tekst: `${f.w}×`, waarom: f.waarom }))],
        uitleg: [`Totale vergroting = objectief × oculair = ${ob} × ${oc} = ${ob * oc}.`],
      }
    },
  },
  {
    id: 'hs:gen:tech:zichtbaar', titel: 'Wat kan je zien?', hoofdstuk: 1, vaardigheid: 'techniek', sectie: 'hs1-lichtmicroscoop', bron: 'H1 dia 28–35, 100', klassieker: true,
    maak: (rng) => {
      const g = kies(
        [
          { wat: 'een structuur van 10 nm (bv. een filament)', juist: 1 },
          { wat: 'de twee bladen van een celmembraan (enkele nm)', juist: 1 },
          { wat: 'een celkern van enkele micrometer', juist: 0 },
          { wat: 'een bacterie van 1 µm', juist: 0 },
        ],
        rng,
      )
      const opties = ['Met de lichtmicroscoop (en dus ook met de elektronenmicroscoop)', 'Enkel met de elektronenmicroscoop', 'Met het blote oog', 'Met geen enkele microscoop']
      const waarom = ['De resolutie van de lichtmicroscoop is ongeveer 0,2 µm: kleiner kan niet.', 'Dit is groter dan 0,2 µm, dus ook met de lichtmicroscoop zichtbaar.', 'Het blote oog haalt maar ongeveer 0,1 mm.', 'De elektronenmicroscoop haalt ongeveer 0,2 nm.']
      return {
        vorm: 'mc',
        vraag: `Waarmee kan je ${g.wat} zien?`,
        opties: opties.map((tekst, i) => ({ tekst, juist: i === g.juist, waarom: i === g.juist ? undefined : waarom[i] })),
        uitleg: ['Resolutie: blote oog ± 0,1 mm, lichtmicroscoop ± 0,2 µm, elektronenmicroscoop ± 0,2 nm.'],
      }
    },
  },
  {
    id: 'hs:gen:tech:fixatie', titel: 'Fixatiesnelheid', hoofdstuk: 1, vaardigheid: 'techniek', sectie: 'hs1-ontvangst-fixatie', bron: 'H1 dia 47–52',
    maak: (rng) => {
      const mm = geheel(3, 12, rng)
      const fout = [
        { t: `ongeveer ${mm} minuten`, waarom: 'Formol dringt ongeveer 1 mm per uur door, niet per minuut.' },
        { t: `ongeveer ${mm * 10} uur`, waarom: 'Dat zou 1 mm per 10 uur zijn.' },
        { t: `ongeveer ${mm} dagen`, waarom: 'De snelheid is ± 1 mm per uur.' },
      ]
      return {
        vorm: 'mc',
        vraag: `Hoe lang duurt het ongeveer voor formol ${mm} mm diep in een weefsel is doorgedrongen?`,
        opties: [{ tekst: `ongeveer ${mm} uur`, juist: true }, ...fout.map((f) => ({ tekst: f.t, waarom: f.waarom }))],
        uitleg: [`Formol penetreert ± 1 mm per uur, dus ${mm} mm ≈ ${mm} uur. Daarom worden grote stukken versneden of ingesneden.`],
      }
    },
  },
]

export const TEKST_GENERATOREN: Generator[] = [...stellingGeneratoren, ...matrixGeneratoren, ...volgordeGeneratoren, ...casusGeneratoren, ...rekenGeneratoren]
