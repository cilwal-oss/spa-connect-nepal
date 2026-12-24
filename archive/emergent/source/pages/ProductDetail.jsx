import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, Minus, Plus, ShoppingBag } from "lucide-react";
import { toast } from "sonner";
import { useFetch, npr } from "../lib/api";
import { useCart } from "../lib/cart";

export default function ProductDetail() {
  const { slug } = useParams();
  const { data: p, error } = useFetch(`/products/${slug}`);
  const { add } = useCart();
  const [qty, setQty] = useState(1);
  if (error) return <div className="container-x py-24">Product not found.</div>;
  if (!p) return <div className="container-x py-24 text-brand-sub">Loading…</div>;
  return (
    <div className="container-x py-14" data-testid="product-detail-page">
      <Link to="/shop" className="inline-flex items-center gap-1 text-sm font-semibold text-brand-primary"><ArrowLeft className="h-4 w-4" />Back to store</Link>
      <div className="mt-8 grid gap-12 lg:grid-cols-2">
        <img src={p.image} alt={p.name} className="aspect-square w-full rounded-[28px] object-cover" />
        <div className="self-center">
          <div className="eyebrow">{p.category}</div>
          <h1 className="h-display mt-3 !text-4xl sm:!text-5xl" data-testid="product-name">{p.name}</h1>
          <div className="mt-5 text-2xl font-bold" data-testid="product-price">{npr(p.price_npr)}</div>
          <p className="lead-text mt-5">{p.description}</p>
          <div className="mt-4 text-xs text-brand-sub">SKU: {p.sku} · {p.stock > 0 ? "In stock" : "Available on order"}</div>
          <div className="mt-8 flex items-center gap-4">
            <div className="flex items-center rounded-full border border-brand-line bg-white">
              <button onClick={() => setQty(Math.max(1, qty - 1))} className="p-3" data-testid="qty-decrease"><Minus className="h-4 w-4" /></button>
              <span className="w-8 text-center font-semibold" data-testid="qty-value">{qty}</span>
              <button onClick={() => setQty(qty + 1)} className="p-3" data-testid="qty-increase"><Plus className="h-4 w-4" /></button>
            </div>
            <button onClick={() => { add(p, qty); toast.success("Added to cart"); }} className="btn-primary" data-testid="product-add-to-cart"><ShoppingBag className="h-4 w-4" />Add to cart</button>
          </div>
        </div>
      </div>
    </div>
  );
}
