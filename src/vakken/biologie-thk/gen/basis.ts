// Gemeenschappelijke helpers voor de generatoren van fase 3 (grafiek, rekenen, herkennen, experimenten, volgorde).
// Een generator is `{ id, herkomst, hoofdstuk, maak(rng) }`; de waarheid zit in de code van het bestand, elke
// opgave verwijst met `kop` naar een exacte kop van de samenvatting (de test eist dat die bestaat).
import { shuffle, type Rng } from '../../../lib/questions'
import { sectieVan, type OudSoort } from '../bank'
import type { Herkomst, Opgave } from '../opgaven'
import type { Visueel } from './visueel'

export type Gen = { id: string; herkomst: Herkomst; hoofdstuk: string; tand?: boolean; klassieker?: boolean; maak: (rng: Rng) => Opgave }
/** `betekenis`: wat een label-optie ("Lijn 2", "Spoor B") voorstelt; wordt gelogd voor de verwarringsparen */
export type Keuze = { tekst: string; juist: boolean; waarom: string; betekenis?: string }

export const kies = <T,>(a: readonly T[], rng: Rng): T => a[Math.floor(rng() * a.length)]
export const letters = 'ABCDEFGH'

/** Getal met komma en echt minteken ("−61", "5,04"). */
export const nl = (x: number, d = 0) => {
  const s = Math.abs(x).toFixed(d).replace('.', ',')
  return x < 0 && Number(s.replace(',', '.')) !== 0 ? `−${s}` : s
}
/** Factor als breuk: 2 → "× 2", 0.5 → "× 1/2", 0.6667 → "× 2/3". */
export function factor(x: number) {
  for (let n = 1; n <= 81; n++) {
    const t = x * n
    if (Math.abs(t - Math.round(t)) < 1e-9) return n === 1 ? `× ${Math.round(t)}` : `× ${Math.round(t)}/${n}`
  }
  return `× ${nl(x, 2)}`
}

export function opgave(
  g: { id: string; herkomst: Herkomst; hoofdstuk: string; kop: string; soort: OudSoort; label: string; stam: string; visueel?: Visueel; verkenner?: 'o2'; uitleg: string; tand?: boolean },
  keuzes: Keuze[],
  rng: Rng,
  schud = true,
): Opgave {
  const rij = schud ? shuffle(keuzes, rng) : keuzes
  return {
    id: g.id, herkomst: g.herkomst, hoofdstuk: g.hoofdstuk, sectie: sectieVan(g.hoofdstuk, g.kop) ?? '', soort: g.soort, label: g.label, stam: g.stam,
    visueel: g.visueel, verkenner: g.verkenner, opties: rij.map((k, i) => ({ id: 'abcdefgh'[i], ...k })), uitleg: g.uitleg, tand: !!g.tand, chips: [],
  }
}
