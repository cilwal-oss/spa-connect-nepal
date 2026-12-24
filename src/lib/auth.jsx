import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import * as Clerk from "@clerk/react";

// The app talks to auth only through this file. With Clerk keys configured it is Clerk;
// on a developer's machine with no keys, the API offers a dev sign-in instead.
// The mode is fixed before anything renders, so the hooks below never switch between renders.
let MODE = "clerk";
const Dev = createContext(null);
const DEV_KEY = "scn_dev_user";

export function useAuth() {
  if (MODE === "clerk") return Clerk.useAuth();
  const { user } = useContext(Dev);
  const token = user ? `dev:${user.email}:${user.role}` : null;
  const getToken = useCallback(async () => token, [token]); // stable, or every useFetch refetches forever
  return { isLoaded: true, isSignedIn: !!user, getToken };
}

export function useUser() {
  if (MODE === "clerk") return Clerk.useUser();
  const { user } = useContext(Dev);
  return { isLoaded: true, user: user && { firstName: user.email.split("@")[0], primaryEmailAddress: { emailAddress: user.email } } };
}

export function Show({ when, children }) {
  const { isLoaded, isSignedIn } = useAuth();
  if (!isLoaded) return null;
  return (when === "signed-in") === isSignedIn ? children : null;
}

export function UserButton(props) {
  if (MODE === "clerk") return <Clerk.UserButton {...props} />;
  const { user, setUser } = useContext(Dev);
  return (
    <button onClick={() => setUser(null)} className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-brand-accent text-[13px] font-bold uppercase text-brand-dark" title={`${user?.email} · sign out`} aria-label="Sign out">
      {user?.email?.[0]}
    </button>
  );
}

function DevSignIn() {
  const { setUser } = useContext(Dev);
  const [params] = useSearchParams();
  const nav = useNavigate();
  const [email, setEmail] = useState("owner@spaconnect.test");
  const [role, setRole] = useState("admin");
  const submit = (e) => {
    e.preventDefault();
    setUser({ email: email.trim().toLowerCase(), role });
    nav(params.get("redirect_url") || "/");
  };
  return (
    <form onSubmit={submit} className="w-full max-w-sm space-y-4" data-testid="dev-sign-in">
      <h1 className="font-serif text-3xl">Sign in</h1>
      <p className="text-sm text-brand-sub">Local development sign-in. The live site uses Clerk.</p>
      <input className="h-11 w-full rounded-md border border-input bg-white px-3 text-sm" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
      <select className="h-11 w-full rounded-md border border-input bg-white px-3 text-sm" value={role} onChange={(e) => setRole(e.target.value)}>
        <option value="admin">Admin</option><option value="team">Team</option><option value="client">Customer</option>
      </select>
      <button className="btn-primary w-full">Continue</button>
    </form>
  );
}

const SignInOff = () => <p className="max-w-sm text-sm leading-relaxed text-brand-sub">Sign-in isn't switched on yet. Please contact us on WhatsApp in the meantime.</p>;
export const SignIn = (props) => (MODE === "clerk" ? <Clerk.SignIn {...props} /> : MODE === "off" ? <SignInOff /> : <DevSignIn />);
export const SignUp = (props) => (MODE === "clerk" ? <Clerk.SignUp {...props} /> : MODE === "off" ? <SignInOff /> : <DevSignIn />);

const appearance = {
  variables: { colorPrimary: "#0e4a45", colorForeground: "#0f293d", colorBackground: "#ffffff", fontFamily: "Manrope, system-ui, sans-serif", borderRadius: "0.75rem" },
};

// Loads /api/clerk/config once, so Clerk keys live in the server environment and need no rebuild.
export function AuthProvider({ children }) {
  const navigate = useNavigate();
  const [config, setConfig] = useState(null);
  const [failed, setFailed] = useState(false);
  const [devUser, setDevUserState] = useState(() => { try { return JSON.parse(localStorage.getItem(DEV_KEY)); } catch { return null; } });
  const setDevUser = (u) => { u ? localStorage.setItem(DEV_KEY, JSON.stringify(u)) : localStorage.removeItem(DEV_KEY); setDevUserState(u); };

  useEffect(() => {
    let cancelled = false;
    const load = async (attempt = 0) => {
      try {
        const cfg = await (await fetch("/api/clerk/config")).json();
        if ("enabled" in cfg) { MODE = cfg.enabled ? "clerk" : cfg.dev ? "dev" : "off"; return cancelled || setConfig(cfg); }
      } catch {}
      if (cancelled) return;
      if (attempt >= 10) return setFailed(true);
      setTimeout(() => load(attempt + 1), 1500);
    };
    load();
    return () => { cancelled = true; };
  }, []);

  if (failed) return <p style={{ padding: 24 }}>Sign-in is unavailable right now. Refresh the page to try again.</p>;
  if (!config) return null;
  if (MODE === "off") return <Dev.Provider value={{ user: null, setUser: () => {} }}>{children}</Dev.Provider>; // no Clerk keys: site works, sign-in says so
  if (MODE === "dev") return <Dev.Provider value={{ user: devUser, setUser: setDevUser }}>{children}</Dev.Provider>;
  return (
    <Clerk.ClerkProvider publishableKey={config.publishable_key} appearance={appearance}
      routerPush={(to) => navigate(to)} routerReplace={(to) => navigate(to, { replace: true })}
      signInUrl="/sign-in" signUpUrl="/sign-up" signInFallbackRedirectUrl="/" signUpFallbackRedirectUrl="/" afterSignOutUrl="/">
      {children}
    </Clerk.ClerkProvider>
  );
}
