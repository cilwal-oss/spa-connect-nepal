import { toast } from "sonner";
import { useApi, useFetch, useMe, errMsg } from "../../lib/api";
import { Page, PageHead, Empty } from "./ui";

const LABEL = { admin: "Admin", team: "Team", client: "Customer" };

export default function Team() {
  const call = useApi();
  const { isAdmin, me } = useMe();
  const { data, setData } = useFetch("/users");
  if (!isAdmin) return <Page><Empty title="Admins only" text="Only an admin can change who has access." /></Page>;
  const change = async (u, role) => {
    try { const n = await call("patch", `/users/${u.id}/role`, { role }); setData((d) => ({ ...d, users: d.users.map((x) => (x.id === n.id ? n : x)) })); toast.success(`${n.name || n.email} is now ${LABEL[role]}`); }
    catch (e) { toast.error(errMsg(e)); }
  };
  const users = data?.users || [];
  const staff = users.filter((u) => u.role !== "client");
  const customers = users.filter((u) => u.role === "client");
  const Row = (u) => (
    <li key={u.id} className="flex items-center gap-4 py-4" data-testid={`user-row-${u.id}`}>
      <span className="min-w-0 flex-1">
        <span className="block truncate text-[15px] font-semibold">{u.name || "—"}{u.id === me?.id ? " (you)" : ""}</span>
        <span className="block truncate text-[13px] text-brand-sub">{u.email}</span>
      </span>
      <select aria-label="Role" value={u.role} disabled={u.id === me?.id} onChange={(e) => change(u, e.target.value)} className="h-9 rounded-lg border border-brand-line bg-white px-2.5 text-[13px] disabled:opacity-60" data-testid={`user-role-${u.id}`}>
        {(data?.roles || []).map((r) => <option key={r} value={r}>{LABEL[r] || r}</option>)}
      </select>
    </li>
  );
  return (
    <Page>
      <PageHead title="Team" text="Everyone who signs up starts as a customer. Make someone Team to give them the CRM, or Admin to let them manage access too." />
      {!data ? <p className="mt-10 text-sm text-brand-sub">Loading…</p> : (
        <>
          <h2 className="mt-12 font-sans text-[13px] font-bold text-brand-sub">Staff · {staff.length}</h2>
          <ul className="divide-y divide-brand-line border-b border-brand-line">{staff.map(Row)}</ul>
          <h2 className="mt-14 font-sans text-[13px] font-bold text-brand-sub">Customers · {customers.length}</h2>
          {customers.length ? <ul className="divide-y divide-brand-line">{customers.map(Row)}</ul> : <p className="mt-3 text-[14px] text-brand-sub">No customer accounts yet.</p>}
        </>
      )}
    </Page>
  );
}
