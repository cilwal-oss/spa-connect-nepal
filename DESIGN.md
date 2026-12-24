---
name: Spa Connect Nepal
description: Wellness business partner for Nepal. Public site plus a conversation-first CRM and customer account.
colors:
  teal-dark: "#073937"
  teal: "#0e4a45"
  teal-hover: "#0a3834"
  mint: "#e6f3ee"
  mint-text: "#135c51"
  amber: "#d89b37"
  amber-wash: "#fff1dd"
  amber-text: "#5f401a"
  amber-ink: "#8a5410"
  overdue-wash: "#fbeae5"
  overdue-text: "#a33a2a"
  overdue-dot: "#c2492f"
  cream: "#faf9f8"
  sand: "#f4f1ec"
  line: "#e3e2e1"
  line-soft: "#f1f0ef"
  ink: "#0f293d"
  sub: "#556976"
  muted: "#7b8a94"
  white: "#ffffff"
typography:
  page-title:
    fontFamily: "EB Garamond, Georgia, serif"
    fontSize: "40px"
    fontWeight: 400
    lineHeight: 1.1
  client-name:
    fontFamily: "EB Garamond, Georgia, serif"
    fontSize: "36px"
    fontWeight: 500
    lineHeight: 1.1
  list-title:
    fontFamily: "EB Garamond, Georgia, serif"
    fontSize: "32px"
    fontWeight: 400
    lineHeight: 1
  body:
    fontFamily: "Manrope, system-ui, sans-serif"
    fontSize: "14px"
    fontWeight: 400
    lineHeight: 1.6
  row-title:
    fontFamily: "Manrope, system-ui, sans-serif"
    fontSize: "15px"
    fontWeight: 600
  meta:
    fontFamily: "Manrope, system-ui, sans-serif"
    fontSize: "13px"
    fontWeight: 400
  event-label:
    fontFamily: "Manrope, system-ui, sans-serif"
    fontSize: "11px"
    fontWeight: 700
    letterSpacing: "0.12em"
rounded:
  field: "10px"
  panel: "14px"
  card: "12px"
  pill: "9999px"
spacing:
  row: "18px"
  gutter-phone: "20px"
  gutter-desk: "56px"
  section: "56px"
components:
  button-primary:
    backgroundColor: "{colors.teal-dark}"
    textColor: "{colors.white}"
    rounded: "{rounded.pill}"
    height: "40px"
    padding: "0 20px"
  button-primary-hover:
    backgroundColor: "{colors.teal}"
  button-quiet:
    backgroundColor: "{colors.white}"
    textColor: "{colors.ink}"
    rounded: "{rounded.pill}"
    height: "40px"
  input:
    backgroundColor: "{colors.white}"
    textColor: "{colors.ink}"
    rounded: "{rounded.field}"
    height: "44px"
    padding: "0 14px"
  next-step-band:
    backgroundColor: "{colors.amber-wash}"
    textColor: "{colors.ink}"
    rounded: "{rounded.panel}"
    padding: "16px 20px"
  rail:
    backgroundColor: "{colors.teal-dark}"
    textColor: "{colors.white}"
    width: "232px"
  client-list:
    backgroundColor: "{colors.white}"
    width: "384px"
---

# Design System: Spa Connect Nepal

## Overview

**Creative North Star: "Every client is one conversation."**

This covers the staff CRM (`/admin`) and the customer account (`/account`). The public website keeps the original Emergent design exactly as it was and is not governed by this file beyond the shared palette and faces.

The CRM opens on people who need you, not on charts. A deep teal rail, a white list of clients and a cream reading pane hold one client's whole history in time order. The next step sits pinned above it and a log bar below. Wide margins and hairline rules carry the structure, so the screen stays quiet enough to use on a phone between treatments.

**Key Characteristics:**
- Three panes on desktop (rail 232, list 384, thread fills the rest). On a phone they become two screens: the list, then the thread with the tab bar hidden.
- Amber appears only where something needs a person, never as decoration.
- Serif for people and page names, sans for everything you act on.
- Hairlines and space instead of cards, apart from the few records shown inline in a thread.

## Colors

### Primary
- **Teal Dark** (`#073937`): rail, bottom tab bar, primary buttons, the selected log kind.
- **Teal** (`#0e4a45`): hover on primary buttons, focus ring, caret, links' strong state.

### Secondary
- **Amber** (`#d89b37`) with **Amber Wash** (`#fff1dd`) and **Amber Ink** (`#8a5410`): "needs you" only. Rail badges, unread dots, the next-step band and "due today" lines.

### Neutral
- **Cream** (`#faf9f8`): the reading pane and every full page.
- **White** (`#ffffff`): the client list, inputs and the log bar.
- **Line** (`#e3e2e1`) and **Line Soft** (`#f1f0ef`): every divider.
- **Ink** (`#0f293d`) for text, **Sub** (`#556976`) for secondary text, **Muted** (`#7b8a94`) for timestamps and placeholders.

### State
- **Overdue** (`#a33a2a` text, `#fbeae5` wash, `#c2492f` dot): a follow-up date that has passed. It replaces amber, never sits beside it.
- **Mint** (`#e6f3ee` / `#135c51`): stage pill and the selected list row.

### Named Rules
**The Needs-You Rule.** Amber means "a person has to do something". If nothing is waiting, no amber appears on screen.

## Typography

**Display Font:** EB Garamond (with Georgia, serif).
**Body Font:** Manrope (with system-ui).

### Hierarchy
- **Page title** (400, 34px on phone, 40px on desktop, 1.1): one per screen.
- **Client name** (500, 30px on phone, 36px on desktop): the thread's heading.
- **Row title** (Manrope 600, 15px; 700 when unread).
- **Body** (Manrope 400, 14px, 1.6): notes and messages, capped at 640px wide.
- **Meta** (Manrope 13px, Sub): business, source, dates.
- **Event label** (Manrope 700, 11px, uppercase, 0.12em): the kind and author of a timeline entry. It labels an entry, never a heading.

### Named Rules
**The Serif-for-People Rule.** Serif is for names of people and pages. Numbers that matter (assessment scores, order totals) may use it too. Controls never do.

All CRM and account numerals are tabular.

## Layout

- Pages: max 960px (forms, lists) or 1180px (orders, assessments), padding 20px on phone, 40px on desktop, 40 to 56px above the title.
- Lists are full-width rows split by hairlines, never a grid of cards.
- The thread's timeline uses a 120px time column, then the content; below 640px the time sits on its own line above.
- The log bar is sticky at the bottom of the thread, with a cream fade behind it.

## Elevation & Depth

Flat. The one shadow is under the log bar (`0 8px 24px -16px rgba(7,57,55,.35)`), because it floats over the timeline.

## Shapes

Inputs 10px, panels and the next-step band 14px, inline record cards 12px, buttons, chips, badges and stage pills fully round.

## Components

### Buttons
Primary: teal-dark pill, 40px high, 13px semibold white text, hover teal. Quiet: white pill with a Line border that turns teal on hover. Destructive actions are a red text link, separated to the far right.

### Next-step band
Amber wash panel, 14px radius. Left: dot plus "Next: …" in bold, with due date and owner beneath. Right: "Mark done". It turns to the overdue wash once the date has passed.

### Log bar (signature)
The kind chips (Call, WhatsApp, Email, Meeting, Note) sit above an auto-growing text field and a Log button. On focus it shows a "Next" row: next step, a date, and Tomorrow / Next week shortcuts. One submit logs the entry and settles the next step. In "Needs you" the handled client then slides out of the list (`row-leave`, 420ms, expo-out).

### Inputs / Fields
44px, white, Line border; the border turns teal on focus, with a 3px soft teal ring. Labels are 12px semibold Sub, above the field.

### Navigation
Desktop: a teal rail with four main items (Clients, Orders, Assessments, Applications) carrying amber count badges, then a quiet "Catalogue" group. Phone: a teal bottom tab bar with the same four plus More; counts become amber dots.

## Do's and Don'ts

- **Do** put new kinds of customer activity into the client's thread as an event, so the history stays in one place.
- **Do** keep every list a single column of hairline rows with one bold line, one meta line and at most one state line.
- **Don't** add KPI tiles or charts to the CRM home. The home is the "Needs you" list.
- **Don't** use amber for anything that isn't waiting on a person.
- **Don't** open a modal to edit. Editing gets its own page or an inline panel.
- **Don't** put eyebrow labels above headings.
