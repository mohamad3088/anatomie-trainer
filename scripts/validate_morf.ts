// Controle van Morfologie der tanden (onderdeel van `npm run validate`, aangeroepen vanuit scripts/validate.ts).
// 1. samenvatting.json bestaat, heeft MO0–MO6 en MOZ1, en elke figuur staat in public/figs-morf/fig/;
// 2. de negen inhoudsbestanden (FORMAAT.md): Zod + verwijzingen (tand-id's, kolommen, regels, beeldpaden in public/figs-morf/).
// Een inhoudsbestand dat nog ontbreekt is (in fase 1) een WAARSCHUWING, geen fout.
import fs from "node:fs";
import path from "node:path";
import { INHOUD_NAMEN, LEEG, SCHEMAS, controleerVerwijzingen, type Inhoud } from "../src/vakken/morfologie/schema";

export function valideerMorf(root = path.resolve(".")): number {
  const map = path.join(root, "src/vakken/morfologie/inhoud");
  const figs = path.join(root, "public/figs-morf");
  const fouten: string[] = [];
  const waarschuwingen: string[] = [];

  const samPad = path.join(map, "samenvatting.json");
  if (!fs.existsSync(samPad)) fouten.push("samenvatting.json ontbreekt (draai python scripts/morf/extract_samenvatting.py)");
  else {
    const sam = JSON.parse(fs.readFileSync(samPad, "utf8")) as { hoofdstukken: { id: string; secties: { blokken: { t: string; bestand?: string }[] }[] }[]; grotelijn: { id: string; secties: { blokken: { t: string; bestand?: string }[] }[] } };
    const codes = sam.hoofdstukken.map((h) => h.id);
    for (let i = 0; i <= 6; i++) if (!codes.includes(`MO${i}`)) fouten.push(`samenvatting: hoofdstuk MO${i} ontbreekt`);
    if (sam.grotelijn?.id !== "MOZ1") fouten.push("samenvatting: grote lijn (MOZ1) ontbreekt");
    const delen = [...sam.hoofdstukken, sam.grotelijn];
    const figuren = delen.flatMap((h) => h.secties.flatMap((s) => s.blokken.filter((b) => b.t === "figuur").map((b) => b.bestand!)));
    for (const f of figuren) if (!fs.existsSync(path.join(figs, "fig", f))) fouten.push(`figuur fig/${f} ontbreekt in public/figs-morf`);
    console.log(`morfologie: ${delen.length} delen, ${delen.reduce((n, h) => n + h.secties.length, 0)} secties, ${new Set(figuren).size} figuren`);
  }

  const inhoud = { ...LEEG } as Record<string, unknown>;
  const aanwezig: string[] = [];
  for (const naam of INHOUD_NAMEN) {
    const pad = path.join(map, `${naam}.json`);
    if (!fs.existsSync(pad)) {
      waarschuwingen.push(`${naam}.json ontbreekt nog`);
      continue;
    }
    let ruw: unknown;
    try {
      ruw = JSON.parse(fs.readFileSync(pad, "utf8"));
    } catch (e) {
      fouten.push(`${naam}.json is geen geldige JSON: ${(e as Error).message}`);
      continue;
    }
    const r = SCHEMAS[naam].safeParse(ruw);
    if (!r.success) {
      for (const i of r.error.issues.slice(0, 15)) fouten.push(`${naam}.json ${i.path.join(".")}: ${i.message}`);
      if (r.error.issues.length > 15) fouten.push(`${naam}.json: nog ${r.error.issues.length - 15} fouten`);
      continue;
    }
    inhoud[naam] = r.data;
    aanwezig.push(`${naam} (${Array.isArray(r.data) ? r.data.length : "tabel"})`);
  }
  fouten.push(...controleerVerwijzingen(inhoud as Inhoud, (p) => fs.existsSync(path.join(figs, p))));

  console.log(`morfologie: inhoud aanwezig: ${aanwezig.join(", ") || "geen"}`);
  for (const w of waarschuwingen) console.warn(`morfologie: waarschuwing: ${w}`);
  if (fouten.length) {
    console.error(`morfologie: ${fouten.length} fouten`);
    for (const f of fouten.slice(0, 60)) console.error("  " + f);
    return 1;
  }
  console.log("morfologie: controle geslaagd");
  return 0;
}
