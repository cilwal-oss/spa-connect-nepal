# Spa Connect Nepal: moving off Emergent

The owner is moving their own site from Emergent (https://spa-growth-hub.emergent.host) to self-hosting on **Vercel**.
Code lives at github.com/AI-Biztech-Nepal/spa-connect-nepal (private). Live at https://spa-connect-nepal.vercel.app.

## Status (2026-12-24)
The rebuild runs locally, with the frontend and the full backend.
- Public site: the React app, rebuilt from the recovered source. All 36 public pages match the snapshot height for height (`tools/verify.cjs`).
- Backend: one Vercel function (`api/index.js` → `server/routes.mjs`) on Postgres. `npm test` covers the important flows and all 10 tests pass.
- Admin (`/admin`) and My account (`/account`) are **redesigned** using the impeccable skill. The chosen direction is "Conversations": every client is one thread.
  The design rules are in `DESIGN.md`, and the direction contract is in `.impeccable/surfaces/src-pages-admin.md`.

## Run it locally
`npm install`, then `npm run dev`, then open http://127.0.0.1:5173.
- No accounts are needed. The database is PGlite (real Postgres in-process), stored in `.data/` (git-ignored, safe to delete).
- Sign-in is a dev form (pick Admin / Team / Customer). It only works locally, because `DEV_AUTH` is never on in Vercel.

## Layout
- `src/`: React (Vite and Tailwind 3). Auth goes only through `src/lib/auth.jsx` (Supabase Auth, or the dev sign-in).
- `server/`:
  - `routes.mjs`: every endpoint, with validation at the boundary.
  - `db.mjs`: schema, migration and seed. The catalogue is seeded from `server/seed/*.json` on the first run.
  - `auth.mjs`: Supabase token verification (confirmed emails only) and roles.
  - `assessment.mjs`: the **new rule-based** scoring, report text and PDF. Emergent's version was never recovered.
- Key data rule: website enquiries, assessments and orders from the same email join **one client** (`leads`). Each one adds an event to that client's thread, and the raw submission is also kept in its own table.

## To go live
1. Create accounts:
   - **Supabase:** copy the Postgres connection string (the pooler, port 6543). The tables create themselves on first request.
   - **Supabase Auth:** keep "Confirm email" on, set Site URL to the live domain. The default mailer only reaches project team members; add custom SMTP (e.g. Resend) before customers or staff sign up. Old Emergent users must sign up again.
2. In Vercel, import the GitHub repo and set these env vars (see `.env.example`): `DATABASE_URL`, `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `ADMIN_EMAILS` (your email; that account becomes admin on first sign-in).
3. Bring the old data across: export leads, orders and assessments from the Emergent admin before cancelling. An import script still needs writing once the export format is known.
4. Point the domain, then delete `archive/` and `site/` once the live site is checked.

## Open decisions and known gaps
- Assessment reports are rule-based (no AI). Adding AI-written text later is a contained change in `server/assessment.mjs`.
- No email or WhatsApp notifications when a new enquiry arrives. The CRM shows it, but nobody is pinged.
- No spam protection on public forms (rate limit or captcha) yet.
- Vercel Hobby is non-commercial; Pro is $20/mo.

## Other folders
- `archive/emergent/`: recovered original source, compiled bundle and images. Keep it until the new site is live.
- `site/`: static snapshot of the 36 public pages, used as the visual reference by `tools/verify.cjs`.
- `archive/handbuilt-v1/`: earliest hand-built version. Superseded; safe to delete.
- `tools/`: Playwright (Firefox) helpers: snapshot.cjs, verify.cjs (LIVE / LOCAL env vars), compare.cjs, probe.cjs (blocks API writes), forms.cjs.
