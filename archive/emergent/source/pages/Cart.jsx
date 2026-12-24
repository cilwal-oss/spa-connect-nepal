import { Link } from "react-router-dom";
import { Minus, Plus, Trash2, ArrowRight } from "lucide-react";
import { useCart } from "../lib/cart";
import { npr } from "../lib/api";

export default function Cart() {
  const { items, setQty, remove, total } = useCart();
  return (
    <div className="container-x py-16" data-testid="cart-page">
      <h1 className="h-display !text-4xl">Your cart</h1>
      {!items.length ? (
        <div className="mt-10 card-soft p-10 text-center" data-testid="cart-empty"><p className="text-brand-sub">Your cart is empty.</p><Link to="/shop" className="btn-primary mt-6">Browse the store</Link></div>
      ) : (
        <div className="mt-10 grid gap-8 lg:grid-cols-[1fr_360px]">
          <div className="space-y-4">
            {items.map((i) => (
              <div key={i.id} className="card-soft flex items-center gap-4 p-4" data-testid={`cart-item-${i.slug}`}>
                <img src={i.image} alt="" className="h-20 w-20 rounded-xl object-cover" />
                <div className="flex-1"><Link to={`/shop/${i.slug}`} className="font-serif text-lg">{i.name}</Link><div className="text-sm text-brand-sub">{npr(i.price_npr)}</div></div>
                <div className="flex items-center rounded-full border border-brand-line">
                  <button onClick={() => setQty(i.id, i.qty - 1)} className="p-2" data-testid={`cart-dec-${i.slug}`}><Minus className="h-3.5 w-3.5" /></button>
                  <span className="w-7 text-center text-sm font-semibold" data-testid={`cart-qty-${i.slug}`}>{i.qty}</span>
                  <button onClick={() => setQty(i.id, i.qty + 1)} className="p-2" data-testid={`cart-inc-${i.slug}`}><Plus className="h-3.5 w-3.5" /></button>
                </div>
                <button onClick={() => remove(i.id)} className="p-2 text-brand-sub hover:text-red-700" data-testid={`cart-remove-${i.slug}`}><Trash2 className="h-4 w-4" /></button>
              </div>
            ))}
          </div>
          <div className="card-soft h-fit p-6">
            <div className="flex justify-between text-sm"><span>Subtotal</span><span data-testid="cart-subtotal">{npr(total)}</span></div>
            <div className="mt-2 flex justify-between text-sm text-brand-sub"><span>Delivery</span><span>Confirmed with your order</span></div>
            <div className="mt-4 flex justify-between border-t border-brand-line pt-4 text-lg font-bold"><span>Total</span><span data-testid="cart-total">{npr(total)}</span></div>
            <Link to="/checkout" className="btn-primary mt-6 w-full" data-testid="cart-checkout">Proceed to checkout <ArrowRight className="h-4 w-4" /></Link>
          </div>
        </div>
      )}
    </div>
  );
}
