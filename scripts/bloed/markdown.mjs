// Kleine markdown → Blok[]-omzetting (zelfde blokken als de samenvatting, zie src/vakken/bloedsomloop/inhoud.ts),
// voor de modelantwoorden van de vragenbank en de uitwerkingen van de oude examens (Z2).
// Ondersteunt: alinea's (lege regel), lijsten (- / * / 1.), ```latex-blokken (→ KaTeX), tabellen (| … |).
// **vet** en *cursief* blijven in de tekst staan: Tekst.tsx toont ze.

const isTabelRij = (r) => /^\s*\|.*\|\s*$/.test(r)
const isScheiding = (r) => /^\s*\|?\s*:?-{2,}:?\s*(\|\s*:?-{2,}:?\s*)*\|?\s*$/.test(r)
const cellen = (r) => r.trim().replace(/^\||\|$/g, '').split('|').map((c) => c.trim())

/** @returns {{t:string,[k:string]:unknown}[]} */
export function naarBlokken(md) {
  const regels = String(md ?? '').replace(/\r\n?/g, '\n').split('\n')
  const blokken = []
  let alinea = []
  const sluitAlinea = () => {
    const tekst = alinea.join('\n').trim()
    if (tekst) blokken.push({ t: 'p', tekst })
    alinea = []
  }
  for (let i = 0; i < regels.length; i++) {
    const r = regels[i]
    const fence = /^\s*```\s*(\w*)\s*$/.exec(r)
    if (fence) {
      sluitAlinea()
      const inhoud = []
      i++
      while (i < regels.length && !/^\s*```\s*$/.test(regels[i])) inhoud.push(regels[i++])
      const tekst = inhoud.join('\n').trim()
      if (tekst) blokken.push(fence[1] === 'latex' || fence[1] === 'tex' || fence[1] === '' ? { t: 'formule', tekst } : { t: 'p', tekst })
      continue
    }
    if (isTabelRij(r)) {
      sluitAlinea()
      const rijen = []
      while (i < regels.length && isTabelRij(regels[i])) {
        if (!isScheiding(regels[i])) rijen.push(cellen(regels[i]))
        i++
      }
      i--
      blokken.push({ t: 'tabel', rijen })
      continue
    }
    const ul = /^\s*[-*•]\s+(.*)$/.exec(r)
    const ol = /^\s*(\d+)[.)]\s+(.*)$/.exec(r)
    if (ul || ol) {
      sluitAlinea()
      const soort = ul ? 'ul' : 'ol'
      const items = []
      const start = ol ? Number(ol[1]) : undefined
      while (i < regels.length) {
        const u = /^\s*[-*•]\s+(.*)$/.exec(regels[i])
        const o = /^\s*(\d+)[.)]\s+(.*)$/.exec(regels[i])
        const m = soort === 'ul' ? u : o
        if (m) items.push(soort === 'ul' ? m[1] : m[2])
        else if (regels[i].trim() && /^\s{2,}/.test(regels[i]) && items.length) items[items.length - 1] += `\n${regels[i].trim()}`
        else break
        i++
      }
      i--
      blokken.push(soort === 'ol' && start && start !== 1 ? { t: soort, items, start } : { t: soort, items })
      continue
    }
    if (!r.trim()) sluitAlinea()
    else alinea.push(r)
  }
  sluitAlinea()
  return blokken
}

/** Platte tekst (zonder markdown) voor plaatsen waar geen opmaak kan, zoals een kaartantwoord. */
export const platteTekst = (md) =>
  String(md ?? '')
    .replace(/```\w*\n?/g, '')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/(^|[^*])\*([^*\n]+)\*/g, '$1$2')
    .trim()
