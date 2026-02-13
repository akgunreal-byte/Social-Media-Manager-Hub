import { onAuthStateChanged, type User } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";
import { auth, db } from '@/lib/firebase/firebase-config';

/**
 * Read users/{uid} once, reuse for role + activeTeamId.
 */
async function getUserDoc(uid: string) {
  if (!uid) return null;
  try {
    const snap = await getDoc(doc(db, "users", uid));
    return snap.exists() ? snap.data() : null;
  } catch (err) {
    console.error("Error fetching users/{uid}:", err);
    return null;
  }
}

/**
 * GLOBAL role from users/{uid}.role
 * Used for platform-wide admin (optional).
 */
export async function getUserRole(
  uid: string
): Promise<"admin" | "user" | null> {
  const data = await getUserDoc(uid);
  const role = data?.role;
  return role === "admin" || role === "user" ? role : null;
}

/**
 * Get active workspace/teamId from users/{uid}.activeTeamId
 */
export async function getActiveTeamId(uid: string): Promise<string | null> {
  const data = await getUserDoc(uid);
  const teamId = data?.activeTeamId;
  return teamId ? String(teamId) : null;
}

/**
 * WORKSPACE role:
 * tries teams/{teamId}/members/{uid} first,
 * then teams/{teamId}/teamMembers/{uid} as fallback (schema drift protection).
 */
export async function getTeamRole(
  teamId: string,
  uid: string
): Promise<"admin" | "member" | null> {
  try {
    if (!teamId || !uid) return null;

    // Primary path
    const primaryRef = doc(db, "teams", teamId, "members", uid);
    const primarySnap = await getDoc(primaryRef);

    if (primarySnap.exists()) {
      const role = primarySnap.data()?.role;
      return role === "admin" || role === "member" ? role : null;
    }

    // Fallback path (only if primary not found)
    const fallbackRef = doc(db, "teams", teamId, "members", uid);
    const fallbackSnap = await getDoc(fallbackRef);

    if (fallbackSnap.exists()) {
      const role = fallbackSnap.data()?.role;
      return role === "admin" || role === "member" ? role : null;
    }

    return null;
  } catch (error) {
    console.error("Error fetching team role:", error);
    return null;
  }
}

/**
 * Convenience: read activeTeamId then role for that active workspace
 */
export async function getActiveWorkspaceRole(
  uid: string
): Promise<"admin" | "member" | null> {
  const teamId = await getActiveTeamId(uid);
  if (!teamId) return null;
  return await getTeamRole(teamId, uid);
}

/**
 * Helper: wait for Firebase auth to be ready (prevents redirect loops)
 */
export function waitForAuth(): Promise<User | null> {
  return new Promise((resolve) => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      unsubscribe();
      resolve(user);
    });
  });
}
