import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { HoofdstukSchema, valideerRelaties } from "../src/content/schema";
import { valideerMorf } from "./validate_morf";
const dir = path.resolve("src/content");
const files = fs.readdirSync(dir).filter((f) => /^H.*\.json$/.test(f));
const all = files.map((f) => ({ f, r: HoofdstukSchema.safeParse(JSON.parse(fs.readFileSync(path.join(dir, f), "utf8"))) }));
let bad = 0;
for (const { f, r } of all) if (!r.success) { bad++; console.error("FOUT", f, JSON.stringify(r.error.issues.slice(0, 10), null, 1)); }
if (bad) process.exit(1);
const ok = all.map((a) => (a as any).r.data);
const ids = new Set<string>(ok.flatMap((h: any) => h.structuren.map((s: any) => s.id)));
let fouten: string[] = [];
for (const h of ok) {
  fouten.push(...valideerRelaties(h, ids));
  for (const f of h.figuren) if (!fs.existsSync(path.resolve("public/figs", f.bestand))) fouten.push(`figuur ontbreekt: ${f.bestand}`);
  console.log(`${h.hoofdstuk}: ${h.structuren.length} structuren, ${h.figuren.length} figuren (${h.figuren.reduce((n: number, f: any) => n + f.labels.length, 0)} labels), ${h.leerstukken.length} leerstukken, ${h.casussen.length} casussen, ${h.functievragen.length} functievragen, ${h.volgordes.length} volgordes, ${h.structuren.filter((s: any) => s.teControleren).length} te controleren`);
}
if (fouten.length) { console.error(fouten.join("\n")); process.exit(1); }
console.log("Validatie geslaagd.");
// celbiologie, histologie en psychologie hebben hun eigen controle (laden de TypeScript via Vite)
for (const vak of ["cel", "histo", "psy", "nefro", "adem", "biostat", "onco", "epi", "zorg", "spijs", "thk-biostat", "thk", "thkbio", "pmz", "chem", "biofys", "mpv", "filo", "bloed"]) {
  const status = spawnSync(process.execPath, [`scripts/${vak}/rapporten.mjs`, "--valideer"], { stdio: "inherit" }).status ?? 1;
  if (status) process.exitCode = status;
}
// Morfologie der tanden: rechtstreeks in TypeScript (scripts/validate_morf.ts)
if (valideerMorf()) process.exitCode = 1;
