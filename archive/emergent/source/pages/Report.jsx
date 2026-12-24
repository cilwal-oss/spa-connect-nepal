import { useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { Download, Sparkles, AlertTriangle, TrendingUp, CheckCircle2, ArrowRight, Info, Loader2, CalendarCheck } from "lucide-react";
import { toast } from "sonner";
import { useFetch, useApi, errMsg, API } from "../lib/api";
import { Input } from "../components/ui/input";
import { Textarea } from "../components/ui/textarea";

function ScoreRing({ score }) {
  const c = 2 * Math.PI * 54;
  return (
    <svg viewBox="0 0 128 128" className="h-40 w-40">
      <circle cx="64" cy="64" r="54" stroke="#e9e8e7" strokeWidth="12" fill="none" />
      <circle cx="64" cy="64" r="54" stroke="#0e4a45" strokeWidth="12" fill="none" strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - score / 100)} transform="rotate(-90 64 64)" />
      <text x="64" y="70" textAnchor="middle" className="fill-brand-ink font-serif text-[28px]">{score}%</text>
    </svg>
  );
}

function ListCard({ title, items, icon: I, tone, testid }) {
  return (
    <div className="card-soft p-7" data-testid={testid}>
      <div className="flex items-center gap-2"><I className={`h-5 w-5 ${tone}`} /><h3 className="text-2xl">{title}</h3></div>
      <ul className="mt-5 space-y-3 text-sm">{items.map((x, i) => <li key={i} className="flex gap-3 border-b border-brand-line pb-3 last:border-0"><span className="font-serif text-brand-bronze">0{i + 1}</span>{x}</li>)}</ul>
    </div>
  );
}

function ConsultBox({ id, token }) {
  const call = useApi();
  const [f, setF] = useState({ preferred_date: "", message: "" });
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const submit = async (e) => {
    e.preventDefault(); setBusy(true);
    try { await call("post", `/assessments/${id}/consultation`, { ...f, token }); setDone(true); toast.success("Consultation requested"); } catch (err) { toast.error(errMsg(err)); } finally { setBusy(false); }
  };
  if (done) return <div className="rounded-2xl bg-white/10 p-6 text-center" data-testid="report-consult-success"><CheckCircle2 className="mx-auto h-8 w-8 text-brand-accent" /><p className="mt-3">Consultation requested. Our advisors will contact you within 1–2 business days.</p></div>;
  return (
    <form onSubmit={submit} className="space-y-3" data-testid="report-consult-form">
      <Input type="date" value={f.preferred_date} onChange={(e) => setF({ ...f, preferred_date: e.target.value })} className="bg-white text-brand-ink" data-testid="report-consult-date" />
      <Textarea rows={3} placeholder="Anything you'd like us to focus on?" value={f.message} onChange={(e) => setF({ ...f, message: e.target.value })} className="bg-white text-brand-ink" data-testid="report-consult-message" />
      <button disabled={busy} className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-semibold text-brand-dark hover:bg-brand-mint" data-testid="report-consult-submit">
        {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <><CalendarCheck className="h-4 w-4" />Request Consultation</>}
      </button>
    </form>
  );
}

export default function Report() {
  const { id } = useParams();
  const [params] = useSearchParams();
  const token = params.get("token") || "";
  const call = useApi();
  const { data: d, error } = useFetch(`/assessments/${id}?token=${encodeURIComponent(token)}`);
  const [dl, setDl] = useState(false);

  const download = async () => {
    setDl(true);
    try {
      const blob = await call("get", `/assessments/${id}/pdf?token=${encodeURIComponent(token)}`, null, { responseType: "blob" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url; link.download = `spa-connect-assessment-${id.slice(0, 8)}.pdf`; link.click();
      URL.revokeObjectURL(url);
    } catch (e) { toast.error(errMsg(e)); } finally { setDl(false); }
  };

  if (error) return <div className="container-x py-24" data-testid="report-error">Report not found or the link has expired. <Link className="underline" to="/assessment">Start a new assessment</Link>.</div>;
  if (!d) return <div className="container-x py-24 text-brand-sub">Loading your report…</div>;
  const r = d.report;

  return (
    <div className="bg-brand-cream" data-testid="report-page">
      <div className="border-b border-brand-line bg-white/70 py-2 text-[11px] text-brand-sub"><div className="container-x flex justify-between"><span>● Diagnostic complete · {d.created_at.slice(0, 10)}</span><span className="hidden sm:inline">Confidential client profile</span></div></div>
      <section className="container-x py-10">
        <div className="card-soft flex flex-col gap-5 p-6 md:flex-row md:items-center md:justify-between">
          <div>
            <div className="flex flex-wrap gap-2 text-[10px] font-bold uppercase tracking-wider">
              <span className={`rounded px-2 py-1 ${d.ai_generated ? "bg-brand-mint text-brand-mintText" : "bg-brand-sand text-brand-ink"}`} data-testid="report-ai-badge">{d.ai_generated ? "AI-assisted advisory report" : "Structured advisory report"}</span>
              <span className="rounded bg-[#ffddba] px-2 py-1 text-[#5f401a]">ID: SCN-{d.id.slice(0, 8).toUpperCase()}</span>
            </div>
            <h1 className="mt-3 font-sans text-lg font-bold" data-testid="report-business-name">{d.answers.business_name}</h1>
            <p className="text-xs text-brand-sub">{d.answers.location}</p>
          </div>
          <button onClick={download} disabled={dl} className="btn-ghost !rounded-lg" data-testid="report-download-pdf">{dl ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />}Download PDF Report</button>
        </div>
        <div className="mt-6 flex gap-3 rounded-xl border border-[#ecbe8e] bg-[#fff6eb] p-4 text-xs text-[#5f401a]" data-testid="report-disclaimer">
          <Info className="h-4 w-4 shrink-0" />
          <span>{d.ai_generated ? "This report was generated with AI assistance from your answers." : "This report was generated by our structured scoring model from your answers."} All recommendations are preliminary suggestions, not guaranteed business results. A consultation provides a detailed, verified review.</span>
        </div>
        <div className="mt-12 eyebrow">Diagnostic synthesis</div>
        <h2 className="h-section mt-2 max-w-3xl">Your Business Growth Readiness & Strategy Report</h2>
        <p className="lead-text mt-4 max-w-3xl" data-testid="report-overview">{r.overview}</p>
      </section>

      <section className="bg-brand-sand/60 py-16">
        <div className="container-x">
          <h2 className="h-section">Business Maturity Scorecard</h2>
          <div className="mt-8 grid gap-6 lg:grid-cols-[360px_1fr]">
            <div className="card-soft flex flex-col items-center p-8">
              <div className="flex w-full items-start justify-between"><div><div className="field-label">Overall score</div><div className="font-serif text-5xl" data-testid="report-score">{d.score}<span className="text-lg text-brand-sub">/100</span></div></div><span className="rounded bg-[#ffddba] px-2 py-1 text-[11px] font-bold text-[#5f401a]">{d.maturity}</span></div>
              <div className="mt-4"><ScoreRing score={d.score} /></div>
            </div>
            <div className="card-soft p-8">
              <h3 className="text-xl">Pillar-by-pillar diagnostics</h3>
              <div className="mt-6 space-y-6">
                {Object.entries(d.pillars).map(([k, v]) => (
                  <div key={k} data-testid={`report-pillar-${k.toLowerCase().replace(/[^a-z]+/g, "-")}`}>
                    <div className="flex justify-between text-sm font-semibold"><span>{k}</span><span>{v}/100</span></div>
                    <div className="mt-2 h-2 rounded-full bg-brand-line"><div className={`h-2 rounded-full ${v < 40 ? "bg-[#ba1a1a]" : v < 60 ? "bg-brand-accent" : "bg-brand-primary"}`} style={{ width: `${v}%` }} /></div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="container-x grid gap-6 py-16 md:grid-cols-3">
        <ListCard title="Business strengths" items={r.strengths} icon={CheckCircle2} tone="text-brand-primary" testid="report-strengths" />
        <ListCard title="Identified challenges" items={r.challenges} icon={AlertTriangle} tone="text-[#ba1a1a]" testid="report-challenges" />
        <ListCard title="Growth opportunities" items={r.opportunities} icon={TrendingUp} tone="text-brand-accent" testid="report-opportunities" />
      </section>

      <section className="container-x grid gap-6 pb-16 lg:grid-cols-[1.3fr_1fr]">
        <div className="card-soft p-8" data-testid="report-action-plan">
          <div className="eyebrow">Recommended action plan</div>
          <h3 className="mt-2 text-3xl">Your 90-day roadmap</h3>
          <div className="mt-8 space-y-6">
            {r.action_plan.map((x, i) => (
              <div key={i} className="flex gap-5"><span className="rounded-full bg-brand-dark px-3 py-1 text-[10px] font-bold uppercase text-white h-fit whitespace-nowrap">{x.phase}</span><div><div className="font-semibold">{x.title}</div><p className="mt-1 text-sm text-brand-sub">{x.detail}</p></div></div>
            ))}
          </div>
        </div>
        <ListCard title="Priority improvements" items={r.priorities} icon={Sparkles} tone="text-brand-primary" testid="report-priorities" />
      </section>

      <section className="container-x pb-16">
        <div className="eyebrow">Strategic prescription</div>
        <h2 className="h-section mt-2">Suggested Spa Connect Nepal services</h2>
        <div className="mt-8 grid gap-5 md:grid-cols-3" data-testid="report-services">
          {r.services.map((s, i) => (
            <Link key={s.key} to={s.path} className="card-soft card-soft-hover p-7">
              <span className="rounded bg-brand-dark px-2 py-1 text-[10px] font-bold uppercase text-white">Priority {i + 1}</span>
              <h3 className="mt-4 text-2xl">{s.name}</h3>
              {s.reason && <p className="mt-2 text-sm text-brand-sub">{s.reason}</p>}
              <div className="mt-5 inline-flex items-center gap-1 text-xs font-bold text-brand-primary">Explore service <ArrowRight className="h-3.5 w-3.5" /></div>
            </Link>
          ))}
        </div>
      </section>

      <section className="container-x pb-24">
        <div className="grain relative grid gap-8 overflow-hidden rounded-[28px] bg-brand-dark p-8 text-white sm:p-12 lg:grid-cols-2">
          <div><h2 className="font-serif text-3xl sm:text-4xl">Discuss your report with an advisor.</h2><p className="mt-4 text-sm text-white/70">Request a consultation to validate these findings and build a detailed plan for your business.</p></div>
          {d.consultation_requested ? <p className="self-center text-brand-accent" data-testid="report-consult-already">A consultation has already been requested for this report.</p> : <ConsultBox id={id} token={token} />}
        </div>
      </section>
    </div>
  );
}
