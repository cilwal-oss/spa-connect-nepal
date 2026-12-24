import { toast } from "sonner";
import { useApi, useFetch, useMe, errMsg } from "../../lib/api";
import { PageTitle } from "./Dashboard";

const LABEL = { admin: "Admin — full access incl. roles", team: "Team — CRM & content", client: "Client — own account only" };

export default function Users() {
  const call = useApi();
  const { isAdmin } = useMe();
  const { data, reload } = useFetch("/users");
  if (!isAdmin) return <p className="text-sm text-brand-sub" data-testid="users-forbidden">Only administrators can manage roles.</p>;
  const change = async (u, role) => {
    try { await call("patch", `/users/${u.user_id}/role`, { role }); toast.success("Role updated"); reload(); } catch (e) { toast.error(errMsg(e)); }
  };
  return (
    <div data-testid="admin-users">
      <PageTitle title="Team & Roles" text="New sign-ups start as clients. Promote staff to Team for CRM access." />
      <div className="card-soft overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="border-b border-brand-line text-left text-[10px] uppercase tracking-wider text-brand-sub"><tr>{["User", "Joined", "Role"].map((h) => <th key={h} className="px-4 py-3">{h}</th>)}</tr></thead>
          <tbody>
            {(data?.users || []).map((u) => (
              <tr key={u.user_id} className="border-b border-brand-line/60" data-testid={`user-row-${u.user_id}`}>
                <td className="px-4 py-3"><div className="font-semibold">{u.name || "—"}</div><div className="text-xs text-brand-sub">{u.email}</div></td>
                <td className="px-4 py-3 text-xs">{(u.created_at || "").slice(0, 10)}</td>
                <td className="px-4 py-3"><select value={u.role} onChange={(e) => change(u, e.target.value)} className="h-9 rounded-md border border-input bg-white px-2 text-xs" data-testid={`user-role-${u.user_id}`}>{data.roles.map((r) => <option key={r} value={r}>{LABEL[r] || r}</option>)}</select></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
