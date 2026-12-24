import { Link } from "react-router-dom";
import { useFetch } from "../../lib/api";
import { Page, PageHead, Empty, ago } from "./ui";

const tone = (s) => (s < 40 ? "text-[#a33a2a]" : s < 60 ? "text-[#8a5410]" : "text-brand-primary");

export default function Assessments() {
  const { data } = useFetch("/admin/assessments");
  return (
    <Page wide>
      <PageHead title="Assessments" text="Business assessments from the website. Each one is also in that client's thread." />
      {!data ? <p className="mt-10 text-sm text-brand-sub">Loading…</p> : !data.length ? <Empty title="No assessments yet" text="When someone finishes the business assessment, their score and report appear here." /> : (
        <ul className="mt-10 divide-y divide-brand-line border-y border-brand-line">
          {data.map((a) => (
            <li key={a.id} className="grid grid-cols-[64px_1fr] items-center gap-x-6 gap-y-2 py-5 sm:grid-cols-[72px_1fr_auto]" data-testid={`assessment-row-${a.id}`}>
              <span className={`font-serif text-[34px] leading-none ${tone(a.score)}`}>{a.score}</span>
              <div className="min-w-0">
                <div className="truncate text-[15px] font-semibold">{a.business || "—"}</div>
                <div className="truncate text-[13px] text-brand-sub">{[a.contact?.name, a.location, a.maturity, ago(a.created_at)].filter(Boolean).join(" · ")}</div>
                {a.consultation_requested && <div className="mt-1 text-[12px] font-bold text-[#8a5410]">Asked for a consultation</div>}
              </div>
              <div className="col-span-2 flex gap-4 text-[13px] font-semibold sm:col-span-1">
                {a.lead_id && <Link to={`/admin/clients/${a.lead_id}?view=all`} className="text-brand-primary">Thread</Link>}
                <Link to={`/report/${a.id}`} target="_blank" className="text-brand-primary">Report</Link>
              </div>
            </li>
          ))}
        </ul>
      )}
    </Page>
  );
}
