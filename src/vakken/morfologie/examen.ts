// Proefexamen Morfologie der tanden (/morf/examen): de examenvorm uit EXAMENANALYSE_MORFOLOGIE.md.
// 18 meerkeuzevragen met giscorrectie (score.ts: −1/(k−1), MC-deel op 12) + 2 open tekenvragen (elk /4, zelf afvinken).
// Standaardverdeling 8 herkennen, 5 regels/uitzonderingen, 4 doorbraak/leeftijd, 1 theorie (instelbaar) en de duur
// van 90 minuten zijn SCHATTINGEN (zo gelabeld op de pagina). Puur: de pool en de opgavemaker worden doorgegeven,
// zodat de tests met kunstmatige kaarten kunnen werken; `standaardBron()` gebruikt de echte kaarten.
import type { Rng } from '../../lib/questions'
import { shuffle } from '../../lib/questions'
import { controleer, type Opgave, type VraagSoort } from './opgave'
import { examenScore, MC_AANTAL, rond, type McAntwoord } from './score'
import type { OpenVraag } from './schema'

export type McSoort = Exclude<VraagSoort, 'tekenen'>
export const MC_SOORTEN: McSoort[] = ['herkennen', 'regels', 'doorbraak', 'theorie']
export type Verdeling = Record<McSoort, number>
/** schatting uit de examenanalyse (proefexamen 10-12-2026) */
export const STANDAARD_VERDELING: Verdeling = { herkennen: 8, regels: 5, doorbraak: 4, theorie: 1 }
export const STANDAARD_MINUTEN = 90
export const OPEN_AANTAL = 2

/** Wat het examen nodig heeft van een kaart (MorfSpec voldoet). */
export type ExamSpec = { id: string; vorm: string; vraagSoort: VraagSoort; teControleren: boolean; tand?: string }

/** Opgave met de afdekvlakken en spiegeling van het beeld (herkennen). */
export type ExamOpgave = Opgave & { maskers?: { x: number; y: number; w: number; h: number }[]; gespiegeld?: boolean }
export type McItem = { soort: 'mc'; id: string; spec: ExamSpec; opgave: ExamOpgave }
export type OpenItem = { soort: 'open'; id: string; open: OpenVraag }
export type Samenstelling = { mc: McItem[]; open: OpenItem[]; tekort: { soort: McSoort; gevraagd: number; gevonden: number }[] }

/** Een spec mag in het examen: meerkeuze (geen klik op het gebit, geen tekenen), niet te controleren. */
export const mcWaardig = (s: ExamSpec) => (s.vorm === 'mc' || s.vorm === 'herk') && !s.teControleren && s.vraagSoort !== 'tekenen'

/** Een gemaakte opgave mag in het examen: 4–5 opties, één juist, niet te controleren, geen klikvraag. */
export const opgaveWaardig = (o: ExamOpgave | null): o is ExamOpgave => !!o && !o.klikGebit && !o.teControleren && controleer(o).length === 0

/** Open vraag voor het examen: met iets om te tekenen en niet te controleren. */
export const openWaardig = (o: OpenVraag) => !o.teControleren && !!o.teken?.length

export function somVerdeling(v: Verdeling) {
  return MC_SOORTEN.reduce((s, k) => s + Math.max(0, v[k] ?? 0), 0)
}

/**
 * Stel een examen samen: per soort `verdeling[soort]` kaarten uit de pool (geschud, elke kaart hoogstens één keer),
 * en `open` open tekenvragen. Lukt een soort niet volledig, dan staat dat in `tekort` (niet aangevuld met een andere soort:
 * de verdeling is de bedoeling van de gebruiker).
 */
export function stelSamen(p: { specs: readonly ExamSpec[]; maak: (s: ExamSpec, rng: Rng) => ExamOpgave | null; open: readonly OpenVraag[]; verdeling?: Verdeling; aantalOpen?: number; rng: Rng }): Samenstelling {
  const verdeling = p.verdeling ?? STANDAARD_VERDELING
  const mc: McItem[] = []
  const tekort: Samenstelling['tekort'] = []
  const gebruikt = new Set<string>()
  for (const soort of MC_SOORTEN) {
    const n = Math.max(0, verdeling[soort] ?? 0)
    let k = 0
    for (const s of shuffle(p.specs.filter((x) => x.vraagSoort === soort && mcWaardig(x)), p.rng)) {
      if (k >= n) break
      if (gebruikt.has(s.id)) continue
      const o = p.maak(s, p.rng)
      if (!opgaveWaardig(o)) continue
      gebruikt.add(s.id)
      mc.push({ soort: 'mc', id: s.id, spec: s, opgave: o })
      k++
    }
    if (k < n) tekort.push({ soort, gevraagd: n, gevonden: k })
  }
  // open: liefst over verschillende tanden
  const open: OpenItem[] = []
  const tanden = new Set<string>()
  const kand = shuffle(p.open.filter(openWaardig), p.rng)
  for (const ronde of [true, false])
    for (const o of kand) {
      if (open.length >= (p.aantalOpen ?? OPEN_AANTAL)) break
      if (open.some((x) => x.id === o.id)) continue
      if (ronde && o.tanden.some((t) => tanden.has(t))) continue
      open.push({ soort: 'open', id: o.id, open: o })
      o.tanden.forEach((t) => tanden.add(t))
    }
  return { mc, open, tekort }
}

/**
 * Preset "Proefexamen 10-12-2026": de echte vragen in volgorde (dia 2–19 = de 18 meerkeuzevragen) en de open vragen
 * van dia 27 en 29. Hier mogen vragen met `teControleren` wel in (met een chip op de pagina).
 */
export function proefexamen(p: {
  vragen: readonly { id: string; proefexamen?: { dia: number; volgorde: number } }[]
  spec: (id: string) => ExamSpec | undefined
  maak: (s: ExamSpec, rng: Rng) => ExamOpgave | null
  open: readonly OpenVraag[]
  rng: Rng
}): Samenstelling {
  const echte = p.vragen.filter((v) => v.proefexamen && v.proefexamen.dia >= 2 && v.proefexamen.dia <= 19).sort((a, b) => a.proefexamen!.volgorde - b.proefexamen!.volgorde)
  const mc: McItem[] = []
  for (const v of echte) {
    const s = p.spec(`mo:v:${v.id}`)
    const o = s ? p.maak(s, p.rng) : null
    if (s && o) mc.push({ soort: 'mc', id: s.id, spec: s, opgave: o })
  }
  const open = [27, 29].map((dia) => p.open.find((o) => o.proefexamen?.dia === dia)).filter((o): o is OpenVraag => !!o).map((o) => ({ soort: 'open' as const, id: o.id, open: o }))
  return { mc, open, tekort: mc.length < MC_AANTAL ? [{ soort: 'herkennen', gevraagd: MC_AANTAL, gevonden: mc.length }] : [] }
}

/** Preset "Oude examens": 18 meerkeuzevragen uit examenvragen.json (geen te controleren) + 2 open tekenvragen. */
export function oudeExamens(p: { specs: readonly ExamSpec[]; maak: (s: ExamSpec, rng: Rng) => ExamOpgave | null; open: readonly OpenVraag[]; rng: Rng }): Samenstelling {
  const mc: McItem[] = []
  for (const s of shuffle(p.specs.filter((x) => x.id.startsWith('mo:ex:') && mcWaardig(x)), p.rng)) {
    if (mc.length >= MC_AANTAL) break
    const o = p.maak(s, p.rng)
    if (opgaveWaardig(o)) mc.push({ soort: 'mc', id: s.id, spec: s, opgave: o })
  }
  const open = stelSamen({ specs: [], maak: p.maak, open: p.open, verdeling: { herkennen: 0, regels: 0, doorbraak: 0, theorie: 0 }, rng: p.rng }).open
  return { mc, open, tekort: [] }
}

// ── nakijken ────────────────────────────────────────────────────────────────────────────────────────────────
/** Antwoord op een meerkeuzevraag: het id van de gekozen optie of null (blanco). */
export function mcAntwoord(o: Opgave, gekozen: string | null): McAntwoord {
  if (gekozen === null) return { antwoord: 'blanco', opties: o.opties.length }
  return { antwoord: o.opties.find((x) => x.id === gekozen)?.juist ? 'juist' : 'fout', opties: o.opties.length }
}

export type SoortUitslag = { soort: VraagSoort; aantal: number; juist: number; fout: number; blanco: number; punten: number; max: number }

/**
 * Score op 20 en uitslag per vraagtype. MC: giscorrectie op 12 (score.ts); per soort de ruwe punten omgerekend naar
 * hetzelfde gewicht (12/aantal MC per vraag). Open: afgevinkte gewichten per vraag (op 4), soort "tekenen".
 */
export function nakijken(mc: { opgave: Opgave; soort: VraagSoort; gekozen: string | null }[], open: { afgevinkt: number[] }[]) {
  const antw = mc.map((m) => mcAntwoord(m.opgave, m.gekozen))
  const s = examenScore(antw, open.map((o) => ({ afgevinkt: o.afgevinkt })))
  const perVraag = mc.length ? 12 / mc.length : 0
  const soorten = new Map<VraagSoort, SoortUitslag>()
  const rij = (k: VraagSoort) => soorten.get(k) ?? soorten.set(k, { soort: k, aantal: 0, juist: 0, fout: 0, blanco: 0, punten: 0, max: 0 }).get(k)!
  mc.forEach((m, i) => {
    const r = rij(m.soort)
    const a = antw[i]
    r.aantal++
    r[a.antwoord]++
    r.punten += (a.antwoord === 'juist' ? 1 : a.antwoord === 'fout' ? -1 / (a.opties - 1) : 0) * perVraag
    r.max += perVraag
  })
  open.forEach((_, i) => {
    const r = rij('tekenen')
    r.aantal++
    r.punten += s.open[i]
    r.max += 4
  })
  const perSoort = [...soorten.values()].map((r) => ({ ...r, punten: rond(r.punten), max: rond(r.max) }))
  const max = 12 * (mc.length ? 1 : 0) + 4 * open.length
  return { ...s, totaal: rond(s.totaal), mc: rond(s.mc), max, procent: max ? Math.round((100 * s.totaal) / max) : 0, antw, perSoort }
}

/** Het label voor het logboek bij een meerkeuzeantwoord (`lab:<gekozen>@<juist>`), voor het verwarringsrapport. */
export function labVan(o: Opgave, gekozen: string): string | undefined {
  const juist = o.opties.find((x) => x.juist)
  // alleen tandlabels (f44 = FDI-nummer, t44 = tandtype): o0/o1 van een vaste vraag zeggen niets over verwarring
  const tand = /^[ft]\d\d$/
  return juist && tand.test(gekozen) && tand.test(juist.id) ? `lab:${gekozen}@${juist.id}` : undefined
}
