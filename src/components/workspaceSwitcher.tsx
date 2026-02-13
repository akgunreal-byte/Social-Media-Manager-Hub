"use client";

import React, { useEffect, useMemo, useState } from "react";
import { onAuthStateChanged } from "firebase/auth";
import { auth } from "@/lib/firebase/firebase-config";
import {
  getActiveWorkspaceId,
  listMyWorkspaces,
  setActiveWorkspaceId,
  type WorkspaceSummary,
} from "@/lib/workspace/workspaces";

export default function WorkspaceSwitcher() {
  const [uid, setUid] = useState<string | null>(null);
  const [items, setItems] = useState<WorkspaceSummary[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const active = useMemo(
    () => items.find((w) => w.id === activeId) ?? null,
    [items, activeId]
  );

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (user) => {
      setUid(user?.uid ?? null);
      if (!user) return;

      const wsId = await getActiveWorkspaceId(user.uid);
      setActiveId(wsId);

      const list = await listMyWorkspaces(user.uid);
      setItems(list);

      // If active is missing, fallback to first workspace
      if (!wsId && list.length) {
        await setActiveWorkspaceId(user.uid, list[0].id);
        setActiveId(list[0].id);
      }
    });
    return () => unsub();
  }, []);

  async function onChange(e: React.ChangeEvent<HTMLSelectElement>) {
    if (!uid) return;
    const nextId = e.target.value;
    setActiveId(nextId);
    await setActiveWorkspaceId(uid, nextId);
    // Optional: refresh current page data
    window.location.reload();
  }

  if (!uid) return null;

  return (
    <div className="flex items-center gap-2">
      <div className="text-xs text-slate-500 leading-tight">
        <div className="font-semibold text-slate-700">Workspace</div>
        <div className="text-[11px]">
          {active ? `${active.kind} • ${active.role}` : "loading..."}
        </div>
      </div>

      <select
        value={activeId ?? ""}
        onChange={onChange}
        className="h-9 rounded-xl border border-slate-200 bg-white px-3 text-sm shadow-sm"
      >
        <option value="" disabled>
          Select workspace…
        </option>
        {items.map((w) => (
          <option key={w.id} value={w.id}>
            {w.name} ({w.kind})
          </option>
        ))}
      </select>
    </div>
  );
}
