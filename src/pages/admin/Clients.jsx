import { useEffect, useRef, useState } from "react";
import { Link, useNavigate, useOutletContext, useParams, useSearchParams } from "react-router-dom";
import { ArrowLeft, Search, Plus, Phone, Mail, MessageCircle, ExternalLink, Loader2, ChevronDown } from "lucide-react";
import { toast } from "sonner";
import { useApi, useFetch, errMsg, npr } from "../../lib/api";
import { STAGES, sourceLabel, ago, when, dueLabel, today, stageTone, input, btn, btnQuiet, Label, Empty } from "./ui";

const VIEWS = [["needs", "Needs you"], ["mine", "Mine"], ["all", "All"]];
const KINDS = [["call", "Call"], ["whatsapp", "WhatsApp"], ["email", "Email"], ["meeting", "Meeting"], ["note", "Note"]];
const KIND_LABEL = { call: "Call", whatsapp: "WhatsApp", email: "Email", meeting: "Meeting", note: "Note", consultation: "Consultation", enquiry: "Website enquiry", assessment: "Assessment", order: "Shop order", consultation_request: "Consultation requested" };

const needsYou = (l) => !["Converted", "Lost"].includes(l.stage) && (l.unread || (l.follow_up_date && l.follow_up_date <= today()));
const waLink = (phone) => {
  let d = (phone || "").replace(/\D/g, "");
  if (d.length === 10 && d.startsWith("9")) d = `977${d}`; // Nepali mobile without country code
  return d.length >= 8 ? `https://wa.me/${d}` : null;
};

function DueLine({ l }) {
  const t = today();
  if (l.follow_up_date && l.follow_up_date < t)
    return <span className="text-[#a33a2a]"><Dot red />Overdue since {dueLabel(l.follow_up_date)}{l.next_step ? ` · ${l.next_step}` : ""}</span>;
  if (l.follow_up_date) return <span className={l.follow_up_date === t ? "text-[#8a5410]" : "text-brand-sub"}>{l.follow_up_date === t && <Dot />}{l.next_step || "Follow up"} · {dueLabel(l.follow_up_date)}</span>;
  if (l.unread) return <span className="text-[#8a5410]"><Dot />{l.next_step || "New · not answered yet"}</span>;
  return l.next_step ? <span className="text-brand-sub">{l.next_step}</span> : null;
}
const Dot = ({ red }) => <span className={`mr-1.5 inline-block h-[7px] w-[7px] rounded-full align-[1px] ${red ? "bg-[#c2492f]" : "bg-brand-accent"}`} />;

function ClientList({ rows, leaving, activeId, view, setView, q, setQ, stage, setStage, counts }) {
  return (
    <section className="flex h-full min-h-0 flex-col bg-white lg:border-r lg:border-brand-line" data-testid="client-list">
      <div className="px-5 pb-4 pt-8 sm:px-7">
        <div className="flex items-center justify-between">
          <h1 className="font-serif text-[32px] leading-none">Clients</h1>
          <Link to="/admin/clients/new" className={`${btnQuiet} !h-9 !px-3.5`} data-testid="new-client"><Plus className="h-4 w-4" />Add</Link>
        </div>
        <div className="relative mt-5">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#7b8a94]" />
          <input className={`${input} pl-10`} placeholder="Search name, business, phone…" value={q} onChange={(e) => setQ(e.target.value)} data-testid="client-search" aria-label="Search clients" />
        </div>
      </div>
      <div className="flex items-end gap-6 border-b border-[#eeedec] px-5 text-[13px] sm:px-7" role="tablist">
        {VIEWS.map(([v, label]) => (
          <button key={v} role="tab" aria-selected={view === v} onClick={() => setView(v)} data-testid={`view-${v}`}
            className={`-mb-px border-b-2 pb-2.5 pt-1 transition-colors ${view === v ? "border-brand-dark font-semibold text-brand-ink" : "border-transparent text-brand-sub hover:text-brand-ink"}`}>
            {label}{v === "needs" && counts?.needs ? ` · ${counts.needs}` : ""}
          </button>
        ))}
        {view === "all" && (
          <select value={stage} onChange={(e) => setStage(e.target.value)} className="mb-1.5 ml-auto bg-transparent text-[13px] text-brand-sub" aria-label="Filter by stage">
            <option value="">Any stage</option>{STAGES.map((s) => <option key={s}>{s}</option>)}
          </select>
        )}
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto">
        {!rows ? <p className="p-7 text-sm text-brand-sub">Loading…</p> : !rows.length ? (
          <div className="px-7 py-16 text-center">
            <p className="font-serif text-[22px]">{q ? "No matches" : view === "needs" ? "Nothing needs you" : "No clients here"}</p>
            <p className="mt-2 text-[13px] leading-relaxed text-brand-sub">{q ? "Try a different search, or look under All." : view === "needs" ? "New enquiries and follow-ups that are due will appear here." : "Enquiries from the website arrive here."}</p>
          </div>
        ) : rows.map((l) => (
          <Link key={l.id} to={`/admin/clients/${l.id}?view=${view}`} data-testid={`client-row-${l.id}`}
            className={`grid grid-cols-[1fr_auto] gap-x-3 gap-y-0.5 border-b border-[#f1f0ef] px-5 py-[18px] transition-colors sm:px-7 ${activeId === l.id ? "bg-brand-mint" : "hover:bg-brand-cream"} ${leaving.has(l.id) ? "row-leave" : ""}`}>
            <span className={`truncate text-[15px] ${l.unread ? "font-bold" : "font-semibold"}`}>{l.name}</span>
            <span className="text-[12px] text-[#7b8a94]">{ago(l.updated_at)}</span>
            <span className="col-span-2 truncate text-[13px] text-brand-sub">{[l.company || l.location || l.email, sourceLabel(l.last?.data?.source || l.source)].filter(Boolean).join(" · ")}</span>
            <span className="col-span-2 truncate text-[12px] font-semibold"><DueLine l={l} /></span>
          </Link>
        ))}
      </div>
    </section>
  );
}

function EventItem({ e, fresh }) {
  if (e.kind === "system")
    return <li className={`pl-[144px] text-[12px] text-[#7b8a94] max-sm:pl-0 ${fresh ? "event-in" : ""}`}>{e.text}{e.author ? ` · ${e.author}` : ""} · {when(e.created_at)}</li>;
  const d = e.data || {};
  return (
    <li className={`grid gap-1 sm:grid-cols-[120px_1fr] sm:gap-6 ${fresh ? "event-in" : ""}`}>
      <time className="pt-0.5 text-[12px] text-[#7b8a94]">{when(e.created_at)}</time>
      <div className="max-w-[640px]">
        <div className="text-[11px] font-bold uppercase tracking-[0.12em] text-brand-mintText">
          {KIND_LABEL[e.kind] || e.kind}{e.kind === "enquiry" && d.source ? ` · ${sourceLabel(d.source)}` : ""}{e.author ? ` · ${e.author}` : ""}
        </div>
        {e.kind === "enquiry" && d.service_interest && <p className="mt-1.5 text-[14px] font-semibold">{d.service_interest}</p>}
        {e.text && <p className="mt-1.5 whitespace-pre-line text-[14px] leading-relaxed text-[#33495a]">{e.text}</p>}
        {e.kind === "enquiry" && Object.keys(d.details || {}).length > 0 && (
          <dl className="mt-2 flex flex-wrap gap-x-6 gap-y-1 text-[13px] text-brand-sub">
            {Object.entries(d.details).filter(([, v]) => v !== "").map(([k, v]) => <div key={k}><dt className="inline capitalize">{k.replace(/_/g, " ")}: </dt><dd className="inline text-brand-ink">{v}</dd></div>)}
          </dl>
        )}
        {e.kind === "assessment" && (
          <div className="mt-2.5 flex flex-wrap items-center gap-x-8 gap-y-3 rounded-xl border border-[#ebe9e6] bg-white px-5 py-4 text-[13px] text-brand-sub">
            <div><b className="block font-serif text-[22px] font-medium text-brand-ink">{d.score}<span className="text-[14px] text-brand-sub"> / 100</span></b>Overall</div>
            <div><b className="block text-[15px] text-brand-ink">{d.maturity}</b>Stage</div>
            {d.pillars && <div><b className="block text-[15px] text-brand-ink">{Object.entries(d.pillars).sort((a, b) => a[1] - b[1])[0][0]}</b>Weakest area</div>}
            {d.id && <Link to={`/report/${d.id}`} target="_blank" className="ml-auto inline-flex items-center gap-1 font-semibold text-brand-primary">Report <ExternalLink className="h-3.5 w-3.5" /></Link>}
          </div>
        )}
        {e.kind === "order" && (
          <div className="mt-2.5 flex flex-wrap items-center gap-x-8 gap-y-2 rounded-xl border border-[#ebe9e6] bg-white px-5 py-4 text-[13px] text-brand-sub">
            <div><b className="block text-[15px] text-brand-ink">{npr(d.total)}</b>{d.items} item{d.items === 1 ? "" : "s"}</div>
            {d.order_no && <div><b className="block text-[15px] text-brand-ink">{d.order_no}</b>Order</div>}
            <Link to="/admin/orders" className="ml-auto font-semibold text-brand-primary">Open orders</Link>
          </div>
        )}
        {e.kind === "consultation_request" && d.preferred_date && <p className="mt-1.5 text-[14px]">Preferred date: <b>{dueLabel(d.preferred_date)}</b></p>}
      </div>
    </li>
  );
}

function LogBar({ lead, onLogged }) {
  const call = useApi();
  const [kind, setKind] = useState("call");
  const [text, setText] = useState("");
  const [next, setNext] = useState(lead.next_step || "");
  const [due, setDue] = useState(lead.follow_up_date || "");
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const ta = useRef(null);
  useEffect(() => { setNext(lead.next_step || ""); setDue(lead.follow_up_date || ""); }, [lead.id, lead.next_step, lead.follow_up_date]);
  useEffect(() => { if (ta.current) { ta.current.style.height = "auto"; ta.current.style.height = `${Math.min(ta.current.scrollHeight, 160)}px`; } }, [text]);
  const changed = text.trim() || next !== (lead.next_step || "") || due !== (lead.follow_up_date || "");
  const plus = (n) => { const d = new Date(`${today()}T00:00:00`); d.setDate(d.getDate() + n); return d.toLocaleDateString("en-CA"); };

  const submit = async (e) => {
    e.preventDefault();
    if (!changed) return;
    setBusy(true);
    try {
      onLogged(await call("post", `/admin/leads/${lead.id}/log`, { kind, text, next_step: next, follow_up_date: due || null }));
      setText(""); setOpen(false);
    } catch (err) { toast.error(errMsg(err)); } finally { setBusy(false); }
  };
  return (
    <form onSubmit={submit} className="sticky bottom-0 z-10 bg-gradient-to-t from-brand-cream via-brand-cream to-transparent px-4 pb-4 pt-6 sm:px-10 lg:px-14 lg:pb-7" data-testid="log-bar">
      <div className="rounded-[14px] border border-brand-line bg-white shadow-[0_8px_24px_-16px_rgba(7,57,55,0.35)]">
        <div className="flex gap-1.5 overflow-x-auto px-3 pt-3" role="radiogroup" aria-label="What kind of entry">
          {KINDS.map(([k, label]) => (
            <button type="button" key={k} role="radio" aria-checked={kind === k} onClick={() => setKind(k)} data-testid={`log-kind-${k}`}
              className={`shrink-0 rounded-full border px-3 py-1 text-[12px] font-semibold transition-colors ${kind === k ? "border-brand-dark bg-brand-dark text-white" : "border-brand-line text-brand-sub hover:border-brand-primary hover:text-brand-ink"}`}>{label}</button>
          ))}
        </div>
        <div className="flex items-end gap-2 px-3 pb-3 pt-1.5">
          <textarea ref={ta} rows={1} value={text} onChange={(e) => setText(e.target.value)} onFocus={() => setOpen(true)} data-testid="log-text"
            placeholder="What happened?" aria-label="What happened"
            className="min-h-[40px] flex-1 resize-none bg-transparent px-1 py-2 text-[14px] leading-relaxed placeholder:text-[#7b8a94] focus:!shadow-none" />
          <button disabled={busy || !changed} className={btn} data-testid="log-submit">{busy ? <Loader2 className="h-4 w-4 animate-spin" /> : "Log"}</button>
        </div>
        {(open || changed) && (
          <div className="flex flex-wrap items-center gap-2 border-t border-[#f1f0ef] px-4 py-3 text-[13px]">
            <span className="font-semibold text-brand-sub">Next</span>
            <input value={next} onChange={(e) => setNext(e.target.value)} placeholder="Next step, e.g. Send proposal" className="h-9 min-w-[180px] flex-1 rounded-lg border border-brand-line px-3" data-testid="log-next" aria-label="Next step" />
            <input type="date" value={due} onChange={(e) => setDue(e.target.value)} className="h-9 rounded-lg border border-brand-line px-2.5" data-testid="log-due" aria-label="Follow-up date" />
            {[["Tomorrow", 1], ["Next week", 7]].map(([l, n]) => <button type="button" key={l} onClick={() => setDue(plus(n))} className="rounded-full px-2.5 py-1 font-semibold text-brand-primary hover:bg-brand-mint">{l}</button>)}
            {(next || due) && <button type="button" onClick={() => { setNext(""); setDue(""); }} className="rounded-full px-2.5 py-1 text-brand-sub hover:text-brand-ink">Clear</button>}
          </div>
        )}
      </div>
    </form>
  );
}

function Details({ lead, team, save }) {
  const [f, setF] = useState(lead);
  useEffect(() => setF(lead), [lead]);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const submit = (e) => { e.preventDefault(); save({ name: f.name, email: f.email || "", phone: f.phone || "", company: f.company || "", location: f.location || "", value_npr: Number(f.value_npr) || 0 }); };
  return (
    <form onSubmit={submit} className="mt-6 grid gap-4 rounded-[14px] border border-brand-line bg-white p-5 sm:grid-cols-2 sm:p-6" data-testid="client-details">
      <Label text="Owner">
        <select className={input} value={lead.assigned_to || ""} onChange={(e) => save({ assigned_to: e.target.value })} data-testid="client-owner">
          <option value="">Unassigned</option>{(team || []).map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
        </select>
      </Label>
      <Label text="Estimated value (NPR)"><input className={input} type="number" min="0" value={f.value_npr || ""} onChange={set("value_npr")} /></Label>
      <Label text="Name"><input className={input} required value={f.name || ""} onChange={set("name")} /></Label>
      <Label text="Business"><input className={input} value={f.company || ""} onChange={set("company")} /></Label>
      <Label text="Phone / WhatsApp"><input className={input} value={f.phone || ""} onChange={set("phone")} /></Label>
      <Label text="Email"><input className={input} type="email" value={f.email || ""} onChange={set("email")} /></Label>
      <Label text="Location"><input className={input} value={f.location || ""} onChange={set("location")} /></Label>
      <div className="flex items-end"><button className={btn}>Save details</button></div>
    </form>
  );
}

function Thread({ id, view, onChange }) {
  const call = useApi();
  const { data: lead, setData, error } = useFetch(`/admin/leads/${id}`);
  const { data: team } = useFetch("/team");
  const [showDetails, setShowDetails] = useState(false);
  const [fresh, setFresh] = useState(null);
  useEffect(() => { setShowDetails(false); setFresh(null); }, [id]);
  if (error) return <Empty title="Client not found" text={error} />;
  if (!lead) return <p className="p-14 text-sm text-brand-sub">Loading…</p>;

  const update = (l) => { setFresh(l.events[0]?.id); setData(l); onChange(l); };
  const save = async (patch) => { try { update(await call("patch", `/admin/leads/${id}`, patch)); toast.success("Saved"); } catch (e) { toast.error(errMsg(e)); } };
  const done = async () => {
    try { update(await call("post", `/admin/leads/${id}/log`, { kind: "note", text: `Done: ${lead.next_step || "follow-up"}`, next_step: "", follow_up_date: null })); } catch (e) { toast.error(errMsg(e)); }
  };
  const wa = waLink(lead.phone);
  const overdue = lead.follow_up_date && lead.follow_up_date < today();

  return (
    <section className="flex min-h-full flex-col" data-testid="client-thread">
      <div className="px-5 pt-6 sm:px-10 lg:px-14 lg:pt-8">
        <Link to={`/admin/clients?view=${view}`} className="mb-5 inline-flex items-center gap-1.5 text-[13px] font-semibold text-brand-sub lg:hidden"><ArrowLeft className="h-4 w-4" />Clients</Link>
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0">
            <h2 className="font-serif text-[30px] font-medium leading-[1.1] sm:text-[36px]" data-testid="thread-name">{lead.name}</h2>
            <p className="mt-2 text-[14px] text-brand-sub">{[lead.company, lead.location].filter(Boolean).join(" · ") || sourceLabel(lead.source)}</p>
          </div>
          <div className="flex items-center gap-2">
            <label className="relative">
              <span className="sr-only">Stage</span>
              <select value={lead.stage} onChange={(e) => save({ stage: e.target.value })} data-testid="thread-stage"
                className={`h-8 appearance-none rounded-full pl-3.5 pr-8 text-[12px] font-semibold ${stageTone(lead.stage)}`}>
                {STAGES.map((s) => <option key={s}>{s}</option>)}
              </select>
              <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 opacity-70" />
            </label>
          </div>
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          {lead.phone && <a href={`tel:${lead.phone}`} className={`${btnQuiet} !h-9 !px-3.5`}><Phone className="h-4 w-4" />{lead.phone}</a>}
          {wa && <a href={wa} target="_blank" rel="noreferrer" className={`${btnQuiet} !h-9 !px-3.5`}><MessageCircle className="h-4 w-4" />WhatsApp</a>}
          {lead.email && <a href={`mailto:${lead.email}`} className={`${btnQuiet} !h-9 max-w-full !px-3.5`}><Mail className="h-4 w-4 shrink-0" /><span className="truncate">{lead.email}</span></a>}
          <button onClick={() => setShowDetails((s) => !s)} aria-expanded={showDetails} className="h-9 rounded-full px-3.5 text-[13px] font-semibold text-brand-primary hover:bg-brand-mint" data-testid="toggle-details">{showDetails ? "Hide details" : "Details"}</button>
        </div>
        {showDetails && <Details lead={lead} team={team} save={save} />}

        {(lead.next_step || lead.follow_up_date || lead.unread) ? (
          <div className={`mt-7 flex items-center gap-4 rounded-[14px] px-5 py-4 ${overdue ? "bg-[#fbeae5]" : "bg-[#fff1dd]"}`} data-testid="next-step">
            <div className="min-w-0 flex-1">
              <b className="block font-bold"><Dot red={overdue} />{lead.next_step ? `Next: ${lead.next_step}` : lead.unread ? "New enquiry · not answered yet" : "Follow up"}</b>
              <span className={`mt-0.5 block pl-[13px] text-[13px] ${overdue ? "text-[#7a2f22]" : "text-[#5f401a]"}`}>{[lead.follow_up_date && (overdue ? `Overdue since ${dueLabel(lead.follow_up_date)}` : dueLabel(lead.follow_up_date)), lead.assigned_name || "Unassigned"].filter(Boolean).join(" · ")}</span>
            </div>
            {(lead.next_step || lead.follow_up_date) && <button onClick={done} className={`${btn} !h-9 shrink-0`} data-testid="mark-done">Mark done</button>}
          </div>
        ) : (
          <p className="mt-7 text-[13px] text-brand-sub">No next step. Add one when you log your next entry.</p>
        )}
      </div>

      <ol className="flex-1 space-y-8 px-5 py-9 sm:px-10 lg:px-14" data-testid="thread-events">
        {lead.events.map((e) => <EventItem key={e.id} e={e} fresh={e.id === fresh} />)}
      </ol>
      <LogBar lead={lead} onLogged={update} />
    </section>
  );
}

function NewClient({ onCreated }) {
  const call = useApi();
  const nav = useNavigate();
  const [f, setF] = useState({ name: "", phone: "", email: "", company: "", location: "", message: "" });
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const submit = async (e) => {
    e.preventDefault(); setBusy(true);
    try { const l = await call("post", "/admin/leads", f); onCreated(); nav(`/admin/clients/${l.id}?view=all`); } catch (err) { toast.error(errMsg(err)); setBusy(false); }
  };
  return (
    <form onSubmit={submit} className="mx-auto max-w-[620px] px-5 py-10 sm:px-10 lg:py-14" data-testid="new-client-form">
      <Link to="/admin/clients" className="mb-5 inline-flex items-center gap-1.5 text-[13px] font-semibold text-brand-sub lg:hidden"><ArrowLeft className="h-4 w-4" />Clients</Link>
      <h2 className="font-serif text-[34px] leading-tight">Add a client</h2>
      <p className="mt-2 text-[14px] text-brand-sub">For someone who called or walked in. Website enquiries are added for you.</p>
      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        <Label text="Name" className="sm:col-span-2"><input className={input} required value={f.name} onChange={set("name")} data-testid="new-client-name" /></Label>
        <Label text="Phone / WhatsApp"><input className={input} value={f.phone} onChange={set("phone")} /></Label>
        <Label text="Email"><input className={input} type="email" value={f.email} onChange={set("email")} /></Label>
        <Label text="Business"><input className={input} value={f.company} onChange={set("company")} /></Label>
        <Label text="Location"><input className={input} value={f.location} onChange={set("location")} /></Label>
        <Label text="What do they need?" className="sm:col-span-2"><textarea rows={4} className={`${input} h-auto py-3`} value={f.message} onChange={set("message")} /></Label>
      </div>
      <button disabled={busy} className={`${btn} mt-8`} data-testid="new-client-submit">{busy ? <Loader2 className="h-4 w-4 animate-spin" /> : "Add client"}</button>
    </form>
  );
}

export default function Clients() {
  const { id } = useParams();
  const { refreshCounts, counts } = useOutletContext();
  const [params, setParams] = useSearchParams();
  const view = params.get("view") || "needs";
  const [q, setQ] = useState("");
  const [term, setTerm] = useState("");
  const [stage, setStage] = useState("");
  const [leaving, setLeaving] = useState(new Set());
  useEffect(() => { const t = setTimeout(() => setTerm(q), 250); return () => clearTimeout(t); }, [q]);
  const { data: rows, setData, reload } = useFetch(`/admin/leads?view=${view}&q=${encodeURIComponent(term)}&stage=${view === "all" ? encodeURIComponent(stage) : ""}`);

  const onChange = (l) => {
    refreshCounts();
    const row = { ...l, events: undefined };
    setData((cur) => cur && (cur.some((x) => x.id === l.id) ? cur.map((x) => (x.id === l.id ? { ...x, ...row } : x)) : [row, ...cur]));
    if (view === "needs" && !needsYou(l)) {
      setLeaving((s) => new Set(s).add(l.id));
      setTimeout(() => { setData((cur) => cur?.filter((x) => x.id !== l.id)); setLeaving((s) => { const n = new Set(s); n.delete(l.id); return n; }); }, 420);
    }
  };
  const setView = (v) => { const p = new URLSearchParams(params); p.set("view", v); setParams(p); };

  return (
    <div className="lg:grid lg:h-screen lg:grid-cols-[384px_1fr]">
      <div className={`${id ? "hidden lg:block" : "h-[calc(100vh-72px)] lg:h-auto"} lg:h-screen`}>
        <ClientList rows={rows} leaving={leaving} activeId={id} view={view} setView={setView} q={q} setQ={setQ} stage={stage} setStage={setStage} counts={counts} />
      </div>
      <main className={`${id ? "block" : "hidden lg:block"} min-h-screen lg:h-screen lg:overflow-y-auto`}>
        {id === "new" ? <NewClient onCreated={() => { reload(); refreshCounts(); }} />
          : id ? <Thread key={id} id={id} view={view} onChange={onChange} />
          : <div className="grid h-full place-items-center pb-[12vh]"><Empty title={rows?.length ? "Choose a client" : "All caught up"} text={rows?.length ? "Their whole history opens here: enquiries, calls, assessments and orders." : "When someone enquires on the website, they'll appear on the left."} /></div>}
      </main>
    </div>
  );
}
