import { shuffle, type Rng } from '../../../lib/questions'
import { geheel, jaNeeTabel, kans, kies, neem, tekstOpties, volgordeVraag } from '../basis'
import { EIWITTEN, ROUTE_MUTATIES, beschrijf, eiwitType, nCytoVan, segmentRol, stukNaam, stukken, zijde, type Bestemming, type Ontwerp } from '../topologie'
import type { CelVisual, Generator, Moeilijkheid, Opgave, Optie } from '../types'

const ZIJ = { cyto: 'cytosolisch', exo: 'exoplasmatisch' }

export function ontwerp(rng: Rng, m: Moeilijkheid, minSeg = 1): Ontwerp {
  const max = m === 1 ? 3 : m === 2 ? 5 : 7
  const signaalpeptide = kans(0.35, rng)
  return { segmenten: geheel(Math.max(minSeg, 1), Math.max(max, minSeg), rng), signaalpeptide, nCyto: signaalpeptide ? false : kans(0.65, rng) }
}

const regels = (o: Ontwerp) => [
  o.signaalpeptide ? 'Het signaalpeptide wordt afgeknipt: de nieuwe N-terminus ligt in het lumen (exoplasmatisch).' : `De N-terminus ligt ${o.nCyto ? 'in het cytosol' : 'exoplasmatisch'}.`,
  'Elk transmembraansegment brengt de keten naar de andere kant van de membraan.',
  ...Array.from({ length: o.segmenten }, (_, i) => `TM${i + 1}: ${segmentRol(o, i + 1)}; daarna ligt de keten ${ZIJ[zijde(o, i + 1)]}.`),
]

/** Waar liggen N- en C-terminus? */
function uiteinden(rng: Rng, m: Moeilijkheid): Opgave {
  const o = ontwerp(rng, m)
  const juist = [zijde(o, 0), zijde(o, o.segmenten)]
  const opties: Optie[] = (['cyto', 'exo'] as const).flatMap((n) =>
    (['cyto', 'exo'] as const).map((c) => {
      const ok = n === juist[0] && c === juist[1]
      return { tekst: `N-terminus ${ZIJ[n]}, C-terminus ${ZIJ[c]}`, juist: ok, mis: ok ? undefined : n !== juist[0] ? 'topologie-zijde' : 'topologie-start-stop' }
    }),
  )
  return {
    vorm: 'mc',
    vraag: kies([`Een membraaneiwit heeft ${beschrijf(o)}. Waar liggen de uiteinden van het rijpe eiwit?`, `Uit de gensequentie blijkt dat een eiwit ${beschrijf(o)} heeft. Welke oriëntatie heeft het eiwit uiteindelijk?`], rng),
    opties,
    uitleg: regels(o),
  }
}

/** In welke stukken kunnen N-glycosylering of disulfidebruggen voorkomen? */
function exoStukken(rng: Rng, m: Moeilijkheid): Opgave {
  const o = ontwerp(rng, m, 3)
  const alle = stukken(o)
  const juist = alle.flatMap((z, i) => (z === 'exo' ? [i + 1] : []))
  const cyto = alle.flatMap((z, i) => (z === 'cyto' ? [i + 1] : []))
  const toon = (a: number[]) => (a.length ? `Stukken ${a.join(', ')}` : 'In geen enkel stuk')
  const kandidaten = [cyto, alle.map((_, i) => i + 1), juist.slice(1), [...juist, cyto[0]].sort((a, b) => a - b), juist.slice(0, -1), cyto.slice(1)]
  const gezien = new Set([toon(juist)])
  const opties: Optie[] = [{ tekst: toon(juist), juist: true }]
  for (const k of kandidaten) {
    if (opties.length >= 4 || !k.length || gezien.has(toon(k))) continue
    gezien.add(toon(k))
    opties.push({ tekst: toon(k), mis: 'topologie-zijde', waarom: 'Alleen de exoplasmatische stukken zien de lumenale enzymen.' })
  }
  const wat = kies(['N-glycosylering', 'disulfidebruggen'], rng)
  return {
    vorm: 'mc',
    vraag: `Een membraaneiwit heeft ${beschrijf(o)}. Noem het N-terminale stuk 1, de lussen daarna 2, 3, … en het C-terminale stuk ${o.segmenten + 1}. In welke stukken kan ${wat} voorkomen?`,
    opties,
    uitleg: [`${wat === 'N-glycosylering' ? 'N-glycosylering' : 'Disulfidebruggen'} kan alleen in exoplasmatische (lumenale) stukken.`, ...regels(o)],
  }
}

/** Welke functie heeft segment k? */
function rolVraag(rng: Rng, m: Moeilijkheid): Opgave {
  const o = ontwerp(rng, m)
  const k = geheel(1, o.segmenten, rng)
  const juist = segmentRol(o, k)
  const andere = ['starttransfer (type II)', 'starttransfer (type III)', 'starttransfer', 'stoptransfer', 'signaalpeptide'].filter((r) => r !== juist && !(k === 1 && r === 'starttransfer') && !(k > 1 && r.includes('(type')))
  const fouten = k === 1 ? andere : ['signaalpeptide', juist === 'starttransfer' ? 'stoptransfer' : 'starttransfer', 'ER-retentiesignaal (RXR)']
  return {
    vorm: 'mc',
    vraag: `Een membraaneiwit heeft ${beschrijf(o)}. Welke functie heeft TM${k} bij de insertie in het ER?`,
    opties: tekstOpties(
      juist,
      neem(fouten, 3, rng).map((t) => ({ tekst: t, mis: 'topologie-start-stop', waarom: t === 'signaalpeptide' ? 'Een signaalpeptide wordt afgeknipt en zit niet in het rijpe eiwit.' : undefined })),
    ),
    uitleg: regels(o),
  }
}

/** Type I, II, III of IV. */
function typeVraag(rng: Rng): Opgave {
  const o = ontwerp(rng, 1)
  if (kans(0.7, rng)) o.segmenten = 1
  const juist = eiwitType(o)
  return {
    vorm: 'mc',
    vraag: `Een membraaneiwit heeft ${beschrijf(o)}. Van welk type is het?`,
    opties: (['type I', 'type II', 'type III', 'type IV'] as const).map((t) => ({ tekst: t.replace('type', 'Type'), juist: t === juist, mis: t === juist ? undefined : 'topologie-start-stop' })),
    vast: true,
    uitleg: ['Type I: signaalpeptide + stoptransfer (N exo). Type II: starttransfer, N cytosolisch. Type III: starttransfer, N exoplasmatisch. Type IV: meerdere segmenten.', ...regels(o)],
  }
}

const tekening = (o: Ontwerp): CelVisual => ({ soort: 'topologie', segmenten: o.segmenten, nCyto: nCytoVan(o) })

/** Kies de juiste tekening uit vier. */
function tekenVraag(rng: Rng, m: Moeilijkheid): Opgave {
  const o = ontwerp(rng, m === 3 ? 2 : m)
  const juist = { n: o.segmenten, cyto: nCytoVan(o) }
  const alternatieven = [
    { n: juist.n, cyto: !juist.cyto, mis: 'topologie-zijde' },
    { n: juist.n + 1, cyto: juist.cyto, mis: 'topologie-start-stop' },
    { n: juist.n > 1 ? juist.n - 1 : juist.n + 2, cyto: juist.cyto, mis: 'topologie-start-stop' },
    { n: juist.n + 1, cyto: !juist.cyto, mis: 'topologie-zijde' },
  ]
  const keuze = shuffle([{ ...juist, mis: undefined as string | undefined, ok: true }, ...neem(alternatieven, 3, rng).map((a) => ({ ...a, ok: false }))], rng)
  const letters = ['A', 'B', 'C', 'D']
  return {
    vorm: 'letters',
    vraag: `Een eiwit heeft ${beschrijf(o)}. Welke tekening toont het rijpe eiwit?`,
    visual: { soort: 'panelen', panelen: keuze.map((k, i) => ({ label: letters[i], visual: tekening({ segmenten: k.n, signaalpeptide: false, nCyto: k.cyto }) })) },
    vast: true,
    opties: keuze.map((k, i) => ({ tekst: `Tekening ${letters[i]}`, juist: k.ok, mis: k.mis })),
    uitleg: regels(o),
  }
}

/** Disulfidebrug: welke twee cysteïnes? */
function disulfideVraag(rng: Rng, m: Moeilijkheid): Opgave {
  const o = ontwerp(rng, m === 1 ? 2 : m, 3)
  const alle = stukken(o)
  const exo = alle.flatMap((z, i) => (z === 'exo' ? [i] : []))
  const cyto = alle.flatMap((z, i) => (z === 'cyto' ? [i] : []))
  const naam = (a: number, b: number) => `Tussen een Cys in ${stukNaam(o, a)} en een Cys in ${stukNaam(o, b)}`
  const [a, b] = neem(exo, 2, rng).sort((x, y) => x - y)
  const fouten = [
    cyto.length >= 2 ? neem(cyto, 2, rng).sort((x, y) => x - y) : null,
    [kies(exo, rng), kies(cyto, rng)],
    [kies(cyto, rng), kies(exo, rng)],
    [cyto[0], exo[exo.length - 1]],
    [exo[0], cyto[cyto.length - 1]],
  ].filter((x): x is number[] => !!x)
  const gezien = new Set([naam(a, b)])
  const opties: Optie[] = [{ tekst: naam(a, b), juist: true }]
  for (const [x, y] of fouten) {
    const t = naam(Math.min(x, y), Math.max(x, y))
    if (opties.length >= 4 || x === y || gezien.has(t)) continue
    gezien.add(t)
    opties.push({ tekst: t, mis: 'topologie-zijde', waarom: 'Minstens één van beide cysteïnes ligt in het reducerende cytosol.' })
  }
  for (let i = 0; i < alle.length && opties.length < 4; i++)
    for (let j = i + 1; j < alle.length && opties.length < 4; j++) {
      if ((alle[i] === 'exo' && alle[j] === 'exo') || gezien.has(naam(i, j))) continue
      gezien.add(naam(i, j))
      opties.push({ tekst: naam(i, j), mis: 'topologie-zijde', waarom: 'Een disulfidebrug kan niet door de membraan of in het cytosol.' })
    }
  return {
    vorm: 'mc',
    vraag: `Een membraaneiwit heeft ${beschrijf(o)}. Tussen welke cysteïnes kan PDI een disulfidebrug maken?`,
    opties,
    uitleg: ['PDI werkt in het ER-lumen: beide cysteïnes moeten exoplasmatisch liggen.', ...regels(o)],
  }
}

// ---------- routes ----------
const BESTEMMINGEN: Bestemming[] = ['het cytosol', 'het ER-lumen', 'de plasmamembraan', 'buiten de cel', 'het lysosoom', 'het proteasoom (afbraak)']

function mutatieVraag(rng: Rng): Opgave {
  const x = kies(ROUTE_MUTATIES, rng)
  const e = EIWITTEN.find((y) => y.id === x.eiwit)!
  return {
    vorm: 'mc',
    vraag: kies([`Bij ${e.naam} is er een mutatie: ${x.mutatie}. Waar komt het eiwit terecht?`, `Stel dat bij ${e.naam} ${x.mutatie}. Waar vind je het eiwit dan vooral terug?`], rng),
    opties: tekstOpties(
      hoofd(x.eind),
      neem(BESTEMMINGEN.filter((b) => b !== x.eind), 3, rng).map((b) => ({ tekst: hoofd(b), mis: 'sorteersignaal' })),
    ),
    uitleg: [x.waarom, `Normale bestemming: ${e.eind}.`],
  }
}
const hoofd = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)

function routeVolgorde(rng: Rng): Opgave {
  const e = kies(EIWITTEN.filter((x) => x.stappen.length >= 4), rng)
  return volgordeVraag(e.stappen, `Zet de levensloop van ${e.naam} in de juiste volgorde.`, rng, [`${hoofd(e.naam)} eindigt in: ${e.eind}.`])
}

function routeTabel(rng: Rng): Opgave {
  const e = kies(EIWITTEN, rng)
  const ja = (id: string) => ['albumine', 'insuline', 'gcase', 'cftr', 'pdi'].includes(id)
  return jaNeeTabel(
    `Beantwoord voor ${e.naam}:`,
    [
      { label: 'Wordt het cotranslationeel in of door de ER-membraan gebracht?', ja: ja(e.id) },
      { label: 'Wordt er een N-terminaal signaalpeptide afgeknipt?', ja: e.signaalpeptide, waarom: e.id === 'cftr' ? 'CFTR gebruikt een interne starttransfersequentie.' : undefined },
      { label: 'Is de normale eindbestemming bereikt via het trans-Golgi-netwerk?', ja: e.golgi },
      { label: 'Verlaat het de cel?', ja: e.eind === 'buiten de cel' },
    ],
    rng,
    'sorteersignaal',
  )
}

const NGLYC = [
  { naam: 'een cytosolisch enzym zoals actine of hexokinase', ja: false, waarom: 'Het komt nooit in het ER-lumen.' },
  { naam: 'het extracellulaire deel van een receptor in de plasmamembraan', ja: true, waarom: 'Het passeerde als lumenaal deel het ER.' },
  { naam: 'de cytosolische staart van een receptortyrosinekinase', ja: false, waarom: 'Cytosolisch: niet bereikbaar voor het OST.' },
  { naam: 'een zure hydrolase van het lysosoom', ja: true, waarom: 'Het heeft N-gebonden suikers die tot M6P-tag bewerkt worden.' },
  { naam: 'een eiwit dat in het cytosol blijft omdat het geen signaalpeptide heeft', ja: false, waarom: 'Geen toegang tot het ER.' },
  { naam: 'de exoplasmatische lus van CFTR', ja: true, waarom: 'Exoplasmatische lussen kunnen geglycosyleerd worden.' },
  { naam: 'een perifeer eiwit aan de binnenzijde van de plasmamembraan', ja: false, waarom: 'Het zit aan de cytosolische kant.' },
]

function nglycVraag(rng: Rng): Opgave {
  return jaNeeTabel('Welke van deze eiwitdelen kunnen N-geglycosyleerd zijn?', neem(NGLYC, 4, rng).map((r) => ({ label: r.naam, ja: r.ja, waarom: r.waarom })), rng, 'topologie-zijde')
}

const MANTELS = [
  { stap: 'van het ER naar het cis-Golgi', mantel: 'COPII' },
  { stap: 'van het cis-Golgi terug naar het ER', mantel: 'COPI' },
  { stap: 'van het trans-Golgi-netwerk naar het endosoom', mantel: 'clathrine met AP1' },
  { stap: 'van de plasmamembraan naar het endosoom (LDL-opname)', mantel: 'clathrine met AP2' },
]

function mantelVraag(rng: Rng): Opgave {
  const x = kies(MANTELS, rng)
  return {
    vorm: 'mc',
    vraag: kies([`Welke mantel bedekt de vesikels ${x.stap}?`, `Een vesikel gaat ${x.stap}. Welke manteleiwitten gebruikt het?`], rng),
    opties: MANTELS.map((m) => ({ tekst: hoofd(m.mantel), juist: m === x, mis: m === x ? undefined : 'copi-copii', waarom: m === x ? undefined : `Die mantel hoort bij het transport ${m.stap}.` })),
    uitleg: MANTELS.map((m) => `${hoofd(m.mantel)}: ${m.stap}.`),
  }
}

const gen = (id: string, titel: string, sectie: string, vormen: Generator['vormen'], maak: Generator['maak'], klassieker = 'topologie'): Generator => ({
  id: `cb:gen:${id}`,
  titel,
  hoofdstuk: 6,
  vaardigheid: 'topologie',
  vormen,
  sectie,
  klassieker,
  maak,
})

const TOPO = 'cb6-insertie-membraaneiwitten-topologie'

export const TOPOLOGIE_GENERATOREN: Generator[] = [
  gen('topo-uiteinden', 'Topologie: N- en C-terminus', TOPO, ['mc'], uiteinden),
  gen('topo-exo', 'Topologie: glycosylering en disulfidebruggen', 'cb6-n-glycosylering', ['mc'], exoStukken),
  gen('topo-rol', 'Topologie: start- en stoptransfer', TOPO, ['mc'], rolVraag),
  gen('topo-type', 'Topologie: type I tot IV', TOPO, ['mc'], typeVraag),
  gen('topo-tekening', 'Topologie: kies de tekening', TOPO, ['letters'], tekenVraag),
  gen('topo-disulfide', 'Topologie: disulfidebrug', 'cb6-modificatie-eiwitten-rer', ['mc'], disulfideVraag),
  gen('route-mutatie', 'Route: gevolg van een mutatie', 'cb6-sortering-retentie-retrograad-transport', ['mc'], mutatieVraag, 'route'),
  gen('route-volgorde', 'Route: levensloop van een eiwit', 'cb6-secretorische-route', ['volgorde'], routeVolgorde, 'route'),
  gen('route-tabel', 'Route: ja of nee', 'cb6-sortering-eiwitten-co-versus', ['tabel'], routeTabel, 'route'),
  gen('route-nglyc', 'Welke delen zijn N-geglycosyleerd?', 'cb6-n-glycosylering', ['tabel'], nglycVraag, 'route'),
  gen('route-mantel', 'Manteleiwitten per transportstap', 'cb6-manteleiwitten-cargoselectie', ['mc'], mantelVraag, 'copii'),
]
