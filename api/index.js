import { handle } from "../server/routes.mjs";

// Vercel function: vercel.json rewrites /api/<path> here as ?__path=<path>.
export default async function (req, res) {
  const { __path = "", ...query } = req.query || {};
  const out = await handle({ method: req.method, path: `/${[].concat(__path).join("/")}`, query, body: req.body, headers: req.headers });
  res.status(out.status);
  if (out.raw) return res.setHeader("Content-Type", out.type).send(out.raw);
  res.setHeader("Cache-Control", "no-store");
  res.json(out.body);
}
