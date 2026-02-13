import { db } from "@/lib/firebase/firebase-config";
import {
  doc,
  runTransaction,
  serverTimestamp,
} from "firebase/firestore";

/* =====================================================
   WORKSPACE ID GENERATOR
===================================================== */

function generateWorkspaceId() {
  const now = new Date();

  const date =
    now.getFullYear().toString() +
    String(now.getMonth() + 1).padStart(2, "0") +
    String(now.getDate()).padStart(2, "0");

  const time =
    String(now.getHours()).padStart(2, "0") +
    String(now.getMinutes()).padStart(2, "0") +
    String(now.getSeconds()).padStart(2, "0");

  const random = Math.random().toString(36).slice(2, 6);

  return `ws_${date}_${time}_${random}`;
}

/* =====================================================
   CREATE WORKSPACE WITH ARCHIVE + COUNTER (FIXED)
===================================================== */

export async function createWorkspace(
  type: string,
  userId: string
) {
  const workspaceId = generateWorkspaceId();

  console.log("Generated Workspace ID:", workspaceId);

  const workspaceRef = doc(db, "workspaces", workspaceId);
  const archiveRef = doc(db, "workspaceArchive", workspaceId);
  const statsRef = doc(db, "workspaceStats", "global");

  await runTransaction(db, async (tx) => {

    /* ================================
       1️⃣ READ FIRST (REQUIRED)
    ================================= */

    const statsSnap = await tx.get(statsRef);

    const currentTotal = statsSnap.exists()
      ? statsSnap.data().totalWorkspaces || 0
      : 0;

    /* ================================
       2️⃣ CREATE WORKSPACE
    ================================= */

    tx.set(workspaceRef, {
      id: workspaceId,
      type,
      ownerId: userId,
      createdAt: serverTimestamp(),
    });

    /* ================================
       3️⃣ ARCHIVE CREATION
    ================================= */

    tx.set(archiveRef, {
      workspaceId,
      ownerId: userId,
      type,
      createdAt: serverTimestamp(),
    });

    /* ================================
       4️⃣ UPDATE COUNTER
    ================================= */

    tx.set(
      statsRef,
      { totalWorkspaces: currentTotal + 1 },
      { merge: true }
    );
  });

  return {
    id: workspaceId,
  };
}
