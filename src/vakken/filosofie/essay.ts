// Essaytrainer van Filosofie: pure logica (roosterscore, voorvinken, skelet- en volgordefeedback, volzin-check).
// Getest in essay.test.ts. Geen Claude-beoordeling: de student vinkt zelf af, de trefwoorden vinken alleen voor.
import { raakt, roosterFractie } from '../zorgtraject/score'
import type { Afleider, Essay } from './schema'

export { raakt }
type Bouwsteen = Essay['bouwstenen'][number]

/** Voorbeeldexamen (Z2 deel A, vragen A7–A9): het modelantwoord is dat van de prof. */
export const isVoorbeeldExamen = (e: Pick<Essay, 'z2'>) => !!e.z2 && /^A\d+$/.test(e.z2)

export const SOORT_LABEL: Record<Essay['soort'], string> = { overzicht: 'Overzicht', dicht: 'Dicht', inzicht: 'Inzicht' }

/** Indexen van de bouwstenen die de tekst raakt (EN van OF-groepen, accent-/hoofdletterongevoelig, stam-tolerant). */
export const voorvink = (tekst: string, bouwstenen: Bouwsteen[]) => bouwstenen.flatMap((b, i) => (raakt(tekst, b.trefwoorden) ? [i] : []))

/** Fractie (0–1) van het rooster. */
export const essayFractie = (e: Essay, aan: number[]) => roosterFractie(e.bouwstenen, aan)

/** Punten op het examen (2 of 3): fractie × punten, afgerond op 0,05. */
export const essayPunten = (e: Essay, aan: number[]) => Math.round(essayFractie(e, aan) * e.punten * 20) / 20

/** Rating voor de log: ≥ 80 % = juist, ≥ 50 % = half, anders fout. */
export const ratingVoor = (f: number): 1 | 2 | 3 => (f >= 0.8 ? 3 : f >= 0.5 ? 2 : 1)

// ---------------------------------------------------------------- Skelet
export type SkeletOptie = { sleutel: string; tekst: string; hoort: boolean; waarom?: string }

/** Alle opties van de stap "Skelet": de bouwstenen (`b:<id>`) en de afleiders (`a:<nr>`), ongeschud. */
export const skeletOpties = (e: Essay): SkeletOptie[] => [
  ...e.bouwstenen.map((b) => ({ sleutel: `b:${b.id}`, tekst: b.tekst, hoort: true })),
  ...e.afleiders.map((a: Afleider, i) => ({ sleutel: `a:${i}`, tekst: a.tekst, hoort: false, waarom: a.waarom })),
]

export type SkeletOordeel = 'goed' | 'gemist' | 'onterecht' | 'terecht-weg'
/** Per optie het oordeel; `juist` = alles klopt. */
export function skeletFeedback(opties: SkeletOptie[], gekozen: Set<string>) {
  const per = new Map<string, SkeletOordeel>()
  for (const o of opties) per.set(o.sleutel, o.hoort ? (gekozen.has(o.sleutel) ? 'goed' : 'gemist') : gekozen.has(o.sleutel) ? 'onterecht' : 'terecht-weg')
  const tel = (s: SkeletOordeel) => [...per.values()].filter((x) => x === s).length
  return { per, gemist: tel('gemist'), onterecht: tel('onterecht'), juist: tel('gemist') === 0 && tel('onterecht') === 0 }
}

// ---------------------------------------------------------------- Opbouw
export type PlaatsOordeel = 'juist' | 'rol' | 'fout'
/**
 * Feedback per positie voor de stap "Opbouw" (de bouwstenen staan in de bank in de juiste volgorde).
 * `juist` = precies die bouwsteen; `rol` = een andere bouwsteen van dezelfde rol (twee kernpunten omgewisseld:
 * telt als juist, de volgorde binnen de kern is vrijer); `fout` = verkeerde rol (bv. besluit vooraan).
 */
export function volgordeFeedback(e: Essay, volgorde: string[]): PlaatsOordeel[] {
  const rol = new Map(e.bouwstenen.map((b) => [b.id, b.rol]))
  return volgorde.map((id, i) => {
    const doel = e.bouwstenen[i]
    if (!doel) return 'fout'
    if (doel.id === id) return 'juist'
    return rol.get(id) === doel.rol ? 'rol' : 'fout'
  })
}

// ---------------------------------------------------------------- Volzin-check
export type VolzinMelding = { soort: 'bullets' | 'telegram' | 'kort' | 'lang'; ernst: 'waarschuwing' | 'zacht'; tekst: string }

// afkortingen waarvan het punt geen zinseinde is
const AFKORTING = /\b(bv|bijv|vb|o\.a|m\.a\.w|d\.w\.z|i\.p\.v|enz|nl|cf|ca|vs|dr|prof|e\.d|z\.g\.n|t\.o\.v|m\.b\.t|resp)\./gi
const BULLET = /^\s*(?:[-*•·–—▪►]|\d+[.)]|[a-z][.)])\s+/i

/** Zinnen van een tekst (bullets en regels tellen elk als aparte zin). */
export function zinnenVan(tekst: string): string[] {
  const t = tekst
    .replace(AFKORTING, (m) => m.replace(/\./g, '§'))
    .replace(/\b([A-Z])\.(?=\s*[A-Z])/g, '$1§') // initialen: "K. Popper"
  return t
    .split(/\n+/)
    .map((r) => r.replace(BULLET, ''))
    .flatMap((r) => r.split(/(?<=[.!?…])\s+|[.!?]+$/))
    .map((z) => z.replace(/§/g, '.').trim())
    .filter((z) => /[\p{L}\p{N}]/u.test(z))
}

const woordenIn = (z: string) => z.split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length

/**
 * De prof: "in volzinnen, in vijf à tien zinnen"; een opsomming krijgt nooit de volle punten.
 * Waarschuwt bij bullets, telegramstijl (zinnen van minder dan 4 woorden), minder dan vijf zinnen;
 * meer dan tien zinnen is een zachte melding. Lege tekst: geen meldingen.
 */
export function volzinCheck(tekst: string): VolzinMelding[] {
  if (!tekst.trim()) return []
  const uit: VolzinMelding[] = []
  const regels = tekst.split(/\n/).filter((r) => r.trim())
  const bullets = regels.filter((r) => BULLET.test(r)).length
  if (bullets) uit.push({ soort: 'bullets', ernst: 'waarschuwing', tekst: `${bullets === 1 ? 'Eén regel begint' : `${bullets} regels beginnen`} met een opsommingsteken of nummer. Schrijf in volzinnen: een opsomming krijgt nooit de volle punten.` })
  const zinnen = zinnenVan(tekst)
  const kort = zinnen.filter((z) => woordenIn(z) < 4)
  if (kort.length && (kort.length >= 2 || kort.length / zinnen.length > 0.25))
    uit.push({ soort: 'telegram', ernst: 'waarschuwing', tekst: `${kort.length === 1 ? 'Eén zin heeft' : `${kort.length} zinnen hebben`} minder dan vier woorden (bv. "${kort[0].slice(0, 40)}"). Losse woorden of telegramstijl tellen niet als uitleg: schrijf volledige zinnen.` })
  if (zinnen.length < 5) uit.push({ soort: 'kort', ernst: 'waarschuwing', tekst: `Je antwoord telt ${zinnen.length === 1 ? 'één zin' : `${zinnen.length} zinnen`}. De prof vraagt vijf à tien zinnen.` })
  else if (zinnen.length > 10) uit.push({ soort: 'lang', ernst: 'zacht', tekst: `Je antwoord telt ${zinnen.length} zinnen. Vijf à tien is genoeg: hou het bondig.` })
  return uit
}

// ---------------------------------------------------------------- opslag (kv `filo:essay:<id>`)
export const essaySleutel = (id: string) => `filo:essay:${id}`
export type EssayOpslag = { blurten?: string; schrijven?: string; ts?: number }
