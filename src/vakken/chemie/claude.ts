// Optioneel, alleen in `npm run dev`: Claude beoordeelt een getypte verantwoording tegen DEZELFDE rubriek die de
// student ziet (via de dev-proxy /api/claude; de sleutel staat alleen in .env.local, nooit in code of op de site).
// Het voorstel vinkt rubriekpunten voor; de student bevestigt zelf. De waarheid blijft de rubriek uit de data.
import type { Opgave } from './types'

const SYSTEEM = `Je bent assistent-examinator chemie (1e bachelor tandheelkunde, KU Leuven). Je krijgt een meerkeuzevraag, het juiste antwoord, een rubriek met de vereiste redeneerstappen en de schriftelijke verantwoording van een student. Beoordeel UITSLUITEND welke rubriekpunten in de verantwoording staan (ook in andere woorden, maar inhoudelijk juist). Verzin geen extra eisen. Antwoord enkel met JSON: {"punten": [true|false, ...] (één per rubriekpunt, in volgorde), "feedback": "<max 2 zinnen in het Nederlands>"}.`

export async function beoordeelVerantwoording(o: Pick<Opgave, 'stam' | 'opties' | 'rubriek'>, tekst: string): Promise<{ punten: boolean[]; feedback: string }> {
  const juist = o.opties.filter((x) => x.juist).map((x) => x.tekst).join(' + ')
  const rubriek = o.rubriek.map((p, i) => `${i + 1}. ${p.tekst}`).join('\n')
  const r = await fetch('/api/claude', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ system: SYSTEEM, messages: [{ role: 'user', content: `VRAAG: ${o.stam}\nJUIST ANTWOORD: ${juist}\n\nRUBRIEK:\n${rubriek}\n\nVERANTWOORDING VAN DE STUDENT:\n${tekst || '(leeg)'}` }] }),
  })
  if (!r.ok) throw new Error((await r.text()).slice(0, 200))
  const j = await r.json()
  const m = String(j.content?.[0]?.text ?? '').match(/\{[\s\S]*\}/)
  if (!m) throw new Error('Onverwacht antwoord van Claude')
  const uit = JSON.parse(m[0]) as { punten?: unknown[]; feedback?: unknown }
  return { punten: o.rubriek.map((_, i) => uit.punten?.[i] === true), feedback: String(uit.feedback ?? '') }
}
