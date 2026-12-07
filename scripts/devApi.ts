// Dev-only API (alleen in `npm run dev`): labels opslaan en Claude-proxy voor open antwoorden.
import type { Plugin } from "vite";
import fs from "node:fs";
import path from "node:path";

function readBody(req: any): Promise<string> {
  return new Promise((res, rej) => { let d = ""; req.on("data", (c: any) => (d += c)); req.on("end", () => res(d)); req.on("error", rej); });
}

export function devApi(): Plugin {
  return {
    name: "anatomie-dev-api",
    apply: "serve",
    configureServer(server) {
      const root = server.config.root;
      server.middlewares.use("/api/save-labels", async (req, res) => {
        try {
          const { hoofdstuk, figuur } = JSON.parse(await readBody(req));
          const file = path.join(root, "src/content", `${hoofdstuk}.json`);
          const data = JSON.parse(fs.readFileSync(file, "utf8"));
          const i = data.figuren.findIndex((f: any) => f.id === figuur.id);
          if (i >= 0) data.figuren[i] = figuur; else data.figuren.push(figuur);
          fs.writeFileSync(file, JSON.stringify(data, null, 2) + "\n");
          res.setHeader("content-type", "application/json"); res.end('{"ok":true}');
        } catch (e: any) { res.statusCode = 500; res.end(JSON.stringify({ ok: false, error: String(e.message) })); }
      });
      server.middlewares.use("/api/save-preparaat", async (req, res) => {
        try {
          const { preparaat } = JSON.parse(await readBody(req));
          const file = path.join(root, "src/vakken/histologie/data/preparaten.json");
          const ruw = fs.readFileSync(file, "utf8");
          const data = JSON.parse(ruw);
          const i = data.findIndex((p: any) => p.id === preparaat.id);
          if (i < 0) throw new Error("preparaat niet gevonden");
          data[i] = preparaat;
          const tekst = JSON.stringify(data, null, 1) + (ruw.endsWith("\n") ? "\n" : "");
          fs.writeFileSync(file, ruw.includes("\r\n") ? tekst.replace(/\n/g, "\r\n") : tekst);
          res.setHeader("content-type", "application/json"); res.end('{"ok":true}');
        } catch (e: any) { res.statusCode = 500; res.end(JSON.stringify({ ok: false, error: String(e.message) })); }
      });
      server.middlewares.use("/api/figs", (_req, res) => {
        const dir = path.join(root, "public/figs");
        const files = fs.existsSync(dir) ? fs.readdirSync(dir).filter((f) => /\.(png|jpe?g|webp)$/i.test(f)) : [];
        res.setHeader("content-type", "application/json"); res.end(JSON.stringify(files));
      });
      server.middlewares.use("/api/patch-structuur", async (req, res) => {
        try {
          const { hoofdstuk, id, patch } = JSON.parse(await readBody(req));
          const file = path.join(root, "src/content", `${hoofdstuk}.json`);
          const data = JSON.parse(fs.readFileSync(file, "utf8"));
          const s = data.structuren.find((x: any) => x.id === id);
          if (!s) throw new Error("structuur niet gevonden");
          for (const [k, v] of Object.entries(patch)) { if (v === null || v === false) delete s[k]; else s[k] = v; }
          fs.writeFileSync(file, JSON.stringify(data, null, 2) + "\n");
          res.setHeader("content-type", "application/json"); res.end('{"ok":true}');
        } catch (e: any) { res.statusCode = 500; res.end(JSON.stringify({ ok: false, error: String(e.message) })); }
      });
      server.middlewares.use("/api/claude", async (req, res) => {
        try {
          const key = process.env.ANTHROPIC_API_KEY || readEnvLocal(root);
          if (!key) { res.statusCode = 400; res.end(JSON.stringify({ error: "Geen ANTHROPIC_API_KEY in .env.local" })); return; }
          const body = JSON.parse(await readBody(req));
          const r = await fetch("https://api.anthropic.com/v1/messages", {
            method: "POST",
            headers: { "content-type": "application/json", "x-api-key": key, "anthropic-version": "2023-06-01" },
            body: JSON.stringify({ model: "claude-sonnet-5-5", max_tokens: 800, system: body.system, messages: body.messages }),
          });
          res.setHeader("content-type", "application/json"); res.statusCode = r.status; res.end(await r.text());
        } catch (e: any) { res.statusCode = 500; res.end(JSON.stringify({ error: String(e.message) })); }
      });
    },
  };
}

function readEnvLocal(root: string): string | undefined {
  try {
    const t = fs.readFileSync(path.join(root, ".env.local"), "utf8");
    return t.split(/\r?\n/).map((l) => l.match(/^ANTHROPIC_API_KEY\s*=\s*(.+)$/)?.[1]?.trim()).find(Boolean);
  } catch { return undefined; }
}
