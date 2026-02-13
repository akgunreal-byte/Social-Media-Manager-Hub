"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuthContext } from "@/contexts/AuthContext";

export default function Page() {
  const router = useRouter();
  const {
    user,
    loading,
    loginWithEmail,
    loginWithGoogle,
    registerWithEmail,
  } = useAuthContext();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [mode, setMode] = useState<"login" | "register">("login");
  const [status, setStatus] = useState("");

  /* ---------------- Redirect if logged ---------------- */
  useEffect(() => {
    if (!loading && user) {
      router.replace("/admin/dashboard");
    }
  }, [loading, user, router]);

  /* ---------------- Submit ---------------- */
  const submit = async () => {
    setStatus("");

    if (!email || !password) {
      setStatus("Please enter email and password.");
      return;
    }

    if (mode === "register" && password.length < 6) {
      setStatus("Password must be at least 6 characters.");
      return;
    }

    try {
      if (mode === "login") {
        await loginWithEmail(email, password);
      } else {
        await registerWithEmail(email, password);
      }
    } catch (e: any) {
      setStatus(e?.message ?? "Authentication failed.");
    }
  };

  return (
    <main
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: 20,
        background:
          "radial-gradient(circle at top left, #1e3a8a 0%, #020617 40%, #020617 100%)",
      }}
    >
      <div
        style={{
          width: "100%",
          maxWidth: 460,
          background: "rgba(15,23,42,0.85)",
          backdropFilter: "blur(12px)",
          borderRadius: 18,
          padding: 28,
          border: "1px solid rgba(255,255,255,0.08)",
          boxShadow: "0 20px 60px rgba(0,0,0,.6)",
          color: "#f8fafc",
        }}
      >
        {/* Brand */}
        <div style={{ marginBottom: 22, textAlign: "center" }}>
          <div
            style={{
              width: 48,
              height: 48,
              margin: "0 auto 12px",
              borderRadius: 14,
              background: "linear-gradient(135deg,#2563eb,#a5b4fc)",
            }}
          />
          <h1 style={{ fontSize: 24, fontWeight: 900, margin: 0 }}>
            ANM Labs
          </h1>
          <p style={{ margin: 0, opacity: 0.7 }}>
            Social Media Manager
          </p>
        </div>

        {/* Mode Switch */}
        <div
          style={{
            display: "flex",
            background: "rgba(255,255,255,0.05)",
            borderRadius: 14,
            padding: 4,
            marginBottom: 18,
          }}
        >
          {["login", "register"].map((m) => (
            <button
              key={m}
              onClick={() => setMode(m as "login" | "register")}
              style={{
                flex: 1,
                padding: "10px 0",
                borderRadius: 12,
                border: "none",
                cursor: "pointer",
                fontWeight: 800,
                color: "#fff",
                background:
                  mode === m
                    ? "linear-gradient(135deg,#2563eb,#6366f1)"
                    : "transparent",
                opacity: mode === m ? 1 : 0.7,
              }}
            >
              {m === "login" ? "Login" : "Create Account"}
            </button>
          ))}
        </div>

        {/* Email */}
        <label style={{ fontSize: 12, fontWeight: 800 }}>Email</label>
        <input
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@example.com"
          style={{
            width: "100%",
            padding: "12px 14px",
            borderRadius: 12,
            border: "1px solid rgba(255,255,255,0.1)",
            background: "rgba(2,6,23,0.7)",
            color: "#fff",
            marginTop: 6,
            marginBottom: 14,
            outline: "none",
          }}
        />

        {/* Password */}
        <label style={{ fontSize: 12, fontWeight: 800 }}>Password</label>
        <input
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          type="password"
          placeholder="••••••••"
          style={{
            width: "100%",
            padding: "12px 14px",
            borderRadius: 12,
            border: "1px solid rgba(255,255,255,0.1)",
            background: "rgba(2,6,23,0.7)",
            color: "#fff",
            marginTop: 6,
            outline: "none",
          }}
        />

        {/* Status */}
        {status && (
          <div
            style={{
              marginTop: 12,
              color: "#f87171",
              fontSize: 13,
              fontWeight: 700,
            }}
          >
            {status}
          </div>
        )}

        {/* Submit */}
        <button
          onClick={submit}
          disabled={loading}
          style={{
            marginTop: 16,
            width: "100%",
            padding: "12px",
            borderRadius: 14,
            border: "none",
            cursor: "pointer",
            fontWeight: 900,
            color: "#fff",
            background: "linear-gradient(135deg,#2563eb,#6366f1)",
            opacity: loading ? 0.6 : 1,
            pointerEvents: loading ? "none" : "auto",
          }}
        >
          {mode === "login" ? "Sign in" : "Create account"}
        </button>

        {/* Divider */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 12,
            margin: "18px 0",
            opacity: 0.6,
          }}
        >
          <div style={{ flex: 1, height: 1, background: "#fff" }} />
          <span style={{ fontSize: 12 }}>OR</span>
          <div style={{ flex: 1, height: 1, background: "#fff" }} />
        </div>

        {/* Google */}
        <button
          onClick={async () => {
            try {
              await loginWithGoogle();
            } catch (e: any) {
              setStatus(e?.message ?? "Google login failed.");
            }
          }}
          style={{
            width: "100%",
            padding: "12px",
            borderRadius: 14,
            border: "1px solid rgba(255,255,255,0.15)",
            background: "rgba(255,255,255,0.05)",
            color: "#fff",
            fontWeight: 900,
            cursor: "pointer",
          }}
        >
          Continue with Google
        </button>

        {/* Footer */}
        <p
          style={{
            marginTop: 18,
            fontSize: 12,
            opacity: 0.65,
            textAlign: "center",
          }}
        >
          Secure authentication powered by Firebase
        </p>
      </div>
    </main>
  );
}
