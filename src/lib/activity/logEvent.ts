import { addDoc, collection, serverTimestamp } from "firebase/firestore";
import { auth, db } from '@/lib/firebase/firebase-config';

export async function logWorkspaceEvent(params: {
  teamId: string;
  workspaceId: string;
  type: string;
  label: string;
  route?: string;
  feature?: string;
  widgetId?: string;
  bundleId?: string;
}) {
  const u = auth.currentUser;
  if (!u) return;

  const ref = collection(db, "teams", params.teamId, "workspaces", params.workspaceId, "events");

  await addDoc(ref, {
    uid: u.uid,
    type: params.type,
    label: params.label,
    route: params.route ?? null,
    feature: params.feature ?? null,
    widgetId: params.widgetId ?? null,
    bundleId: params.bundleId ?? null,
    createdAt: serverTimestamp(),
  });
}
