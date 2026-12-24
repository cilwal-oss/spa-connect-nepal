import { useCallback, useEffect, useState } from "react";
import { NavLink, Outlet, Link, Navigate, useLocation } from "react-router-dom";
import { MessagesSquare, ShoppingBag, ClipboardList, UserRoundSearch, LayoutGrid, ShieldCheck, ArrowLeft } from "lucide-react";
import { Show, UserButton } from "@/lib/auth";
import { useApi, useMe } from "../../lib/api";

const MAIN = [
  ["clients", "Clients", MessagesSquare, "needs"],
  ["orders", "Orders", ShoppingBag, "orders"],
  ["assessments", "Assessments", ClipboardList],
  ["applications", "Applications", UserRoundSearch, "applications"],
];
const CATALOGUE = [["catalogue/products", "Products"], ["catalogue/courses", "Courses"], ["catalogue/articles", "Articles"], ["catalogue/jobs", "Job listings"]];

const Badge = ({ n }) => (n ? <span className="ml-auto min-w-[22px] rounded-full bg-brand-accent px-1.5 text-center text-[11px] font-bold leading-5 text-brand-dark tabular-nums">{n}</span> : null);

function Rail({ counts, isAdmin, me }) {
  const link = ({ isActive }) => `flex items-center gap-3 rounded-[10px] px-3 py-2.5 text-[14px] transition-colors ${isActive ? "bg-white/10 font-semibold text-white" : "text-white/70 hover:bg-white/5 hover:text-white"}`;
  return (
    <aside className="sticky top-0 hidden h-screen w-[232px] shrink-0 flex-col bg-brand-dark px-5 py-7 lg:flex" data-testid="admin-rail">
      <Link to="/admin" className="px-3 font-serif text-[21px] text-white">Spa Connect Nepal</Link>
      <nav className="mt-10 space-y-1" aria-label="Admin">
        {MAIN.map(([to, label, I, key]) => (
          <NavLink key={to} to={`/admin/${to}`} className={link} data-testid={`admin-nav-${to}`}><I className="h-[18px] w-[18px]" strokeWidth={1.75} />{label}<Badge n={key && counts?.[key]} /></NavLink>
        ))}
      </nav>
      <div className="mt-9 px-3 text-[12px] font-semibold text-white/45">Catalogue</div>
      <nav className="mt-2 space-y-1" aria-label="Catalogue">
        {CATALOGUE.map(([to, label]) => <NavLink key={to} to={`/admin/${to}`} className={link}>{label}</NavLink>)}
        {isAdmin && <NavLink to="/admin/team" className={link} data-testid="admin-nav-team">Team</NavLink>}
      </nav>
      <div className="mt-auto flex items-center gap-3 px-3"><UserButton /><span className="min-w-0 truncate text-[13px] text-white/70">{me.name || me.email}</span></div>
      <Link to="/" className="mt-5 flex items-center gap-2 px-3 text-[13px] text-white/55 hover:text-white"><ArrowLeft className="h-4 w-4" />Back to website</Link>
    </aside>
  );
}

function BottomBar({ counts }) {
  const item = ({ isActive }) => `relative flex flex-1 flex-col items-center gap-1 pb-2 pt-2.5 text-[11px] font-semibold ${isActive ? "text-white" : "text-white/60"}`;
  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 flex bg-brand-dark pb-[env(safe-area-inset-bottom)] lg:hidden" aria-label="Admin">
      {MAIN.map(([to, label, I, key]) => (
        <NavLink key={to} to={`/admin/${to}`} className={item}>
          <I className="h-5 w-5" strokeWidth={1.75} />{label}
          {key && counts?.[key] ? <span className="absolute right-[22%] top-1.5 h-2 w-2 rounded-full bg-brand-accent" /> : null}
        </NavLink>
      ))}
      <NavLink to="/admin/more" className={item}><LayoutGrid className="h-5 w-5" strokeWidth={1.75} />More</NavLink>
    </nav>
  );
}

export function More() {
  const { isAdmin } = useMe();
  return (
    <div className="mx-auto max-w-xl px-5 py-10">
      <h1 className="font-serif text-[34px] leading-tight">More</h1>
      <div className="mt-8 divide-y divide-brand-line border-y border-brand-line">
        {[...CATALOGUE, ...(isAdmin ? [["team", "Team"]] : [])].map(([to, label]) => <Link key={to} to={`/admin/${to}`} className="block py-4 text-[15px] font-semibold">{label}</Link>)}
        <Link to="/" className="block py-4 text-[15px] text-brand-sub">Back to website</Link>
      </div>
      <div className="mt-8"><UserButton /></div>
    </div>
  );
}

function Guarded() {
  const { me, loading, isStaff, isAdmin } = useMe();
  const call = useApi();
  const { pathname } = useLocation();
  const [counts, setCounts] = useState(null);
  const refreshCounts = useCallback(() => { call("get", "/admin/counts").then(setCounts).catch(() => {}); }, [call]);
  useEffect(() => {
    if (!isStaff) return;
    refreshCounts();
    const t = setInterval(refreshCounts, 60_000);
    return () => clearInterval(t);
  }, [isStaff, refreshCounts]);

  if (loading) return <div className="grid min-h-screen place-items-center text-sm text-brand-sub">Loading…</div>;
  if (!isStaff) return (
    <div className="grid min-h-screen place-items-center p-6 text-center" data-testid="admin-forbidden">
      <div className="max-w-sm">
        <h1 className="font-serif text-3xl">Staff only</h1>
        <p className="mt-3 text-sm leading-relaxed text-brand-sub">{me?.email} doesn't have access to the CRM yet. Ask the owner to add you in Team.</p>
        <Link to="/" className="btn-primary mt-8">Back to website</Link>
      </div>
    </div>
  );
  // A client's thread on a phone is a full screen of its own, so the tab bar steps aside.
  const inThread = /^\/admin\/clients\/.+/.test(pathname);
  return (
    <div className="admin flex min-h-screen bg-brand-cream text-brand-ink" data-testid="admin-layout">
      <Rail counts={counts} isAdmin={isAdmin} me={me} />
      <div className={`min-w-0 flex-1 ${inThread ? "" : "pb-20 lg:pb-0"}`}>
        <Outlet context={{ me, isAdmin, counts, refreshCounts }} />
      </div>
      {!inThread && <BottomBar counts={counts} />}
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
