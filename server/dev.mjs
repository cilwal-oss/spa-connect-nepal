// Local development: API on :3001 (PGlite database in .data/) and Vite on :5173.
import { createServer } from "node:http";
import { createServer as vite } from "vite";
import { mkdirSync } from "node:fs";

process.env.DEV_AUTH ??= "1";
process.env.PGLITE_DIR ??= "./.data/pg";
mkdirSync("./.data", { recursive: true });
const { handle } = await import("./routes.mjs");

createServer(async (req, res) => {
  const url = new URL(req.url, "http://x");
  let raw = "";
  for await (const chunk of req) raw += chunk;
  let body = {};
  try { body = raw ? JSON.parse(raw) : {}; } catch { res.writeHead(400).end(); return; }
  const out = await handle({ method: req.method, path: url.pathname, query: Object.fromEntries(url.searchParams), body, headers: req.headers });
  if (out.raw) res.writeHead(out.status, { "Content-Type": out.type }).end(out.raw);
  else res.writeHead(out.status, { "Content-Type": "application/json" }).end(JSON.stringify(out.body));
}).listen(3001, "127.0.0.1");

const server = await vite({ server: { host: "127.0.0.1", port: 5173 } });
await server.listen();
console.log("App: http://127.0.0.1:5173   API: http://127.0.0.1:3001/api");
