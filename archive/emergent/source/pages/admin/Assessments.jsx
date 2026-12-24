import { Link } from "react-router-dom";
import { useFetch } from "../../lib/api";
import { PageTitle } from "./Dashboard";

export default function Assessments() {
  const { data } = useFetch("/admin/assessments");
  return (
    <div data-testid="admin-assessments">
      <PageTitle title="Assessments" text="Submitted business assessments and their scores." />
      <div className="card-soft overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="border-b border-brand-line text-left text-[10px] uppercase tracking-wider text-brand-sub"><tr>{["Business", "Contact", "Score", "Report type", "Consultation", "Date", ""].map((h) => <th key={h} className="px-4 py-3">{h}</th>)}</tr></thead>
          <tbody>
            {(data || []).map((a) => (
              <tr key={a.id} className="border-b border-brand-line/60" data-testid={`assessment-row-${a.id}`}>
                <td className="px-4 py-3"><div className="font-semibold">{a.answers?.business_name}</div><div className="text-xs text-brand-sub">{a.answers?.location}</div></td>
                <td className="px-4 py-3 text-xs">{a.contact?.name}<div className="text-brand-sub">{a.contact?.email}</div></td>
                <td className="px-4 py-3"><span className="font-serif text-2xl text-brand-primary">{a.score}</span> <span className="text-xs text-brand-sub">{a.maturity}</span></td>
                <td className="px-4 py-3 text-xs">{a.ai_generated ? "AI-assisted" : "Structured"}</td>
                <td className="px-4 py-3 text-xs">{a.consultation_requested ? "Requested" : "—"}</td>
                <td className="px-4 py-3 text-xs">{a.created_at.slice(0, 10)}</td>
                <td className="px-4 py-3"><Link to={`/report/${a.id}`} className="text-xs font-bold text-brand-primary" data-testid={`assessment-view-${a.id}`}>View report →</Link></td>
              </tr>
            ))}
          </tbody>
        </table>
        {data && !data.length && <p className="p-6 text-sm text-brand-sub">No assessments yet.</p>}
      </div>
    </div>
  );
}
