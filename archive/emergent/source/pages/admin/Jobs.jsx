import { toast } from "sonner";
import CrudPage from "./CrudPage";
import { useApi, useFetch, errMsg } from "../../lib/api";

const fields = [
  { k: "title", label: "Role title *", required: true }, { k: "employer", label: "Employer" }, { k: "location", label: "Location" },
  { k: "type", label: "Type", type: "select", options: ["Full-time", "Part-time", "Contract", "Seasonal"], default: "Full-time" },
  { k: "salary", label: "Salary", default: "Negotiable" }, { k: "status", label: "Status", type: "select", options: ["open", "pending", "closed"], default: "open" },
  { k: "description", label: "Description", type: "textarea" }, { k: "requirements", label: "Requirements", type: "list" },
];
const tone = { open: "bg-brand-mint text-brand-mintText", pending: "bg-[#fff1dd] text-[#5f401a]", closed: "bg-brand-sand" };
const columns = [
  { label: "Role", render: (r) => <><div className="font-semibold">{r.title}</div><div className="text-xs text-brand-sub">{r.employer} · {r.location}</div></> },
  { label: "Type", k: "type" }, { label: "Status", render: (r) => <span className={`rounded-full px-2 py-1 text-xs font-semibold ${tone[r.status]}`}>{r.status}</span> },
  { label: "Posted", render: (r) => r.created_at.slice(0, 10) },
];
const STATUSES = ["New", "Shortlisted", "Interview", "Placed", "Rejected"];

function Applications() {
  const call = useApi();
  const { data, setData } = useFetch("/admin/applications");
  const update = async (a, status) => {
    try { await call("patch", `/admin/applications/${a.id}`, { status }); setData(data.map((x) => (x.id === a.id ? { ...x, status } : x))); toast.success("Status updated"); } catch (e) { toast.error(errMsg(e)); }
  };
  return (
    <div className="mt-12" data-testid="admin-applications">
      <h2 className="font-serif text-3xl">Applications & talent profiles</h2>
      <div className="card-soft mt-6 overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="border-b border-brand-line text-left text-[10px] uppercase tracking-wider text-brand-sub"><tr>{["Candidate", "Applied for", "Experience", "Skills", "Received", "Status"].map((h) => <th key={h} className="px-4 py-3">{h}</th>)}</tr></thead>
          <tbody>
            {(data || []).map((a) => (
              <tr key={a.id} className="border-b border-brand-line/60" data-testid={`application-row-${a.id}`}>
                <td className="px-4 py-3"><div className="font-semibold">{a.name}</div><div className="text-xs text-brand-sub">{a.email} {a.phone && `· ${a.phone}`}</div></td>
                <td className="px-4 py-3">{a.job_title}{a.role_sought && <div className="text-xs text-brand-sub">Seeking: {a.role_sought}</div>}</td>
                <td className="px-4 py-3 text-xs">{a.experience_years || "—"}</td>
                <td className="max-w-[220px] px-4 py-3 text-xs">{a.skills}</td>
                <td className="px-4 py-3 text-xs">{a.created_at.slice(0, 10)}</td>
                <td className="px-4 py-3"><select value={a.status} onChange={(e) => update(a, e.target.value)} className="h-9 rounded-md border border-input bg-white px-2 text-xs" data-testid={`application-status-${a.id}`}>{STATUSES.map((s) => <option key={s}>{s}</option>)}</select></td>
              </tr>
            ))}
          </tbody>
        </table>
        {data && !data.length && <p className="p-6 text-sm text-brand-sub">No applications yet.</p>}
      </div>
    </div>
  );
}

export default function Jobs() {
  return (
    <>
      <CrudPage title="Job listings" text="Vacancies submitted by employers arrive as 'pending' — set to 'open' to publish." endpoint="jobs" fields={fields} columns={columns} testid="jobs" />
      <Applications />
    </>
  );
}
