import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { createClient } from "@supabase/supabase-js";

// The app talks to auth only through this file.
// Live: Supabase Auth (email + password). On a developer's machine with no keys: a dev sign-in.
// With neither configured the site still works and sign-in says it is off.
// The mode is fixed before anything renders, so the hooks below never switch between renders.
let MODE = "off";
let sb = null;
const Auth = createContext({ user: null, ready: true });
const DEV_KEY = "scn_dev_user";

export function useAuth() {
  const { user, ready } = useContext(Auth);
  const signedIn = !!user;
  const devToken = MODE === "dev" && user ? `dev:${user.email}:${user.role}` : null;
  // Stable per sign-in state, or every useFetch would refetch forever. Supabase refreshes the token itself.
  const getToken = useCallback(async () => (MODE === "supabase" ? (await sb.auth.getSession()).data.session?.access_token ?? null : devToken), [signedIn, devToken]); // eslint-disable-line react-hooks/exhaustive-deps
  return { isLoaded: ready, isSignedIn: signedIn, getToken };
}

export function useUser() {
  const { user, ready } = useContext(Auth);
  return { isLoaded: ready, user: user && { firstName: user.name?.split(" ")[0] || user.email.split("@")[0], primaryEmailAddress: { emailAddress: user.email } } };
}

export function Show({ when, children }) {
  const { isLoaded, isSignedIn } = useAuth();
  if (!isLoaded) return null;
  return (when === "signed-in") === isSignedIn ? children : null;
}

export function UserButton() {
  const { user, signOut } = useContext(Auth);
  const nav = useNavigate();
  if (!user) return null;
  return (
    <button onClick={async () => { await signOut(); nav("/"); }} title={`${user.email} · sign out`} aria-label="Sign out"
      className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-brand-accent text-[13px] font-bold uppercase text-brand-dark">
      {(user.name || user.email)[0]}
    </button>
  );
}

const field = "h-11 w-full rounded-md border border-input bg-white px-3 text-sm";

function DevSignIn() {
  const { setDevUser } = useContext(Auth);
  const [params] = useSearchParams();
  const nav = useNavigate();
  const [email, setEmail] = useState("owner@spaconnect.test");
  const [role, setRole] = useState("admin");
  const submit = (e) => { e.preventDefault(); setDevUser({ email: email.trim().toLowerCase(), role }); nav(params.get("redirect_url") || "/"); };
  return (
    <form onSubmit={submit} className="w-full max-w-sm space-y-4" data-testid="dev-sign-in">
      <h1 className="font-serif text-3xl">Sign in</h1>
      <p className="text-sm text-brand-sub">Local development sign-in. The live site uses Supabase.</p>
      <input className={field} type="email" required value={email} onChange={(e) => setEmail(e.target.value)} aria-label="Email" />
      <select className={field} value={role} onChange={(e) => setRole(e.target.value)} aria-label="Role">
        <option value="admin">Admin</option><option value="team">Team</option><option value="client">Customer</option>
      </select>
      <button className="btn-primary w-full">Continue</button>
    </form>
  );
}

const FRIENDLY = { "Invalid login credentials": "That email and password don't match. Check them and try again.", "User already registered": "There's already an account with this email. Sign in instead." };

function AuthForm({ up }) {
  const [params] = useSearchParams();
  const nav = useNavigate();
  const [f, setF] = useState({ name: "", email: "", password: "" });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const next = params.get("redirect_url") || "/";
  const keep = params.get("redirect_url") ? `?redirect_url=${encodeURIComponent(next)}` : "";

  const submit = async (e) => {
    e.preventDefault(); setBusy(true); setError("");
    const email = f.email.trim().toLowerCase();
    const { data, error: err } = up
      ? await sb.auth.signUp({ email, password: f.password, options: { data: { name: f.name.trim() } } })
      : await sb.auth.signInWithPassword({ email, password: f.password });
    setBusy(false);
    if (err) return setError(FRIENDLY[err.message] || (/fetch|network/i.test(err.message) ? "Couldn't reach the sign-in service. Check your connection and try again." : err.message));
    if (up && !data.session) return setSent(true); // project requires email confirmation
    nav(next, { replace: true });
  };

  if (sent) return (
    <div className="w-full max-w-sm" data-testid="sign-up-confirm">
      <h1 className="font-serif text-3xl">Check your email</h1>
      <p className="mt-3 text-sm leading-relaxed text-brand-sub">We sent a confirmation link to {f.email}. Open it, then sign in.</p>
      <Link to={`/sign-in${keep}`} className="btn-primary mt-6">Sign in</Link>
    </div>
  );
  return (
    <form onSubmit={submit} className="w-full max-w-sm space-y-4" data-testid={up ? "sign-up-form" : "sign-in-form"}>
      <h1 className="font-serif text-3xl">{up ? "Create your account" : "Sign in"}</h1>
      <p className="text-sm text-brand-sub">{up ? "Track your orders, assessment reports and enquiries in one place." : "Welcome back."}</p>
      {up && <label className="block"><span className="field-label">Full name</span><input className={field} required autoComplete="name" value={f.name} onChange={set("name")} /></label>}
      <label className="block"><span className="field-label">Email</span><input className={field} type="email" required autoComplete="email" value={f.email} onChange={set("email")} data-testid="auth-email" /></label>
      <label className="block"><span className="field-label">Password</span><input className={field} type="password" required minLength={up ? 8 : undefined} autoComplete={up ? "new-password" : "current-password"} value={f.password} onChange={set("password")} data-testid="auth-password" />
        {up && <span className="mt-1 block text-xs text-brand-sub">At least 8 characters.</span>}</label>
      {error && <p role="alert" className="text-sm text-[#a33a2a]">{error}</p>}
      <button disabled={busy} className="btn-primary w-full" data-testid="auth-submit">{busy ? "Please wait…" : up ? "Create account" : "Sign in"}</button>
      <p className="text-center text-sm text-brand-sub">
        {up ? "Already have an account? " : "New here? "}
        <Link to={`${up ? "/sign-in" : "/sign-up"}${keep}`} className="font-semibold text-brand-primary">{up ? "Sign in" : "Create an account"}</Link>
      </p>
    </form>
  );
}

const SignInOff = () => <p className="max-w-sm text-sm leading-relaxed text-brand-sub">Sign-in isn't switched on yet. Please contact us on WhatsApp in the meantime.</p>;
export const SignIn = () => (MODE === "supabase" ? <AuthForm /> : MODE === "dev" ? <DevSignIn /> : <SignInOff />);
export const SignUp = () => (MODE === "supabase" ? <AuthForm up /> : MODE === "dev" ? <DevSignIn /> : <SignInOff />);

const fromSession = (s) => s && { email: s.user.email, name: s.user.user_metadata?.name || "" };

// Loads /api/auth/config once, so the keys live in the server environment and need no rebuild.
export function AuthProvider({ children }) {
  const [config, setConfig] = useState(null);
  const [failed, setFailed] = useState(false);
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const load = async (attempt = 0) => {
      try {
        const cfg = await (await fetch("/api/auth/config")).json();
        if ("enabled" in cfg) {
          MODE = cfg.enabled ? "supabase" : cfg.dev ? "dev" : "off";
          if (MODE === "supabase") sb ||= createClient(cfg.url, cfg.anon_key);
          return cancelled || setConfig(cfg);
        }
      } catch {}
      if (cancelled) return;
      if (attempt >= 10) return setFailed(true);
      setTimeout(() => load(attempt + 1), 1500);
    };
    load();
    return () => { cancelled = true; };
  }, []);

  useEffect(() => {
    if (!config) return;
    if (MODE === "dev") { try { setUser(JSON.parse(localStorage.getItem(DEV_KEY))); } catch {} setReady(true); return; }
    if (MODE !== "supabase") { setReady(true); return; }
    sb.auth.getSession().then(({ data }) => { setUser(fromSession(data.session)); setReady(true); });
    const { data } = sb.auth.onAuthStateChange((_e, s) => setUser(fromSession(s)));
    return () => data.subscription.unsubscribe();
  }, [config]);

  if (failed) return <p style={{ padding: 24 }}>Something went wrong loading the site. Refresh the page to try again.</p>;
  if (!config) return null;
  const setDevUser = (u) => { u ? localStorage.setItem(DEV_KEY, JSON.stringify(u)) : localStorage.removeItem(DEV_KEY); setUser(u); };
  const signOut = async () => (MODE === "supabase" ? sb.auth.signOut() : setDevUser(null));
  return <Auth.Provider value={{ user, ready, signOut, setDevUser }}>{children}</Auth.Provider>;
}
