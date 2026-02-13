import { getAdminAuth } from '@/lib/firebase/admin';

export async function requireSuperAdminEmail(req: Request) {
  const h = req.headers.get("authorization") || "";
  if (!h.startsWith("Bearer ")) throw new Error("Missing Bearer token");

  const token = h.slice("Bearer ".length);
  const auth = getAdminAuth();
  const decoded = await auth.verifyIdToken(token);

  const superEmail = (process.env.SUPERADMIN_EMAIL || "").toLowerCase().trim();
  const userEmail = (decoded.decoded.email || "").toLowerCase().trim();

  if (!superEmail) throw new Error("Missing SUPERADMIN_EMAIL env");
  if (userEmail !== superEmail) throw new Error("Forbidden: superadmin email required");
  if (!decoded.decoded.email_verified) throw new Error("Forbidden: email not verified");

  return decoded;
}
