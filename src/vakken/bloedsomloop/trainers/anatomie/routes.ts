// Routes door de vaatboom: katheters (arterieel tegen of met de stroom, veneus naar het rechterhart) en embolen
// (altijd met de stroom). Het juiste pad komt uit de graaf (boompad of stroompad); de foute routes zijn mutaties van
// het juiste pad met een benoemde fout (verkeerde kant, truncus brachiocephalicus links, carotis externa in plaats
// van interna, een tak overgeslagen, een verkeerde stam …). Een foute route is altijd ongeldig in de graaf.
import { kies, schud, type Rng } from '../basis'
import {
  ALLE_KNOPEN, Hfd, boompad, kinderen, knoop, naam, ouder, padTekst, spiegel, stroompad, verbonden, isTak, zijtakken, afvoer, ww,
} from './data/graaf'

export type RouteSoort = 'katheter' | 'embolus-art' | 'veneus' | 'embolus-ven' | 'portaal'
export type Route = { soort: RouteSoort; start: string; doel: string; pad: string[] }
export type Mutatie = { pad: string[]; fout: string; klassiek: boolean }

/** Arterieel tegen de stroom in mag (katheter); alle andere routes volgen de stroom. */
export const metStroom = (s: RouteSoort) => s !== 'katheter'
export const paneel = (s: RouteSoort): 'art' | 'ven' => (s === 'katheter' || s === 'embolus-art' ? 'art' : 'ven')

export function maakPad(soort: RouteSoort, start: string, doel: string): string[] {
  return soort === 'katheter' ? boompad(start, doel) : stroompad(start, doel)
}

/** Is dit een bestaande weg van start naar doel in de graaf (zonder een knoop twee keer)? */
export function geldig(pad: string[], soort: RouteSoort): boolean {
  if (new Set(pad).size !== pad.length) return false
  for (let i = 0; i + 1 < pad.length; i++) {
    if (!ALLE_KNOPEN.has(pad[i]) || !ALLE_KNOPEN.has(pad[i + 1])) return false
    if (metStroom(soort) ? !isTak(pad[i], pad[i + 1]) : !verbonden(pad[i], pad[i + 1])) return false
  }
  return true
}

// ---- begin- en eindpunten ----
export const KATHETER_START = ['a-femoralis-d', 'a-femoralis-s', 'a-brachialis-d', 'a-brachialis-s']
const NIET_ALS_DOEL = new Set(['a-truncus-pulm', 'a-pulm-d', 'a-pulm-s', 'a-aorta-asc', 'a-arcus', 'a-aorta-thor', 'a-aorta-abd', 'a-intermedius'])
/** Alle arteries die een katheter of embool kan bereiken (geen stamnamen zoals "ventrale hoofdstam"). */
export const ARTERIE_DOELEN = [...ALLE_KNOPEN.values()]
  .filter((k) => k.soort === 'arterie' && !NIET_ALS_DOEL.has(k.id) && !k.id.includes('-stam-') && !KATHETER_START.includes(k.id))
  .map((k) => k.id)
export const EMBOLUS_ART_START = 'h-auricula-sinistra'
export const VENEUS_START = ['v-cephalica-d', 'v-cephalica-s', 'v-jug-int-d', 'v-jug-int-s', 'v-subcl-d', 'v-subcl-s', 'v-axillaris-d', 'v-axillaris-s', 'v-femoralis-d', 'v-femoralis-s']
export const VENEUS_DOEL = ['h-ra', 'h-rv', 'a-truncus-pulm', 'a-pulm-d', 'a-pulm-s']
export const EMBOLUS_VEN_START = ['v-poplitea-d', 'v-poplitea-s', 'v-femoralis-d', 'v-femoralis-s', 'v-saphena-magna-d', 'v-saphena-magna-s', 'v-saphena-parva-d', 'v-saphena-parva-s', 'v-iliaca-comm-d', 'v-iliaca-comm-s']
export const EMBOLUS_VEN_DOEL = ['a-pulm-d', 'a-pulm-s']
export const PORTAAL_START = ['v-rectalis-sup', 'v-mes-inf', 'v-mes-sup', 'v-lienalis', 'v-gastrica-sin', 'v-esophageae']

/** Klinische aanleiding bij een doel, alleen waar de samenvatting die geeft. */
export const AANLEIDING: Record<string, string> = {
  'a-gastroduodenalis': 'een bloedend ulcus duodeni aan de achterwand van de bulbus',
  'a-gastricae-breves': 'een bloeding in de bovenste maagfundus',
  'a-pd-inf': 'een bloeding in de a. pancreaticoduodenalis inferior',
  'a-rca': 'een coronarografie',
  'a-lca': 'een coronarografie',
  'a-lad': 'een coronarografie',
  'a-cx': 'een coronarografie',
}
const aanleidingVan = (doel: string) => {
  const b = knoop(doel).basis
  if (b === 'a-meningea-media') return 'een epiduraal hematoom na een schedelfractuur'
  if (b === 'a-sphenopalatina') return 'hevige neusbloedingen'
  return AANLEIDING[doel]
}

/** Moeilijkheid volgens de lengte van het pad. */
const lengte = { 1: [4, 6], 2: [6, 9], 3: [8, 30] } as const

export function trekRoute(soort: RouteSoort, rng: Rng, m: 1 | 2 | 3): Route | null {
  let start: string
  let doel: string
  if (soort === 'katheter') {
    start = kies(KATHETER_START, rng)
    doel = kies(ARTERIE_DOELEN, rng)
  } else if (soort === 'embolus-art') {
    start = EMBOLUS_ART_START
    doel = kies(ARTERIE_DOELEN.filter((d) => !d.startsWith('a-truncus') && knoop(d).soort === 'arterie'), rng)
  } else if (soort === 'veneus') {
    start = kies(VENEUS_START, rng)
    doel = kies(VENEUS_DOEL, rng)
  } else if (soort === 'embolus-ven') {
    start = kies(EMBOLUS_VEN_START, rng)
    doel = kies(EMBOLUS_VEN_DOEL, rng)
  } else {
    start = kies(PORTAAL_START, rng)
    doel = 'h-ra'
  }
  if (start === doel) return null
  let pad: string[]
  try {
    pad = maakPad(soort, start, doel)
  } catch {
    return null
  }
  const [min, max] = soort === 'katheter' || soort === 'embolus-art' ? lengte[m] : [3, 30]
  if (pad.length < min || pad.length > max) return null
  // een katheter van de arm naar een tak van diezelfde arm heeft geen zin
  if (soort === 'katheter' && !pad.some((x) => x.startsWith('a-aorta') || x === 'a-arcus' || x === 'a-tbc')) return null
  return { soort, start, doel, pad }
}

// ---- mutaties: echte foute routes ----
const TBC_LINKS = 'Links is er geen truncus brachiocephalicus: de a. carotis communis sinistra en de a. subclavia sinistra ontspringen rechtstreeks uit de aortaboog.'
const TBC_WEG = 'Rechts ontspringen de a. carotis communis en de a. subclavia uit de truncus brachiocephalicus, niet rechtstreeks uit de aortaboog.'
const ASCENDENS = 'De aorta ascendens ligt tussen de aortaklep en de boog; een katheter van arm of lies naar een tak van de boog of de aorta descendens komt er niet door.'

/** Welke buur in het pad is een rechtstreekse tak (arterie) of zijtak (vene) van pad[i]? */
function tak(pad: string[], i: number): string | undefined {
  for (const j of [i - 1, i + 1]) {
    const x = pad[j]
    if (!x) continue
    if (knoop(x).soort === 'arterie' && ouder(x) === pad[i]) return x
    if (knoop(x).soort === 'vene' && afvoer(x) === pad[i]) return x
  }
  return undefined
}

export function mutaties(r: Route, rng: Rng): Mutatie[] {
  const p = r.pad
  const uit: Mutatie[] = []
  const zet = (pad: string[], fout: string, klassiek = false) => uit.push({ pad, fout, klassiek })
  const n = p.length
  for (let i = 1; i < n - 1; i++) {
    const x = p[i]
    const kx = knoop(x)
    // verkeerde kant
    const s = spiegel(x)
    if (s && !p.includes(s)) zet([...p.slice(0, i), s, ...p.slice(i + 1)], `Verkeerde kant: de weg naar ${lidw(r.doel)} ${naam(r.doel)} loopt via ${lidw(x)} ${naam(x)}, niet via ${lidw(s)} ${naam(s)}.`, true)
    // truncus brachiocephalicus weggelaten
    if (x === 'a-tbc') zet([...p.slice(0, i), ...p.slice(i + 1)], TBC_WEG, true)
    // een tak overgeslagen
    else {
      const c = tak(p, i)
      const beide = kx.soort === 'arterie' && ouder(p[i - 1]) === x && ouder(p[i + 1]) === x
      const fout = c && kx.soort === 'arterie' && !beide
        ? `Slaat ${lidw(x)} ${naam(x)} over: ${lidw(c)} ${naam(c)} ${ww(naam(c), 'ontspringt', 'ontspringen')} niet rechtstreeks uit ${lidw(p[i - 1] === c ? p[i + 1] : p[i - 1])} ${naam(p[i - 1] === c ? p[i + 1] : p[i - 1])}.`
        : `Slaat ${lidw(x)} ${naam(x)} over: ${lidw(p[i - 1])} ${naam(p[i - 1])} en ${lidw(p[i + 1])} ${naam(p[i + 1])} zijn niet rechtstreeks verbonden.`
      zet([...p.slice(0, i), ...p.slice(i + 1)], fout)
    }
    // een verkeerde stam (zuster in plaats van de juiste knoop)
    if (kx.soort === 'arterie' || kx.soort === 'vene') {
      const c = tak(p, i)
      const zusters = kx.soort === 'arterie'
        ? kinderen(ouder(x) ?? '').filter((z) => z !== x && !p.includes(z))
        : zijtakken(afvoer(x) ?? '').filter((z) => z !== x && !p.includes(z))
      for (const z of schud(zusters, rng).slice(0, 2)) {
        if (!c) continue
        const ciCe = (knoop(x).basis === 'a-ci' && knoop(z).basis === 'a-ce') || (knoop(x).basis === 'a-ce' && knoop(z).basis === 'a-ci')
        const fout = kx.soort === 'arterie'
          ? `${Hfd(lidw(c))} ${naam(c)} ${ww(naam(c), 'is geen tak', 'zijn geen takken')} van ${lidw(z)} ${naam(z)}: ze ${ww(naam(c), 'ontspringt', 'ontspringen')} uit ${lidw(x)} ${naam(x)}.`
          : `${Hfd(lidw(c))} ${naam(c)} mondt niet uit in ${lidw(z)} ${naam(z)}, maar in ${lidw(x)} ${naam(x)}.`
        zet([...p.slice(0, i), z, ...p.slice(i + 1)], fout, ciCe)
      }
    }
    // twee opeenvolgende knopen omgewisseld
    if (i + 1 < n - 1) zet([...p.slice(0, i), p[i + 1], x, ...p.slice(i + 2)], `${Hfd(lidw(x))} ${naam(x)} en ${lidw(p[i + 1])} ${naam(p[i + 1])} staan in de omgekeerde volgorde.`)
  }
  // truncus brachiocephalicus links ingevoegd
  for (let i = 0; i + 1 < n; i++) {
    const [a, b] = [p[i], p[i + 1]]
    const links = (y: string) => y === 'a-cc-s' || y === 'a-subcl-s'
    if ((a === 'a-arcus' && links(b)) || (b === 'a-arcus' && links(a))) zet([...p.slice(0, i + 1), 'a-tbc', ...p.slice(i + 1)], TBC_LINKS, true)
  }
  // via de aorta ascendens (katheter van arm of been)
  if (r.soort === 'katheter' && p.includes('a-arcus') && !p.includes('a-aorta-asc')) {
    const i = p.indexOf('a-arcus')
    if (i > 0 && i < n - 1) zet([...p.slice(0, i + 1), 'a-aorta-asc', ...p.slice(i + 1)], ASCENDENS, true)
  }
  // veneus: verkeerde holle ader, of via de v. azygos
  if (p.includes('v-vcs')) {
    const i = p.indexOf('v-vcs')
    zet([...p.slice(0, i), 'v-vci', ...p.slice(i + 1)], 'Arm, hoofd en hals draineren via de v. brachiocephalica naar de v. cava superior, niet naar de v. cava inferior.', true)
    if (i > 0 && p[i - 1].startsWith('v-brachioceph')) zet([...p.slice(0, i), 'v-azygos', ...p.slice(i)], 'De v. azygos draineert de rompwand; de v. brachiocephalica mondt rechtstreeks uit in de v. cava superior.', true)
  }
  if (p.includes('v-vci')) {
    const i = p.indexOf('v-vci')
    zet([...p.slice(0, i), 'v-vcs', ...p.slice(i + 1)], 'Buik, bekken en benen draineren naar de v. cava inferior, niet naar de v. cava superior.', true)
  }
  if (p.includes('o-lever') && p.includes('v-hepaticae')) {
    const i = p.indexOf('o-lever')
    zet([...p.slice(0, i), ...p.slice(i + 2)], 'Het bloed van de v. portae gaat eerst door de lever en komt pas via de vv. hepaticae in de v. cava inferior.', true)
  }
  if (p.includes('h-rv') && p.includes('h-ra')) {
    const i = p.indexOf('h-rv')
    if (i < n - 1) zet([...p.slice(0, i), 'h-la', 'h-lv', ...p.slice(i + 1)], 'Na de geboorte is het foramen ovale gesloten (fossa ovalis): veneus bloed gaat van het rechter atrium naar de rechter ventrikel.', true)
  }
  const juist = padTekst(p)
  const gezien = new Set<string>([juist])
  return uit.filter((m) => {
    const t = padTekst(m.pad)
    if (gezien.has(t) || geldig(m.pad, r.soort) || m.pad[0] !== r.start || m.pad[m.pad.length - 1] !== r.doel) return false
    gezien.add(t)
    return true
  })
}

/** Drie foute routes: eerst de klassieke fouten, dan de rest, geschud. */
export function fouteRoutes(r: Route, rng: Rng, aantal = 3): Mutatie[] {
  const alle = mutaties(r, rng)
  const klassiek = schud(alle.filter((m) => m.klassiek), rng)
  const rest = schud(alle.filter((m) => !m.klassiek), rng)
  const kies2 = [...klassiek.slice(0, 2), ...rest]
  const uit = [...kies2.slice(0, aantal)]
  if (uit.length < aantal) uit.push(...klassiek.slice(2, 2 + aantal - uit.length))
  return uit
}

/** De vraag bij een route. */
export function routeVraag(r: Route): string {
  const s = naam(r.start)
  const d = naam(r.doel)
  switch (r.soort) {
    case 'katheter': {
      const a = aanleidingVan(r.doel)
      return `${a ? `Bij ${a} ` : ''}${a ? 'wordt' : 'Er wordt'} een katheter ingebracht in de ${s} en opgeschoven tot in de ${d}. Welke weg legt de katheter af?`
    }
    case 'embolus-art':
      return `Bij voorkamerfibrillatie ontstaat een stolsel in de auricula sinistra. Het embool komt vast te zitten in de ${d}. Welke weg heeft het gevolgd?`
    case 'veneus':
      return r.doel.startsWith('a-')
        ? `Een Swan-Ganz-katheter wordt ingebracht via de ${s} en drijft tot in de ${d}. Welke weg volgt hij?`
        : `Een katheter wordt via de ${s} opgeschoven tot in ${r.doel === 'h-ra' ? 'het' : 'de'} ${d}. Welke weg volgt hij?`
    case 'embolus-ven':
      return `Een trombus in de ${s} laat los. Het embool komt vast te zitten in de ${d} (longembolie). Welke weg heeft het gevolgd?`
    case 'portaal':
      return `Welke weg volgt het bloed uit de ${s} tot in het rechter atrium?`
  }
}

/** Uitleg bij een route: de juiste weg plus wat er typisch fout gaat op deze weg. */
export function routeUitleg(r: Route): string {
  const p = r.pad
  const zinnen: string[] = [`Juiste weg: ${padTekst(p)}.`]
  if (p.includes('a-tbc')) zinnen.push('Rechts ontspringen a. carotis communis en a. subclavia samen uit de truncus brachiocephalicus.')
  if (p.some((x, i) => x === 'a-arcus' && ['a-cc-s', 'a-subcl-s'].some((y) => p[i - 1] === y || p[i + 1] === y))) zinnen.push('Links ontspringen a. carotis communis en a. subclavia rechtstreeks uit de aortaboog.')
  if (p.some((x) => knoop(x).basis === 'a-ophth')) zinnen.push('De a. ophthalmica is een tak van de a. carotis interna, niet van de externa.')
  if (p.some((x) => knoop(x).basis === 'a-maxillaris' || knoop(x).basis === 'a-sphenopalatina' || knoop(x).basis === 'a-meningea-media')) zinnen.push('De a. maxillaris is een eindtak van de a. carotis externa.')
  if (r.soort === 'katheter' && p[0].startsWith('a-femoralis')) zinnen.push('Vanuit de lies schuift de katheter tegen de stroom in: a. iliaca externa → a. iliaca communis → aorta.')
  if (r.soort === 'katheter' && p[0] === 'a-brachialis-s' && !p.includes('a-aorta-asc')) zinnen.push('Vanuit de linker arm kom je via de a. subclavia sinistra rechtstreeks in de aortaboog, niet in de aorta ascendens.')
  if (p.includes('v-brachioceph-s')) zinnen.push('De v. brachiocephalica sinistra (v. anonyma) loopt voor de aortaboog naar rechts naar de v. cava superior.')
  if (p.includes('o-lever')) zinnen.push('Het bloed van maag-darmstelsel, pancreas en milt gaat via de v. portae eerst door de lever (first-pass) en dan via de vv. hepaticae naar de v. cava inferior.')
  if (p.includes('v-mes-inf') && p.includes('v-lienalis')) zinnen.push('De v. mesenterica inferior eindigt meestal in de v. lienalis.')
  if (p.includes('v-gastrica-sin')) zinnen.push('De v. gastrica sinistra mondt uit in de v. gastrica dextra, die in de v. portae uitmondt.')
  if (r.soort === 'embolus-ven') zinnen.push('Een veneus embool passeert het rechterhart en blijft steken in de longarteries: een longembolie.')
  if (r.soort === 'embolus-art') zinnen.push('Bij voorkamerfibrillatie ontstaat het stolsel door stase in het ruwe, wormvormige linker hartoortje; het gaat met de stroom de grote circulatie in.')
  if (r.soort === 'veneus' && r.doel.startsWith('a-')) zinnen.push('Een Swan-Ganz-katheter gaat veneus naar het rechterhart en drijft tot in een tak van de a. pulmonalis.')
  return zinnen.join(' ')
}

export const routeSectie = (r: Route) => (r.soort === 'portaal' ? 'bl13-v-portae-hepatis' : r.soort === 'veneus' || r.soort === 'embolus-ven' ? (r.start.startsWith('v-femoralis') || r.start.startsWith('v-poplitea') || r.start.startsWith('v-saphena') || r.start.startsWith('v-iliaca') ? 'bl13-v-cava-inferior' : 'bl13-v-cava-superior') : knoop(r.doel).sectie)
export const startZin = (r: Route) => Hfd(naam(r.start))

/** Lidwoord bij een station: het atrium, de rest de. */
function lidw(id: string) {
  return id === 'h-ra' || id === 'h-la' ? 'het' : 'de'
}
