// Generatoren van de trainer 'anatomie' (vaatboom en hart). Elke generator: (rng, moeilijkheid) => Opgave,
// kaart-id bl:gen:<naam> (nooit hernoemen). De waarheid komt uit data/ (graaf, tabellen, maskers) en routes.ts.
// Contract en regels: ../LEESMIJ.md.
import { eis, kans, kies, mc, mcVast, metHerkansing, neem, schud, type Rng } from '../basis'
import type { Antwoord, Generator, MCAntwoord, Moeilijkheid, Opgave, Stap, Vaardigheid } from '../types'
import { BEVLOEIING, NIET_BEVLOEIING } from './data/bevloeiing'
import { ANASTOMOSEN, CAVO_BIJ, CAVO_NIET, CAVOCAVAAL, PORTO_NIET, PORTOCAVAAL, SEC_COLL } from './data/collateralen'
import { ARTERIE, ARTERIE_FOUT, BEVLOEIT, MEEGAANDE_VENE, PAPILLAIR, SEC_COR, SEC_COR_VEN, VENE, VENE_FOUT, pdBron, type ArterieId, type Dominantie, type VeneId } from './data/coronair'
import {
  ALLE_KNOPEN, Hfd, afvoer, allesStroomop, kaal, kinderen, knoop, naam, ouder, spiegel, stroompad, zijtakken,
} from './data/graaf'
import {
  AORTA_CUSPIS, ALLE_BLADEN, BINNEN, BUITEN, GEEN_SKELET_FUNCTIES, KAMER_RIJEN, KLEP_IDS, KLEPPEN, PLAATS_NAAM, SEC, SKELET_FUNCTIES, SKELET_NIET, SKELET_WEL, STRUCTUREN,
} from './data/hart'
import {
  ARTERIE_TYPE_NAAM, ARTERIE_TYPES, CAP_KENMERKEN, CAP_NAAM, CAP_ORGANEN, CAP_TYPES, COUPE, DUCTUS_NAAM, DUCTUS_UITMONDING, HERSENEN_FOUT, HERSENEN_JUIST,
  LAAG_INHOUD, LAAG_NAAM, LYMFE_GEBIED, LYMFE_NIET, LYMFE_WEL, SEC_H, type CapType, type Laag,
} from './data/histologie'
import { FIGUREN, vraagbaar } from './data/maskers'
import { fouteRoutes, maakPad, paneel, routeSectie, routeUitleg, routeVraag, trekRoute, type Route, type RouteSoort } from './routes'
import { padTekst } from './data/graaf'

const TRAINER = 'anatomie' as const

type Deel = Antwoord & { vraag: string; uitleg: string; sectie: string; beeld?: Opgave['beeld']; stappen?: Stap[] }

function generator(naam: string, concept: string, titel: string, sectie: string, vaardigheid: Vaardigheid, maak: (rng: Rng, m: Moeilijkheid) => Deel): Generator {
  return {
    naam, trainer: TRAINER, concept, titel, sectie,
    maak: (rng, m) => {
      const d = metHerkansing(() => maak(rng, m))
      return { ...d, id: `bl:gen:${naam}`, trainer: TRAINER, concept, vaardigheid, moeilijkheid: m }
    },
  }
}
const stap = (a: MCAntwoord, vraag: string, uitleg: string, punten = 1): Stap => ({ ...a, vraag, uitleg, punten })
const lijst = (xs: string[]) => (xs.length <= 1 ? xs.join('') : `${xs.slice(0, -1).join(', ')} en ${xs[xs.length - 1]}`)

// ---------------------------------------------------------------------------------------------------------------
// Routes

function routeDeel(r: Route, rng: Rng, m: Moeilijkheid): Deel {
  const beeld = { soort: 'route', paneel: paneel(r.soort), pad: r.pad, start: r.start, doel: r.doel }
  const vraag = routeVraag(r)
  const uitleg = routeUitleg(r)
  const sectie = routeSectie(r)
  if (m >= 2 && r.pad.length >= 4 && kans(0.35, rng)) {
    let items = schud(r.pad, rng)
    for (let i = 0; i < 5 && items.every((x, k) => x === r.pad[k]); i++) items = schud(r.pad, rng)
    eis(!items.every((x, k) => x === r.pad[k]))
    return { vorm: 'volgorde', items: items.map((id) => ({ id, tekst: naam(id) })), juist: [...r.pad], vraag: `${vraag}\n\nZet de stations in de juiste volgorde, van begin tot eind.`, uitleg, sectie, beeld }
  }
  const fout = fouteRoutes(r, rng)
  eis(fout.length === 3)
  return { ...mc(padTekst(r.pad), fout.map((f) => ({ tekst: padTekst(f.pad), fout: f.fout })), rng, 4, 4), vraag, uitleg, sectie, beeld }
}
function routeGen(soorten: RouteSoort[]) {
  return (rng: Rng, m: Moeilijkheid): Deel => {
    const soort = kies(soorten, rng)
    const r = trekRoute(soort, rng, m)
    eis(!!r)
    if (!r) throw new Error('onbereikbaar')
    if ((soort === 'veneus' || soort === 'portaal') && m === 1) eis(r.pad.length <= 6)
    if (soort === 'portaal') eis(m >= 2)
    return routeDeel(r, rng, m)
  }
}

const katheter = generator('anat-katheter', 'katheterroute', 'Katheterroute (arterieel)', 'bl13-de-aorta', 'anatomie-route', routeGen(['katheter']))

const veneus = generator('anat-veneus', 'veneuze-route', 'Veneuze route (Swan-Ganz, v. portae)', 'bl13-v-cava-superior', 'anatomie-route', routeGen(['veneus', 'veneus', 'portaal']))

function embolusKort(rng: Rng): Deel {
  const v = kies(['bron', 'vast', 'colon'] as const, rng)
  if (v === 'bron') {
    return {
      ...mc('in de auricula sinistra (linker hartoortje)', [
        { tekst: 'in de auricula dextra (rechter hartoortje)', fout: 'Een stolsel uit het rechterhart gaat met de stroom naar de longen, niet naar de hersenen.' },
        { tekst: 'in een diepe beenvene (v. femoralis)', fout: 'Een veneus embool komt via het rechterhart in de longarteries terecht; na de geboorte is het foramen ovale gesloten (fossa ovalis).' },
        { tekst: 'in de a. pulmonalis', fout: 'Daar blijft een veneus embool steken; het is geen bron van een hersenembool.' },
      ], rng, 4, 4),
      vraag: 'Een patiënt met voorkamerfibrillatie krijgt een hersenembool. Waar is het embool het meest waarschijnlijk ontstaan?',
      uitleg: 'Bij voorkamerfibrillatie ontstaat het stolsel door stase in het ruwe, wormvormige linker hartoortje. Van daar gaat het met de stroom via linker atrium, linker ventrikel en aorta de grote circulatie in.',
      sectie: 'bl12-linker-atrium',
    }
  }
  if (v === 'vast') {
    return {
      ...mc('in een tak van de a. pulmonalis (longembolie)', [
        { tekst: 'in een arterie van de hersenen', fout: 'Een veneus embool passeert eerst het rechterhart en de longen; na de geboorte is het foramen ovale gesloten.' },
        { tekst: 'in de v. portae', fout: 'De beenvenen draineren via de v. iliaca en de v. cava inferior naar het rechter atrium, niet naar de v. portae.' },
        { tekst: 'in de a. femoralis', fout: 'Veneus bloed stroomt naar het hart, niet naar de arteries van het been.' },
      ], rng, 4, 4),
      vraag: 'Een trombus in de v. femoralis laat los. Waar komt het embool het eerst vast te zitten?',
      uitleg: 'V. femoralis → v. iliaca externa → v. iliaca communis → v. cava inferior → rechter atrium → rechter ventrikel → truncus pulmonalis → a. pulmonalis: een longembolie.',
      sectie: 'bl13-v-cava-inferior',
    }
  }
  const afl = ['a-ams', 'a-coeliacus', 'a-iliaca-int-s']
  return {
    ...mc(kaal('a-ami'), afl.map((a) => ({ tekst: kaal(a), fout: `De ${kaal(a)} bevloeit ${knoop(a).gebied}.` })), rng, 4, 4),
    vraag: 'Een embool sluit een arterie van het colon descendens af. In welke grote tak van de aorta zit het embool?',
    uitleg: 'Het colon descendens krijgt bloed van de a. colica sinistra, een tak van de a. mesenterica inferior (einddarm: laatste derde van het colon transversum tot het rectum).',
    sectie: 'bl13-a-mesenterica-inferior',
  }
}
const embolus = generator('anat-embolus', 'embolusroute', 'Embolusroute', 'bl13-a-carotis-interna', 'anatomie-route', (rng, m) => {
  if (m === 1 && kans(0.5, rng)) return embolusKort(rng)
  return routeGen(['embolus-art', 'embolus-ven'])(rng, m)
})

// ---------------------------------------------------------------------------------------------------------------
// Takken

const GEEN_KANDIDAAT = new Set(['a-aorta-asc', 'a-arcus', 'a-aorta-thor', 'a-aorta-abd', 'h-lv', 'a-truncus-pulm'])
/** Stammen met minstens drie arteriële takken (één kant, de rechter, voor paren). */
export const STAMMEN = [...ALLE_KNOPEN.values()]
  .filter((k) => k.soort === 'arterie' && k.kant !== 's' && new Set(kinderen(k.id).map(kaal)).size >= 3 && !['a-lca', 'a-aorta-asc'].includes(k.id))
  .map((k) => k.id)

function welkeNiet(rng: Rng): Deel {
  if (kans(0.2, rng)) {
    // een deel van de a. maxillaris
    const delen = [...new Set(kinderen('a-maxillaris-d').map((c) => knoop(c).deel!).filter(Boolean))]
    const deel = kies(delen, rng)
    const leden = kinderen('a-maxillaris-d').filter((c) => knoop(c).deel === deel)
    const vreemd = kies(kinderen('a-maxillaris-d').filter((c) => knoop(c).deel && knoop(c).deel !== deel), rng)
    const gekozen = neem(leden, 3, rng)
    eis(gekozen.length === 3)
    return {
      ...mc(kaal(vreemd), gekozen.map((c) => ({ tekst: kaal(c), fout: `De ${kaal(c)} hoort wel bij het ${deel}.` })), rng, 4, 4),
      vraag: `Welke tak hoort NIET bij het ${deel} van de a. maxillaris?`,
      uitleg: `De ${kaal(vreemd)} hoort bij het ${knoop(vreemd).deel}. Het ${deel} geeft: ${lijst(leden.map(kaal))}.`,
      sectie: 'bl13-a-carotis-externa',
    }
  }
  const x = kies(STAMMEN, rng)
  const p = ouder(x)
  eis(!!p)
  const leden = [...new Map(kinderen(x).map((c) => [kaal(c), c])).values()]
  const ledenNamen = new Set(leden.map(kaal))
  const zussen = kinderen(p!).filter((z) => z !== x && !GEEN_KANDIDAAT.has(z))
  const kandidaten = [...new Map([...zussen, ...zussen.flatMap(kinderen)].filter((c) => !ledenNamen.has(kaal(c)) && kaal(c) !== kaal(x) && !GEEN_KANDIDAAT.has(c) && !c.includes('-stam-')).map((c) => [kaal(c), c])).values()]
  eis(kandidaten.length >= 1)
  const vreemd = kies(kandidaten, rng)
  const gekozen = neem(leden, 3, rng)
  return {
    ...mc(kaal(vreemd), gekozen.map((c) => ({ tekst: kaal(c), fout: `De ${kaal(c)} is wel een tak van de ${kaal(x)}.` })), rng, 4, 4),
    vraag: `Welke arterie is GEEN tak van de ${kaal(x)}?`,
    uitleg: `De ${kaal(vreemd)} ontspringt uit de ${kaal(ouder(vreemd)!)}. De takken van de ${kaal(x)}: ${lijst(leden.map(kaal))}.`,
    sectie: knoop(leden[0]).sectie,
  }
}

function uitWelke(rng: Rng): Deel {
  const c = kies([...ALLE_KNOPEN.values()].filter((k) => k.soort === 'arterie' && !k.id.includes('-stam-')).map((k) => k.id), rng)
  const p = ouder(c)
  eis(!!p && knoop(p!).soort === 'arterie' && !GEEN_KANDIDAAT.has(p!) && !p!.includes('-stam-'))
  const g = ouder(p!)
  const fouten: { tekst: string; fout: string }[] = []
  const s = spiegel(c)
  if (s && ouder(s) && ouder(s) !== spiegel(p!) && ouder(s) !== p) {
    const sp = ouder(s)!
    const t = c === 'a-cc-s' || c === 'a-subcl-s' ? 'truncus brachiocephalicus' : naam(sp)
    fouten.push({ tekst: t, fout: `Dat is de oorsprong aan de andere kant: de ${naam(s)} ontspringt uit de ${naam(sp)}, de ${naam(c)} uit de ${naam(p!)}.` })
  }
  if (g && knoop(g).soort === 'arterie' && !g.includes('-stam-')) fouten.push({ tekst: naam(g), fout: `Niet rechtstreeks: de ${naam(c)} ontspringt uit de ${naam(p!)}, een tak van de ${naam(g)}.` })
  for (const z of schud(kinderen(g ?? '').filter((z) => z !== p && !z.includes('-stam-')), rng)) fouten.push({ tekst: naam(z), fout: `De ${naam(c)} is geen tak van de ${naam(z)}: ze ontspringt uit de ${naam(p!)}.` })
  for (const z of schud(kinderen(p!).filter((z) => z !== c), rng)) fouten.push({ tekst: naam(z), fout: `De ${naam(z)} is een zustertak: beide ontspringen uit de ${naam(p!)}.` })
  return {
    ...mc(naam(p!), fouten, rng, 4, 4),
    vraag: `Uit welke arterie ontspringt de ${naam(c)}?`,
    uitleg: `De ${naam(c)} is een tak van de ${naam(p!)}${g && knoop(g).soort === 'arterie' ? ` (die zelf uit de ${naam(g)} komt)` : ''}.`,
    sectie: knoop(c).sectie,
  }
}

const VEN_VRAAG = ['v-suprarenalis-s', 'v-suprarenalis-d', 'v-testicularis-s', 'v-testicularis-d', 'v-cephalica-s', 'v-saphena-magna-d', 'v-saphena-parva-d', 'v-mes-inf', 'v-gastrica-sin', 'v-hemiazygos', 'v-azygos', 'v-jug-int-d', 'v-cordis-magna', 'v-cordis-media', 'v-hepaticae', 'v-renalis-s', 'v-lumbalis-asc-d']
function waarUitmonden(rng: Rng): Deel {
  const x = kies(VEN_VRAAG, rng)
  const a = afvoer(x)
  eis(!!a)
  const pool: { tekst: string; fout: string }[] = []
  if (x === 'v-saphena-parva-d') pool.push({ tekst: naam('v-femoralis-d'), fout: 'Dat is de v. saphena magna (via de hiatus saphenus); de parva mondt uit in de v. poplitea.' })
  const s = spiegel(x)
  if (s && afvoer(s) && afvoer(s) !== a) pool.push({ tekst: naam(afvoer(s)!), fout: `Dat geldt voor de ${naam(s)}; de veneuze afvloei is hier niet symmetrisch.` })
  const aa = afvoer(a!)
  if (aa && aa !== 'h-ra') pool.push({ tekst: naam(aa), fout: `Niet rechtstreeks: de ${naam(x)} mondt uit in de ${naam(a!)}, die verder loopt naar de ${naam(aa)}.` })
  const buren = schud(zijtakken(aa ?? a!).filter((z) => z !== a && z !== x && knoop(z).gebied), rng)
  for (const z of buren) pool.push({ tekst: naam(z), fout: `De ${naam(z)} draineert zelf ${knoop(z).gebied}; de ${naam(x)} mondt uit in de ${naam(a!)}.` })
  if (x.startsWith('v-cordis')) pool.push({ tekst: 'rechter atrium (rechtstreeks)', fout: 'Alleen de vv. cordis anteriores (en minimae) monden rechtstreeks in het rechter atrium; de grote hartvenen gaan via de sinus coronarius.' })
  if (x === 'v-azygos') pool.push({ tekst: 'v. cava inferior', fout: 'De v. azygos stijgt op en loopt op T4 over de rechter bronchus naar de v. cava superior.' })
  return {
    ...mc(naam(a!), pool, rng, 4, 3),
    vraag: `In welke vene mondt de ${naam(x)} uit?`,
    uitleg: `De ${naam(x)} mondt uit in de ${naam(a!)}.${x === 'v-suprarenalis-s' || x === 'v-suprarenalis-d' ? ' Arterieel is de bijnier symmetrisch, veneus niet: rechts rechtstreeks in de v. cava inferior, links in de v. renalis sinistra.' : ''}${x === 'v-testicularis-s' ? ' Ze mondt loodrecht uit in de linker v. renalis: daarom komt een varicocèle vaker links voor.' : ''}`,
    sectie: knoop(x).sectie,
  }
}

function nietNaarPorta(rng: Rng): Deel {
  const portaal = [...allesStroomop('v-portae')].filter((x) => knoop(x).soort === 'vene')
  const niet = ['v-lumbales', 'v-renalis-s', 'v-suprarenalis-d', 'v-testicularis-s', 'v-hemiazygos', 'v-epigastrica-inf-d']
  const juist = kies(niet, rng)
  const fout = neem(portaal, 3, rng).map((v) => ({ tekst: naam(v), fout: `De ${naam(v)} hoort bij het portale systeem: ${stroompad(v, 'v-portae').map(naam).join(' → ')}.` }))
  return {
    ...mc(naam(juist), fout, rng, 4, 4),
    vraag: 'Van welke vene gaat het bloed NIET naar de v. portae?',
    uitleg: `De ${naam(juist)} draineert via ${stroompad(juist, 'h-ra').slice(1, -1).map(naam).join(' → ')} naar het rechter atrium, buiten de lever om. De v. portae verzamelt het bloed van maag-darmstelsel, pancreas en milt.`,
    sectie: 'bl13-v-portae-hepatis',
  }
}

const takken = generator('anat-takken', 'takken', 'Takken en uitmondingen', 'bl13-truncus-coeliacus', 'anatomie-route', (rng, m) => {
  const v = kies(m === 1 ? ['niet', 'uit', 'ven'] : ['niet', 'niet', 'uit', 'ven', 'porta'], rng)
  if (v === 'niet') return welkeNiet(rng)
  if (v === 'uit') return uitWelke(rng)
  if (v === 'ven') return waarUitmonden(rng)
  return nietNaarPorta(rng)
})

// ---------------------------------------------------------------------------------------------------------------
// Bevloeiing

const foutGebied = (a: string) => `De ${kaal(a)} bevloeit ${knoop(a).gebied}.`
const bevloeiing = generator('anat-bevloeiing', 'bevloeiing', 'Welke arterie bevloeit …?', 'bl13-truncus-coeliacus', 'anatomie-route', (rng, m) => {
  if (kans(m === 1 ? 0.15 : 0.3, rng)) {
    const n = kies(NIET_BEVLOEIING, rng)
    return {
      ...mc(kaal(n.niet.id), n.wel.map((w) => ({ tekst: kaal(w.id), fout: `De ${kaal(w.id)} bevloeit ${n.gebied} wel: ${w.via}.` })), rng, 4, 4),
      vraag: `Welke arterie geeft GEEN bloed aan ${n.gebied}?`,
      uitleg: n.niet.uitleg,
      sectie: n.sectie,
    }
  }
  const b = kies(BEVLOEIING, rng)
  const hoofd = { ...mc(kaal(b.juist), b.afleiders.map((a) => ({ tekst: kaal(a), fout: foutGebied(a) })), rng, 4, 3), vraag: b.vraag ?? `Welke arterie bevloeit ${b.gebied}?`, uitleg: `${Hfd(kaal(b.juist))} bevloeit ${b.gebied}. ${b.uitleg ?? ''}`.trim(), sectie: knoop(b.juist).sectie }
  const p = ouder(b.juist)
  if (m === 3 && p && !p.includes('-stam-') && knoop(p).soort === 'arterie') {
    const g = ouder(p)
    const zussen = g ? kinderen(g).filter((z) => z !== p && !GEEN_KANDIDAAT.has(z) && !z.includes('-stam-')) : []
    const fouten = [
      ...(g && !GEEN_KANDIDAAT.has(g) && !g.includes('-stam-') ? [{ tekst: kaal(g), fout: `Niet rechtstreeks: de ${kaal(b.juist)} komt uit de ${kaal(p)}, een tak van de ${kaal(g)}.` }] : []),
      ...schud(zussen, rng).map((z) => ({ tekst: kaal(z), fout: `De ${kaal(b.juist)} is geen tak van de ${kaal(z)}, maar van de ${kaal(p)}.` })),
    ]
    eis(fouten.length >= 2)
    return {
      ...mc(kaal(p), fouten, rng, 4, 3),
      vraag: `Uit welke arterie ontspringt die arterie?`,
      uitleg: `De ${kaal(b.juist)} ontspringt uit de ${kaal(p)}.${b.juist === 'a-gastricae-breves' ? ' Klassieker: de aa. gastricae breves komen van de a. lienalis.' : ''}`,
      sectie: knoop(p).sectie,
      stappen: [stap(hoofd, hoofd.vraag, hoofd.uitleg)],
    }
  }
  return hoofd
})

// ---------------------------------------------------------------------------------------------------------------
// Collateralen

const collateralen = generator('anat-collateralen', 'collateralen', 'Collateralen en anastomosen', SEC_COLL, 'anatomie-route', (rng, m) => {
  const v = kies(m === 1 ? ['vci-niet', 'vci-wel', 'porta-beeld', 'anast'] : ['vci-niet', 'vci-wel', 'porta-beeld', 'porta-wel', 'anast', 'volgorde'], rng)
  if (v === 'vci-niet') {
    const j = kies(CAVO_NIET, rng)
    return {
      ...mc(j.vene, neem(CAVO_BIJ, 3, rng).map((b) => ({ tekst: b.vene, fout: `Draagt wel bij: de ${b.vene} ${b.rol}.` })), rng, 4, 4),
      vraag: 'De v. cava inferior is afgesloten. Welke vene draagt NIET bij aan de omleiding naar de v. cava superior?',
      uitleg: `De ${j.vene} is ${j.waarom}. De cavo-cavale wegen lopen via ${lijst(CAVOCAVAAL.map((c) => c.naam))}.`,
      sectie: SEC_COLL,
    }
  }
  if (v === 'vci-wel') {
    const j = kies(CAVO_BIJ, rng)
    return {
      ...mc(j.vene, neem(CAVO_NIET, 3, rng).map((b) => ({ tekst: b.vene, fout: `Draagt niet bij: de ${b.vene} is ${b.waarom}.` })), rng, 4, 4),
      vraag: 'De v. cava inferior is afgesloten. Welke vene helpt het bloed van het onderlichaam naar de v. cava superior te brengen?',
      uitleg: `De ${j.vene} ${j.rol}. Wegen: ${CAVOCAVAAL.map((c) => `${c.naam} (${c.pad.join(' → ')})`).join('; ')}.`,
      sectie: j.vene.includes('azygos') || j.vene.includes('lumbalis') ? 'bl13-het-azygossysteem' : SEC_COLL,
    }
  }
  if (v === 'porta-beeld') {
    const j = kies(PORTOCAVAAL, rng)
    const fouten = [
      ...PORTOCAVAAL.filter((p) => p !== j).map((p) => ({ tekst: p.klinisch, fout: `Dat is de shunt in ${p.plaats} (${p.porta} → ${p.cava}).` })),
      { tekst: 'spataders van de v. saphena magna', fout: 'Spataders van de v. saphena magna horen bij het oppervlakkige beennet, niet bij een portocavale shunt.' },
    ]
    return {
      ...mc(j.klinisch, fouten, rng, 4, 4),
      vraag: `Bij levercirrose is de v. portae afgesloten. De portocavale verbinding in ${j.plaats} (${j.porta} → ${j.cava}) zet open. Welk klinisch beeld hoort daarbij?`,
      uitleg: `In ${j.plaats} verbinden ${j.porta} (porta) en ${j.cava} (cava): ${j.klinisch}.`,
      sectie: SEC_COLL,
    }
  }
  if (v === 'porta-wel') {
    const j = kies(PORTOCAVAAL, rng)
    const kiesUit = kies([j.porta, j.cava], rng)
    return {
      ...mc(kiesUit, neem(PORTO_NIET, 3, rng).map((p) => ({ tekst: p.vene, fout: `De ${p.vene} doet niet mee: ${p.waarom}.` })), rng, 4, 4),
      vraag: 'De v. portae is afgesloten. Welke van deze venen maakt deel uit van een portocavale omleiding?',
      uitleg: `${Hfd(kiesUit)} hoort bij de shunt in ${j.plaats} (${j.porta} → ${j.cava}; ${j.klinisch}).`,
      sectie: SEC_COLL,
    }
  }
  if (v === 'anast') {
    const j = kies(ANASTOMOSEN, rng)
    return {
      ...mc(j.verbinding, ANASTOMOSEN.filter((a) => a !== j).map((a) => ({ tekst: a.verbinding, fout: `Die anastomose verbindt ${a.tussen}.` })), rng, 4, 4),
      vraag: `Welke anastomose verbindt ${j.tussen}?`,
      uitleg: `${Hfd(j.verbinding)}: verbindt ${j.tussen}.`,
      sectie: j.sectie,
    }
  }
  const weg = kies(CAVOCAVAAL.filter((c) => c.pad.length >= 3), rng)
  let items = schud(weg.pad, rng)
  for (let i = 0; i < 5 && items.every((x, k) => x === weg.pad[k]); i++) items = schud(weg.pad, rng)
  eis(!items.every((x, k) => x === weg.pad[k]))
  return {
    vorm: 'volgorde',
    items: items.map((t) => ({ id: `s${weg.pad.indexOf(t)}`, tekst: t })),
    juist: weg.pad.map((_, i) => `s${i}`),
    vraag: `De v. cava inferior is afgesloten. Zet de omleiding via ${weg.naam} in de volgorde waarin het bloed ze doorloopt.`,
    uitleg: `Via ${weg.naam}: ${weg.pad.join(' → ')}.`,
    sectie: weg.naam === 'het azygossysteem' ? 'bl13-het-azygossysteem' : SEC_COLL,
  }
})

// ---------------------------------------------------------------------------------------------------------------
// Coronairen

const DOM_NAAM: Record<Dominantie, string> = { rechts: 'rechtsdominant', links: 'linksdominant' }
function pdStap(d: Dominantie, rng: Rng, vraag: string): Stap {
  const juist = pdBron(d)
  const fouten = (['rca', 'cx', 'lad', 'lca'] as ArterieId[]).filter((a) => a !== juist).map((a) => ({ tekst: ARTERIE[a], fout: ARTERIE_FOUT[a] }))
  return stap(mc(ARTERIE[juist], fouten, rng, 4, 4), vraag, `Bij een ${DOM_NAAM[d]} hart levert de ${ARTERIE[juist]} de r. interventricularis posterior (PD): dominantie wordt bepaald door wie de PD levert.`)
}
function papStap(d: Dominantie, rng: Rng): Stap {
  return stap(mc(PAPILLAIR.posterior, [
    { tekst: PAPILLAIR.anterior, fout: 'De m. papillaris anterior (anterolateraal) heeft een dubbele bloedvoorziening: LAD (diagonaaltakken) en circumflex.' },
    { tekst: PAPILLAIR.septalis, fout: 'De m. papillaris septalis hoort bij de tricuspidalisklep in de rechter ventrikel.' },
  ], rng, 3, 3), 'Welke papillairspier van de mitralisklep hangt meestal alleen van die arterie af (en is dus het kwetsbaarst)?',
  `De m. papillaris posterior (posteromediaal) ligt op de onderwand, in het gebied van de PD: ze hangt af van de ${ARTERIE[pdBron(d)]} en heeft meestal maar één bloedvoorziening.`)
}
function veneStap(rng: Rng, arterie: 'pd' | 'lad' | 'rca' = 'pd'): Stap {
  const juist = MEEGAANDE_VENE[arterie]!
  const fouten = (['magna', 'media', 'parva', 'sinus'] as VeneId[]).filter((v) => v !== juist).map((v) => ({ tekst: VENE[v], fout: VENE_FOUT[v] }))
  return stap(mc(VENE[juist], fouten, rng, 4, 4), `Welke vene loopt samen met de ${ARTERIE[arterie]}?`, `${VENE_FOUT[juist]}${arterie === 'pd' ? ' Dat geldt ongeacht de dominantie: de vene ligt altijd in die sulcus.' : ''}`)
}
function alsDeel(s: Stap, sectie: string, stappen: Stap[]): Deel {
  const { punten: _p, ...rest } = s
  void _p
  return { ...rest, sectie, stappen: stappen.length ? stappen : undefined }
}
const coronairen = generator('anat-coronairen', 'coronairen', 'Coronairen als redeneerketting', SEC_COR, 'redeneren', (rng, m) => {
  const d: Dominantie = kans(0.5, rng) ? 'rechts' : 'links'
  const v = kies(m === 1 ? ['keten', 'vene'] : ['keten', 'gevolg'], rng)
  if (v === 'vene') {
    const a = kies(['pd', 'lad', 'rca'] as const, rng)
    return alsDeel(veneStap(rng, a), SEC_COR_VEN, [])
  }
  if (v === 'keten') {
    const s1 = pdStap(d, rng, `Het hart is ${DOM_NAAM[d]}. Welke arterie levert de r. interventricularis posterior (PD)?`)
    if (m === 1) return alsDeel(s1, SEC_COR, [])
    const s2 = papStap(d, rng)
    if (m === 2) return alsDeel(s2, SEC_COR, [s1])
    return alsDeel(veneStap(rng), SEC_COR_VEN, [s1, s2])
  }
  const s1 = pdStap(d, rng, `Een patiënt met een ${DOM_NAAM[d]} hart heeft een infarct van de onderwand: er gaat geen bloed meer naar de r. interventricularis posterior. Waar zit de afsluiting?`)
  const s2 = papStap(d, rng)
  const slot = stap(mc('een lek (insufficiëntie) tijdens de systole', [
    { tekst: 'een vernauwing (stenose) tijdens de diastole', fout: 'Een papillairspier houdt de klep dicht in de systole; uitval geeft een lek, geen vernauwing.' },
    { tekst: 'een lek tijdens de diastole', fout: 'In de diastole staat de mitralisklep open; de chordae beletten dat ze doorslaat in de systole.' },
    { tekst: 'een lek van de aortaklep', fout: 'De aortaklep heeft geen papillairspieren of chordae.' },
  ], rng, 4, 4), 'Wat is het gevolg voor de mitralisklep als die papillairspier uitvalt (bv. ischemische ruptuur)?',
  'De goede sluiting van een AV-klep vraagt annulus, klepbladen, chordae, papillairspieren en ventrikelwand. Valt een papillairspier uit, dan sluit de klep niet goed in de systole: een mitralisinsufficiëntie.')
  return alsDeel(slot, 'bl12-de-ventrikels-en-hun-kleppen', m === 2 ? [s1] : [s1, s2])
})

const DOMINANTIE_OPTIES = ['rechtsdominant', 'linksdominant', 'gebalanceerd']
const dominantie = generator('anat-dominantie', 'dominantie', 'Dominantie en oorsprong van de coronairen', SEC_COR, 'feit', (rng, m) => {
  const v = kies(m === 1 ? ['bepaalt', 'meest', 'gebalanceerd', 'sinus'] : ['bepaalt', 'meest', 'gebalanceerd', 'sinus', 'figuur', 'figuur'], rng)
  if (v === 'figuur') {
    const d: Dominantie = kans(0.5, rng) ? 'rechts' : 'links'
    const fig = d === 'rechts' ? 'rechtsdominant' : 'linksdominant'
    return {
      ...mcVast(DOMINANTIE_OPTIES, DOM_NAAM[d], {
        rechtsdominant: 'Kijk waar de r. interventricularis posterior vandaan komt: hier is dat niet de rechter coronair.',
        linksdominant: 'Kijk waar de r. interventricularis posterior vandaan komt: hier is dat niet de circumflex.',
        gebalanceerd: 'Bij een gebalanceerd systeem leveren RCA en circumflex elk een deel van de PD; hier komt de PD uit één arterie.',
      }),
      vraag: 'Volg de r. interventricularis posterior op de figuur (de labels zijn afgedekt). Is dit coronair systeem rechts- of linksdominant?',
      uitleg: d === 'rechts' ? 'De PD draait als zijtak van de rechter coronair rond de margo acutus naar de achterzijde: rechtsdominant (het meest frequent).' : 'De PD is een voortzetting van de r. circumflexus van de linker coronair: linksdominant.',
      sectie: SEC_COR,
      beeld: { soort: 'figuur', fig, vraag: null, modus: 'mc' },
    }
  }
  if (v === 'bepaalt') {
    return {
      ...mc('welke arterie de r. interventricularis posterior (PD) levert', [
        { tekst: 'welke coronair de grootste diameter heeft', fout: 'Dominantie gaat niet over de grootte, maar over wie de PD levert.' },
        { tekst: 'welke coronair de r. interventricularis anterior levert', fout: 'De LAD komt altijd uit de linker coronair; dat bepaalt de dominantie niet.' },
        { tekst: 'uit welke sinus aortae de linker coronair ontspringt', fout: 'De linker coronair ontspringt altijd in de linker sinus aortae.' },
      ], rng, 4, 4),
      vraag: 'Wat bepaalt of een coronair systeem rechts- of linksdominant is?',
      uitleg: 'De dominantie wordt bepaald door welke arterie de r. interventricularis posterior levert: de rechter coronair (rechtsdominant, het meest frequent) of de r. circumflexus van de linker (linksdominant).',
      sectie: SEC_COR,
    }
  }
  if (v === 'meest') {
    return {
      ...mcVast(DOMINANTIE_OPTIES, 'rechtsdominant', {
        linksdominant: 'Linksdominant (PD uit de circumflex) komt minder vaak voor.',
        gebalanceerd: 'Een gebalanceerd systeem (elk een deel van de PD) is niet het meest frequent.',
      }),
      vraag: 'Welk coronair systeem komt het meest voor?',
      uitleg: 'Rechtsdominant, met de PD uit de rechter coronair, is het meest frequent.',
      sectie: SEC_COR,
    }
  }
  if (v === 'gebalanceerd') {
    return {
      ...mcVast(DOMINANTIE_OPTIES, 'gebalanceerd', {
        rechtsdominant: 'Rechtsdominant: de PD komt helemaal uit de rechter coronair.',
        linksdominant: 'Linksdominant: de PD komt helemaal uit de circumflex.',
      }),
      vraag: 'De rechter coronair en de r. circumflexus leveren elk een deel van de r. interventricularis posterior. Hoe noemt men dat?',
      uitleg: 'Levert elk een deel, dan spreekt men van een gebalanceerd systeem (werkzitting).',
      sectie: SEC_COR,
    }
  }
  const rechts = kans(0.5, rng)
  const opties = rechts
    ? [
        { tekst: 'de linker sinus aortae', fout: 'Daar ontspringt de linker coronair (die sinus ligt posterieur).' },
        { tekst: 'de posterior (niet-coronaire) sinus', fout: 'De posterior cusp van de aortaklep is de niet-coronaire: er ontspringt geen coronair.' },
        { tekst: 'de truncus pulmonalis', fout: 'De kransslagaders behoren tot de systeemcirculatie en ontspringen uit de aorta.' },
      ]
    : [
        { tekst: 'de rechter sinus aortae', fout: 'Daar ontspringt de rechter coronair (die sinus ligt vooraan).' },
        { tekst: 'de posterior (niet-coronaire) sinus', fout: 'De posterior cusp van de aortaklep is de niet-coronaire: er ontspringt geen coronair.' },
        { tekst: 'de truncus pulmonalis', fout: 'De kransslagaders behoren tot de systeemcirculatie en ontspringen uit de aorta.' },
      ]
  return {
    ...mc(rechts ? 'de rechter sinus aortae' : 'de linker sinus aortae', opties, rng, 4, 4),
    vraag: `Waar ontspringt de ${rechts ? 'a. coronaria dextra' : 'a. coronaria sinistra'}?`,
    uitleg: rechts ? `De rechter coronair ontspringt net boven de aortaklep in de rechter sinus aortae (die door de torsie vooraan ligt). Ze bevloeit ${BEVLOEIT.rca}.` : `De linker coronair ontspringt in de linker sinus aortae (posterieur) en loopt dorsaal van de truncus pulmonalis naar links. Ze bevloeit ${BEVLOEIT.lca}.`,
    sectie: SEC_COR,
  }
})

// ---------------------------------------------------------------------------------------------------------------
// Kleppen, kamers, atria, fibreus skelet

const kleppen = generator('anat-kleppen', 'kleppen', 'Klepbladen per klep', SEC.ventrikels, 'feit', (rng, m) => {
  const v = kies(m === 1 ? ['niet', 'niet', 'welke'] : ['niet', 'welke', 'cuspis', 'mitraal'], rng)
  if (v === 'niet') {
    const k = kans(0.5, rng) ? 'pulmonalis' : kies(KLEP_IDS, rng)
    const klep = KLEPPEN[k]
    const vreemd = k === 'pulmonalis' ? 'posterior' : kies(ALLE_BLADEN.filter((b) => !klep.bladen.includes(b)), rng)
    return {
      ...mc(vreemd, klep.bladen.map((b) => ({ tekst: b, fout: `De ${klep.naam} heeft wel een klepblad ${b}.` })), rng, 4, 3),
      vraag: `Welk klepblad heeft de ${klep.naam} NIET?`,
      uitleg: `De ${klep.naam} heeft: ${lijst(klep.bladen)}.${k === 'pulmonalis' ? ' Klassieker: de pulmonalisklep ligt het meest vooraan en heeft een anterior blad; de aortaklep erachter heeft een posterior blad.' : ''}`,
      sectie: klep.sectie,
    }
  }
  if (v === 'welke') {
    const k = kies(KLEP_IDS, rng)
    return {
      ...mc(KLEPPEN[k].naam, KLEP_IDS.filter((x) => x !== k).map((x) => ({ tekst: KLEPPEN[x].naam, fout: `De ${KLEPPEN[x].naam} heeft: ${lijst(KLEPPEN[x].bladen)}.` })), rng, 4, 4),
      vraag: `Welke klep heeft precies deze klepbladen: ${lijst(KLEPPEN[k].bladen)}?`,
      uitleg: `De ${KLEPPEN[k].naam} (${KLEPPEN[k].soort}, ${KLEPPEN[k].kant}) heeft ${lijst(KLEPPEN[k].bladen)}.`,
      sectie: KLEPPEN[k].sectie,
    }
  }
  if (v === 'cuspis') {
    const c = kies(AORTA_CUSPIS, rng)
    const fouten = [
      ...AORTA_CUSPIS.filter((x) => x !== c).map((x) => ({ tekst: `valvula ${x.blad}`, fout: `Boven de valvula ${x.blad} (${x.klinisch}) ligt ${x.ostium}.` })),
      { tekst: 'valvula anterior', fout: 'De aortaklep heeft geen anterior valvula; die heeft de pulmonalisklep.' },
    ]
    return {
      ...mc(`valvula ${c.blad}`, fouten, rng, 4, 4),
      vraag: `Op een foto van een opengeklapte aortaklep zie je boven één cuspis ${c.ostium}. Welke cuspis is dat?`,
      uitleg: 'Herken de cuspis aan de coronaire ostia: met de linker coronair is de sinistra, met de rechter de dextra, zonder ostium de posterior (niet-coronaire cusp).',
      sectie: SEC.lv,
    }
  }
  return {
    ...mc('een klepblad van de aortaklep', [
      { tekst: 'de chordae tendineae', fout: 'De chordae beletten dat de mitralisklep in de systole doorslaat: ze horen bij het mitraliscomplex.' },
      { tekst: 'de papillairspieren van de linker ventrikel', fout: 'De papillairspieren trekken via de chordae aan de klepbladen: ze horen bij het mitraliscomplex.' },
      { tekst: 'de annulus van de mitralisklep', fout: 'De annulus hoort bij het mitraliscomplex.' },
      { tekst: 'de wand van de linker ventrikel', fout: 'Ook de ventrikelwand speelt mee in de sluiting van een AV-klep.' },
    ], rng, 4, 4),
    vraag: 'Wat heeft NIETS te maken met de normale functie van de mitralisklep?',
    uitleg: 'Een AV-klep is meer dan het klepblad: annulus, klepbladen, chordae tendineae, papillairspieren en ventrikelwand werken samen. Een aortaklepblad hoort daar niet bij.',
    sectie: SEC.ventrikels,
  }
})

const kamers = generator('anat-kamers', 'kamers', 'Rechter tegenover linker ventrikel', SEC.ventrikels, 'feit', (rng, m) => {
  const v = kies(m === 1 ? ['kenmerk', 'kant'] : ['kenmerk', 'kant', 'stelling'], rng)
  const r = kies(KAMER_RIJEN, rng)
  const links = kans(0.5, rng)
  const zij = links ? 'linker ventrikel' : 'rechter ventrikel'
  const ander = links ? 'rechter ventrikel' : 'linker ventrikel'
  if (v === 'kenmerk') {
    const andere = neem(KAMER_RIJEN.filter((x) => x !== r), 3, rng)
    return {
      ...mc(links ? r.lv : r.rv, andere.map((x) => ({ tekst: links ? x.rv : x.lv, fout: `Dat is de ${ander}.` })), rng, 4, 4),
      vraag: `Welk kenmerk hoort bij de ${zij}?`,
      uitleg: `De ${zij}: ${links ? r.lv : r.rv}. De ${ander}: ${links ? r.rv : r.lv}.`,
      sectie: links ? SEC.lv : SEC.rv,
    }
  }
  if (v === 'kant') {
    return {
      ...mcVast(['rechter ventrikel', 'linker ventrikel'], zij, { [ander]: `De ${ander} heeft ${links ? r.rv : r.lv}.` }),
      vraag: `Welke ventrikel heeft ${links ? r.lv : r.rv}?`,
      uitleg: `${Hfd(r.kenmerk)}: rechts ${r.rv}, links ${r.lv}.`,
      sectie: links ? SEC.lv : SEC.rv,
    }
  }
  const juist = `${Hfd(zij)}, ${r.kenmerk}: ${links ? r.rv : r.lv}.`
  const waar = neem(KAMER_RIJEN.filter((x) => x !== r), 3, rng).map((x) => {
    const l = kans(0.5, rng)
    return { tekst: `${l ? 'Linker' : 'Rechter'} ventrikel, ${x.kenmerk}: ${l ? x.lv : x.rv}.`, fout: 'Deze stelling klopt.' }
  })
  return {
    ...mc(juist, waar, rng, 4, 4),
    vraag: 'Welke stelling is FOUT?',
    uitleg: `Fout: bij de ${zij} is het (${r.kenmerk}) ${links ? r.lv : r.rv}; ${links ? r.rv : r.lv} hoort bij de ${ander}.${r.kenmerk === 'bundeltak' ? ' Rechts is de bundeltak rond, links bandvormig.' : ''}`,
    sectie: SEC.ventrikels,
  }
})

const atria = generator('anat-atria', 'atria', 'Wat zit in welk atrium?', SEC.atria, 'feit', (rng, m) => {
  const v = kies(m === 1 ? ['waar', 'niet'] : ['waar', 'niet', 'buiten'], rng)
  if (v === 'niet') {
    const j = kies(STRUCTUREN.filter((s) => s.plaats === 'RV' || s.plaats === 'LV'), rng)
    const at = neem(STRUCTUREN.filter((s) => s.plaats === 'RA' || s.plaats === 'LA'), 3, rng)
    return {
      ...mc(j.naam, at.map((s) => ({ tekst: s.naam, fout: `Ligt wel in een atrium: ${s.naam} hoort bij het ${PLAATS_NAAM[s.plaats]}.` })), rng, 4, 4),
      vraag: 'Welke structuur zit NIET in een atrium?',
      uitleg: `${Hfd(j.naam)} ligt in de ${PLAATS_NAAM[j.plaats]}.${j.naam === 'crista supraventricularis' ? ' Klassieker: de crista supraventricularis is een spierkam in de rechter ventrikel.' : ''}`,
      sectie: j.sectie,
    }
  }
  if (v === 'buiten') {
    return {
      ...mc(BUITEN.naam, BINNEN.map((b) => ({ tekst: b.naam, fout: `De ${b.naam} ${b.waar}.` })), rng, 4, 4),
      vraag: 'Welke structuur zie je aan de buitenkant van het hart, bijvoorbeeld bij een bypassoperatie?',
      uitleg: BUITEN.waarom,
      sectie: SEC.corVen,
    }
  }
  const s = kies(STRUCTUREN, rng)
  const lijstP = ['rechter atrium', 'linker atrium', 'rechter ventrikel', 'linker ventrikel']
  return {
    ...mcVast(lijstP, PLAATS_NAAM[s.plaats], Object.fromEntries(lijstP.map((p) => [p, `${Hfd(s.naam)} ligt niet in ${p.endsWith('atrium') ? 'het' : 'de'} ${p}, maar in ${s.plaats.endsWith('A') ? 'het' : 'de'} ${PLAATS_NAAM[s.plaats]}.`]))),
    vraag: `In welke hartholte ligt deze structuur: ${s.naam}?`,
    uitleg: `${Hfd(s.naam)}: ${s.plaats.endsWith('A') ? 'het' : 'de'} ${PLAATS_NAAM[s.plaats]}.`,
    sectie: s.sectie,
  }
})

const fibreus = generator('anat-fibreus-skelet', 'fibreus-skelet', 'Het fibreus skelet', SEC.skelet, 'feit', (rng, m) => {
  const v = kies(m === 1 ? ['niet', 'functie'] : ['niet', 'functie', 'trigonum', 'his'], rng)
  if (v === 'niet') {
    const j = kans(0.6, rng) ? SKELET_NIET[0] : kies(SKELET_NIET, rng)
    return {
      ...mc(j.naam, neem(SKELET_WEL, 3, rng).map((w) => ({ tekst: w, fout: 'Hoort wel bij het fibreus skelet.' })), rng, 4, 4),
      vraag: 'Wat maakt GEEN deel uit van het fibreus skelet?',
      uitleg: `De ${j.naam} is ${j.waarom}. Het fibreus skelet is dens bindweefsel: de annuli van aorta-, mitralis- en tricuspidalisklep, de subaortic curtain, de twee trigona, de pars membranacea en het conusligament.`,
      sectie: SEC.skelet,
    }
  }
  if (v === 'functie') {
    const j = kies(GEEN_SKELET_FUNCTIES, rng)
    return {
      ...mc(j.tekst, neem(SKELET_FUNCTIES, 3, rng).map((f) => ({ tekst: f, fout: 'Dat is wel een functie van het fibreus skelet.' })), rng, 4, 4),
      vraag: 'Welke is GEEN functie van het fibreus skelet?',
      uitleg: `${j.waarom} De vier functies: ${lijst(SKELET_FUNCTIES)}.`,
      sectie: SEC.skelet,
    }
  }
  if (v === 'trigonum') {
    return {
      ...mc('het trigonum fibrosum dextrum', [
        { tekst: 'het trigonum fibrosum sinistrum', fout: 'Het trigonum fibrosum sinistrum ligt aan het andere (linker) uiteinde van de aorto-mitrale verbinding.' },
        { tekst: 'het conusligament', fout: 'Het conusligament verbindt de pulmonalisannulus met de aortaklepannulus.' },
        { tekst: 'de crista supraventricularis', fout: 'De crista supraventricularis is een spierkam in de rechter ventrikel, geen deel van het fibreus skelet.' },
      ], rng, 4, 4),
      vraag: 'Welke structuur ligt tussen de aorto-mitrale continuïteit en de pars membranacea?',
      uitleg: 'Het trigonum fibrosum dextrum: daar is de tricuspidalisannulus verbonden met de aorta- en mitralisannulus.',
      sectie: SEC.skelet,
    }
  }
  return {
    ...mc('in het membraneus septum, tussen de mitralis- en de tricuspidalisannulus', [
      { tekst: 'in het trigonum fibrosum sinistrum', fout: 'De bundel van His gaat door het membraneus septum, aan de rechterkant van de aorto-mitrale verbinding.' },
      { tekst: 'tussen de pulmonalis- en de aortaklepannulus (conusligament)', fout: 'Het conusligament is een wazige verbinding van de pulmonalisannulus; de geleiding loopt er niet door.' },
      { tekst: 'door de crista supraventricularis', fout: 'De crista is een spierkam in de rechter ventrikel; de rechterbundeltak loopt via de trabecula septomarginalis.' },
    ], rng, 4, 4),
    vraag: 'Waar doorboort de bundel van His het fibreus skelet?',
    uitleg: 'De bundel van His doorboort het fibreus skelet tussen de mitralis- en tricuspidalisannulus, in het membraneus septum. Het fibreus skelet isoleert atria en ventrikels elektrisch; His is de enige doorgang.',
    sectie: SEC.skelet,
  }
})

// ---------------------------------------------------------------------------------------------------------------
// Figuren met afdekvlakken

const figuur = generator('anat-figuur', 'hartfiguur', 'Figuur: wat zit onder het vlak?', 'bl12-de-coronaire-circulatie', 'feit', (rng, m) => {
  const sleutel = kies(Object.keys(FIGUREN), rng)
  const f = FIGUREN[sleutel]
  const vlakken = vraagbaar(f)
  const v = kies(vlakken, rng)
  const klik = m === 3 || (m === 2 && kans(0.5, rng))
  if (klik) {
    return {
      vorm: 'aanklik',
      doelen: vlakken.map((x) => (x.id === v.id ? { id: x.id, label: x.label! } : { id: x.id, label: x.label!, fout: `Dit vlak is de ${x.label}: die ${x.waar}.` })),
      juist: v.id,
      vraag: `${f.titel}. Tik op het afgedekte vlak bij de ${v.label}.`,
      uitleg: `De ${v.label} ${v.waar}.`,
      sectie: f.sectie,
      beeld: { soort: 'figuur', fig: sleutel, vraag: null, modus: 'klik' },
    }
  }
  const andere = neem(vlakken.filter((x) => x.id !== v.id && x.label !== v.label), 3, rng)
  return {
    ...mc(v.label!, andere.map((x) => ({ tekst: x.label!, fout: `De ${x.label} ${x.waar}.` })), rng, 4, 4),
    vraag: `${f.titel}. Wat staat er onder het gemarkeerde vlak?`,
    uitleg: `Het gemarkeerde vlak is de ${v.label}: die ${v.waar}.`,
    sectie: f.sectie,
    beeld: { soort: 'figuur', fig: sleutel, vraag: v.id, modus: 'mc' },
  }
})

// ---------------------------------------------------------------------------------------------------------------
// Histologie en lymfe

const CAP_LIJST = CAP_TYPES.map((t) => CAP_NAAM[t])
const capFout = (t: CapType) => {
  const vb = CAP_ORGANEN.filter((o) => o.type === t).map((o) => o.orgaan)
  return `Dat type (${CAP_NAAM[t]}) vind je in ${lijst(vb)}.`
}
const capillairen = generator('anat-capillairen', 'capillairen', 'Types capillairen', SEC_H.capTypes, 'feit', (rng, m) => {
  const v = kies(m === 1 ? ['orgaan', 'orgaan', 'hersenen'] : ['orgaan', 'hersenen', 'kenmerk', 'type'], rng)
  if (v === 'orgaan') {
    const o = kies(CAP_ORGANEN, rng)
    return {
      ...mcVast(CAP_LIJST, CAP_NAAM[o.type], Object.fromEntries(CAP_TYPES.map((t) => [CAP_NAAM[t], capFout(t)]))),
      vraag: `Welk type capillairen heeft ${o.orgaan}?`,
      uitleg: `${Hfd(o.orgaan)}: ${CAP_NAAM[o.type]}${o.extra ? `, ${o.extra}` : ''}.`,
      sectie: SEC_H.capTypes,
    }
  }
  if (v === 'hersenen') {
    return {
      ...mc(HERSENEN_JUIST, HERSENEN_FOUT.map((f) => ({ tekst: f.tekst, fout: f.waarom })), rng, 4, 4),
      vraag: 'Welk kenmerk hebben de capillairen van de hersenen?',
      uitleg: 'De hersenen hebben continue capillairen met veel tight junctions (fasciae occludentes): de basis van de bloed-hersenbarrière. Een klassieker.',
      sectie: SEC_H.capTypes,
    }
  }
  if (v === 'kenmerk') {
    const r = kies(CAP_KENMERKEN, rng)
    const t = kies(CAP_TYPES, rng)
    return {
      ...mcVast(CAP_LIJST, CAP_NAAM[t], Object.fromEntries(CAP_TYPES.map((x) => [CAP_NAAM[x], `Een ${CAP_NAAM[x]} capillair heeft ${r.waarden[x]}.`]))),
      vraag: `Een capillair heeft ${r.waarden[t]}. Welk type is het?`,
      uitleg: `${Hfd(r.kenmerk)}: continu ${r.waarden.continu}; gefenestreerd ${r.waarden.gefenestreerd}; sinusoïdaal ${r.waarden.sinusoidaal}.`,
      sectie: SEC_H.capTypes,
    }
  }
  const t = kies(CAP_TYPES, rng)
  const r = kies(CAP_KENMERKEN, rng)
  const fouten = CAP_KENMERKEN.filter((x) => x !== r).flatMap((x) => CAP_TYPES.filter((y) => y !== t).map((y) => ({ tekst: x.waarden[y], fout: `Dat hoort bij een ${CAP_NAAM[y]} capillair.` })))
  return {
    ...mc(r.waarden[t], schud(fouten, rng), rng, 4, 4),
    vraag: `Welk kenmerk hoort bij een ${CAP_NAAM[t]} capillair?`,
    uitleg: `Een ${CAP_NAAM[t]} capillair: ${CAP_KENMERKEN.map((x) => x.waarden[t]).join('; ')}.`,
    sectie: SEC_H.capTypes,
  }
})

const LAGEN: Laag[] = ['intima', 'media', 'adventitia']
const wandlagen = generator('anat-wandlagen', 'wandlagen', 'Wandlagen, arteries, venen en lymfevaten', SEC_H.lagen, 'feit', (rng, m) => {
  const v = kies(m === 1 ? ['laag', 'laag', 'type'] : ['laag', 'coupe', 'type', 'lymfe', 'ava'], rng)
  if (v === 'laag') {
    const x = kies(LAAG_INHOUD, rng)
    return {
      ...mcVast(LAGEN.map((l) => LAAG_NAAM[l]), LAAG_NAAM[x.laag], Object.fromEntries(LAGEN.map((l) => [LAAG_NAAM[l], `De ${LAAG_NAAM[l]} bevat ${lijst(LAAG_INHOUD.filter((y) => y.laag === l).map((y) => y.wat))}.`]))),
      vraag: `In welke laag van de vaatwand ligt ${x.wat}?`,
      uitleg: `${Hfd(x.wat)}: ${LAAG_NAAM[x.laag]}. De lamina elastica interna scheidt (bij arteries) intima en media; de lamina elastica externa ligt tussen media en adventitia.`,
      sectie: SEC_H.lagen,
    }
  }
  if (v === 'coupe') {
    const vene = kans(0.5, rng)
    const r = kies(COUPE, rng)
    const andere = neem(COUPE.filter((x) => x !== r), 3, rng)
    return {
      ...mc(vene ? r.vene : r.arterie, andere.map((x) => ({ tekst: vene ? x.arterie : x.vene, fout: `Dat wijst op een ${vene ? 'arterie' : 'vene'}.` })), rng, 4, 4),
      vraag: `Je bekijkt een coupe met een arterie en een vene van vergelijkbare grootte. Welk kenmerk wijst op de ${vene ? 'vene' : 'arterie'}?`,
      uitleg: `${Hfd(r.kenmerk)}: arterie ${r.arterie}, vene ${r.vene}.`,
      sectie: SEC_H.coupe,
    }
  }
  if (v === 'type') {
    const x = kies(ARTERIE_TYPES, rng)
    const types = ['elastisch', 'musculeus', 'arteriool'] as const
    return {
      ...mcVast(types.map((t) => ARTERIE_TYPE_NAAM[t]), ARTERIE_TYPE_NAAM[x.type], Object.fromEntries(types.map((t) => [ARTERIE_TYPE_NAAM[t], `Een ${ARTERIE_TYPE_NAAM[t]}: ${lijst(ARTERIE_TYPES.filter((y) => y.type === t).map((y) => y.kenmerk))}.`]))),
      vraag: `Welk type arterie past bij: ${x.kenmerk}?`,
      uitleg: `${Hfd(x.kenmerk)}: ${ARTERIE_TYPE_NAAM[x.type]}.`,
      sectie: SEC_H.arteries,
    }
  }
  if (v === 'lymfe') {
    const j = kies(LYMFE_NIET, rng)
    return {
      ...mc(j.tekst, neem(LYMFE_WEL, 3, rng).map((w) => ({ tekst: w, fout: 'Dat klopt wel voor lymfehaarvaten.' })), rng, 4, 4),
      vraag: 'Welke uitspraak over lymfehaarvaten klopt NIET?',
      uitleg: `${j.waarom} Overlappende endotheelcellen, ankerfilamenten en een onvolledige lamina basalis maken eiwitten, vetten en cellen opneembaar.`,
      sectie: SEC_H.lymfevaten,
    }
  }
  return {
    ...mc('een sterk bezenuwde tunica media met veel gladde spiercellen', [
      { tekst: 'een dunne spierlaag', fout: 'AV-anastomosen hebben net een dikke media met veel gladde spiercellen.' },
      { tekst: 'een discontinue lamina basalis', fout: 'Een discontinue lamina basalis hoort bij sinusoïdale capillairen.' },
      { tekst: 'kleppen die uitstulpingen van de intima zijn', fout: 'Dat zijn veneuze kleppen.' },
    ], rng, 4, 4),
    vraag: 'Arterioveneuze anastomosen worden gekenmerkt door …',
    uitleg: 'Een AV-anastomose verbindt een arteriool rechtstreeks met een venule (huid: thermoregulatie). De dikke, sterk sympathisch bezenuwde media laat ze snel open en dicht gaan.',
    sectie: SEC_H.ava,
  }
})

const lymfe = generator('anat-lymfe', 'lymfe', 'Lymfestammen', SEC_H.thoracicus, 'feit', (rng) => {
  const v = kies(['gebied', 'gebied', 'uitmonding'], rng)
  if (v === 'gebied') {
    const g = kies(LYMFE_GEBIED, rng)
    const opties = [DUCTUS_NAAM.thoracicus, DUCTUS_NAAM.dexter, 'geen lymfevaten']
    return {
      ...mcVast(opties, DUCTUS_NAAM[g.ductus], {
        [DUCTUS_NAAM.thoracicus]: 'De ductus thoracicus draineert bijna alles, behalve het rechter bovenkwadrant (rechter arm, rechterhelft van hoofd, hals en thorax) en de facies diaphragmatica van de lever.',
        [DUCTUS_NAAM.dexter]: 'De ductus lymphaticus dexter draineert alleen de rechter arm, de rechterhelft van hoofd, hals en thorax en de facies diaphragmatica van de lever.',
        'geen lymfevaten': 'Lymfevaten zitten in alle organen behalve haar, nagels, kraakbeen en retina.',
      }),
      vraag: `Via welke lymfestam draineert ${g.gebied}?`,
      uitleg: `${Hfd(g.gebied)}: ${DUCTUS_NAAM[g.ductus]}.`,
      sectie: g.ductus === 'thoracicus' ? SEC_H.thoracicus : SEC_H.dexter,
    }
  }
  const d = kans(0.5, rng) ? 'thoracicus' : 'dexter'
  const ander = d === 'thoracicus' ? 'dexter' : 'thoracicus'
  return {
    ...mc(DUCTUS_UITMONDING[d], [
      { tekst: DUCTUS_UITMONDING[ander], fout: `Daar mondt de ${DUCTUS_NAAM[ander]} uit.` },
      { tekst: 'de v. cava inferior, ter hoogte van L2', fout: 'Op L2 begint de ductus thoracicus (cisterna chyli); de lymfe mondt uit in de venen van de hals.' },
      { tekst: 'de v. portae', fout: 'De lymfe gaat niet naar de lever: ze mondt uit in de venen van de hals.' },
    ], rng, 4, 4),
    vraag: `Waar mondt de ${DUCTUS_NAAM[d]} uit?`,
    uitleg: `De ${DUCTUS_NAAM[d]} mondt uit in ${DUCTUS_UITMONDING[d]}.${d === 'thoracicus' ? ' Hij begint als cisterna chyli rechts van de aorta op L2.' : ''}`,
    sectie: d === 'thoracicus' ? SEC_H.thoracicus : SEC_H.dexter,
  }
})

export const GENERATOREN: Generator[] = [
  katheter, embolus, veneus, takken, bevloeiing, collateralen, coronairen, dominantie, kleppen, kamers, atria, fibreus, figuur, capillairen, wandlagen, lymfe,
]

/** Voor de leermodus en de tests. */
export { maakPad }
