---
version: 1
slug: "src-pages-admin"
primary_target: "src/pages/admin"
related_targets: ["src/pages/Account.jsx"]
---

# Admin + My account

Mode: Operate. Users: owner plus a small team, laptop and phone equally. Job: answer every enquiry, keep every client moving, confirm orders. Customer side: see your own orders, enquiries, assessments, applications.

## Direction contract

THESIS: Every client is one conversation. The admin opens on people who need you, not on charts; it refuses the KPI-tile dashboard and the eight-column kanban as the home.

OWN-WORLD: Deep teal rail (#073937), white list pane, cream reading pane (#faf9f8). EB Garamond only for names and page titles; Manrope for everything else. Amber (#d89b37 on #fff1dd) marks only "needs you": the next-step band and unread dots. Mint pill for stage. Hairline rules, 12–14px radii, no shadows, wide margins.

STORY: Staff see who is waiting, open one client, read the whole history in time order, log what happened and set the next step in one bar. Nothing a customer sent is ever lost.

FIRST VIEWPORT: Desktop: rail 232px, list 384px ("Needs you" tab default, each row with name, business, source, amber due line), thread fills the rest: serif name, stage pill top right, amber next-step band with owner and "Mark done", the timeline, a pinned log bar at the bottom (Call/Note/Email/Meeting + text + Log). Phone: list full screen; tapping a row opens the thread with the log bar fixed above the keyboard edge.

FORM: Conversation-first threads, #5 on my ordered list. seed:a4e6631796935ca1. Signature interaction: logging an entry also sets or clears the next step in the same action; the item drops out of "Needs you" with a short slide.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
