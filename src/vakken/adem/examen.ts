// Proefexamen in de vorm van het echte examen (EXAMENANALYSE.md):
// fysiologie (Neyrinck): 15 meerkeuze met giscorrectie en 3 open vragen op 20, 20 en 10;
// morfologie (Weynand): 4 open vragen, zelf te scoren.
import { shuffle, type Rng } from '../../lib/questions'
import { OPEN, OUDE_MC, OUDE_OPEN, VRAGEN, kaartIdVan, oudKaartId } from './kaarten'

export type Deel = 'mc' | 'fysio' | 'morfo'
export const DEEL_LABEL: Record<Deel, string> = { mc: 'Fysiologie · meerkeuze', fysio: 'Fysiologie · open vraag', morfo: 'Morfologie · open vraag' }
export const AANTAL: Record<Deel, number> = { mc: 15, fysio: 3, morfo: 4 }
export const FYSIO_PUNTEN = [20, 20, 10]

export type AdemExamenConfig = { vak: 'adem'; duurMin: number; delen: 'alles' | 'fysio' | 'morfo' }
export type ExamenItem = { deel: Deel; kaartId: string; hoofdstuk: number; punten: number }

/** Meerkeuzevragen per hoofdstuk op recente examens (EXAMENANALYSE.md). */
export const MC_GEWICHT: Record<number, number> = { 5: 1, 6: 12, 7: 12, 8: 14, 9: 2, 10: 5, 11: 18, 12: 4, 13: 4, 14: 3, 15: 8 }

type Kandidaat = { kaartId: string; hoofdstuk: number; w: number }

/** Trek `n` zonder terugleggen volgens gewicht. */
function trek(pool: Kandidaat[], n: number, rng: Rng, uniek?: (k: Kandidaat) => unknown): Kandidaat[] {
  const uit: Kandidaat[] = []
  let rest = [...pool]
  while (uit.length < n && rest.length) {
    let r = rng() * rest.reduce((a, k) => a + k.w, 0)
    let i = 0
    while (i < rest.length - 1 && (r -= rest[i].w) > 0) i++
    const k = rest[i]
    uit.push(k)
    rest = rest.filter((x) => x !== k && (!uniek || uniek(x) !== uniek(k)))
  }
  return uit
}

function mcPool(): Kandidaat[] {
  const eigen = VRAGEN.filter((v) => v.type === 'mc' && MC_GEWICHT[v.hoofdstuk]).map((v) => ({ kaartId: kaartIdVan(v.id), hoofdstuk: v.hoofdstuk, w: 1 }))
  const perH = new Map<number, number>()
  for (const k of eigen) perH.set(k.hoofdstuk, (perH.get(k.hoofdstuk) ?? 0) + 1)
  // het hoofdstuk weegt zoals op het examen, ongeacht hoeveel vragen de bank ervan heeft
  const gewogen = eigen.map((k) => ({ ...k, w: (MC_GEWICHT[k.hoofdstuk] * 0.7) / perH.get(k.hoofdstuk)! }))
  // oude Leuvense vragen: klassiekers hebben meer kans
  const oud = OUDE_MC.filter((q) => q.reeks === 'leuven' && q.kaart && MC_GEWICHT[q.hoofdstuk]).map((q) => ({ kaartId: oudKaartId(q.id), hoofdstuk: q.hoofdstuk, w: 0.6 * q.keer }))
  return [...gewogen, ...oud]
}

export function bouwAdemExamen(cfg: AdemExamenConfig, rng: Rng): ExamenItem[] {
  const uit: ExamenItem[] = []
  if (cfg.delen !== 'morfo') {
    uit.push(...trek(mcPool(), AANTAL.mc, rng).map((k) => ({ deel: 'mc' as const, kaartId: k.kaartId, hoofdstuk: k.hoofdstuk, punten: 1 })))
    // open: zijn oude examenvragen (vaker gevraagd = meer kans), aangevuld met de eigen open vragen; elk uit een ander hoofdstuk
    const open = [
      ...OUDE_OPEN.filter((q) => !q.geenKaart && q.reeks === 'leuven' && q.hoofdstuk >= 5).map((q) => ({ kaartId: oudKaartId(q.id), hoofdstuk: q.hoofdstuk, w: 3 * q.keer })),
      ...OPEN.filter((q) => q.hoofdstuk >= 5).map((q) => ({ kaartId: kaartIdVan(q.id), hoofdstuk: q.hoofdstuk, w: q.bronOud.length ? 1 : 0.4 })),
    ]
    uit.push(...trek(open, AANTAL.fysio, rng, (k) => k.hoofdstuk).map((k, i) => ({ deel: 'fysio' as const, kaartId: k.kaartId, hoofdstuk: k.hoofdstuk, punten: FYSIO_PUNTEN[i] })))
  }
  if (cfg.delen !== 'fysio') {
    // een vraag per les van Weynand (H1–H4)
    for (const h of shuffle([1, 2, 3, 4], rng)) {
      const pool = [
        ...OUDE_OPEN.filter((q) => !q.geenKaart && q.reeks === 'leuven' && q.hoofdstuk === h).map((q) => ({ kaartId: oudKaartId(q.id), hoofdstuk: h, w: 3 * q.keer })),
        ...OPEN.filter((q) => q.hoofdstuk === h).map((q) => ({ kaartId: kaartIdVan(q.id), hoofdstuk: h, w: 1 })),
      ]
      uit.push(...trek(pool, 1, rng).map((k) => ({ deel: 'morfo' as const, kaartId: k.kaartId, hoofdstuk: h, punten: 10 })))
    }
  }
  return uit
}

export type Antwoord = { deel: Deel; punten: number; juist: boolean; blanco: boolean; /** open vraag: afgevinkt deel 0–1 */ aandeel?: number }
export type Score = { mc: number; mcMax: number; fysio: number; fysioMax: number; morfo: number; morfoMax: number; /** geschat totaal op 20 */ totaal: number }

const rond = (x: number) => Math.round(x * 100) / 100

/**
 * Meerkeuze +1 juist, −1/3 fout, 0 blanco (niet onder nul). Het totaal is een schatting:
 * fysiologie 70 % (meerkeuze en open samen volgens hun punten), morfologie 30 %.
 */
export function score(antw: Antwoord[]): Score {
  const van = (d: Deel) => antw.filter((a) => a.deel === d)
  const mcl = van('mc')
  const mc = Math.max(0, mcl.reduce((n, a) => n + (a.blanco ? 0 : a.juist ? 1 : -1 / 3), 0))
  const open = (l: Antwoord[]) => l.reduce((n, a) => n + (a.aandeel ?? 0) * a.punten, 0)
  const max = (l: Antwoord[]) => l.reduce((n, a) => n + a.punten, 0)
  const fysio = open(van('fysio'))
  const morfo = open(van('morfo'))
  const fysioDeel = mcl.length + max(van('fysio')) ? (mc + fysio) / (mcl.length + max(van('fysio'))) : null
  const morfoDeel = max(van('morfo')) ? morfo / max(van('morfo')) : null
  const totaal = fysioDeel !== null && morfoDeel !== null ? 0.7 * fysioDeel + 0.3 * morfoDeel : (fysioDeel ?? morfoDeel ?? 0)
  return { mc: rond(mc), mcMax: mcl.length, fysio: rond(fysio), fysioMax: max(van('fysio')), morfo: rond(morfo), morfoMax: max(van('morfo')), totaal: Math.round(totaal * 200) / 10 }
}
