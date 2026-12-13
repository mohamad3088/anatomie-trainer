// Flashcards uit de Anki-deck "Anatomie ARMIK drive" (omgezet met scripts/anat/anki_import.py).
// Eigen, eenvoudige dozenherhaling in `kv` ("anat:ak"); staat los van de FSRS-kaarten en de dagelijkse sessie.
import { useEffect, useState } from 'react'
import { db } from '../../lib/db'

/** Masker in pixels van de afbeelding: [x, y, b, h] of [x, y, b, h, graden, cx, cy] als het gedraaid is. */
export type Vorm = number[]
/** Vaste labels op de afbeelding: witte vakjes en tekst [x, y, grootte, tekst, transform, vet]. */
export type Labels = { r: number[][]; t: [number, number, number, string, string, number][] }
type Basis = { i: number; h: string; s: string; extra?: string[] }
export type IoKaart = Basis & { t: 'io'; kop: string; img: string; w: number; hh: number; v: Vorm[]; a: number[]; lab?: Labels }
export type ClozeKaart = Basis & { t: 'cl'; tekst: string }
export type AnkiKaart = IoKaart | ClozeKaart

export const kaartId = (k: AnkiKaart) => `ak:${k.i}`
export const BUITEN_EXAMEN = /\(Anatomie II\)$/

export async function laadAnki(): Promise<AnkiKaart[]> {
  const [m, rug] = await Promise.all([import('./inhoud/anki.json'), import('./inhoud/rugzenuwen.json')])
  // rugzenuwen.json: zelf gemaakte maskerkaarten uit de slides (scripts/anat/rugzenuwen/)
  return [...(m.default as unknown as { kaarten: AnkiKaart[] }).kaarten, ...(rug.default as unknown as { kaarten: AnkiKaart[] }).kaarten]
}

/** Cloze: {{c1::antwoord}} of {{c1::antwoord::hint}} verbergen of tonen. */
export function clozeHtml(html: string, antwoord: boolean): string {
  return html.replace(/\{\{c\d+::(.*?)(?:::(.*?))?\}\}/gs, (_m, a: string, hint?: string) =>
    antwoord ? `<span class="cl-antw">${a}</span>` : `<span class="cl-leeg">[${hint ? hint : '…'}]</span>`,
  )
}

/** Afbeeldingen in opgeschoonde HTML wijzen naar public/figs-anki. */
export const metBasis = (html: string) => html.replace(/<img src="([^"]+)">/g, (_m, f: string) => `<img src="${import.meta.env.BASE_URL}figs-anki/${f}" loading="lazy">`)

export type Stand = { doos: number; due: number; n: number }
export type Boek = Record<string, Stand>
const DAG = 86_400_000
const INTERVAL = [0, 1, 3, 7, 14, 30]

/** 1 = niet geweten, 2 = bijna, 3 = geweten */
export function volgende(oud: Stand | undefined, oordeel: 1 | 2 | 3, nu = Date.now()): Stand {
  const doos = oordeel === 1 ? 0 : oordeel === 2 ? Math.max(1, oud?.doos ?? 0) : Math.min(INTERVAL.length - 1, (oud?.doos ?? 0) + 1)
  const dagen = oordeel === 2 ? Math.max(1, INTERVAL[doos] / 2) : INTERVAL[doos]
  return { doos, due: nu + dagen * DAG, n: (oud?.n ?? 0) + 1 }
}
export const isDue = (s: Stand | undefined, nu = Date.now()) => !s || s.due <= nu

export function useBoek(): [Boek, (id: string, oordeel: 1 | 2 | 3) => void, boolean] {
  const [boek, setBoek] = useState<Boek>({})
  const [klaar, setKlaar] = useState(false)
  useEffect(() => {
    db.kv.get('anat:ak').then((r) => {
      if (r) setBoek(r.value as Boek)
      setKlaar(true)
    })
  }, [])
  const zet = (id: string, oordeel: 1 | 2 | 3) =>
    setBoek((oud) => {
      const nieuw = { ...oud, [id]: volgende(oud[id], oordeel) }
      void db.kv.put({ key: 'anat:ak', value: nieuw })
      return nieuw
    })
  return [boek, zet, klaar]
}
