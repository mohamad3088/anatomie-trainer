// Open antwoorden laten beoordelen door Claude via de Vite-devserverproxy (/api/claude). Sleutel staat in .env.local.
export type ClaudeOordeel = { punten: 0 | 0.5 | 1; feedback: string };

const SYSTEEM = `Je bent een strenge maar eerlijke assistent-examinator anatomie (KU Leuven, 1e bachelor geneeskunde). Je beoordeelt het antwoord van de student UITSLUITEND aan de hand van de meegegeven brontekst uit de samenvatting. Verzin geen extra feiten en reken niets goed wat niet in de brontekst staat. Latijnse namen moeten juist zijn; een fout in de uitgang wordt getolereerd, een fout in de stam niet. Antwoord enkel met JSON: {"punten": 0 | 0.5 | 1, "feedback": "<korte feedback in het Nederlands, max 3 zinnen>"}.`;

export async function claudeBeschikbaar(): Promise<boolean> {
  if (!import.meta.env.DEV) return false;
  try { const r = await fetch("/api/claude", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ ping: true, system: "ping", messages: [{ role: "user", content: "ping" }] }) }); return r.status !== 400 && r.status !== 404; } catch { return false; }
}

export async function beoordeelOpenAntwoord(vraag: string, brontekst: string, antwoord: string): Promise<ClaudeOordeel> {
  const r = await fetch("/api/claude", {
    method: "POST", headers: { "content-type": "application/json" },
    body: JSON.stringify({ system: SYSTEEM, messages: [{ role: "user", content: `VRAAG: ${vraag}\n\nBRONTEKST (juiste antwoord):\n${brontekst}\n\nANTWOORD VAN DE STUDENT:\n${antwoord || "(leeg)"}` }] }),
  });
  if (!r.ok) throw new Error((await r.text()).slice(0, 200));
  const j = await r.json();
  const tekst: string = j.content?.[0]?.text ?? "";
  const m = tekst.match(/\{[\s\S]*\}/);
  if (!m) throw new Error("Onverwacht antwoord van Claude");
  const o = JSON.parse(m[0]);
  const p = [0, 0.5, 1].includes(o.punten) ? o.punten : 0;
  return { punten: p, feedback: String(o.feedback ?? "") };
}
