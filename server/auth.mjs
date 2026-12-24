import { verifyToken, createClerkClient } from "@clerk/backend";

export const ROLES = ["admin", "team", "client"];
const devAuth = () => process.env.DEV_AUTH === "1" && !process.env.VERCEL; // never on Vercel
const adminEmails = () => (process.env.ADMIN_EMAILS || "").toLowerCase().split(",").map((s) => s.trim()).filter(Boolean);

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
    if (!process.env.CLERK_SECRET_KEY) return null;
    try {
      ({ sub: id } = await verifyToken(token, { secretKey: process.env.CLERK_SECRET_KEY }));
    } catch {
      return null;
    }
  }

  let [user] = await q("select * from users where id = $1", [id]);
  if (!user) {
    if (!email) {
      const u = await createClerkClient({ secretKey: process.env.CLERK_SECRET_KEY }).users.getUser(id);
      email = u.primaryEmailAddress?.emailAddress || u.emailAddresses?.[0]?.emailAddress || "";
      name = [u.firstName, u.lastName].filter(Boolean).join(" ") || email.split("@")[0];
    }
    const role = ROLES.includes(devRole) ? devRole : adminEmails().includes(email.toLowerCase()) ? "admin" : "client";
    [user] = await q("insert into users (id, email, name, role) values ($1,$2,$3,$4) on conflict (id) do update set email = excluded.email returning *", [id, email, name, role]);
  }
  return user;
}

export const isStaff = (u) => u && (u.role === "admin" || u.role === "team");
