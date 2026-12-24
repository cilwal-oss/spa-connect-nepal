import { useState } from "react";
import { useOutletContext } from "react-router-dom";
import { toast } from "sonner";
import { useApi, useFetch, errMsg } from "../../lib/api";
import { Page, PageHead, Empty, ago } from "./ui";

const STATUSES = ["New", "Shortlisted", "Interview", "Placed", "Rejected"];

export default function Applications() {
  const call = useApi();
  const { refreshCounts } = useOutletContext();
  const { data, setData } = useFetch("/admin/applications");
  const [open, setOpen] = useState(null);
  const update = async (a, status) => {
    try { await call("patch", `/admin/applications/${a.id}`, { status }); setData((cur) => cur.map((x) => (x.id === a.id ? { ...x, status } : x))); refreshCounts(); }
    catch (e) { toast.error(errMsg(e)); }
  };
  return (
    <Page>
      <PageHead title="Applications" text="Job applications and talent profiles from the HR page." />
      {!data ? <p className="mt-10 text-sm text-brand-sub">Loading…</p> : !data.length ? <Empty title="No applications yet" text="Applications for open roles, and profiles from job seekers, arrive here." /> : (
        <ul className="mt-10 divide-y divide-brand-line border-y border-brand-line">
          {data.map((a) => (
            <li key={a.id} className="py-5" data-testid={`application-row-${a.id}`}>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                <button onClick={() => setOpen(open === a.id ? null : a.id)} aria-expanded={open === a.id} className="min-w-0 flex-1 text-left">
                  <span className={`block truncate text-[15px] ${a.status === "New" ? "font-bold" : "font-semibold"}`}>{a.name}</span>
                  <span className="block truncate text-[13px] text-brand-sub">{a.job_title}{a.role_sought ? ` · seeking ${a.role_sought}` : ""} · {ago(a.created_at)}</span>
                </button>
                <select aria-label="Status" value={a.status} onChange={(e) => update(a, e.target.value)} className="h-9 rounded-lg border border-brand-line bg-white px-2.5 text-[13px]" data-testid={`application-status-${a.id}`}>
                  {STATUSES.map((s) => <option key={s}>{s}</option>)}
                </select>
              </div>
              {open === a.id && (
                <dl className="mt-4 grid gap-x-8 gap-y-3 text-[14px] sm:grid-cols-2">
                  {[["Email", a.email && <a href={`mailto:${a.email}`} className="text-brand-primary">{a.email}</a>], ["Phone", a.phone && <a href={`tel:${a.phone}`} className="text-brand-primary">{a.phone}</a>],
                    ["Location", a.location], ["Experience", a.experience_years], ["Skills", a.skills], ["About", a.message]].filter(([, v]) => v).map(([k, v]) => (
                    <div key={k} className={k === "About" || k === "Skills" ? "sm:col-span-2" : ""}><dt className="text-[12px] font-semibold text-brand-sub">{k}</dt><dd className="mt-0.5 whitespace-pre-line leading-relaxed">{v}</dd></div>
                  ))}
                </dl>
              )}
            </li>
          ))}
        </ul>
      )}
    </Page>
  );
}
