import { useState } from "react";
import { Link } from "react-router-dom";
import { Search, ShoppingBag, Truck, ShieldCheck, Package } from "lucide-react";
import { toast } from "sonner";
import { Input } from "../components/ui/input";
import { useFetch, npr } from "../lib/api";
import { useCart } from "../lib/cart";

const CATS = ["Spa Equipment", "Massage Accessories", "Professional Spa Supplies", "Beauty & Wellness Products", "Training Materials", "Business Resources"];

export function ProductCard({ p }) {
  const { add } = useCart();
  return (
    <div className="card-soft card-soft-hover group flex flex-col overflow-hidden" data-testid={`product-card-${p.slug}`}>
      <Link to={`/shop/${p.slug}`} className="relative overflow-hidden bg-brand-sand">
        <img src={p.image} alt={p.name} className="aspect-[4/3] w-full object-cover transition-transform duration-700 group-hover:scale-105" />
        {p.featured && <span className="absolute left-3 top-3 rounded bg-brand-dark px-2 py-1 text-[10px] font-bold uppercase text-white">Featured</span>}
      </Link>
      <div className="flex flex-1 flex-col p-5">
        <div className="text-[10px] font-bold uppercase tracking-[0.14em] text-brand-bronze">{p.category}</div>
        <Link to={`/shop/${p.slug}`} className="mt-2 font-serif text-xl leading-snug hover:text-brand-primary">{p.name}</Link>
        <div className="mt-auto flex items-center justify-between pt-5">
          <span className="font-bold text-brand-ink" data-testid={`product-price-${p.slug}`}>{npr(p.price_npr)}</span>
          <button onClick={() => { add(p); toast.success("Added to cart"); }} className="inline-flex items-center gap-1 rounded-full bg-brand-primary px-4 py-2 text-xs font-semibold text-white hover:bg-brand-hover" data-testid={`add-to-cart-${p.slug}`}>
            <ShoppingBag className="h-3.5 w-3.5" />Add
          </button>
        </div>
      </div>
    </div>
  );
}

export default function Shop() {
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("");
  const { data } = useFetch(`/products?q=${encodeURIComponent(q)}&category=${encodeURIComponent(cat)}`);
  return (
    <div data-testid="shop-page">
      <div className="border-b border-brand-line bg-white">
        <div className="container-x flex flex-col gap-3 py-3 md:flex-row md:items-center">
          <div className="relative flex-1"><Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-brand-sub" /><Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search equipment, supplies or resources…" className="h-10 rounded-full bg-brand-sand/60 pl-9" data-testid="shop-search" /></div>
          <select value={cat} onChange={(e) => setCat(e.target.value)} className="h-10 rounded-full border border-input bg-white px-4 text-sm" data-testid="shop-category-select"><option value="">All categories</option>{CATS.map((c) => <option key={c}>{c}</option>)}</select>
          <span className="rounded-full border border-brand-line px-4 py-2 text-xs font-semibold text-brand-sub">Currency: NPR</span>
        </div>
      </div>
      <section className="bg-gradient-to-b from-brand-sand/70 to-brand-cream">
        <div className="container-x grid items-center gap-10 py-14 lg:grid-cols-[1.1fr_1fr]">
          <div>
            <div className="eyebrow">B2B wellness procurement & resource platform</div>
            <h1 className="h-display mt-4">Everything Your Spa Needs.<br /><em className="font-normal italic text-brand-primary">All in One Place.</em></h1>
            <p className="lead-text mt-5 max-w-lg">Professional equipment, consumables, beauty products, training materials and business resources for spas and salons across Nepal.</p>
            <div className="mt-8 flex flex-wrap gap-6 text-xs text-brand-sub">
              <span className="flex items-center gap-2"><Truck className="h-4 w-4 text-brand-primary" />Delivery across Nepal</span>
              <span className="flex items-center gap-2"><ShieldCheck className="h-4 w-4 text-brand-primary" />Order confirmed by our team</span>
              <span className="flex items-center gap-2"><Package className="h-4 w-4 text-brand-primary" />Bulk orders welcome</span>
            </div>
          </div>
          <img src="/img/spa-terrace.jpg" alt="Spa terrace" className="aspect-[16/11] w-full rounded-[28px] object-cover shadow-xl" />
        </div>
      </section>
      <section className="container-x py-12">
        <div className="flex flex-wrap gap-2">
          <button onClick={() => setCat("")} className={`rounded-full px-4 py-2 text-xs font-semibold ${!cat ? "bg-brand-dark text-white" : "bg-white border border-brand-line"}`} data-testid="shop-cat-all">All</button>
          {CATS.map((c) => <button key={c} onClick={() => setCat(c)} className={`rounded-full px-4 py-2 text-xs font-semibold ${cat === c ? "bg-brand-dark text-white" : "bg-white border border-brand-line"}`} data-testid={`shop-cat-${c.toLowerCase().replace(/[^a-z]+/g, "-")}`}>{c}</button>)}
        </div>
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4" data-testid="product-grid">
          {(data || []).map((p) => <ProductCard key={p.id} p={p} />)}
        </div>
        {data && !data.length && <p className="mt-8 text-sm text-brand-sub" data-testid="shop-empty">No products found.</p>}
      </section>
    </div>
  );
}
