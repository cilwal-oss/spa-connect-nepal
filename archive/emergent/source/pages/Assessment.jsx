import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, ArrowRight, Clock, ShieldCheck, Map, LineChart, Loader2, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { Input } from "../components/ui/input";
import { Progress } from "../components/ui/progress";
import { useApi, errMsg } from "../lib/api";

const o = (...pairs) => pairs.map((p) => (Array.isArray(p) ? { v: p[0], l: p[1], d: p[2] } : { v: p, l: p }));
const notPlanning = (a) => a.operating_status !== "planning";

const STEPS = [
  { title: "Business Information", sub: "Core business identification", q: [
    { k: "business_name", label: "Business name *", type: "text", required: true },
    { k: "business_type", label: "Business type *", type: "single", required: true, opts: o(["spa_wellness", "Spa & Wellness Centre", "Day spas, wellness centres"], ["salon_beauty", "Salon & Beauty Clinic", "Hair, beauty & aesthetics"], ["ayurveda", "Ayurveda & Health Clinic", "Panchakarma, holistic care"], ["academy", "Training Academy / Institute", "Therapist & hospitality training"], ["hotel_spa", "Hotel / Resort Spa", "Spa within a hospitality property"]) },
    { k: "location", label: "Business location *", type: "text", required: true, ph: "e.g. Kathmandu" },
    { k: "operating_status", label: "Operating status *", type: "single", required: true, opts: o(["planning", "Planning to open", "Pre-launch"], ["new", "Newly established", "< 1 year"], ["1-3", "1–3 years", "Early traction"], ["3-5", "3–5 years", "Maturing"], ["5+", "Established 5+ years", "Sustained presence"]) },
  ] },
  { title: "Team & Services", sub: "Size, services and revenue", q: [
    { k: "launch_timeline", label: "When do you plan to open?", type: "single", when: (a) => a.operating_status === "planning", opts: o("Within 3 months", "3–6 months", "6–12 months", "Not decided yet") },
    { k: "planned_investment", label: "Planned investment range", type: "single", when: (a) => a.operating_status === "planning", opts: o("Under NPR 25 lakh", "NPR 25–75 lakh", "NPR 75 lakh – 2 crore", "Above NPR 2 crore") },
    { k: "employees", label: "Number of employees", type: "single", opts: o("1–5", "6–15", "16–40", "40+") },
    { k: "services_offered", label: "Services offered", type: "multi", opts: o("Massage", "Ayurveda", "Facials & skin", "Hair & salon", "Nails", "Body treatments", "Yoga & meditation", "Retail products", "Training courses") },
    { k: "monthly_revenue", label: "Monthly revenue range", type: "single", when: notPlanning, opts: o("Under NPR 3 lakh", "NPR 3–10 lakh", "NPR 10–25 lakh", "Above NPR 25 lakh", "Prefer not to say") },
  ] },
  { title: "Marketing & Acquisition", sub: "How guests find you", q: [
    { k: "marketing_activities", label: "Current marketing activities", type: "multi", opts: o(["social", "Social media"], ["website", "Website"], ["google", "Google Business Profile"], ["paid_ads", "Paid ads"], ["influencers", "Influencers"], ["ota", "Booking platforms / OTAs"], ["offline", "Flyers & print"], ["none", "None yet"]) },
    { k: "acquisition_channels", label: "Where do most new customers come from?", type: "multi", when: notPlanning, opts: o(["walk_in", "Walk-ins"], ["referral", "Word of mouth"], ["social", "Social media"], ["google", "Google search / maps"], ["hotel", "Hotel guests"], ["corporate", "Corporate clients"], ["ota", "OTAs / booking apps"]) },
    { k: "online_booking", label: "Can customers book online or via WhatsApp?", type: "single", opts: o(["yes", "Yes"], ["no", "No"]) },
  ] },
  { title: "Retention & Operations", sub: "Repeat business and daily running", q: [
    { k: "retention_practices", label: "Customer retention practices", type: "multi", opts: o(["loyalty", "Loyalty programme"], ["membership", "Memberships / packages"], ["followup", "Follow-up messages"], ["crm", "Customer database / CRM"], ["reviews", "Ask for reviews"], ["none", "None yet"]) },
    { k: "repeat_rate", label: "How many customers return within 3 months?", type: "single", when: notPlanning, opts: o(["low", "Fewer than 25%"], ["medium", "25–50%"], ["high", "More than 50%"], ["unknown", "Not sure"]) },
    { k: "has_sops", label: "Do you have written SOPs?", type: "single", opts: o(["yes", "Yes, for most services"], ["partial", "Some"], ["no", "No"]) },
    { k: "operational_challenges", label: "Operational challenges", type: "multi", opts: o("Inconsistent service quality", "Scheduling & utilisation", "Inventory control", "Pricing & margins", "Hygiene documentation", "Booking management", "Reporting & KPIs", "none") },
  ] },
  { title: "HR & Staffing", sub: "Your team", q: [
    { k: "staffing_challenges", label: "Staffing challenges", type: "multi", opts: o("Finding skilled therapists", "High turnover", "Training gaps", "Unclear roles", "Commission & incentives", "Absenteeism", "none") },
    { k: "training_frequency", label: "How often does your team receive training?", type: "single", opts: o(["monthly", "Monthly"], ["quarterly", "Quarterly"], ["annual", "Once a year"], ["none", "Rarely / never"]) },
    { k: "staff_turnover", label: "Staff turnover", type: "single", when: notPlanning, opts: o(["low", "Low"], ["medium", "Moderate"], ["high", "High"]) },
  ] },
  { title: "Business Goals", sub: "Where you want to be", q: [
    { k: "goals", label: "Your business goals", type: "multi", required: true, opts: o(["more_customers", "Attract more customers"], ["revenue", "Increase revenue per guest"], ["retention", "Improve retention"], ["quality", "Improve service quality"], ["team", "Build a stronger team"], ["new_branch", "Open a new branch / launch"], ["luxury_positioning", "Move to premium positioning"], ["digital", "Grow online presence"]) },
    { k: "timeframe", label: "Timeframe for results", type: "single", opts: o("Next 3 months", "3–6 months", "6–12 months") },
  ] },
  { title: "Contact Details", sub: "Where to send your report", q: [
    { k: "contact_name", label: "Your name *", type: "text", required: true },
    { k: "email", label: "Email *", type: "email", required: true },
    { k: "phone", label: "Phone / WhatsApp", type: "text" },
  ] },
];

const KEY = "scn_assessment_draft";

function Question({ q, a, set }) {
  const val = a[q.k];
  const tid = `q-${q.k}`;
  if (q.type === "text" || q.type === "email")
    return <Input type={q.type} value={val || ""} placeholder={q.ph} onChange={(e) => set(q.k, e.target.value)} data-testid={tid} className="h-12 bg-brand-sand/50" />;
  if (q.type === "single")
    return (
      <div className="grid gap-3 sm:grid-cols-2">
        {q.opts.map((op) => (
          <button type="button" key={op.v} onClick={() => set(q.k, op.v)} data-testid={`${tid}-${op.v.replace(/[^a-z0-9]+/gi, "-").toLowerCase()}`} className={`chip ${val === op.v ? "chip-on" : ""}`}>
            <span className="block font-semibold">{op.l}</span>{op.d && <span className="text-xs text-brand-sub">{op.d}</span>}
          </button>
        ))}
      </div>
    );
  const list = val || [];
  const toggle = (v) => (v === "none" ? set(q.k, list.includes("none") ? [] : ["none"]) : set(q.k, list.includes(v) ? list.filter((x) => x !== v) : [...list.filter((x) => x !== "none"), v]));
  return (
    <div className="flex flex-wrap gap-2">
      {q.opts.map((op) => (
        <button type="button" key={op.v} onClick={() => toggle(op.v)} data-testid={`${tid}-${op.v.replace(/[^a-z0-9]+/gi, "-").toLowerCase()}`}
          className={`rounded-full border px-4 py-2 text-xs font-semibold transition-colors ${list.includes(op.v) ? "border-brand-primary bg-brand-primary text-white" : "border-brand-line bg-white hover:border-brand-primary"}`}>
          {op.l === "none" ? "None" : op.l}
        </button>
      ))}
    </div>
  );
}

export default function Assessment() {
  const call = useApi();
  const nav = useNavigate();
  const [step, setStep] = useState(0);
  const [a, setA] = useState(() => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } });
  const [busy, setBusy] = useState(false);
  useEffect(() => { localStorage.setItem(KEY, JSON.stringify(a)); }, [a]);
  const set = (k, v) => setA((cur) => ({ ...cur, [k]: v }));
  const s = STEPS[step];
  const visible = s.q.filter((q) => !q.when || q.when(a));
  const missing = visible.filter((q) => q.required && (!a[q.k] || (Array.isArray(a[q.k]) && !a[q.k].length)));

  const next = async () => {
    if (missing.length) return toast.error(`Please complete: ${missing.map((m) => m.label.replace(" *", "")).join(", ")}`);
    if (step < STEPS.length - 1) { setStep(step + 1); window.scrollTo({ top: 0, behavior: "smooth" }); return; }
    setBusy(true);
    try {
      const { contact_name, email, phone, ...all } = a;
      const hidden = new Set(STEPS.flatMap((x) => x.q).filter((q) => q.when && !q.when(a)).map((q) => q.k));
      const answers = Object.fromEntries(Object.entries(all).filter(([k]) => !hidden.has(k)));
      const res = await call("post", "/assessments", { answers, contact_name, email, phone });
      localStorage.removeItem(KEY);
      nav(`/report/${res.id}?token=${res.token}`);
    } catch (e) { toast.error(errMsg(e)); setBusy(false); }
  };

  return (
    <div data-testid="assessment-page">
      <section className="bg-gradient-to-b from-brand-sand/70 to-brand-cream">
        <div className="container-x py-14">
          <div className="eyebrow">● Growth diagnostic · Business assessment</div>
          <h1 className="h-display mt-4 max-w-4xl !text-4xl sm:!text-5xl">Let's understand your business before we recommend a solution.</h1>
          <p className="lead-text mt-4 max-w-2xl">Answer a few questions about your business, marketing, operations and goals. You'll receive a personalised assessment report straight away.</p>
          <div className="mt-8 grid grid-cols-2 gap-3 lg:grid-cols-4">
            {[[Clock, "Time needed", "5–7 minutes"], [ShieldCheck, "Privacy", "Confidential"], [LineChart, "Deliverable", "Personalised report"], [Map, "Scope", "Nepal & Himalayas"]].map(([I, t, v]) => (
              <div key={t} className="card-soft flex items-center gap-3 p-4"><I className="h-5 w-5 text-brand-primary" /><div><div className="text-[10px] font-bold uppercase tracking-[0.12em] text-brand-sub">{t}</div><div className="text-sm font-semibold">{v}</div></div></div>
            ))}
          </div>
        </div>
      </section>
      <div className="container-x">
        <div className="flex items-center justify-between text-xs font-semibold"><span className="text-brand-mintText">Step {step + 1} of {STEPS.length} — {s.title}</span><span data-testid="assessment-progress">{Math.round(((step + 1) / STEPS.length) * 100)}% completed</span></div>
        <Progress value={((step + 1) / STEPS.length) * 100} className="mt-2 h-1.5" />
        <div className="mt-4 hidden gap-1 overflow-x-auto lg:flex">
          {STEPS.map((x, i) => <div key={x.title} className={`flex-1 rounded-md px-3 py-2 text-xs ${i === step ? "bg-brand-sand font-bold" : "text-brand-sub"}`}><div className="text-[10px] uppercase tracking-wider">Step 0{i + 1}</div>{x.title}</div>)}
        </div>
      </div>
      <section className="container-x grid gap-8 py-10 pb-24 lg:grid-cols-[1fr_340px]">
        <div className="card-soft p-6 sm:p-10" data-testid={`assessment-step-${step}`}>
          <div className="eyebrow">Section 0{step + 1} / 0{STEPS.length}</div>
          <h2 className="mt-2 text-3xl">{s.sub}</h2>
          <div className="mt-8 space-y-8">
            {visible.map((q) => <div key={q.k}><div className="field-label">{q.label}</div><Question q={q} a={a} set={set} /></div>)}
          </div>
          <div className="mt-10 flex items-center justify-between border-t border-brand-line pt-6">
            <button onClick={() => setStep(Math.max(0, step - 1))} disabled={step === 0} className="inline-flex items-center gap-1 text-sm font-semibold disabled:opacity-30" data-testid="assessment-back"><ArrowLeft className="h-4 w-4" />Back</button>
            <div className="flex items-center gap-4"><span className="hidden text-xs text-brand-sub sm:inline">Draft saved on this device</span>
              <button onClick={next} disabled={busy} className="btn-primary !rounded-lg" data-testid="assessment-next">
                {busy ? <><Loader2 className="h-4 w-4 animate-spin" />Analysing your answers…</> : step === STEPS.length - 1 ? <>Generate My Report <Sparkles className="h-4 w-4" /></> : <>Save & Continue <ArrowRight className="h-4 w-4" /></>}
              </button>
            </div>
          </div>
        </div>
        <aside className="space-y-5">
          <div className="card-soft p-6">
            <div className="eyebrow">Advisory snapshot</div>
            <h3 className="mt-2 text-2xl">Why complete this assessment?</h3>
            <ul className="mt-5 space-y-4 text-sm">
              {[["Growth scorecard", "Scores across marketing, acquisition, retention, operations and HR."], ["Priority actions", "A 90-day action plan focused on what matters most."], ["Direct consultation", "Review your findings one-on-one with an advisor."]].map(([t, d]) => <li key={t}><div className="font-semibold">{t}</div><div className="text-xs text-brand-sub">{d}</div></li>)}
            </ul>
          </div>
          <div className="relative overflow-hidden rounded-2xl"><img src="/img/retreat-misty.jpg" alt="" className="aspect-[4/3] w-full object-cover" /><div className="absolute inset-0 bg-gradient-to-t from-brand-dark/80 to-transparent" /><p className="absolute bottom-4 left-4 right-4 text-sm font-semibold text-white">Recommendations are preliminary suggestions to guide your next conversation with our advisors.</p></div>
        </aside>
      </section>
    </div>
  );
}
