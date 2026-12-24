export const ROLES = ["admin", "team", "client"];
const devAuth = () => process.env.DEV_AUTH === "1" && !process.env.VERCEL; // never on Vercel
const adminEmails = () => (process.env.ADMIN_EMAILS || "").toLowerCase().split(",").map((s) => s.trim()).filter(Boolean);
export const authEnabled = () => !!(process.env.SUPABASE_URL && process.env.SUPABASE_ANON_KEY);
// Accept the URL however it was pasted (e.g. with /rest/v1/ on the end): only the origin matters.
export const supabaseUrl = () => { try { return new URL(process.env.SUPABASE_URL).origin; } catch { return null; } };

// Asks Supabase who the token belongs to. This also rejects signed-out and expired sessions.
async function supabaseUser(token) {
  if (!authEnabled()) return null;
  const r = await fetch(`${supabaseUrl()}/auth/v1/user`, { headers: { apikey: process.env.SUPABASE_ANON_KEY, Authorization: `Bearer ${token}` } }).catch(() => null);
  if (!r?.ok) return null;
  const u = await r.json();
  // Only a confirmed email proves ownership; admin rights and "my orders" are both keyed by email.
  return u?.id && u.email && u.email_confirmed_at ? u : null;
}

// Returns the signed-in user row (created on first sight) or null.
export async function currentUser(q, headers) {
  const token = (headers.authorization || "").replace(/^Bearer\s+/i, "");
  if (!token) return null;

  let id, email, name, devRole;
  if (devAuth() && token.startsWith("dev:")) {
    [, email, devRole] = token.split(":");
    id = `dev_${email}`;
    name = email.split("@")[0];
  } else {
    const u = await supabaseUser(token);
    if (!u) return null;
    ({ id, email } = u);
    email = email.toLowerCase();
    name = u.user_metadata?.name || email.split("@")[0];
  }

  let [user] = await q("select * from users where id = $1", [id]);
  const listedAdmin = adminEmails().includes(email.toLowerCase());
  if (!user) {
    const role = ROLES.includes(devRole) ? devRole : listedAdmin ? "admin" : "client";
    [user] = await q("insert into users (id, email, name, role) values ($1,$2,$3,$4) on conflict (id) do update set email = excluded.email returning *", [id, email, name, role]);
  } else if (listedAdmin && user.role !== "admin" && !devRole) {
    [user] = await q("update users set role = 'admin' where id = $1 returning *", [id]); // signed up before ADMIN_EMAILS was set
  }
  return user;
}

export const isStaff = (u) => u && (u.role === "admin" || u.role === "team");
