"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuthContext } from "@/contexts/AuthContext";
import { db } from "@/lib/firebase/firebase-config";
import { doc, getDoc } from "firebase/firestore";

type AppMenuItem = {
  key: string;
  label: string;
  href: string;
};

const APP_MENU: readonly AppMenuItem[] = [
  { key: "dashboard", label: "Dashboard", href: "/dashboard" },
  { key: "summarize", label: "Summarizer", href: "/summarize" },
  { key: "hashtags", label: "Hashtag Manager", href: "/hashtag-manager" },
  { key: "pricing", label: "Pricing", href: "/pricing" },
];

export default function AppMenu() {

  const pathname = usePathname();
  const { user } = useAuthContext();

  const [allowed, setAllowed] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {

    if (!user) {
      setAllowed([]);
      setLoading(false);
      return;
    }

    const loadPermissions = async () => {
      try {
        const userSnap = await getDoc(doc(db, "users", user.uid));
        const workspaceId = userSnap.data()?.workspaceId;

        if (!workspaceId) {
          setAllowed(["dashboard"]); // minimal fallback
          setLoading(false);
          return;
        }

        const wsSnap = await getDoc(doc(db, "workspaces", workspaceId));

        const role =
          wsSnap.data()?.members?.[user.uid]?.role || "member";

        const perms =
          wsSnap.data()?.permissions?.[role];

        // ✅ fallback if offline or missing
        if (!perms || !Array.isArray(perms)) {
          setAllowed(["dashboard"]);
        } else {
          setAllowed(perms);
        }

      } catch (err) {
        console.warn("Firestore offline, using fallback menu");
        setAllowed(["dashboard"]);
      }

      setLoading(false);
    };

    loadPermissions();

  }, [user]);

  if (loading) return null;

  return (
    <div>
      {APP_MENU
        .filter(item => allowed.includes(item.key))
        .map(item => (
          <Link
            key={item.key}
            href={item.href}
            className={`block px-3 py-2 rounded mb-1 transition ${
              pathname === item.href
                ? "bg-blue-600 text-white"
                : "hover:bg-white/10 text-white"
            }`}
          >
            {item.label}
          </Link>
        ))}
    </div>
  );
}
