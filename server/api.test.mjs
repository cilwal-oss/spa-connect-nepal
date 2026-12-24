import { test } from "node:test";
import assert from "node:assert/strict";

process.env.DEV_AUTH = "1";
delete process.env.DATABASE_URL;
delete process.env.PGLITE_DIR; // in-memory database
const { handle } = await import("./routes.mjs");
const { scoreAssessment } = await import("./assessment.mjs");

const as = (role) => ({ authorization: `Bearer dev:${role}@test.np:${role}` });
const call = async (method, path, body, headers = {}) => {
  const [p, qs] = path.split("?");
  return handle({ method, path: `/api${p}`, query: Object.fromEntries(new URLSearchParams(qs)), body, headers });
};
const ok = async (...a) => { const r = await call(...a); assert.equal(r.status, 200, JSON.stringify(r.body)); return r.body; };

test("catalogue is seeded and public", async () => {
  assert.equal((await ok("GET", "/products")).length, 12);
  assert.equal((await ok("GET", "/products?category=Spa Equipment")).every((p) => p.category === "Spa Equipment"), true);
  assert.equal((await ok("GET", "/courses/foundation-in-spa-therapy")).title, "Foundation in Spa Therapy");
  assert.equal((await call("GET", "/articles/nope")).status, 404);
});

test("enquiries from one email become one client thread", async () => {
  const e = { name: "Sabina", email: "Sabina@Glow.np", source: "consultation", message: "Need an audit" };
  const first = await ok("POST", "/enquiries", e);
  const second = await ok("POST", "/enquiries", { ...e, source: "contact", message: "Following up" });
  assert.equal(first.id, second.id);
  assert.match(first.reference, /^SCN-/);
  const thread = await ok("GET", `/admin/leads/${first.id}`, null, as("team"));
  assert.equal(thread.events.filter((x) => x.kind === "enquiry").length, 2);
  assert.equal((await call("POST", "/enquiries", { ...e, email: "bad" })).status, 422);
  assert.equal((await call("POST", "/enquiries", { ...e, source: "hack" })).status, 422);
});

test("staff routes are closed to the public and to clients", async () => {
  assert.equal((await call("GET", "/admin/leads")).status, 401);
  assert.equal((await call("GET", "/admin/leads", null, as("client"))).status, 403);
  assert.equal((await call("GET", "/users", null, as("team"))).status, 403);
  await ok("GET", "/users", null, as("admin"));
});

test("logging an entry settles the next step and leaves 'needs you'", async () => {
  const { id } = await ok("POST", "/enquiries", { name: "Rajan", email: "rajan@lake.np", source: "luxury_advisory" });
  const needs = async () => (await ok("GET", "/admin/leads?view=needs", null, as("team"))).some((l) => l.id === id);
  assert.equal(await needs(), true);
  const after = await ok("POST", `/admin/leads/${id}/log`, { kind: "call", text: "Visit Thursday", next_step: "Confirm visit", follow_up_date: "2999-01-01" }, as("team"));
  assert.equal(after.next_step, "Confirm visit");
  assert.equal(after.stage, "Contacted");
  assert.equal(await needs(), false);
  await ok("PATCH", `/admin/leads/${id}`, { follow_up_date: "2000-01-01" }, as("team"));
  assert.equal(await needs(), true, "overdue follow-up comes back");
});

test("orders take prices from the catalogue, not the browser", async () => {
  const [p] = await ok("GET", "/products");
  const body = { name: "Pema", email: "client@test.np", phone: "98000", city: "Kathmandu", address: "Thamel", items: [{ product_id: p.id, qty: 2, price_npr: 1 }] };
  assert.equal((await call("POST", "/orders", body)).status, 401);
  const o = await ok("POST", "/orders", body, as("client"));
  assert.equal(o.total, p.price_npr * 2);
  assert.equal((await ok("GET", "/my/orders", null, as("client"))).length, 1);
  assert.equal((await call("POST", "/orders", { ...body, items: [{ product_id: p.id, qty: -1 }] }, as("client"))).status, 422);
});

test("assessment report needs its token", async () => {
  const answers = { business_name: "Glow", location: "Pokhara", operating_status: "1-3", has_sops: "no", goals: ["retention"], marketing_activities: ["social"] };
  const { id, token } = await ok("POST", "/assessments", { answers, contact_name: "Asha", email: "asha@glow.np" });
  assert.equal((await call("GET", `/assessments/${id}`)).status, 404);
  const r = await ok("GET", `/assessments/${id}?token=${token}`);
  assert.equal(r.token, undefined);
  assert.ok(r.report.action_plan.length === 3 && r.report.services.length >= 1);
  const pdf = await call("GET", `/assessments/${id}/pdf?token=${token}`);
  assert.equal(pdf.raw.subarray(0, 4).toString(), "%PDF");
  await ok("POST", `/assessments/${id}/consultation`, { token, preferred_date: "2027-01-05" });
});

test("scoring ignores questions a visitor never saw", () => {
  const planning = scoreAssessment({ business_name: "New", operating_status: "planning", has_sops: "yes", operational_challenges: ["none"], training_frequency: "monthly", staffing_challenges: ["none"], marketing_activities: ["google", "social", "website", "paid_ads", "ota"], online_booking: "yes", retention_practices: ["loyalty", "membership", "followup", "crm"] });
  assert.equal(planning.score, 100);
  assert.equal(planning.maturity, "Advanced");
  const empty = scoreAssessment({ business_name: "X", has_sops: "no", training_frequency: "none", online_booking: "no" });
  assert.ok(empty.score < 40, String(empty.score));
});

test("admins cannot demote themselves", async () => {
  const me = await ok("GET", "/me", null, as("admin"));
  assert.equal((await call("PATCH", `/users/${me.id}/role`, { role: "team" }, as("admin"))).status, 422);
});

test("rows stored double-encoded are repaired on start-up", async () => {
  const { db, migrate } = await import("./db.mjs");
  const q = await db();
  await q("insert into items (kind, slug, data) values ('jobs', 'broken', to_jsonb($1::text))", [JSON.stringify({ title: "Broken", status: "open" })]);
  await migrate(q);
  const [r] = await q("select jsonb_typeof(data) as t, data->>'status' as s from items where slug = 'broken'");
  assert.deepEqual(r, { t: "object", s: "open" });
  assert.ok((await ok("GET", "/jobs")).some((j) => j.title === "Broken"));
});

test("Supabase sign-in: confirmed emails only, ADMIN_EMAILS become admin", async () => {
  const realFetch = globalThis.fetch;
  Object.assign(process.env, { SUPABASE_URL: "https://x.supabase.co/rest/v1/", SUPABASE_ANON_KEY: "anon", ADMIN_EMAILS: "boss@spa.np" });
  const people = {
    good: { id: "u-good", email: "Boss@spa.np", email_confirmed_at: "2026-12-24T00:00:00Z", user_metadata: { name: "Boss" } },
    unconfirmed: { id: "u-new", email: "client@test.np", email_confirmed_at: null },
  };
  globalThis.fetch = async (url, { headers }) => {
    assert.equal(url, "https://x.supabase.co/auth/v1/user");
    const u = people[headers.Authorization.replace("Bearer ", "")];
    return { ok: !!u, json: async () => u };
  };
  try {
    const me = await ok("GET", "/me", null, { authorization: "Bearer good" });
    assert.deepEqual([me.email, me.role, me.name], ["boss@spa.np", "admin", "Boss"]);
    assert.equal((await call("GET", "/me", null, { authorization: "Bearer unconfirmed" })).status, 401, "unconfirmed email is not signed in");
    assert.equal((await call("GET", "/me", null, { authorization: "Bearer forged" })).status, 401);
    assert.equal((await ok("GET", "/auth/config")).enabled, true);
  } finally {
    globalThis.fetch = realFetch;
    for (const k of ["SUPABASE_URL", "SUPABASE_ANON_KEY", "ADMIN_EMAILS"]) delete process.env[k];
  }
});
