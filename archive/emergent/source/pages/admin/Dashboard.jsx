import { Link } from "react-router-dom";
import { Users, TrendingUp, FileText, ShoppingCart, Briefcase, CalendarClock } from "lucide-react";
import { useFetch, npr } from "../../lib/api";

export const PageTitle = ({ title, text, children }) => (
  <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
    <div><h1 className="font-serif text-3xl sm:text-4xl">{title}</h1>{text && <p className="mt-1 text-sm text-brand-sub">{text}</p>}</div>
    <div className="flex flex-wrap gap-2">{children}</div>
  </div>
);

function Kpi({ label, value, sub, icon: I, testid }) {
  return (
    <div className="card-soft p-5" data-testid={testid}>
      <div className="flex items-start justify-between"><span className="text-[10px] font-bold uppercase tracking-[0.14em] text-brand-sub">{label}</span><span className="grid h-8 w-8 place-items-center rounded-lg bg-brand-mint text-brand-primary"><I className="h-4 w-4" /></span></div>
      <div className="mt-3 font-serif text-4xl">{value}</div>
      {sub && <div className="mt-1 text-xs text-brand-sub">{sub}</div>}
    </div>
  );
}

export default function Dashboard() {
  const { data: s } = useFetch("/admin/stats");
  if (!s) return <div className="text-brand-sub">Loading analytics…</div>;
  const maxSrc = Math.max(1, ...Object.values(s.by_source));
  return (
    <div data-testid="admin-dashboard">
      <PageTitle title="Client Acquisition & Assessment Intelligence" text="Live overview of leads, pipeline, assessments and orders." />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <Kpi label="Total leads" value={s.total_leads} icon={Users} testid="kpi-total-leads" />
        <Kpi label="Open pipeline value" value={npr(s.pipeline_value)} icon={TrendingUp} testid="kpi-pipeline" />
        <Kpi label="Conversion rate" value={`${s.conversion_rate}%`} sub={`${s.converted} converted of closed leads`} icon={TrendingUp} testid="kpi-conversion" />
        <Kpi label="Assessments" value={s.assessments} icon={FileText} testid="kpi-assessments" />
        <Kpi label="Orders" value={s.orders} sub={npr(s.order_value)} icon={ShoppingCart} testid="kpi-orders" />
      </div>
      <div className="card-soft mt-6 p-6" data-testid="dashboard-pipeline">
        <div className="mb-5 flex items-center justify-between"><h2 className="text-2xl">Engagement & conversion pipeline</h2><Link to="/admin/leads" className="text-xs font-bold text-brand-primary">Open pipeline →</Link></div>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4 xl:grid-cols-8">
          {s.stages.map((st, i) => (
            <Link key={st} to={`/admin/leads?stage=${encodeURIComponent(st)}`} className={`rounded-xl p-4 ${st === "Converted" ? "bg-brand-dark text-white" : st === "Lost" ? "bg-[#fbeaea]" : "bg-brand-sand"}`} data-testid={`stage-count-${i}`}>
              <div className="text-[10px] font-bold uppercase tracking-wider opacity-70">Stage 0{i + 1}</div>
              <div className="mt-1 text-sm font-semibold">{st}</div>
              <div className="mt-2 font-serif text-3xl">{s.by_stage[st]}</div>
            </Link>
          ))}
        </div>
      </div>
      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <div className="card-soft p-6" data-testid="dashboard-sources">
          <h2 className="text-2xl">Leads by source</h2>
          <div className="mt-5 space-y-4">
            {Object.entries(s.by_source).sort((a, b) => b[1] - a[1]).map(([k, v]) => (
              <div key={k}><div className="flex justify-between text-sm"><span className="capitalize">{k.replace(/_/g, " ")}</span><span className="font-semibold">{v}</span></div><div className="mt-1.5 h-2 rounded-full bg-brand-line"><div className="h-2 rounded-full bg-brand-primary" style={{ width: `${(v / maxSrc) * 100}%` }} /></div></div>
            ))}
            {!Object.keys(s.by_source).length && <p className="text-sm text-brand-sub">No leads yet.</p>}
          </div>
        </div>
        <div className="card-soft p-6" data-testid="dashboard-followups">
          <h2 className="flex items-center gap-2 text-2xl"><CalendarClock className="h-5 w-5 text-brand-accent" />Upcoming follow-ups</h2>
          <div className="mt-5 space-y-3">
            {s.follow_ups.map((f) => (
              <Link key={f.id} to={`/admin/leads?open=${f.id}`} className="flex items-center justify-between rounded-lg border border-brand-line p-3 text-sm hover:bg-brand-mint/40">
                <span><span className="font-semibold">{f.name}</span> <span className="text-xs text-brand-sub">· {f.stage}</span></span>
                <span className={`text-xs font-semibold ${f.overdue ? "text-red-700" : "text-brand-primary"}`}>{f.overdue ? "Overdue · " : ""}{f.follow_up_date}</span>
              </Link>
            ))}
            {!s.follow_ups.length && <p className="text-sm text-brand-sub">No follow-ups scheduled.</p>}
          </div>
          <div className="mt-5 flex items-center gap-2 border-t border-brand-line pt-4 text-xs text-brand-sub"><Briefcase className="h-4 w-4" />{s.applications} job applications received</div>
        </div>
      </div>
    </div>
  );
}
