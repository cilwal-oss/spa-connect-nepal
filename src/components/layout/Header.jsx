import { useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { Show, UserButton } from "@/lib/auth";
import { ArrowRight, ChevronDown, Menu, ShoppingBag, LayoutDashboard, User } from "lucide-react";
import { Sheet, SheetContent, SheetTrigger, SheetTitle } from "../ui/sheet";
import { useCart } from "../../lib/cart";
import { useMe } from "../../lib/api";
import { NAV } from "../../data/content";

function Dropdown({ item }) {
  return (
    <div className="group relative">
      <button data-testid={`nav-${item.key}`} className="flex items-center gap-1 py-6 text-[14px] font-medium text-brand-ink/80 transition-colors hover:text-brand-primary">
        {item.label} <ChevronDown className="h-3.5 w-3.5 transition-transform group-hover:rotate-180" />
      </button>
      <div className="invisible absolute left-1/2 top-full z-50 w-72 -translate-x-1/2 translate-y-2 rounded-2xl border border-brand-line bg-white p-2 opacity-0 shadow-xl transition-[opacity,transform] duration-200 group-hover:visible group-hover:translate-y-0 group-hover:opacity-100">
        {item.children.map((c) => (
          <Link key={c.to} to={c.to} data-testid={`nav-link-${c.to.replace(/\//g, "") || "home"}`} className="block rounded-xl px-4 py-3 transition-colors hover:bg-brand-mint">
            <div className="text-sm font-semibold text-brand-ink">{c.label}</div>
            <div className="text-xs text-brand-sub">{c.desc}</div>
          </Link>
        ))}
      </div>
    </div>
  );
}

function AccountLinks({ isStaff }) {
  return (
    <>
      <Show when="signed-out">
        <Link to="/sign-in" data-testid="header-sign-in" className="hidden text-sm font-semibold text-brand-ink/80 hover:text-brand-primary md:inline-flex items-center gap-1"><User className="h-4 w-4" />Sign in</Link>
      </Show>
      <Show when="signed-in">
        {isStaff && (
          <Link to="/admin" data-testid="header-admin-link" className="hidden items-center gap-1 rounded-full border border-brand-line px-3 py-1.5 text-xs font-semibold text-brand-primary hover:bg-brand-mint md:inline-flex">
            <LayoutDashboard className="h-3.5 w-3.5" /> CRM
          </Link>
        )}
        <Link to="/account" data-testid="header-account-link" className="hidden text-sm font-semibold text-brand-ink/80 hover:text-brand-primary md:inline">Account</Link>
        <UserButton />
      </Show>
    </>
  );
}

export default function Header() {
  const { count } = useCart();
  const { isStaff } = useMe();
  const [open, setOpen] = useState(false);
  const loc = useLocation();
  const linkCls = ({ isActive }) => `py-6 text-[14px] font-medium transition-colors hover:text-brand-primary ${isActive ? "text-brand-primary" : "text-brand-ink/80"}`;

  return (
    <header className="sticky top-0 z-40 border-b border-brand-line/70 bg-white/85 backdrop-blur-xl" data-testid="site-header">
      <div className="container-x flex h-[72px] items-center justify-between gap-6">
        <Link to="/" data-testid="header-logo" className="shrink-0">
          <img src="/img/logo-tight.png" alt="Spa Connect Nepal" className="h-9 w-auto sm:h-10" />
        </Link>
        <nav className="hidden items-center gap-7 whitespace-nowrap lg:flex">
          {NAV.map((n) => (n.children ? <Dropdown key={n.key} item={n} /> : (
            <NavLink key={n.to} to={n.to} className={linkCls} data-testid={`nav-${n.key}`}>{n.label}</NavLink>
          )))}
        </nav>
        <div className="flex items-center gap-3 sm:gap-4">
          <Link to="/cart" data-testid="header-cart" className="relative rounded-full p-2 text-brand-ink transition-colors hover:bg-brand-mint">
            <ShoppingBag className="h-5 w-5" />
            {count > 0 && <span data-testid="cart-count" className="absolute -right-0.5 -top-0.5 grid h-5 min-w-5 place-items-center rounded-full bg-brand-accent px-1 text-[10px] font-bold text-white">{count}</span>}
          </Link>
          <AccountLinks isStaff={isStaff} />
          <Link to="/contact" data-testid="header-cta" className="btn-primary hidden !px-5 !py-2.5 !text-[13px] xl:inline-flex">
            Let's Grow Together <ArrowRight className="h-4 w-4" />
          </Link>
          <Sheet open={open} onOpenChange={setOpen} key={loc.pathname}>
            <SheetTrigger asChild>
              <button className="rounded-full p-2 lg:hidden" data-testid="mobile-menu-button" aria-label="Open menu"><Menu className="h-5 w-5" /></button>
            </SheetTrigger>
            <SheetContent side="right" className="w-[300px] overflow-y-auto bg-brand-cream">
              <SheetTitle className="font-serif text-xl">Menu</SheetTitle>
              <div className="mt-6 space-y-5">
                {NAV.map((n) => (
                  <div key={n.key}>
                    {n.children ? (
                      <>
                        <div className="eyebrow mb-2">{n.label}</div>
                        {n.children.map((c) => <Link key={c.to} to={c.to} className="block py-1.5 text-[15px]" onClick={() => setOpen(false)}>{c.label}</Link>)}
                      </>
                    ) : <Link to={n.to} className="block text-[15px] font-semibold" onClick={() => setOpen(false)}>{n.label}</Link>}
                  </div>
                ))}
                <div className="border-t border-brand-line pt-4 space-y-2">
                  <Show when="signed-out"><Link to="/sign-in" data-testid="mobile-sign-in" className="block text-[15px] font-semibold" onClick={() => setOpen(false)}>Sign in</Link></Show>
                  <Show when="signed-in"><Link to="/account" data-testid="mobile-account" className="block text-[15px] font-semibold" onClick={() => setOpen(false)}>My account</Link></Show>
                  {isStaff && <Link to="/admin" className="block text-[15px] font-semibold text-brand-primary" onClick={() => setOpen(false)}>CRM dashboard</Link>}
                  <Link to="/contact" className="btn-primary mt-3 w-full" onClick={() => setOpen(false)}>Let's Grow Together</Link>
                </div>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
