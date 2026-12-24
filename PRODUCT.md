# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

React app recovered from the original Emergent build (`archive/emergent/source`), rebuilt as a standalone project.
Hosting on Vercel (owner's choice); backend as Vercel Functions under `/api`; logins via Supabase Auth; data in Supabase Postgres.
Code lives at github.com/cilwal-oss/spa-connect-nepal (private).

## Users

- **Visitors**: spa, salon and wellness business owners and managers in Nepal; hotel/resort operators; therapists and
  students; training institutes; industry suppliers. They enquire, take the business assessment, register for courses
  and order equipment.
- **Signed-in customers**: the same visitors after creating an account. They return to see their orders, enquiries,
  assessment reports and job applications.
- **Staff (admin + "team" role)**: the owner plus a small team. They work through new enquiries, move leads through the
  pipeline, log calls and notes, schedule follow-ups, process orders, review applications and keep courses, jobs and
  products up to date. They work on both laptop and phone, equally.

## Product Purpose

Spa Connect Nepal is an integrated business partner for the wellness industry: consultancy, digital marketing, HR and
recruitment, training (Spa Academy), luxury spa advisory and a B2B equipment and supplies store, under one roof.
The website turns visitors into leads and orders; the admin turns those into clients. Success for staff means no
enquiry goes unanswered and every lead has a clear next step.

## Positioning

A wellness-only partner that covers strategy, marketing, people, training and supplies together, shaped for operating
in Nepal (Kathmandu, Pokhara, Lumbini).

## Operating Context

- Every website form, assessment and order lands in one leads pipeline with a source (consultation, digital_marketing,
  luxury_advisory, assessment, training, corporate_training, employer, contact, partnership, order, manual, …).
- Lead stages: New Lead → Contacted → Qualified → Consultation → Proposal Sent → Negotiation → Converted / Lost.
- Staff log interactions as note, call, email, meeting or consultation; set follow-up dates, owner and estimated value (NPR).
- Orders are confirmed by the team after checkout (delivery is arranged per order). Prices in NPR with Indian-style grouping (2,85,000).
- Customers often prefer WhatsApp and phone over email.

## Capabilities and Constraints

- Public site: must stay a faithful copy of the Emergent version (owner's explicit requirement).
- Redesign scope: the admin dashboard and the customer account area only.
- Admin sections: Dashboard, Leads & Pipeline (board + table, detail drawer), Assessments, Courses, Jobs & Applications,
  Products, Orders, Team & Roles (admin-only).
- Roles: `admin`, `team`, customer. Existing Emergent accounts cannot be migrated; users re-register.
- Undecided: whether assessment reports are written by AI (needs a key) or by rules; how existing Emergent leads/orders are imported.

## Brand Commitments

Name "Spa Connect Nepal", tagline "Your integrated business partner". Logo at `archive/emergent/img/logo-tight.png`.
Incumbent palette and type (EB Garamond + Manrope, deep teal/ink/sand) are the brand's — the redesign keeps them.

## Evidence on Hand

Real products (12), courses (8) and articles (3) in `archive/emergent/api/`. No real leads, orders or testimonials in the
repo; never fabricate them — use clearly empty states.

## Product Principles

- Every lead has a visible next step: who owns it and when it is followed up.
- Show less, but make it obvious: one primary task per screen, details on demand.
- Built for quick checks on a phone as much as long sessions at a desk.
- Nothing a customer submits is ever lost or silently dropped.

## Accessibility & Inclusion

Staff and customers read English as a second language for many; plain words over jargon. Keyboard and screen-reader
access for all admin actions; touch targets sized for phone use.
