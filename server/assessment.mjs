import { PDFDocument, StandardFonts, rgb } from "pdf-lib";

// Rule-based scoring. Each question gives [points, max]; questions a visitor never saw
// (e.g. revenue for a spa still being planned) are left out, so they cost nothing.
const has = (a, k, v) => (a[k] || []).includes(v);
const pick = (val, table) => (val in table ? [table[val], Math.max(...Object.values(table))] : null);
const multi = (a, k, weights, cap) => {
  if (!a[k]) return null;
  const got = Object.entries(weights).reduce((s, [v, w]) => s + (has(a, k, v) ? w : 0), 0);
  return [Math.min(got, cap), cap];
};
const fewer = (a, k, each, max) => (a[k] ? [has(a, k, "none") ? max : Math.max(0, max - each * a[k].length), max] : null);

const PILLARS = {
  "Marketing & Visibility": (a) => [
    multi(a, "marketing_activities", { social: 15, website: 15, google: 20, paid_ads: 15, influencers: 10, ota: 10, offline: 5 }, 75),
    pick(a.online_booking, { yes: 25, no: 0 }),
  ],
  "Customer Retention": (a) => [
    multi(a, "retention_practices", { loyalty: 20, membership: 20, followup: 20, crm: 20, reviews: 15 }, 70),
    pick(a.repeat_rate, { high: 30, medium: 18, unknown: 8, low: 5 }),
  ],
  "Operations & Standards": (a) => [pick(a.has_sops, { yes: 50, partial: 25, no: 0 }), fewer(a, "operational_challenges", 10, 50)],
  "Team & Training": (a) => [
    pick(a.training_frequency, { monthly: 40, quarterly: 30, annual: 15, none: 0 }),
    fewer(a, "staffing_challenges", 7, 35),
    pick(a.staff_turnover, { low: 25, medium: 15, high: 0 }),
  ],
};

const SERVICES = {
  "Marketing & Visibility": { key: "digital_marketing", name: "Digital Marketing", path: "/digital-marketing", reason: "Build visibility and make booking effortless across Google, social and WhatsApp." },
  "Customer Retention": { key: "consultancy", name: "Business Consultancy", path: "/consultancy", reason: "Design memberships, follow-ups and a guest database that bring people back." },
  "Operations & Standards": { key: "consultancy", name: "Business Consultancy", path: "/consultancy", reason: "Write SOPs and set up the reporting that keeps quality consistent." },
  "Team & Training": { key: "training", name: "Spa Academy Training", path: "/training", reason: "Structured training that lifts service quality and keeps therapists longer." },
};
const GOAL_TEXT = {
  more_customers: "Win more first-time guests through a stronger Google profile and clear online booking.",
  revenue: "Raise spend per guest with packages, add-on treatments and retail at checkout.",
  retention: "Turn first visits into regulars with memberships and timely follow-up messages.",
  quality: "Make every treatment consistent with written standards and regular training.",
  team: "Build a stable team with clear roles, training paths and fair incentives.",
  new_branch: "Plan the next location on numbers: catchment, investment and break-even.",
  luxury_positioning: "Move up-market with a refined menu, guest journey and premium pricing.",
  digital: "Grow online with consistent content, reviews and a site that converts.",
};
const FIX = {
  "Marketing & Visibility": ["Claim and complete your Google Business Profile", "Add real photos, current prices and a WhatsApp booking link everywhere guests find you."],
  "Customer Retention": ["Start a simple guest list and follow-up routine", "Record every guest's contact and visit, and message them within a week of their treatment."],
  "Operations & Standards": ["Write SOPs for your top five treatments", "Step-by-step standards for service, hygiene and timing that any therapist can follow."],
  "Team & Training": ["Put a monthly training session on the calendar", "One hour a month on technique and guest care, with a short check that it stuck."],
};

export function scoreAssessment(a) {
  const pillars = {};
  for (const [name, fn] of Object.entries(PILLARS)) {
    const parts = fn(a).filter(Boolean);
    const max = parts.reduce((s, p) => s + p[1], 0);
    pillars[name] = max ? Math.round((100 * parts.reduce((s, p) => s + p[0], 0)) / max) : 50;
  }
  const vals = Object.values(pillars);
  const score = Math.round(vals.reduce((s, v) => s + v, 0) / vals.length);
  const maturity = score < 40 ? "Emerging" : score < 60 ? "Developing" : score < 80 ? "Established" : "Advanced";
  return { score, maturity, pillars, report: buildReport(a, score, maturity, pillars) };
}

function buildReport(a, score, maturity, pillars) {
  const ranked = Object.entries(pillars).sort((x, y) => y[1] - x[1]);
  const [best] = ranked;
  const weakest = [...ranked].reverse();
  const name = a.business_name || "Your business";
  const planning = a.operating_status === "planning";

  const strengths = ranked.filter(([, v]) => v >= 60).map(([k, v]) => `${k} is a strong base at ${v}/100.`);
  if (a.online_booking === "yes") strengths.push("Guests can already book online or on WhatsApp.");
  if (a.has_sops === "yes") strengths.push("Written SOPs already cover most services.");
  if (!strengths.length) strengths.push(planning ? "Starting fresh means good systems can be built in from day one." : `${best[0]} is your strongest area today.`);

  const challenges = weakest.filter(([, v]) => v < 50).map(([k, v]) => `${k} scores ${v}/100 and is holding growth back.`);
  for (const c of [...(a.operational_challenges || []), ...(a.staffing_challenges || [])]) if (c !== "none") challenges.push(c);
  if (!challenges.length) challenges.push(`${weakest[0][0]} is the area with the most room to grow.`);

  const opportunities = (a.goals || []).map((g) => GOAL_TEXT[g]).filter(Boolean);
  if (!opportunities.length) opportunities.push(GOAL_TEXT.more_customers);

  const fixes = weakest.slice(0, 3).map(([k]) => FIX[k]);
  const services = [];
  if ((a.goals || []).includes("luxury_positioning")) services.push({ key: "luxury_advisory", name: "Luxury Advisory", path: "/luxury-advisory", reason: "Shape a premium guest journey, menu and pricing." });
  for (const [k] of weakest) if (!services.some((s) => s.key === SERVICES[k].key)) services.push(SERVICES[k]);
  if ((a.staffing_challenges || []).some((c) => c !== "none")) services.push({ key: "hr", name: "HR & Workforce", path: "/hr-workforce", reason: "Recruit and keep skilled therapists." });

  return {
    overview: `${name}${a.location ? ` in ${a.location}` : ""} scores ${score}/100, which puts it at the ${maturity} stage. ${best[0]} is the strongest area; ${weakest[0][0]} has the most room to improve. The plan below starts there.`,
    strengths: strengths.slice(0, 4),
    challenges: challenges.slice(0, 4),
    opportunities: opportunities.slice(0, 4),
    priorities: fixes.map(([t]) => t),
    action_plan: fixes.map(([title, detail], i) => ({ phase: ["Days 1–30", "Days 31–60", "Days 61–90"][i], title, detail })),
    services: services.slice(0, 3),
  };
}

// Standard PDF fonts only cover Latin-1, so anything else is dropped rather than crashing.
const latin = (s) => String(s ?? "").replace(/[–—]/g, "-").replace(/[‘’]/g, "'").replace(/[“”]/g, '"').replace(/[^\x20-\x7E\xA0-\xFF]/g, "");

export async function reportPdf(d) {
  const pdf = await PDFDocument.create();
  const [regular, bold] = [await pdf.embedFont(StandardFonts.Helvetica), await pdf.embedFont(StandardFonts.HelveticaBold)];
  const teal = rgb(0.03, 0.22, 0.22), ink = rgb(0.06, 0.16, 0.24), sub = rgb(0.33, 0.41, 0.46);
  let page, y;
  const newPage = () => { page = pdf.addPage([595, 842]); y = 780; };
  const text = (s, { size = 10.5, font = regular, color = ink, gap = 4, indent = 0 } = {}) => {
    const words = latin(s).split(" ");
    let line = "";
    const flush = () => { if (y < 60) newPage(); page.drawText(line, { x: 56 + indent, y, size, font, color }); y -= size + gap; line = ""; };
    for (const w of words) {
      if (font.widthOfTextAtSize(`${line} ${w}`, size) > 483 - indent && line) flush();
      line = line ? `${line} ${w}` : w;
    }
    if (line) flush();
  };
  const section = (title) => { y -= 14; text(title, { size: 14, font: bold, color: teal, gap: 8 }); };
  const r = d.report;

  newPage();
  text("SPA CONNECT NEPAL", { size: 9, font: bold, color: teal, gap: 18 });
  text("Business Growth Readiness Report", { size: 22, font: bold, gap: 10 });
  text(`${d.answers.business_name || ""}${d.answers.location ? ` - ${d.answers.location}` : ""}`, { size: 12, color: sub });
  text(`Report SCN-${d.id.slice(0, 8).toUpperCase()} - ${String(d.created_at).slice(0, 10)}`, { size: 9, color: sub, gap: 20 });
  text(`Overall score: ${d.score}/100 (${d.maturity})`, { size: 16, font: bold, gap: 10 });
  for (const [k, v] of Object.entries(d.pillars)) text(`${k}: ${v}/100`, { indent: 8 });
  section("Summary");
  text(r.overview);
  for (const [title, list] of [["Strengths", r.strengths], ["Challenges", r.challenges], ["Opportunities", r.opportunities]]) {
    section(title);
    list.forEach((x) => text(`-  ${x}`, { indent: 8 }));
  }
  section("Your 90-day plan");
  r.action_plan.forEach((x) => { text(`${x.phase}: ${x.title}`, { font: bold, indent: 8 }); text(x.detail, { color: sub, indent: 8, gap: 8 }); });
  section("Suggested services");
  r.services.forEach((s) => text(`-  ${s.name}: ${s.reason}`, { indent: 8 }));
  y -= 16;
  text("Scored by our structured model from your answers. These are preliminary suggestions, not guaranteed results; a consultation gives a verified review.", { size: 8.5, color: sub });
  return pdf.save();
}
