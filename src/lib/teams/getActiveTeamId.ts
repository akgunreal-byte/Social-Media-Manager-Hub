import { doc, getDoc } from "firebase/firestore";
import { db } from '@/lib/firebase/firebase-config';

/**
 * Reads users/{uid}.activeTeamId
 * (This is the single source of truth for workspace selection)
 */
export async function getActiveTeamIdForUid(uid: string): Promise<string | null> {
  if (!uid) return null;

  const snap = await getDoc(doc(db, "users", uid));
  const teamId = snap.exists() ? (snap.data()?.activeTeamId ?? null) : null;

  return teamId ? String(teamId) : null;
}
