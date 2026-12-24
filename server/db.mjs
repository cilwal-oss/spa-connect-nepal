import { readFileSync } from "node:fs";

// One tiny interface over two drivers: q(text, params) -> rows.
// Production: DATABASE_URL (Supabase Postgres). Local dev/tests: PGlite, in-process Postgres.
let ready;

export function db() {
  ready ||= connect().catch((e) => { ready = null; throw e; }); // retry on the next request
  return ready;
}

async function connect() {
  let q;
  if (process.env.DATABASE_URL) {
    const { default: postgres } = await import("postgres");
    const sql = postgres(process.env.DATABASE_URL, { prepare: false, max: 3 });
    q = (text, params = []) => sql.unsafe(text, params);
  } else {
    const { PGlite } = await import("@electric-sql/pglite");
    const pg = new PGlite(process.env.PGLITE_DIR || undefined); // undefined = in memory
    q = async (text, params = []) => (await pg.query(text, params)).rows;
  }
  await migrate(q);
  return q;
}

const SCHEMA = `
create table if not exists users (
  id text primary key, email text, name text, role text not null default 'client',
  created_at timestamptz not null default now()
);
create table if not exists leads (
  id uuid primary key default gen_random_uuid(),
  name text not null, email text, phone text, company text, location text,
  source text not null default 'manual', service_interest text, message text,
  stage text not null default 'New Lead', assigned_to text references users(id) on delete set null,
  follow_up_date text, next_step text, value_npr integer not null default 0,
  unread boolean not null default true, user_id text,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create index if not exists leads_email on leads (lower(email));
create table if not exists lead_events (
  id uuid primary key default gen_random_uuid(),
  lead_id uuid not null references leads(id) on delete cascade,
  kind text not null, text text, data jsonb not null default '{}', author text,
  created_at timestamptz not null default now()
);
create index if not exists lead_events_lead on lead_events (lead_id, created_at);
create table if not exists enquiries (
  id uuid primary key default gen_random_uuid(), reference text not null,
  user_id text, email text, source text not null, service_interest text, message text,
  payload jsonb not null, lead_id uuid references leads(id) on delete set null,
  created_at timestamptz not null default now()
);
create table if not exists orders (
  id uuid primary key default gen_random_uuid(), order_no text unique not null,
  user_id text, customer jsonb not null, items jsonb not null, total integer not null,
  status text not null default 'Pending confirmation', payment_status text not null default 'Unpaid',
  lead_id uuid references leads(id) on delete set null,
  created_at timestamptz not null default now()
);
create table if not exists assessments (
  id uuid primary key default gen_random_uuid(), token text not null,
  user_id text, contact jsonb not null, answers jsonb not null,
  score int not null, maturity text not null, pillars jsonb not null, report jsonb not null,
  ai_generated boolean not null default false, consultation_requested boolean not null default false,
  consultation jsonb, lead_id uuid references leads(id) on delete set null,
  created_at timestamptz not null default now()
);
create table if not exists items (
  id uuid primary key default gen_random_uuid(), kind text not null, slug text not null,
  data jsonb not null, created_at timestamptz not null default now(), unique (kind, slug)
);
create table if not exists applications (
  id uuid primary key default gen_random_uuid(), job_id uuid, job_title text,
  user_id text, data jsonb not null, status text not null default 'New',
  created_at timestamptz not null default now()
);
`;

const JSON_COLS = {
  items: ["data"], lead_events: ["data"], enquiries: ["payload"], orders: ["customer", "items"],
  assessments: ["contact", "answers", "pillars", "report", "consultation"], applications: ["data"],
};

export async function migrate(q) {
  for (const stmt of SCHEMA.split(";").map((s) => s.trim()).filter(Boolean)) await q(stmt);
  // Repair rows the first deploy stored double-encoded (postgres.js JSON-encoded a string sent to a ::jsonb param).
  for (const [table, cols] of Object.entries(JSON_COLS))
    for (const c of cols) await q(`update ${table} set ${c} = (${c} #>> '{}')::jsonb where jsonb_typeof(${c}) = 'string'`);
  // Seed the catalogue recovered from the old site, once per kind. The marker row means a kind
  // the owner later empties on purpose is never re-seeded, and an interrupted seed resumes.
  await q("create table if not exists seeded (kind text primary key)");
  const done = new Set((await q("select kind from seeded")).map((r) => r.kind));
  for (const kind of ["products", "courses", "articles", "jobs"]) {
    if (done.has(kind)) continue;
    const rows = JSON.parse(readFileSync(new URL(`./seed/${kind}.json`, import.meta.url), "utf8")).map(({ id, slug, created_at, ...data }) => ({
      id, data, slug: slug || data.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""),
      created_at: created_at || data.published_at || new Date().toISOString(),
    }));
    // One round trip per kind: slow cold starts against a far-away database were cutting the seed short.
    await q(`insert into items (id, kind, slug, data, created_at)
      select (r->>'id')::uuid, $1, r->>'slug', r->'data', (r->>'created_at')::timestamptz from jsonb_array_elements($2::text::jsonb) r
      on conflict do nothing`, [kind, JSON.stringify(rows)]);
    await q("insert into seeded (kind) values ($1) on conflict do nothing", [kind]);
  }
}
