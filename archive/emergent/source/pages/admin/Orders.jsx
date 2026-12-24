import { toast } from "sonner";
import { useApi, useFetch, errMsg, npr } from "../../lib/api";
import { PageTitle } from "./Dashboard";

const STATUSES = ["Pending confirmation", "Confirmed", "Shipped", "Delivered", "Cancelled"];

export default function Orders() {
  const call = useApi();
  const { data, setData } = useFetch("/admin/orders");
  const update = async (o, status) => {
    try { await call("patch", `/admin/orders/${o.id}`, { status }); setData(data.map((x) => (x.id === o.id ? { ...x, status } : x))); toast.success("Order updated"); } catch (e) { toast.error(errMsg(e)); }
  };
  return (
    <div data-testid="admin-orders">
      <PageTitle title="Orders" text="Online payment is not enabled yet — confirm payment with the customer directly." />
      <div className="space-y-4">
        {(data || []).map((o) => (
          <div key={o.id} className="card-soft p-5" data-testid={`order-row-${o.order_no}`}>
            <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
              <div><div className="font-semibold">{o.order_no} · {npr(o.total)}</div><div className="text-xs text-brand-sub">{o.customer.name} · {o.customer.email} · {o.customer.phone} · {o.customer.city} · {o.created_at.slice(0, 10)}</div></div>
              <select value={o.status} onChange={(e) => update(o, e.target.value)} className="h-9 rounded-md border border-input bg-white px-2 text-xs" data-testid={`order-status-${o.order_no}`}>{STATUSES.map((s) => <option key={s}>{s}</option>)}</select>
            </div>
            <div className="mt-3 flex flex-wrap gap-2 text-xs">{o.items.map((i) => <span key={i.product_id} className="rounded bg-brand-sand px-2 py-1">{i.name} × {i.qty}</span>)}</div>
            <div className="mt-2 text-xs text-brand-sub">Address: {o.customer.address} {o.customer.notes && `· Notes: ${o.customer.notes}`} · Payment: {o.payment_status}</div>
          </div>
        ))}
        {data && !data.length && <p className="text-sm text-brand-sub">No orders yet.</p>}
      </div>
    </div>
  );
}
