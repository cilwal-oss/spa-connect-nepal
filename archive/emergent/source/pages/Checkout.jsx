import { useState } from "react";
import { Link, Navigate } from "react-router-dom";
import { Show } from "@clerk/react";
import { Info, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Input } from "../components/ui/input";
import { Textarea } from "../components/ui/textarea";
import { Field, SuccessCard } from "../components/common/EnquiryForm";
import { useCart } from "../lib/cart";
import { useApi, npr, errMsg } from "../lib/api";

function CheckoutForm() {
  const call = useApi();
  const { items, total, clear } = useCart();
  const [f, setF] = useState({ name: "", email: "", phone: "", address: "", city: "", notes: "" });
  const [busy, setBusy] = useState(false);
  const [order, setOrder] = useState(null);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault(); setBusy(true);
    try {
      const o = await call("post", "/orders", { ...f, items: items.map((i) => ({ product_id: i.id, qty: i.qty })) });
      setOrder(o); clear();
    } catch (err) { toast.error(errMsg(err)); } finally { setBusy(false); }
  };

  if (order) return <SuccessCard title={`Order ${order.order_no} placed`} reference={order.order_no} testid="order-success"
    message={`Total ${npr(order.total)}. Our team will contact you to confirm availability, delivery and payment. You can track it in your account.`} />;
  if (!items.length) return <div className="card-soft p-10 text-center">Your cart is empty. <Link to="/shop" className="underline">Browse the store</Link></div>;

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_380px]">
      <form onSubmit={submit} className="card-soft space-y-4 p-6 sm:p-8" data-testid="checkout-form">
        <h2 className="text-2xl">Delivery details</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Full name *"><Input required value={f.name} onChange={set("name")} data-testid="checkout-name" /></Field>
          <Field label="Email *"><Input required type="email" value={f.email} onChange={set("email")} data-testid="checkout-email" /></Field>
          <Field label="Phone *"><Input required minLength={5} value={f.phone} onChange={set("phone")} data-testid="checkout-phone" /></Field>
          <Field label="City *"><Input required value={f.city} onChange={set("city")} data-testid="checkout-city" /></Field>
        </div>
        <Field label="Delivery address *"><Input required value={f.address} onChange={set("address")} data-testid="checkout-address" /></Field>
        <Field label="Order notes"><Textarea rows={3} value={f.notes} onChange={set("notes")} data-testid="checkout-notes" /></Field>
        <div className="rounded-xl border border-brand-line bg-brand-sand/60 p-4">
          <div className="field-label">Payment</div>
          <label className="flex items-start gap-3 text-sm"><input type="radio" checked readOnly className="mt-1 accent-[#0e4a45]" />Pay on confirmation — our team will contact you with payment options.</label>
          <p className="mt-2 flex gap-2 text-xs text-brand-sub"><Info className="h-4 w-4 shrink-0" />Online card / wallet payment is not enabled yet. No payment is taken on this website.</p>
        </div>
        <button disabled={busy} className="btn-primary w-full" data-testid="checkout-submit">{busy ? <Loader2 className="h-4 w-4 animate-spin" /> : `Place order · ${npr(total)}`}</button>
      </form>
      <div className="card-soft h-fit p-6">
        <h3 className="text-xl">Order summary</h3>
        <div className="mt-4 space-y-3">{items.map((i) => <div key={i.id} className="flex justify-between gap-4 text-sm"><span>{i.name} × {i.qty}</span><span>{npr(i.qty * i.price_npr)}</span></div>)}</div>
        <div className="mt-4 flex justify-between border-t border-brand-line pt-4 font-bold"><span>Total</span><span data-testid="checkout-total">{npr(total)}</span></div>
      </div>
    </div>
  );
}

export default function Checkout() {
  return (
    <div className="container-x py-16" data-testid="checkout-page">
      <h1 className="h-display mb-10 !text-4xl">Checkout</h1>
      <Show when="signed-in"><CheckoutForm /></Show>
      <Show when="signed-out"><Navigate to="/sign-in?redirect_url=/checkout" replace /></Show>
    </div>
  );
}
