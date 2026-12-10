// Flashcards voor anatomie: kaarten per structuur (naam → kenmerken, of kenmerken → naam) met een eigen,
// eenvoudige herhaling (dozen). Staat los van de FSRS-kaarten, dus de dagelijkse sessie verandert niet.
import { useEffect, useState } from 'react'
import { db } from '../../lib/db'
import { eigenschapTekst, noemt, type Ctx } from '../../lib/questions'
import type { Figuur, Structuur } from '../../content/schema'
import { DELEN } from './inhoud'

export type Richting = 'voor' | 'terug' | 'foto'
export type Flash = { id: string; structuurId: string; hoofdstuk: string; type: string; richting: Richting }
export type Deel = { label: string; tekst: string }

const LABELS: [string, string][] = [
  ['origo', 'Origo'], ['insertie', 'Insertie'], ['innervatie', 'Innervatie'], ['segmenten', 'Segmenten (wortels)'],
  ['inhoud', 'Kenmerken'], ['verloop', 'Verloop'], ['functie', 'Functie'], ['klinisch', 'Klinisch'],
]

/** Alles wat op de achterkant komt: de kenmerken uit de samenvatting, plus etymologie en geheugensteuntjes. */
export function flashDelen(s: Structuur): Deel[] {
  const d: Deel[] = []
  for (const [prop, label] of LABELS) {
    const t = eigenschapTekst(s, prop)
    if (t) d.push({ label, tekst: t })
  }
  if (s.etymologie) d.push({ label: 'Etymologie', tekst: s.etymologie })
  for (const t of s.letOp ?? []) d.push({ label: 'Let op', tekst: t })
  if (s.ezelsbruggetje) d.push({ label: 'Ezelsbruggetje', tekst: s.ezelsbruggetje })
  return d
}

/** Voorkant bij "kenmerken → naam": enkel kenmerken die de naam niet verklappen. */
export function flashVraagDelen(s: Structuur): Deel[] {
  return flashDelen(s).filter((x) => ['Origo', 'Insertie', 'Innervatie', 'Segmenten (wortels)', 'Kenmerken', 'Verloop', 'Functie'].includes(x.label) && !noemt(x.tekst, s) && x.tekst.length <= 260)
}

// ---------- foto's ----------
export type MetLabel = { fig: Figuur; x: number; y: number }
export type SamFiguur = { bestand: string; bijschrift: string; bron: string }

/** Figuren met labels (uit de atlassen) waarop deze structuur is aangeduid. */
export function labelFiguren(ctx: Ctx, s: Structuur): MetLabel[] {
  const uit: MetLabel[] = []
  for (const f of ctx.figuren) {
    const l = f.labels.find((x) => x.structuurId === s.id)
    if (l) uit.push({ fig: f, x: l.x, y: l.y })
  }
  return uit
}

const kaal = (t: string) => ' ' + t.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/\*\*|~/g, '').replace(/[^a-z0-9]+/g, ' ').trim() + ' '
const zonderVoorvoegsel = (n: string) => n.replace(/^(m|n|a|v|lig|os|mm|nn|aa|vv|ligg|proc|processus|musculus|nervus)\.?\s+/i, '')

/** Afbeeldingen uit de samenvatting (zelfde hoofdstuk) waarvan het bijschrift de structuur noemt. */
export function samenvattingFiguren(s: Structuur, max = 2): SamFiguur[] {
  const namen = [s.naam, ...(s.synoniemen ?? [])].flatMap((n) => [n, zonderVoorvoegsel(n)]).map(kaal).filter((n) => n.trim().length >= 5)
  if (!namen.length) return []
  const uit: SamFiguur[] = []
  for (const deel of DELEN.filter((d) => d.id === s.hoofdstuk))
    for (const sec of deel.secties)
      for (const b of sec.blokken)
        if (b.t === 'figuur' && b.bijschrift && namen.some((n) => kaal(b.bijschrift).includes(n))) uit.push({ bestand: b.bestand, bijschrift: b.bijschrift, bron: b.bron })
  return uit.slice(0, max)
}

export function bouwFlashcards(ctx: Ctx): Flash[] {
  const uit: Flash[] = []
  for (const s of ctx.structuren) {
    if (flashDelen(s).length === 0) continue
    if (labelFiguren(ctx, s).length) uit.push({ id: `fl:${s.id}:f`, structuurId: s.id, hoofdstuk: s.hoofdstuk, type: s.type, richting: 'foto' })
    uit.push({ id: `fl:${s.id}:v`, structuurId: s.id, hoofdstuk: s.hoofdstuk, type: s.type, richting: 'voor' })
    if (flashVraagDelen(s).length >= 2) uit.push({ id: `fl:${s.id}:t`, structuurId: s.id, hoofdstuk: s.hoofdstuk, type: s.type, richting: 'terug' })
  }
  return uit
}

export type FlashStand = { doos: number; due: number; n: number }
export type FlashBoek = Record<string, FlashStand>
const DAG = 86_400_000
const INTERVAL = [0, 1, 3, 7, 14, 30]

/** 1 = niet geweten, 2 = bijna, 3 = geweten */
export function volgende(oud: FlashStand | undefined, oordeel: 1 | 2 | 3, nu = Date.now()): FlashStand {
  const doos = oordeel === 1 ? 0 : oordeel === 2 ? Math.max(1, oud?.doos ?? 0) : Math.min(INTERVAL.length - 1, (oud?.doos ?? 0) + 1)
  const dagen = oordeel === 2 ? Math.max(1, INTERVAL[doos] / 2) : INTERVAL[doos]
  return { doos, due: nu + dagen * DAG, n: (oud?.n ?? 0) + 1 }
}

export const isDue = (s: FlashStand | undefined, nu = Date.now()) => !s || s.due <= nu

export function useFlashBoek(): [FlashBoek, (id: string, oordeel: 1 | 2 | 3) => void, boolean] {
  const [boek, setBoek] = useState<FlashBoek>({})
  const [klaar, setKlaar] = useState(false)
  useEffect(() => {
    db.kv.get('anat:flash').then((r) => {
      if (r) setBoek(r.value as FlashBoek)
      setKlaar(true)
    })
  }, [])
  const zet = (id: string, oordeel: 1 | 2 | 3) =>
    setBoek((oud) => {
      const nieuw = { ...oud, [id]: volgende(oud[id], oordeel) }
      void db.kv.put({ key: 'anat:flash', value: nieuw })
      return nieuw
    })
  return [boek, zet, klaar]
}
