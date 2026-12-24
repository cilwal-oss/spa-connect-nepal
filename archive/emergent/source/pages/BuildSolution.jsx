import { useState } from "react";
import { Check, ChevronDown, X, Send, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Input } from "../components/ui/input";
import { Textarea } from "../components/ui/textarea";
import { Field, SuccessCard } from "../components/common/EnquiryForm";
import { BUILDER } from "../data/content";
import { useApi, errMsg } from "../lib/api";

function ServiceOption({ name, desc, on, toggle }) {
  const [open, setOpen] = useState(false);
  const id = name.toLowerCase().replace(/[^a-z0-9]+/g, "-");
  return (
    <div className={`rounded-xl border p-4 transition-colors ${on ? "border-[#9fd5c5] bg-brand-mint" : "border-brand-line bg-brand-sand/40 hover:border-brand-primary/40"}`}>
      <button type="button" onClick={toggle} className="flex w-full items-start gap-3 text-left" data-testid={`builder-option-${id}`}>
        <span className={`mt-0.5 grid h-4 w-4 shrink-0 place-items-center rounded border ${on ? "border-brand-primary bg-brand-primary text-white" : "border-brand-sub/50 bg-white"}`}>{on && <Check className="h-3 w-3" />}</span>
        <span><span className="block text-sm font-semibold">{name}</span><span className="text-xs text-brand-sub">{desc}</span></span>
      </button>
      <button type="button" onClick={() => setOpen(!open)} className="mt-3 flex w-full items-center justify-between border-t border-brand-line/70 pt-2 text-[10px] font-bold uppercase tracking-[0.12em] text-brand-sub">
        Deliverables & methodology <ChevronDown className={`h-3.5 w-3.5 transition-transform ${open ? "rotate-180" : ""}`} />
      </button>
      {open && <p className="mt-2 text-xs text-brand-ink/70">Scope, deliverables and timelines for "{name}" are agreed in your custom proposal based on your goals and budget.</p>}
    </div>
  );
}

function Summary({ sel, toggle, clear, onSubmit, busy, form, setForm }) {
  return (
    <aside className="card-soft sticky top-24 p-6" data-testid="builder-summary">
      <div className="eyebrow">Growth architecture</div>
      <div className="mt-1 flex items-center justify-between"><h3 className="text-2xl">Your Selected Solution</h3>{sel.length > 0 && <button onClick={clear} className="text-xs font-semibold underline" data-testid="builder-clear">Clear all</button>}</div>
      <div className="mt-4 flex items-center justify-between rounded-lg bg-brand-sand px-3 py-2 text-xs"><span className="font-semibold" data-testid="builder-count">● {sel.length} services selected</span><span className="rounded bg-brand-mint px-2 py-0.5 text-[10px] font-bold text-brand-mintText">FLEXIBLE SCOPE</span></div>
      <div className="mt-3 flex min-h-[40px] flex-wrap gap-2">
        {sel.map((s) => <span key={s} className="inline-flex items-center gap-1 rounded-md border border-brand-line bg-white px-2 py-1 text-[11px]">{s}<button onClick={() => toggle(s)} aria-label={`Remove ${s}`}><X className="h-3 w-3" /></button></span>)}
        {!sel.length && <p className="text-xs text-brand-sub">Select services on the left to build your plan.</p>}
      </div>
      <form onSubmit={onSubmit} className="mt-5 space-y-3 border-t border-brand-line pt-5">
        <Input required placeholder="Full name *" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} data-testid="builder-name" />
        <Input required type="email" placeholder="Email *" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} data-testid="builder-email" />
        <Input placeholder="Phone / WhatsApp" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} data-testid="builder-phone" />
        <Input placeholder="Business name" value={form.company} onChange={(e) => setForm({ ...form, company: e.target.value })} data-testid="builder-company" />
        <select className="h-10 w-full rounded-md border border-input bg-white px-3 text-sm" value={form.budget} onChange={(e) => setForm({ ...form, budget: e.target.value })} data-testid="builder-budget">
          <option value="">Monthly budget (optional)</option>
          {["Under NPR 25,000", "NPR 25,000 – 75,000", "NPR 75,000 – 150,000", "Above NPR 150,000"].map((b) => <option key={b}>{b}</option>)}
        </select>
        <Field label="Goals or notes"><Textarea rows={3} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} data-testid="builder-message" /></Field>
        <button disabled={busy || !sel.length} className="btn-primary w-full !rounded-lg" data-testid="builder-submit">{busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <><Send className="h-4 w-4" />Request Custom Proposal</>}</button>
        <p className="text-center text-[11px] text-brand-sub">Custom proposal based on scope — no rigid generic packages.</p>
      </form>
    </aside>
  );
}

export default function BuildSolution() {
  const call = useApi();
  const [sel, setSel] = useState([]);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(null);
  const [form, setForm] = useState({ name: "", email: "", phone: "", company: "", budget: "", message: "" });
  const toggle = (s) => setSel(sel.includes(s) ? sel.filter((x) => x !== s) : [...sel, s]);
  const toggleCat = (items) => { const names = items.map((i) => i[0]); const all = names.every((n) => sel.includes(n)); setSel(all ? sel.filter((s) => !names.includes(s)) : [...new Set([...sel, ...names])]); };

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      const { budget, ...rest } = form;
      setDone(await call("post", "/enquiries", { ...rest, source: "digital_marketing", service_interest: sel.join(", "), details: { budget, services_count: sel.length } }));
    } catch (err) { toast.error(errMsg(err)); } finally { setBusy(false); }
  };

  return (
    <div className="bg-brand-cream" data-testid="builder-page">
      <section className="container-x pb-10 pt-16">
        <span className="pill-tag">Digital marketing · Solution builder</span>
        <h1 className="h-display mt-6 max-w-3xl">Build Your Digital Marketing Solution.</h1>
        <p className="lead-text mt-5 max-w-2xl">Select the services you need. We'll review your selection and send a tailored proposal with scope, timeline and investment.</p>
      </section>
      <section className="container-x grid gap-8 pb-24 lg:grid-cols-[1fr_380px]">
        {done ? (
          <div className="lg:col-span-2"><SuccessCard title="Your solution request is in" reference={done.reference} message={`We received ${sel.length} selected services. ${done.message}`} testid="builder-success" /></div>
        ) : (
          <>
            <div className="space-y-6">
              {BUILDER.map((c, ci) => (
                <div key={c.cat} className="card-soft p-6" data-testid={`builder-category-${ci}`}>
                  <div className="mb-5 flex items-center justify-between gap-4">
                    <div className="flex items-center gap-3"><span className="grid h-7 w-7 place-items-center rounded bg-brand-sand text-xs font-bold text-brand-sub">0{ci + 1}</span><h3 className="text-xl">{c.cat}</h3></div>
                    <button onClick={() => toggleCat(c.items)} className="text-xs font-semibold text-brand-primary" data-testid={`builder-select-category-${ci}`}>Select category</button>
                  </div>
                  <div className="grid gap-3 sm:grid-cols-2">{c.items.map(([n, d]) => <ServiceOption key={n} name={n} desc={d} on={sel.includes(n)} toggle={() => toggle(n)} />)}</div>
                </div>
              ))}
            </div>
            <Summary sel={sel} toggle={toggle} clear={() => setSel([])} onSubmit={submit} busy={busy} form={form} setForm={setForm} />
          </>
        )}
      </section>
    </div>
  );
}
