"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import { createWorkspace } from "@/lib/firebase/workspace/workspace";
import { useAuthContext } from "@/contexts/AuthContext";

export default function CreateWorkspacePage() {
  const router = useRouter();
  const params = useParams();

  // dynamic segment from URL
  const { type } = params as { type: string };

  const { user, loading } = useAuthContext();

  const hasRun = useRef(false);
  const [failed, setFailed] = useState(false);
  const [creating, setCreating] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  function showToast(msg: string) {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  }

  /* ============================================
     MAIN EFFECT
  ============================================ */

  useEffect(() => {
    if (hasRun.current) return;
    if (loading) return;
    if (!user) return;

    hasRun.current = true;

    const runCreation = async () => {
      try {
        setCreating(true);
        setFailed(false);

        showToast(`Creating ${type} workspace...`);

        console.log("Creating workspace:", type);

        // ✅ Real Firebase creation (with archive + counter)
        const workspaceRef = await createWorkspace(type, user.uid);

        if (!workspaceRef?.id) {
          throw new Error("Workspace ID missing");
        }

        console.log("Workspace created:", workspaceRef.id);

        // ➡️ Redirect to workflow
        router.replace(`/admin/workflow/article/${workspaceRef.id}`);

      } catch (err) {
        console.error("Workspace creation failed:", err);
        setFailed(true);
        setCreating(false);
        hasRun.current = false; // allow retry
      }
    };

    runCreation();

  }, [user, loading, type, router]);

  /* ============================================
     UI
  ============================================ */

  return (
    <div
      style={{
        minHeight: "60vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        flexDirection: "column",
        gap: 12,
      }}
    >
      {/* TOAST */}
      {toast && (
        <div
          style={{
            position: "fixed",
            top: 20,
            right: 20,
            background: "#2563eb",
            color: "white",
            padding: "12px 18px",
            borderRadius: 12,
            fontWeight: 900,
            zIndex: 9999,
            boxShadow: "0 8px 30px rgba(0,0,0,.25)",
          }}
        >
          {toast}
        </div>
      )}

      {creating && !failed && (
        <>
          <p>Please wait, this may take a moment.</p>
        </>
      )}

      {failed && (
        <>
          <h2>Creation failed</h2>
          <p>Something went wrong. Please try again.</p>

          <button
            className="ui-btn"
            onClick={() => {
              setFailed(false);
              setCreating(false);
            }}
          >
            Retry
          </button>
        </>
      )}
    </div>
  );
}
