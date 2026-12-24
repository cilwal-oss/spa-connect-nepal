import { Link, useOutletContext } from "react-router-dom";
import { toast } from "sonner";
import { useApi, useFetch, errMsg, npr } from "../../lib/api";
import { Page, PageHead, Empty, ago } from "./ui";

const STATUSES = ["Pending confirmation", "Confirmed", "Shipped", "Delivered", "Cancelled"];
const sel = "h-9 rounded-lg border border-brand-line bg-white px-2.5 text-[13px]";

function OrderRow({ o, update }) {
  const c = o.customer;
  return (
    <li className="grid gap-x-8 gap-y-3 py-6 md:grid-cols-[1fr_auto]" data-testid={`order-row-${o.order_no}`}>
      <div className="min-w-0">
        <div className="flex flex-wrap items-baseline gap-x-3">
          <span className="text-[15px] font-semibold">{c.name}</span>
          <span className="text-[13px] text-brand-sub">{o.order_no} · {ago(o.created_at)}</span>
        </div>
        <p className="mt-1 text-[14px]">{o.items.map((i) => `${i.name} × ${i.qty}`).join(", ")}</p>
        <p className="mt-1 text-[13px] leading-relaxed text-brand-sub">
          <a href={`tel:${c.phone}`} className="underline-offset-2 hover:underline">{c.phone}</a> · {c.address}, {c.city}{c.notes ? ` · “${c.notes}”` : ""}
          {o.lead_id && <> · <Link to={`/admin/clients/${o.lead_id}?view=all`} className="font-semibold text-brand-primary">Client thread</Link></>}
        </p>
      </div>
      <div className="flex flex-wrap items-center gap-2 md:flex-col md:items-end">
        <span className="font-serif text-[22px] leading-none">{npr(o.total)}</span>
        <div className="flex gap-2">
          <select aria-label="Order status" value={o.status} onChange={(e) => update(o, { status: e.target.value })} className={sel} data-testid={`order-status-${o.order_no}`}>{STATUSES.map((s) => <option key={s}>{s}</option>)}</select>
          <select aria-label="Payment" value={o.payment_status} onChange={(e) => update(o, { payment_status: e.target.value })} className={sel}><option>Unpaid</option><option>Paid</option></select>
        </div>
      </div>
    </li>
  );
}

export default function Orders() {
  const call = useApi();
  const { refreshCounts } = useOutletContext();
  const { data, setData } = useFetch("/admin/orders");
  const update = async (o, patch) => {
    try { const u = await call("patch", `/admin/orders/${o.id}`, patch); setData((cur) => cur.map((x) => (x.id === o.id ? u : x))); refreshCounts(); toast.success("Order updated"); }
    catch (e) { toast.error(errMsg(e)); }
  };
  const pending = (data || []).filter((o) => o.status === "Pending confirmation");
  const rest = (data || []).filter((o) => o.status !== "Pending confirmation");
  return (
    <Page wide>
      <PageHead title="Orders" text="There is no online payment yet. Confirm stock, delivery and payment with the customer, then update the order here." />
      {!data ? <p className="mt-10 text-sm text-brand-sub">Loading…</p> : !data.length ? <Empty title="No orders yet" text="Orders placed in the shop will appear here." /> : (
        <>
          <h2 className="mt-12 font-sans text-[13px] font-bold text-[#8a5410]">To confirm · {pending.length}</h2>
          {pending.length ? <ul className="divide-y divide-brand-line border-b border-brand-line">{pending.map((o) => <OrderRow key={o.id} o={o} update={update} />)}</ul>
            : <p className="mt-3 border-b border-brand-line pb-6 text-[14px] text-brand-sub">Nothing waiting.</p>}
          {rest.length > 0 && <>
            <h2 className="mt-14 font-sans text-[13px] font-bold text-brand-sub">Earlier</h2>
            <ul className="divide-y divide-brand-line">{rest.map((o) => <OrderRow key={o.id} o={o} update={update} />)}</ul>
          </>}
        </>
      )}
    </Page>
  );
}
