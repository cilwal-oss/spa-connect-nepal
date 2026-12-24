import { randomBytes } from "node:crypto";
import { db } from "./db.mjs";
import { currentUser, isStaff, ROLES, authEnabled, supabaseUrl } from "./auth.mjs";
import { scoreAssessment, reportPdf } from "./assessment.mjs";

export const STAGES = ["New Lead", "Contacted", "Qualified", "Consultation", "Proposal Sent", "Negotiation", "Converted", "Lost"];
const SOURCES = ["consultation", "digital_marketing", "luxury_advisory", "assessment", "training", "corporate_training", "training_partnership", "employer", "hr_application", "hr_services", "contact", "partnership", "order", "manual"];
const LOG_KINDS = ["note", "call", "email", "whatsapp", "meeting", "consultation"];
const ORDER_STATUSES = ["Pending confirmation", "Confirmed", "Shipped", "Delivered", "Cancelled"];
const APP_STATUSES = ["New", "Shortlisted", "Interview", "Placed", "Rejected"];
const KINDS = ["products", "courses", "articles", "jobs"];

class HttpError extends Error {
  constructor(status, detail) { super(detail); this.status = status; }
}
const fail = (status, detail) => { throw new HttpError(status, detail); };

// Trust-boundary helpers: everything from the browser passes through these.
const str = (v, max = 500) => (v == null ? "" : String(v).trim().slice(0, max));
const need = (v, label, max) => str(v, max) || fail(422, `${label} is required`);
const email = (v, required = true) => {
  const e = str(v, 200).toLowerCase();
  if (!e && !required) return "";
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e) ? e : fail(422, "Please enter a valid email address");
};
const oneOf = (v, list, label) => (list.includes(v) ? v : fail(422, `Unknown ${label}`));
const isoDate = (v) => (!v ? null : /^\d{4}-\d{2}-\d{2}$/.test(v) ? v : fail(422, "Dates must be YYYY-MM-DD"));
const json = (v) => JSON.stringify(v ?? {});
export const nepalToday = () => new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Kathmandu" });
const ref = () => `SCN-${randomBytes(3).toString("hex").toUpperCase()}`;
const item = (r) => r && { id: r.id, slug: r.slug, ...r.data, created_at: r.created_at };
const slugify = (s) => str(s, 120).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || randomBytes(3).toString("hex");

// Every client is one conversation: a new submission from a known email joins that client's thread.
async function touchLead(q, p, event) {
  let lead;
  if (p.email) [lead] = await q("select * from leads where lower(email) = $1 order by created_at limit 1", [p.email]);
  if (lead) {
    [lead] = await q(
      `update leads set unread = true, updated_at = now(), phone = coalesce(nullif(phone,''), $2), company = coalesce(nullif(company,''), $3),
       location = coalesce(nullif(location,''), $4), user_id = coalesce(user_id, $5) where id = $1 returning *`,
      [lead.id, p.phone || null, p.company || null, p.location || null, p.user_id || null]);
  } else {
    [lead] = await q(
      `insert into leads (name, email, phone, company, location, source, service_interest, message, user_id)
       values ($1,$2,$3,$4,$5,$6,$7,$8,$9) returning *`,
      [p.name, p.email || null, p.phone || null, p.company || null, p.location || null, p.source, p.service_interest || null, p.message || null, p.user_id || null]);
  }
  await addEvent(q, lead.id, event);
  return lead;
}
const addEvent = (q, lead_id, { kind, text = null, data = {}, author = null }) =>
  q("insert into lead_events (lead_id, kind, text, data, author) values ($1,$2,$3,$4::text::jsonb,$5)", [lead_id, kind, text, json(data), author]);

const LEAD_COLS = `l.*, u.name as assigned_name,
  (select row_to_json(e) from (select kind, text, data, created_at from lead_events where lead_id = l.id and kind <> 'system' order by created_at desc limit 1) e) as last`;

async function canSeeAssessment(q, ctx, id) {
  const [a] = await q("select * from assessments where id = $1", [id]).catch(() => []);
  if (!a) fail(404, "Report not found");
  const user = await ctx.user();
  if (ctx.query.token === a.token || isStaff(user) || (user && a.user_id === user.id)) return a;
  fail(404, "Report not found");
}

const R = [];
const route = (method, path, access, fn) => R.push({ method, parts: path.split("/").filter(Boolean), access, fn });

// ---------- public ----------
// The anon key is public by design (it ships to every browser); row access is enforced here, not by it.
route("GET", "/auth/config", "public", () => ({
  enabled: authEnabled(),
  url: authEnabled() ? supabaseUrl() : null,
  anon_key: authEnabled() ? process.env.SUPABASE_ANON_KEY : null,
  dev: process.env.DEV_AUTH === "1" && !process.env.VERCEL,
}));

for (const kind of ["products", "courses", "articles"]) {
  route("GET", `/${kind}`, "public", async ({ q, query }) => {
    const rows = (await q("select * from items where kind = $1 order by created_at", [kind])).map(item).filter((r) => r.published !== false);
    const term = str(query.q, 100).toLowerCase();
    return rows.filter((r) => (!term || JSON.stringify(r).toLowerCase().includes(term)) && (!query.category || r.category === query.category));
  });
  route("GET", `/${kind}/:slug`, "public", async ({ q, params }) => {
    const [r] = await q("select * from items where kind = $1 and slug = $2", [kind, params.slug]);
    const it = item(r);
    return it && it.published !== false ? it : fail(404, "Not found");
  });
}
route("GET", "/jobs", "public", async ({ q }) =>
  (await q("select * from items where kind = 'jobs' order by created_at desc")).map(item).filter((j) => j.status === "open"));

route("POST", "/enquiries", "public", async ({ q, body, user }) => {
  const me = await user();
  const p = {
    name: need(body.name, "Name", 120), email: email(body.email), phone: str(body.phone, 40), company: str(body.company, 160),
    location: str(body.location, 120), message: str(body.message, 5000), source: oneOf(body.source, SOURCES, "source"),
    service_interest: str(body.service_interest, 1000), user_id: me?.id,
  };
  const details = Object.fromEntries(Object.entries(body.details || {}).slice(0, 20).map(([k, v]) => [str(k, 60), str(v, 500)]));
  const reference = ref();
  const lead = await touchLead(q, p, { kind: "enquiry", text: p.message, data: { source: p.source, service_interest: p.service_interest, details, reference } });
  await q("insert into enquiries (reference, user_id, email, source, service_interest, message, payload, lead_id) values ($1,$2,$3,$4,$5,$6,$7::text::jsonb,$8)",
    [reference, p.user_id || null, p.email, p.source, p.service_interest, p.message, json({ ...p, details }), lead.id]);
  if (p.source === "employer" && details.role_title) {
    const data = { title: details.role_title, employer: p.company || p.name, location: p.location, type: details.employment_type || "Full-time",
      salary: details.salary || "Negotiable", status: "pending", description: p.message, requirements: [], positions: details.positions || "" };
    await q("insert into items (kind, slug, data) values ('jobs', $1, $2::text::jsonb)", [`${slugify(data.title)}-${randomBytes(2).toString("hex")}`, json(data)]);
  }
  return { id: lead.id, reference, message: "Thank you. Our team will contact you within 1–2 business days." };
});

route("POST", "/assessments", "public", async ({ q, body, user }) => {
  const me = await user();
  const contact = { name: need(body.contact_name, "Name", 120), email: email(body.email), phone: str(body.phone, 40) };
  const answers = body.answers && typeof body.answers === "object" ? body.answers : fail(422, "Answers are required");
  need(answers.business_name, "Business name", 160);
  if (json(answers).length > 20000) fail(422, "Answers are too long");
  const { score, maturity, pillars, report } = scoreAssessment(answers);
  const lead = await touchLead(q, { ...contact, company: str(answers.business_name, 160), location: str(answers.location, 120), source: "assessment", user_id: me?.id },
    { kind: "assessment", data: { score, maturity, pillars } });
  const token = randomBytes(16).toString("hex");
  const [a] = await q(
    `insert into assessments (token, user_id, contact, answers, score, maturity, pillars, report, lead_id)
     values ($1,$2,$3::text::jsonb,$4::text::jsonb,$5,$6,$7::text::jsonb,$8::text::jsonb,$9) returning id`,
    [token, me?.id || null, json(contact), json(answers), score, maturity, json(pillars), json(report), lead.id]);
  await q("update lead_events set data = data || $2::text::jsonb where lead_id = $1 and kind = 'assessment' and not data ? 'id'", [lead.id, json({ id: a.id })]);
  return { id: a.id, token };
});
route("GET", "/assessments/:id", "public", async (ctx) => {
  const { token, contact, user_id, lead_id, ...a } = await canSeeAssessment(ctx.q, ctx, ctx.params.id);
  return a;
});
route("GET", "/assessments/:id/pdf", "public", async (ctx) => {
  const a = await canSeeAssessment(ctx.q, ctx, ctx.params.id);
  return { raw: Buffer.from(await reportPdf(a)), type: "application/pdf" };
});
route("POST", "/assessments/:id/consultation", "public", async (ctx) => {
  const a = await canSeeAssessment(ctx.q, { ...ctx, query: { token: ctx.body.token } }, ctx.params.id);
  const c = { preferred_date: isoDate(ctx.body.preferred_date), message: str(ctx.body.message, 2000) };
  await ctx.q("update assessments set consultation_requested = true, consultation = $2::text::jsonb where id = $1", [a.id, json(c)]);
  if (a.lead_id) {
    await ctx.q("update leads set unread = true, updated_at = now(), next_step = coalesce(next_step, 'Arrange the consultation') where id = $1", [a.lead_id]);
    await addEvent(ctx.q, a.lead_id, { kind: "consultation_request", text: c.message, data: { preferred_date: c.preferred_date, assessment_id: a.id } });
  }
  return { ok: true };
});

async function apply(ctx, job) {
  const me = await ctx.user();
  const b = ctx.body;
  const data = { name: need(b.name, "Name", 120), email: email(b.email), phone: str(b.phone, 40), location: str(b.location, 120),
    role_sought: str(b.role_sought, 160), experience_years: str(b.experience_years, 40), skills: str(b.skills, 2000), message: str(b.message, 5000) };
  await ctx.q("insert into applications (job_id, job_title, user_id, data) values ($1,$2,$3,$4::text::jsonb)",
    [job?.id || null, job ? job.title : "Talent profile", me?.id || null, json(data)]);
  return { message: "Thank you. We'll be in touch if there's a match." };
}
route("POST", "/jobs/:id/apply", "public", async (ctx) => {
  const [r] = await ctx.q("select * from items where kind = 'jobs' and id = $1", [ctx.params.id]).catch(() => []);
  const job = item(r);
  return job?.status === "open" ? apply(ctx, job) : fail(404, "This role is no longer open");
});
route("POST", "/talent", "public", (ctx) => apply(ctx, null));

// ---------- signed in ----------
route("GET", "/me", "user", ({ me }) => me);
const mine = (sql) => ({ q, me }) => q(sql, [me.id, me.email.toLowerCase()]);
route("GET", "/my/orders", "user", mine("select * from orders where user_id = $1 or lower(customer->>'email') = $2 order by created_at desc"));
route("GET", "/my/enquiries", "user", mine("select id, reference, source, service_interest, message, created_at from enquiries where user_id = $1 or email = $2 order by created_at desc"));
route("GET", "/my/assessments", "user", mine("select id, token, answers, score, maturity, created_at from assessments where user_id = $1 or lower(contact->>'email') = $2 order by created_at desc"));
route("GET", "/my/applications", "user", mine("select id, job_title, status, created_at from applications where user_id = $1 or lower(data->>'email') = $2 order by created_at desc"));

route("POST", "/orders", "user", async ({ q, body, me }) => {
  const customer = { name: need(body.name, "Name", 120), email: email(body.email), phone: need(body.phone, "Phone", 40), city: need(body.city, "City", 80),
    address: need(body.address, "Address", 500), notes: str(body.notes, 1000) };
  const wanted = Array.isArray(body.items) ? body.items.slice(0, 50) : [];
  if (!wanted.length) fail(422, "Your cart is empty");
  const items = [];
  for (const w of wanted) {
    const [r] = await q("select * from items where kind = 'products' and id = $1", [str(w.product_id, 60)]).catch(() => []);
    const p = item(r);
    const qty = Math.floor(Number(w.qty));
    if (!p || p.published === false) fail(422, "A product in your cart is no longer available");
    if (!(qty >= 1 && qty <= 999)) fail(422, "Invalid quantity");
    items.push({ product_id: p.id, slug: p.slug, name: p.name, price_npr: p.price_npr, qty }); // price from the catalogue, never the browser
  }
  const total = items.reduce((s, i) => s + i.price_npr * i.qty, 0);
  const lead = await touchLead(q, { ...customer, location: customer.city, source: "order", user_id: me.id }, { kind: "order", data: { total, items: items.length } });
  const [{ n }] = await q("select count(*)::int as n from orders");
  const [o] = await q("insert into orders (order_no, user_id, customer, items, total, lead_id) values ($1,$2,$3::text::jsonb,$4::text::jsonb,$5,$6) returning *",
    [`SCN-${String(1001 + n)}-${randomBytes(1).toString("hex").toUpperCase()}`, me.id, json(customer), json(items), total, lead.id]);
  await q("update lead_events set data = data || $2::text::jsonb where lead_id = $1 and kind = 'order' and not data ? 'order_no'", [lead.id, json({ order_no: o.order_no, id: o.id })]);
  return o;
});

// ---------- staff ----------
route("GET", "/admin/counts", "staff", async ({ q }) => {
  const [r] = await q(`select
    (select count(*)::int from leads where stage not in ('Converted','Lost') and (unread or follow_up_date <= $1)) as needs,
    (select count(*)::int from orders where status = 'Pending confirmation') as orders,
    (select count(*)::int from applications where status = 'New') as applications`, [nepalToday()]);
  return r;
});

route("GET", "/admin/leads", "staff", async ({ q, query, me }) => {
  const where = [], args = [];
  const arg = (v) => (args.push(v), `$${args.length}`);
  const view = query.view || "needs";
  if (view === "needs") where.push(`l.stage not in ('Converted','Lost') and (l.unread or l.follow_up_date <= ${arg(nepalToday())})`);
  if (view === "mine") where.push(`l.assigned_to = ${arg(me.id)}`);
  if (query.stage) where.push(`l.stage = ${arg(oneOf(query.stage, STAGES, "stage"))}`);
  const term = str(query.q, 100);
  if (term) where.push(`(l.name ilike ${arg(`%${term}%`)} or l.email ilike $${args.length} or l.company ilike $${args.length} or l.phone ilike $${args.length})`);
  return q(`select ${LEAD_COLS} from leads l left join users u on u.id = l.assigned_to
    ${where.length ? `where ${where.join(" and ")}` : ""}
    order by ${view === "needs" ? "l.follow_up_date asc nulls last, " : ""}l.updated_at desc limit 300`, args);
});

route("POST", "/admin/leads", "staff", async ({ q, body, me }) => {
  const lead = await touchLead(q, { name: need(body.name, "Name", 120), email: email(body.email, false), phone: str(body.phone, 40), company: str(body.company, 160),
    location: str(body.location, 120), source: "manual", message: str(body.message, 5000) }, { kind: "note", text: str(body.message, 5000) || "Added by hand", author: me.name });
  await q("update leads set unread = false where id = $1", [lead.id]);
  return lead;
});

async function leadThread(q, id) {
  const [lead] = await q(`select ${LEAD_COLS} from leads l left join users u on u.id = l.assigned_to where l.id = $1`, [id]).catch(() => []);
  if (!lead) fail(404, "Client not found");
  lead.events = await q("select * from lead_events where lead_id = $1 order by created_at desc", [id]);
  return lead;
}
route("GET", "/admin/leads/:id", "staff", ({ q, params }) => leadThread(q, params.id));

route("PATCH", "/admin/leads/:id", "staff", async ({ q, params, body, me }) => {
  const before = await leadThread(q, params.id);
  const set = {};
  if ("stage" in body) set.stage = oneOf(body.stage, STAGES, "stage");
  if ("assigned_to" in body) set.assigned_to = body.assigned_to || null;
  if ("follow_up_date" in body) set.follow_up_date = isoDate(body.follow_up_date);
  if ("next_step" in body) set.next_step = str(body.next_step, 300) || null;
  if ("value_npr" in body) set.value_npr = Math.max(0, Math.min(2e9, Math.round(Number(body.value_npr) || 0)));
  for (const k of ["name", "phone", "company", "location"]) if (k in body) set[k] = k === "name" ? need(body.name, "Name", 120) : str(body[k], 160) || null;
  if ("email" in body) set.email = email(body.email, false) || null;
  const keys = Object.keys(set);
  if (!keys.length) return before;
  await q(`update leads set ${keys.map((k, i) => `${k} = $${i + 2}`).join(", ")}, updated_at = now() where id = $1`, [params.id, ...keys.map((k) => set[k])]);
  if (set.stage && set.stage !== before.stage) await addEvent(q, params.id, { kind: "system", text: `Moved to ${set.stage}`, author: me.name });
  if ("assigned_to" in set && set.assigned_to !== before.assigned_to) {
    const [u] = set.assigned_to ? await q("select name from users where id = $1", [set.assigned_to]) : [];
    await addEvent(q, params.id, { kind: "system", text: u ? `Assigned to ${u.name}` : "Unassigned", author: me.name });
  }
  return leadThread(q, params.id);
});

// The signature action: log what happened and settle the next step in one go.
route("POST", "/admin/leads/:id/log", "staff", async ({ q, params, body, me }) => {
  await leadThread(q, params.id);
  const kind = oneOf(body.kind || "note", LOG_KINDS, "entry type");
  const text = str(body.text, 5000);
  if (text) await addEvent(q, params.id, { kind, text, author: me.name });
  const next = str(body.next_step, 300) || null;
  const due = isoDate(body.follow_up_date);
  await q(`update leads set unread = false, updated_at = now(), next_step = $2, follow_up_date = $3,
    stage = case when stage = 'New Lead' and $4 then 'Contacted' else stage end where id = $1`, [params.id, next, due, !!text && kind !== "note"]);
  return leadThread(q, params.id);
});

route("GET", "/admin/orders", "staff", ({ q }) => q("select * from orders order by (status = 'Pending confirmation') desc, created_at desc limit 300"));
route("PATCH", "/admin/orders/:id", "staff", async ({ q, params, body, me }) => {
  const status = body.status ? oneOf(body.status, ORDER_STATUSES, "status") : null;
  const pay = body.payment_status ? oneOf(body.payment_status, ["Unpaid", "Paid"], "payment status") : null;
  const [o] = await q("update orders set status = coalesce($2, status), payment_status = coalesce($3, payment_status) where id = $1 returning *", [params.id, status, pay]).catch(() => []);
  if (!o) fail(404, "Order not found");
  if (o.lead_id) await addEvent(q, o.lead_id, { kind: "system", text: `Order ${o.order_no}: ${[status, pay].filter(Boolean).join(", ")}`, author: me.name });
  return o;
});

route("GET", "/admin/assessments", "staff", ({ q }) => q("select id, lead_id, answers->>'business_name' as business, answers->>'location' as location, contact, score, maturity, consultation_requested, created_at from assessments order by created_at desc limit 300"));

route("GET", "/admin/applications", "staff", async ({ q }) =>
  (await q("select * from applications order by (status = 'New') desc, created_at desc limit 300")).map(({ data, ...a }) => ({ ...data, ...a })));
route("PATCH", "/admin/applications/:id", "staff", async ({ q, params, body }) => {
  const [a] = await q("update applications set status = $2 where id = $1 returning id, status", [params.id, oneOf(body.status, APP_STATUSES, "status")]).catch(() => []);
  return a || fail(404, "Application not found");
});

route("GET", "/admin/items/:kind", "staff", async ({ q, params }) => (await q("select * from items where kind = $1 order by created_at desc", [oneOf(params.kind, KINDS, "kind")])).map(item));
route("POST", "/admin/items/:kind", "staff", async ({ q, params, body }) => {
  const kind = oneOf(params.kind, KINDS, "kind");
  const { id, slug, created_at, ...data } = body || {};
  const base = slugify(slug || data.title || data.name);
  const [taken] = await q("select 1 from items where kind = $1 and slug = $2", [kind, base]);
  const [r] = await q("insert into items (kind, slug, data) values ($1,$2,$3::text::jsonb) returning *", [kind, taken ? `${base}-${randomBytes(2).toString("hex")}` : base, json(data)]);
  return item(r);
});
route("PUT", "/admin/items/:kind/:id", "staff", async ({ q, params, body }) => {
  const { id, slug, created_at, ...data } = body || {};
  const [r] = await q("update items set data = $3::text::jsonb where kind = $1 and id = $2 returning *", [oneOf(params.kind, KINDS, "kind"), params.id, json(data)]).catch(() => []);
  return item(r) || fail(404, "Not found");
});
route("DELETE", "/admin/items/:kind/:id", "staff", async ({ q, params }) => {
  await q("delete from items where kind = $1 and id = $2", [oneOf(params.kind, KINDS, "kind"), params.id]).catch(() => []);
  return { ok: true };
});

route("GET", "/team", "staff", ({ q }) => q("select id, name, email, role from users where role in ('admin','team') order by name"));
route("GET", "/users", "admin", async ({ q }) => ({ users: await q("select * from users order by created_at desc limit 500"), roles: ROLES }));
route("PATCH", "/users/:id/role", "admin", async ({ q, params, body, me }) => {
  const role = oneOf(body.role, ROLES, "role");
  if (params.id === me.id && role !== "admin") fail(422, "You can't remove your own admin access");
  const [u] = await q("update users set role = $2 where id = $1 returning *", [params.id, role]);
  return u || fail(404, "User not found");
});

// ---------- dispatcher ----------
export async function handle({ method, path, query = {}, body = {}, headers = {} }) {
  const parts = path.replace(/^\/?api/, "").split("/").filter(Boolean);
  let match;
  for (const r of R) {
    if (r.method !== method || r.parts.length !== parts.length) continue;
    const params = {};
    if (r.parts.every((p, i) => (p[0] === ":" ? ((params[p.slice(1)] = decodeURIComponent(parts[i])), true) : p === parts[i]))) { match = { r, params }; break; }
  }
  if (!match) return { status: 404, body: { detail: "Not found" } };
  try {
    const q = async (text, params) => (await db())(text, params); // connect only when a route actually queries
    let cached;
    const user = () => (cached ??= currentUser(q, headers));
    const me = match.r.access === "public" ? null : await user();
    if (match.r.access !== "public" && !me) fail(401, "Please sign in");
    if (match.r.access === "staff" && !isStaff(me)) fail(403, "Staff access only");
    if (match.r.access === "admin" && me.role !== "admin") fail(403, "Admins only");
    const out = await match.r.fn({ q, params: match.params, query, body: body || {}, headers, user, me });
    return out?.raw ? { status: 200, raw: out.raw, type: out.type } : { status: 200, body: out ?? null };
  } catch (e) {
    if (e instanceof HttpError) return { status: e.status, body: { detail: e.message } };
    console.error(e);
    return { status: 500, body: { detail: "Something went wrong on our side. Please try again." } };
  }
}
