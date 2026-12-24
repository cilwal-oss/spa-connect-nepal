import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Plus, Search, LayoutGrid, List, Mail, Phone, Building2 } from "lucide-react";
import { toast } from "sonner";
import { Input } from "../../components/ui/input";
import { Textarea } from "../../components/ui/textarea";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "../../components/ui/sheet";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "../../components/ui/dialog";
import { Field } from "../../components/common/EnquiryForm";
import { useApi, useFetch, errMsg, npr } from "../../lib/api";
import { LEAD_STAGES } from "../../data/content";
import { PageTitle } from "./Dashboard";

const SOURCES = ["consultation", "digital_marketing", "luxury_advisory", "assessment", "training", "corporate_training", "training_partnership", "employer", "hr_application", "hr_services", "contact", "partnership", "order", "manual"];
const sel = "h-10 w-full rounded-md border border-input bg-white px-3 text-sm";
const stageTone = (s) => (s === "Converted" ? "bg-brand-dark text-white" : s === "Lost" ? "bg-red-50 text-red-800" : s === "New Lead" ? "bg-[#fff1dd] text-[#5f401a]" : "bg-brand-mint text-brand-mintText");

function LeadDrawer({ lead, team, onClose, onSaved }) {
  const call = useApi();
  const [f, setF] = useState(lead);
  const [note, setNote] = useState({ text: "", kind: "note" });
  useEffect(() => { setF(lead); }, [lead]);
  if (!lead) return null;
  const save = async (patch) => {
    try { const u = await call("patch", `/admin/leads/${lead.id}`, patch); onSaved(u); toast.success("Lead updated"); } catch (e) { toast.error(errMsg(e)); }
  };
  const addNote = async () => {
    if (!note.text.trim()) return;
    try { await call("post", `/admin/leads/${lead.id}/notes`, note); setNote({ text: "", kind: "note" }); onSaved(await call("get", `/admin/leads/${lead.id}`)); } catch (e) { toast.error(errMsg(e)); }
  };
  return (
    <Sheet open onOpenChange={(o) => !o && onClose()}>
      <SheetContent className="w-full overflow-y-auto sm:max-w-xl" data-testid="lead-drawer">
        <SheetHeader><SheetTitle className="font-serif text-2xl">{lead.name}</SheetTitle></SheetHeader>
        <div className="mt-2 space-y-1 text-sm text-brand-sub">
          {lead.email && <div className="flex items-center gap-2"><Mail className="h-4 w-4" />{lead.email}</div>}
          {lead.phone && <div className="flex items-center gap-2"><Phone className="h-4 w-4" />{lead.phone}</div>}
          {lead.company && <div className="flex items-center gap-2"><Building2 className="h-4 w-4" />{lead.company} {lead.location && `· ${lead.location}`}</div>}
          <div className="text-xs">Source: <span className="capitalize">{lead.source.replace(/_/g, " ")}</span> · Interest: {lead.service_interest || "—"}</div>
          {lead.message && <p className="mt-2 rounded-lg bg-brand-sand p-3 text-brand-ink">{lead.message}</p>}
          {Object.keys(lead.meta || {}).length > 0 && <div className="text-xs">{Object.entries(lead.meta).map(([k, v]) => <div key={k}><span className="capitalize">{k.replace(/_/g, " ")}</span>: {v}</div>)}</div>}
        </div>
        <div className="mt-6 grid grid-cols-2 gap-3">
          <Field label="Stage"><select className={sel} value={f.stage} onChange={(e) => { setF({ ...f, stage: e.target.value }); save({ stage: e.target.value }); }} data-testid="lead-stage-select">{LEAD_STAGES.map((s) => <option key={s}>{s}</option>)}</select></Field>
          <Field label="Assigned to"><select className={sel} value={f.assigned_to || ""} onChange={(e) => { setF({ ...f, assigned_to: e.target.value }); save({ assigned_to: e.target.value }); }} data-testid="lead-assign-select"><option value="">Unassigned</option>{team.map((t) => <option key={t.user_id} value={t.user_id}>{t.name}</option>)}</select></Field>
          <Field label="Follow-up date"><Input type="date" value={f.follow_up_date || ""} onChange={(e) => setF({ ...f, follow_up_date: e.target.value })} onBlur={() => f.follow_up_date !== lead.follow_up_date && save({ follow_up_date: f.follow_up_date })} data-testid="lead-followup-input" /></Field>
          <Field label="Est. value (NPR)"><Input type="number" value={f.value_npr || 0} onChange={(e) => setF({ ...f, value_npr: Number(e.target.value) })} onBlur={() => f.value_npr !== lead.value_npr && save({ value_npr: f.value_npr })} data-testid="lead-value-input" /></Field>
        </div>
        <div className="mt-8">
          <h3 className="text-xl">Notes & interactions</h3>
          <div className="mt-3 flex gap-2">
            <select className="h-10 rounded-md border border-input bg-white px-2 text-sm" value={note.kind} onChange={(e) => setNote({ ...note, kind: e.target.value })} data-testid="note-kind-select">{["note", "call", "email", "meeting", "consultation"].map((k) => <option key={k} value={k}>{k}</option>)}</select>
            <button onClick={addNote} className="btn-primary !rounded-md !px-4 !py-2" data-testid="note-add-button">Log</button>
          </div>
          <Textarea rows={3} className="mt-2" placeholder="What happened? Next steps?" value={note.text} onChange={(e) => setNote({ ...note, text: e.target.value })} data-testid="note-text-input" />
          <div className="mt-4 space-y-3" data-testid="lead-notes">
            {[...(lead.notes || [])].reverse().map((n) => <div key={n.id} className="rounded-lg border border-brand-line p-3 text-sm"><div className="text-[11px] font-bold uppercase text-brand-sub">{n.kind} · {n.author} · {n.created_at.slice(0, 16).replace("T", " ")}</div><p className="mt-1">{n.text}</p></div>)}
          </div>
        </div>
        <div className="mt-8">
          <h3 className="text-xl">History</h3>
          <ol className="mt-3 space-y-2 border-l border-brand-line pl-4 text-xs" data-testid="lead-history">
            {[...(lead.history || [])].reverse().map((h, i) => <li key={i}><span className="font-semibold">{h.event}</span> <span className="text-brand-sub">· {h.at.slice(0, 16).replace("T", " ")}{h.by ? ` · ${h.by}` : ""}</span></li>)}
          </ol>
        </div>
      </SheetContent>
    </Sheet>
  );
}

function NewLead({ open, setOpen, team, onCreated }) {
  const call = useApi();
  const blank = { name: "", email: "", phone: "", company: "", location: "", source: "manual", service_interest: "", message: "", stage: "New Lead", assigned_to: "", follow_up_date: "", value_npr: 0 };
  const [f, setF] = useState(blank);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const submit = async (e) => {
    e.preventDefault();
    try { onCreated(await call("post", "/admin/leads", { ...f, value_npr: Number(f.value_npr) || 0 })); setF(blank); setOpen(false); toast.success("Lead created"); } catch (err) { toast.error(errMsg(err)); }
  };
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="max-h-[90vh] max-w-2xl overflow-y-auto">
        <DialogHeader><DialogTitle className="font-serif text-2xl">New lead</DialogTitle></DialogHeader>
        <form onSubmit={submit} className="grid gap-3 sm:grid-cols-2" data-testid="new-lead-form">
          <Field label="Name *"><Input required value={f.name} onChange={set("name")} data-testid="new-lead-name" /></Field>
          <Field label="Email"><Input value={f.email} onChange={set("email")} data-testid="new-lead-email" /></Field>
          <Field label="Phone"><Input value={f.phone} onChange={set("phone")} data-testid="new-lead-phone" /></Field>
          <Field label="Business"><Input value={f.company} onChange={set("company")} data-testid="new-lead-company" /></Field>
          <Field label="Source"><select className={sel} value={f.source} onChange={set("source")} data-testid="new-lead-source">{SOURCES.map((s) => <option key={s} value={s}>{s.replace(/_/g, " ")}</option>)}</select></Field>
          <Field label="Service interest"><Input value={f.service_interest} onChange={set("service_interest")} data-testid="new-lead-service" /></Field>
          <Field label="Stage"><select className={sel} value={f.stage} onChange={set("stage")} data-testid="new-lead-stage">{LEAD_STAGES.map((s) => <option key={s}>{s}</option>)}</select></Field>
          <Field label="Assign to"><select className={sel} value={f.assigned_to} onChange={set("assigned_to")} data-testid="new-lead-assign"><option value="">Unassigned</option>{team.map((t) => <option key={t.user_id} value={t.user_id}>{t.name}</option>)}</select></Field>
          <Field label="Follow-up date"><Input type="date" value={f.follow_up_date} onChange={set("follow_up_date")} data-testid="new-lead-followup" /></Field>
          <Field label="Est. value (NPR)"><Input type="number" value={f.value_npr} onChange={set("value_npr")} data-testid="new-lead-value" /></Field>
          <div className="sm:col-span-2"><Field label="Notes"><Textarea value={f.message} onChange={set("message")} data-testid="new-lead-message" /></Field></div>
          <button className="btn-primary sm:col-span-2" data-testid="new-lead-submit">Create lead</button>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export default function Leads() {
  const [params, setParams] = useSearchParams();
  const [q, setQ] = useState("");
  const [source, setSource] = useState("");
  const [assignee, setAssignee] = useState("");
  const [view, setView] = useState("board");
  const [creating, setCreating] = useState(false);
  const stage = params.get("stage") || "";
  const { data: leads, setData } = useFetch(`/admin/leads?stage=${encodeURIComponent(stage)}&source=${source}&assigned_to=${assignee}&q=${encodeURIComponent(q)}`);
  const { data: team } = useFetch("/team");
  const openId = params.get("open");
  const open = useMemo(() => (leads || []).find((l) => l.id === openId), [leads, openId]);
  const setOpen = (id) => { const p = new URLSearchParams(params); id ? p.set("open", id) : p.delete("open"); setParams(p); };
  const upsert = (l) => setData((cur) => (cur.some((x) => x.id === l.id) ? cur.map((x) => (x.id === l.id ? l : x)) : [l, ...cur]));
  const setStage = (s) => { const p = new URLSearchParams(params); s ? p.set("stage", s) : p.delete("stage"); setParams(p); };

  return (
    <div data-testid="admin-leads">
      <PageTitle title="Leads & Pipeline" text="Every website enquiry, assessment and order lands here.">
        <div className="flex rounded-lg border border-brand-line bg-white p-1">
          <button onClick={() => setView("board")} className={`rounded px-3 py-1.5 text-xs ${view === "board" ? "bg-brand-primary text-white" : ""}`} data-testid="view-board"><LayoutGrid className="h-4 w-4" /></button>
          <button onClick={() => setView("table")} className={`rounded px-3 py-1.5 text-xs ${view === "table" ? "bg-brand-primary text-white" : ""}`} data-testid="view-table"><List className="h-4 w-4" /></button>
        </div>
        <button onClick={() => setCreating(true)} className="btn-primary !rounded-lg !py-2" data-testid="new-lead-button"><Plus className="h-4 w-4" />New lead</button>
      </PageTitle>
      <div className="mb-6 grid gap-3 md:grid-cols-4">
        <div className="relative"><Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-brand-sub" /><Input className="bg-white pl-9" placeholder="Search name, email, business…" value={q} onChange={(e) => setQ(e.target.value)} data-testid="leads-search" /></div>
        <select className={sel} value={stage} onChange={(e) => setStage(e.target.value)} data-testid="leads-stage-filter"><option value="">All stages</option>{LEAD_STAGES.map((s) => <option key={s}>{s}</option>)}</select>
        <select className={sel} value={source} onChange={(e) => setSource(e.target.value)} data-testid="leads-source-filter"><option value="">All sources</option>{SOURCES.map((s) => <option key={s} value={s}>{s.replace(/_/g, " ")}</option>)}</select>
        <select className={sel} value={assignee} onChange={(e) => setAssignee(e.target.value)} data-testid="leads-assignee-filter"><option value="">Anyone</option>{(team || []).map((t) => <option key={t.user_id} value={t.user_id}>{t.name}</option>)}</select>
      </div>
      {!leads ? <p className="text-brand-sub">Loading…</p> : view === "board" ? (
        <div className="flex gap-4 overflow-x-auto pb-4" data-testid="leads-board">
          {LEAD_STAGES.filter((s) => !stage || s === stage).map((s) => {
            const col = leads.filter((l) => l.stage === s);
            return (
              <div key={s} className="w-72 shrink-0 rounded-2xl bg-brand-sand/70 p-3">
                <div className="mb-3 flex items-center justify-between px-1"><span className="text-sm font-bold">{s}</span><span className="rounded-full bg-white px-2 text-xs">{col.length}</span></div>
                <div className="space-y-2">
                  {col.map((l) => (
                    <button key={l.id} onClick={() => setOpen(l.id)} className="card-soft block w-full p-3 text-left hover:shadow-md" data-testid={`lead-card-${l.id}`}>
                      <div className="text-sm font-semibold">{l.name}</div>
                      <div className="truncate text-xs text-brand-sub">{l.company || l.email}</div>
                      <div className="mt-2 flex flex-wrap gap-1 text-[10px]"><span className="rounded bg-brand-sand px-1.5 py-0.5 capitalize">{l.source.replace(/_/g, " ")}</span>{l.assigned_name && <span className="rounded bg-brand-mint px-1.5 py-0.5">{l.assigned_name}</span>}{l.follow_up_date && <span className="rounded bg-[#fff1dd] px-1.5 py-0.5">↻ {l.follow_up_date}</span>}</div>
                    </button>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="card-soft overflow-x-auto" data-testid="leads-table">
          <table className="w-full text-sm">
            <thead className="border-b border-brand-line text-left text-[10px] uppercase tracking-wider text-brand-sub"><tr>{["Lead", "Source", "Interest", "Stage", "Assigned", "Follow-up", "Value", "Created"].map((h) => <th key={h} className="px-4 py-3">{h}</th>)}</tr></thead>
            <tbody>
              {leads.map((l) => (
                <tr key={l.id} onClick={() => setOpen(l.id)} className="cursor-pointer border-b border-brand-line/60 hover:bg-brand-mint/30" data-testid={`lead-row-${l.id}`}>
                  <td className="px-4 py-3"><div className="font-semibold">{l.name}</div><div className="text-xs text-brand-sub">{l.company || l.email}</div></td>
                  <td className="px-4 py-3 capitalize">{l.source.replace(/_/g, " ")}</td>
                  <td className="max-w-[200px] truncate px-4 py-3 text-xs">{l.service_interest}</td>
                  <td className="px-4 py-3"><span className={`rounded-full px-2 py-1 text-[11px] font-semibold ${stageTone(l.stage)}`}>{l.stage}</span></td>
                  <td className="px-4 py-3 text-xs">{l.assigned_name || "—"}</td>
                  <td className="px-4 py-3 text-xs">{l.follow_up_date || "—"}</td>
                  <td className="px-4 py-3 text-xs">{l.value_npr ? npr(l.value_npr) : "—"}</td>
                  <td className="px-4 py-3 text-xs">{l.created_at.slice(0, 10)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {!leads.length && <p className="p-6 text-sm text-brand-sub">No leads match.</p>}
        </div>
      )}
      <NewLead open={creating} setOpen={setCreating} team={team || []} onCreated={upsert} />
      {open && <LeadDrawer lead={open} team={team || []} onClose={() => setOpen(null)} onSaved={upsert} />}
    </div>
  );
}
