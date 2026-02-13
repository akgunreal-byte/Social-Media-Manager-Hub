"use client";

import React, { useMemo } from "react";
import { useSearchParams } from "next/navigation";

function normalizeWorkspaceId(v: string | null) {
  if (!v) return "000000";
  // Keep only safe characters for display + URL hygiene
  const cleaned = v.trim().replace(/[^a-zA-Z0-9_-]/g, "");
  return cleaned.length ? cleaned : "000000";
}

export default function Page() {
  const searchParams = useSearchParams();

  const workspaceId = useMemo(() => {
    return normalizeWorkspaceId(searchParams.get("workspaceId"));
  }, [searchParams]);

  const isSelected = workspaceId !== "000000";

  function onAddItem() {
    // Placeholder: connect your real logic later
    console.log("Add item clicked:", { workspaceId });
  }

  function onRemoveItem() {
    // Placeholder: connect your real logic later
    console.log("Remove item clicked:", { workspaceId });
  }

  return (
    <div className="min-h-[calc(100vh-1px)] w-full">
      {/* Top Menu */}
      <div className="sticky top-0 z-10 border-b border-slate-200 bg-white/90 backdrop-blur dark:border-slate-800 dark:bg-slate-950/70">
        <div className="mx-auto flex w-full max-w-5xl items-center justify-between gap-4 px-4 py-3">
          {/* Menu: Add / Remove */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onAddItem}
              disabled={!isSelected}
              className="rounded-lg border border-slate-200 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-800 dark:text-slate-200 dark:hover:bg-slate-900"
              title={isSelected ? "Add item" : "Select a workspace first"}
            >
              Add item
            </button>

            <button
              type="button"
              onClick={onRemoveItem}
              disabled={!isSelected}
              className="rounded-lg border border-slate-200 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-800 dark:text-slate-200 dark:hover:bg-slate-900"
              title={isSelected ? "Remove item" : "Select a workspace first"}
            >
              Remove item
            </button>
          </div>

          {/* Workspace ID */}
          <div className="flex items-center gap-2">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Workspace ID
            </span>
            <span className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-sm font-semibold text-slate-800 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-100">
              {workspaceId}
            </span>
          </div>
        </div>
      </div>

      {/* Body: Empty unless selected */}
      <div className="mx-auto w-full max-w-5xl px-4 py-10">
        {!isSelected ? null : (
          <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-950">
            <div className="text-sm text-slate-500 dark:text-slate-400">
              Selected workspace
            </div>
            <div className="mt-1 text-xl font-semibold text-slate-900 dark:text-slate-100">
              {workspaceId}
            </div>

            {/* Put your selected-workspace UI here later */}
          </div>
        )}
      </div>
    </div>
  );
}
