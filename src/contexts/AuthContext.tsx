"use client";

import React, {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  GoogleAuthProvider,
  type User,
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
} from "firebase/auth";

import { auth } from "@/lib/firebase/firebase-config";
import { ensureUserDocument } from "@/lib/firebase/firestore";
import { bootstrapWorkspace } from "@/lib/workspace/bootstrapClient";

/* ------------------------------------------------------------------ */
/* Types */
/* ------------------------------------------------------------------ */

type AuthCtx = {
  user: User | null;
  loading: boolean;
  loginWithEmail: (email: string, password: string) => Promise<void>;
  registerWithEmail: (email: string, password: string) => Promise<void>;
  loginWithGoogle: () => Promise<void>;
  logout: () => Promise<void>;
};

const Ctx = createContext<AuthCtx | null>(null);

/* ------------------------------------------------------------------ */
/* Helpers */
/* ------------------------------------------------------------------ */

/**
 * Ensures user profile + workspace.
 * Must never run concurrently for the same UID.
 */
async function ensureProfileAndWorkspace(user: User) {
  await ensureUserDocument(user.uid, {
    email: user.email,
    provider:
      user.providerData?.[0]?.providerId === "google.com"
        ? "google"
        : "password",
    role: "user",
  });

  await bootstrapWorkspace(user);
}

/* ------------------------------------------------------------------ */
/* Provider */
export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  // Prevent duplicate concurrent bootstrap
  const ensuredRef = useRef<Set<string>>(new Set());
  const runningRef = useRef<Map<string, Promise<void>>>(new Map());

  const ensureOnce = async (u: User) => {
    const uid = u.uid;

    if (ensuredRef.current.has(uid)) return;

    const running = runningRef.current.get(uid);
    if (running) return running;

    const task = (async () => {
      try {
        await ensureProfileAndWorkspace(u);
        ensuredRef.current.add(uid);
      } finally {
        runningRef.current.delete(uid);
      }
    })();

    runningRef.current.set(uid, task);
    return task;
  };

  /* ------------------------------------------------------------------ */
  /* Auth listener (NO redirects here) */
  /* ------------------------------------------------------------------ */

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => {
      setUser(u);
      setLoading(false);

      if (u) {
        // Defer heavy work so Firebase settles first
        setTimeout(() => {
          ensureOnce(u).catch((e) =>
            console.warn("ensureProfileAndWorkspace failed:", e)
          );
        }, 0);
      } else {
        ensuredRef.current.clear();
        runningRef.current.clear();
      }
    });

    return () => unsub();
  }, []);

  /* ------------------------------------------------------------------ */
  /* API */
  /* ------------------------------------------------------------------ */

  const value = useMemo<AuthCtx>(
    () => ({
      user,
      loading,

      loginWithEmail: async (email, password) => {
        const cred = await signInWithEmailAndPassword(
          auth,
          email,
          password
        );
        await ensureOnce(cred.user);
      },

      registerWithEmail: async (email, password) => {
        const cred = await createUserWithEmailAndPassword(
          auth,
          email,
          password
        );
        await ensureOnce(cred.user);
      },

      /* ---------------- Google Login (SAFE & SILENT) ---------------- */
      loginWithGoogle: async () => {
        const provider = new GoogleAuthProvider();
        provider.setCustomParameters({ prompt: "select_account" });

        try {
          const result = await signInWithPopup(auth, provider);
          await ensureOnce(result.user);
        } catch (e: any) {
          // Expected popup interruptions → ignore silently
          if (
            e?.code === "auth/popup-closed-by-user" ||
            e?.code === "auth/cancelled-popup-request"
          ) {
            return;
          }

          // Real errors only
          throw e;
        }
      },

      logout: async () => {
        await signOut(auth);
      },
    }),
    [user, loading]
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

/* ------------------------------------------------------------------ */
/* Hook */
export function useAuthContext() {
  const ctx = useContext(Ctx);
  if (!ctx) {
    throw new Error("useAuthContext must be used within AuthProvider");
  }
  return ctx;
}
