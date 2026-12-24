# Spa Connect Nepal — moving off Emergent

Owner is moving their own site from Emergent (https://spa-growth-hub.emergent.host) to self-hosting.
Chosen direction: **keep everything** (accounts, saved leads/orders, admin dashboard) — "Full: rebuild backend".

## What we have (all in `archive/emergent/`, saved 2026-12-24 — keep it, the live site may disappear)
- `source/` — the **original React frontend source**, recovered from the public source map (53 files:
  every page, Checkout, Account, Report, full admin: Dashboard, Leads, Orders, Assessments, Products,
  Courses, Jobs, Users, CrudPage). Verified it matches the live bundle.
- `static/js`, `static/css` — the compiled live app + stylesheet (Tailwind already compiled) and their maps.
- `img/` — all site images. `api/*.json` — live products (12), courses (8), articles (3) with every field.
- Not recovered: `package.json`, `tailwind.config.js`, `.env` — must be recreated (deps are visible in the map).

## Frontend facts
- API base: `source/lib/api.js` → `${REACT_APP_BACKEND_URL}/api`, axios; auth header `Bearer <Clerk token>`.
- Auth = **Clerk**. App fetches `GET /api/clerk/config` → `{enabled, publishable_key, proxy_url}`.
  Current Clerk instance belongs to Emergent's account → owner needs their own Clerk app; existing users must re-register.
- Roles from `GET /me`: `admin`, `team`, else normal user.
- Cart lives in localStorage `scn_cart_v1`; checkout `POST /orders {..form, items:[{product_id, qty}]}` (requires sign-in).

## Backend to write (endpoints the app calls)
Public: GET /clerk/config, /products, /products/:slug, /courses, /courses/:slug, /articles, /articles/:slug;
POST /enquiries `{name,email,phone,company,location,message,source,service_interest,details}`;
POST /assessments `{answers, contact_name, email, phone}` → report; GET /assessments/:id?token=, /assessments/:id/pdf?token=;
POST /assessments/:id/consultation; POST /jobs/:id/apply; GET /jobs.
Signed-in: GET /me, /my/orders, /my/enquiries, /my/assessments, /my/applications; POST /orders.
Staff: GET /admin/stats, /admin/leads(?stage=,?open=), /admin/leads/:id, PATCH /admin/leads/:id, POST /admin/leads,
POST /admin/leads/:id/notes, /admin/orders + PATCH, /admin/applications + PATCH, /admin/assessments,
generic CRUD POST/PUT/DELETE /admin/:resource(/:id) (products, courses, jobs, articles?), PATCH /users/:id/role, GET /users, /team.
Report fields the UI reads: score, maturity, pillars, report (text), ai_generated, consultation_requested, answers, created_at.
Scoring + AI report text + PDF were server-side on Emergent and are NOT in the source — must be designed anew.

## Plan
1. Rebuild frontend as a normal React project from `source/` (recreate package.json/tailwind config; or reuse compiled CSS).
2. Backend: Netlify Functions at `/api/*` + Supabase Postgres (data) + Clerk (logins) — all free tiers.
3. Seed products/courses/articles from `api/*.json`. Owner exports existing leads/orders from Emergent admin before cancelling.
4. Host on Netlify; SPA fallback `/* /index.html 200`.

## Needs from the owner
- Accounts: Clerk, Supabase, Netlify (free). Their keys go in env vars — never in the repo.
- Export current leads/orders/assessments from the Emergent admin.
- Decide: AI-written assessment reports (needs an AI API key, small cost) or rule-based report text.

## Other work in this folder
- `site/` — static snapshot of all 36 public pages (pixel-exact, verified by tools/verify.js). Superseded by the plan
  above once the React app runs; still useful as a fallback.
- `archive/handbuilt-v1/` — earliest hand-built version (index/academy/shop). Superseded; safe to delete.
- Hosting decision: **Vercel** (owner chose it; note Hobby plan is non-commercial — Pro is $20/mo). Backend = Vercel Functions under `/api`.
- Code lives at github.com/cilwal-oss/spa-connect-nepal (private, owner's personal account — not the org).
- `tools/` — Playwright (Firefox) helpers: snapshot.js, verify.js, compare.js, probe.js (blocks API writes), forms.js.
