// Dekking van de vragenbank: heeft elke sectie van H1–H16 minstens één item, of een reden in de uitzonderingen?
// Gebruikt door scripts/bloed/dekking.mjs (schrijft bronnen/bloedsomloop/dekking.md), scripts/bloed/rapporten.mjs
// (`npm run validate`) en de test.
import { HOOFDSTUK_VAN_SECTIE, LEERSTOF, kort, nummer } from './inhoud'
import { BANK, OUD, UITZONDERINGEN, type BankHoofdstuk } from './kaarten'

export type SectieDekking = {
  sectie: string
  titel: string
  hoofdstuk: string
  niveau: 3 | 4
  /** aantal items per vorm */
  mc: number
  stellingen: number
  casus: number
  open: number
  kernfeiten: number
  totaal: number
  /** oude examenvragen die naar deze sectie verwijzen (ter info) */
  oud: number
  reden?: string
  /** tekst vóór de eerste kop (`bl<H>-inleiding`): geen kop in SECTIES.json, de bank verwijst er niet naar */
  inleiding: boolean
  gedekt: boolean
}

export function telPerSectie(bank: BankHoofdstuk[] = BANK) {
  const m = new Map<string, { mc: number; stellingen: number; casus: number; open: number; kernfeiten: number }>()
  const tel = (s: string, k: 'mc' | 'stellingen' | 'casus' | 'open' | 'kernfeiten') => {
    const r = m.get(s) ?? { mc: 0, stellingen: 0, casus: 0, open: 0, kernfeiten: 0 }
    r[k]++
    m.set(s, r)
  }
  for (const h of bank) {
    for (const v of h.mc) tel(v.sectie, 'mc')
    for (const v of h.stellingen) tel(v.sectie, 'stellingen')
    for (const c of h.casussen) for (const d of c.deelvragen) tel(d.sectie, 'casus')
    for (const v of h.open) tel(v.sectie, 'open')
    for (const v of h.kernfeiten) tel(v.sectie, 'kernfeiten')
  }
  return m
}

export function berekenDekking(): SectieDekking[] {
  const tellingen = telPerSectie()
  const redenen = new Map(UITZONDERINGEN.map((u) => [u.sectie, u.reden]))
  const oud = new Map<string, number>()
  for (const v of OUD) if (v.sectie) oud.set(v.sectie, (oud.get(v.sectie) ?? 0) + 1)
  return LEERSTOF.flatMap((h) =>
    h.secties.map((s) => {
      const t = tellingen.get(s.id) ?? { mc: 0, stellingen: 0, casus: 0, open: 0, kernfeiten: 0 }
      const totaal = t.mc + t.stellingen + t.casus + t.open + t.kernfeiten
      const inleiding = s.id === `${h.id.toLowerCase()}-inleiding`
      const reden = redenen.get(s.id)
      return { sectie: s.id, titel: s.titel, hoofdstuk: h.id, niveau: s.niveau, ...t, totaal, oud: oud.get(s.id) ?? 0, reden, inleiding, gedekt: totaal > 0 || !!reden || inleiding }
    }),
  )
}

/** Fouten voor `npm run validate`: secties zonder item en zonder reden, uitzonderingen die niet (meer) nodig zijn of niet bestaan. */
export function dekkingsFouten(d: SectieDekking[] = berekenDekking()): string[] {
  const fouten = d.filter((s) => !s.gedekt).map((s) => `dekking: ${kort(s.hoofdstuk)} ${s.sectie} (${s.titel}) heeft geen item en geen reden in de uitzonderingen`)
  const bekend = new Set(d.map((s) => s.sectie))
  for (const u of UITZONDERINGEN) {
    if (!bekend.has(u.sectie)) fouten.push(`dekking: uitzondering ${u.sectie} is geen sectie van H1–H16${HOOFDSTUK_VAN_SECTIE.has(u.sectie) ? '' : ' (bestaat niet)'}`)
  }
  return fouten
}

/** Markdownrapport (bronnen/bloedsomloop/dekking.md). */
export function dekkingRapport(d: SectieDekking[] = berekenDekking()): string {
  const r: string[] = ['# Dekking vragenbank MFP bloedsomloop', '', 'Gemaakt door `node scripts/bloed/dekking.mjs` uit `src/vakken/bloedsomloop/data/bank.json` (niet met de hand aanpassen).', 'Per sectie van H1–H16: aantal items (mc, stellingen, casusdeelvragen, open, kernfeiten) of de reden uit `UITZONDERINGEN_*.json`. "Oud" = oude examenvragen die naar de sectie verwijzen (ter info, telt niet voor de dekking).', '']
  const gedekt = d.filter((s) => s.totaal > 0).length
  r.push(`**${d.length} secties**: ${gedekt} met items, ${d.filter((s) => !s.totaal && s.reden).length} met een reden, ${d.filter((s) => !s.totaal && !s.reden && s.inleiding).length} inleidingen zonder kop, **${d.filter((s) => !s.gedekt).length} zonder dekking**.`, '')
  for (const h of LEERSTOF) {
    const rij = d.filter((s) => s.hoofdstuk === h.id)
    const som = rij.reduce((a, s) => a + s.totaal, 0)
    r.push(`## H${nummer(h.id)} ${h.titel} (${som} items)`, '', '| sectie | mc | st | casus | open | kf | totaal | oud | opmerking |', '|---|---|---|---|---|---|---|---|---|')
    for (const s of rij) {
      const opm = s.totaal ? '' : s.reden ? `uitzondering: ${s.reden}` : s.inleiding ? 'inleiding vóór de eerste kop (geen kop in SECTIES.json)' : '**GEEN DEKKING**'
      r.push(`| ${s.niveau === 4 ? '↳ ' : ''}${s.titel} \`${s.sectie}\` | ${s.mc} | ${s.stellingen} | ${s.casus} | ${s.open} | ${s.kernfeiten} | ${s.totaal} | ${s.oud} | ${opm.replace(/\|/g, '/')} |`)
    }
    r.push('')
  }
  return r.join('\n')
}
