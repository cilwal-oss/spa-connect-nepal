import { NavLink, Outlet, Link, Navigate } from "react-router-dom";
import { Show, UserButton } from "@clerk/react";
import { LayoutDashboard, Users, FileText, GraduationCap, Briefcase, Package, ShoppingCart, ShieldCheck, ArrowLeft } from "lucide-react";
import { useMe } from "../../lib/api";

const LINKS = [
  ["", "Dashboard", LayoutDashboard], ["leads", "Leads & Pipeline", Users], ["assessments", "Assessments", FileText],
  ["courses", "Courses", GraduationCap], ["jobs", "Jobs & Applications", Briefcase], ["products", "Products", Package],
  ["orders", "Orders", ShoppingCart], ["users", "Team & Roles", ShieldCheck, true],
];

function Guarded() {
  const { me, loading, isStaff, isAdmin } = useMe();
  if (loading) return <div className="p-10 text-brand-sub">Loading…</div>;
  if (!isStaff) return (
    <div className="grid min-h-screen place-items-center p-6 text-center" data-testid="admin-forbidden">
      <div><h1 className="font-serif text-3xl">Staff access only</h1><p className="mt-2 text-sm text-brand-sub">Your account ({me?.email}) does not have CRM access. Ask an administrator to grant it.</p><Link to="/" className="btn-primary mt-6">Back to website</Link></div>
    </div>
  );
  return (
    <div className="flex min-h-screen bg-[#f6f5f3]" data-testid="admin-layout">
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col bg-brand-dark p-5 text-white/80 lg:flex">
        <Link to="/" className="mb-8 inline-block rounded-lg bg-white px-3 py-2"><img src="/img/logo-tight.png" alt="Spa Connect Nepal" className="h-7" /></Link>
        <div className="mb-3 text-[10px] font-bold uppercase tracking-[0.18em] text-brand-accent">Internal advisory portal</div>
        <nav className="space-y-1">
          {LINKS.filter((l) => !l[3] || isAdmin).map(([to, label, I]) => (
            <NavLink key={to} end to={`/admin${to ? `/${to}` : ""}`} data-testid={`admin-nav-${to || "dashboard"}`}
              className={({ isActive }) => `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-colors ${isActive ? "bg-white/10 font-semibold text-white" : "hover:bg-white/5"}`}>
              <I className="h-4 w-4" />{label}
            </NavLink>
          ))}
        </nav>
        <Link to="/" className="mt-auto flex items-center gap-2 text-xs text-white/60 hover:text-white"><ArrowLeft className="h-3.5 w-3.5" />Back to website</Link>
      </aside>
      <div className="min-w-0 flex-1">
        <header className="sticky top-0 z-30 flex items-center justify-between gap-4 border-b border-brand-line bg-white/90 px-5 py-3 backdrop-blur">
          <div className="flex gap-2 overflow-x-auto lg:hidden">
            {LINKS.filter((l) => !l[3] || isAdmin).map(([to, label]) => <NavLink key={to} end to={`/admin${to ? `/${to}` : ""}`} className={({ isActive }) => `whitespace-nowrap rounded-full px-3 py-1 text-xs ${isActive ? "bg-brand-primary text-white" : "bg-brand-sand"}`}>{label}</NavLink>)}
          </div>
          <div className="hidden items-center gap-2 text-xs lg:flex"><span className="rounded bg-brand-dark px-2 py-1 font-bold text-white">● INTERNAL</span><span className="text-brand-sub">Signed in as {me.name || me.email} · <span className="capitalize">{me.role}</span></span></div>
          <UserButton />
        </header>
        <main className="p-5 lg:p-8"><Outlet context={{ me, isAdmin }} /></main>
      </div>
    </div>
  );
}

export default function AdminLayout() {
  return (
    <>
      <Show when="signed-in"><Guarded /></Show>
      <Show when="signed-out"><Navigate to="/sign-in?redirect_url=/admin" replace /></Show>
    </>
  );
}
