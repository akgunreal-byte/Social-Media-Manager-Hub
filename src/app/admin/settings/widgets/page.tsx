"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  collection,
  doc,
  getDoc,
  getDocs,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
} from "firebase/firestore";

import { db } from '@/lib/firebase/firebase-config';
import { useAuthContext } from '@/contexts/AuthContext';

import AppPageTemplate from '@/components/ui/AppPageTemplate';
import SectionCard from '@/components/ui/SectionCard';
import EntityHeroCard from '@/components/ui/EntityHeroCard';

type WidgetDoc = {
  id: string;
  name: string;
  description?: string;
  icon?: string;
  category?: string;
  active?: boolean;
  sort?: number;
  routes?: string[];
  tags?: string[];
};

type BundleDoc = {
  id: string;
  name: string;
  description?: string;
  icon?: string;
  active?: boolean;
  sort?: number;
  size?: 2 | 3 | number;
  widgetIds?: string[];
  tags?: string[];
  stripePriceIdMonthly?: string;
  stripePriceIdYearly?: string;
};

type EntitlementsShape = {
  entitlements?: {
    widgets?: string[];
    bundles?: string[];
  };
  settings?: {
    enabledWidgets?: string[];
  };
};

function uniq(arr: string[]) {
  const out: string[] = [];
  for (const x of arr) if (x && !out.includes(x)) out.push(x);
  return out;
}

function asIdList(v: any): string[] {
  if (!Array.isArray(v)) return [];
  return uniq(v.map((x) => String(x)).filter(Boolean));
}

function pillStyle(bg: string) {
  return {
    display: "inline-flex",
    alignItems: "center",
    gap: 6,
    padding: "4px 10px",
    borderRadius: 999,
    fontSize: 12,
    fontWeight: 950,
    border: "1px solid var(--border)",
    background: bg,
  } as React.CSSProperties;
}

function cardStyle(active: boolean) {
  return {
    borderRadius: 16,
    border: "1px solid var(--border)",
    background: active
      ? "color-mix(in srgb, var(--primary) 8%, var(--surface) 92%)"
      : "var(--surface)",
    boxShadow: "var(--shadow)",
    padding: 14,
    display: "grid",
    gap: 10,
  } as React.CSSProperties;
}

export default function Page() {
  const { user, loading } = useAuthContext();
  const sp = useSearchParams();

  const scopeParam = (sp.get("scope") || "team").toLowerCase();
  const scope: "team" | "user" = scopeParam === "user" ? "user" : "team";
  const teamIdFromQuery = sp.get("teamId") || "";

  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [msg, setMsg] = useState<string | null>(null);

  const [resolvedTeamId, setResolvedTeamId] = useState<string>("");

  const [widgets, setWidgets] = useState<WidgetDoc[]>([]);
  const [bundles, setBundles] = useState<BundleDoc[]>([]);

  // Ownership + enabled state (from user or team doc)
  const [ownedWidgetIds, setOwnedWidgetIds] = useState<string[]>([]);
  const [ownedBundleIds, setOwnedBundleIds] = useState<string[]>([]);
  const [enabledWidgetIds, setEnabledWidgetIds] = useState<string[]>([]);

  const disabled = loading || !user?.uid || busy;

  // Resolve teamId for team scope
  useEffect(() => {
    let alive = true;

    async function resolve() {
      if (!user?.uid) return;

      if (scope === "user") {
        if (alive) setResolvedTeamId("");
        return;
      }

      // team scope
      if (teamIdFromQuery) {
        if (alive) setResolvedTeamId(teamIdFromQuery);
        return;
      }

      try {
        const usnap = await getDoc(doc(db, "users", user.uid));
        const d = usnap.exists() ? (usnap.data() as any) : {};
        const activeTeamId = String(d.activeTeamId || "");
        if (alive) setResolvedTeamId(activeTeamId);
      } catch {
        if (alive) setResolvedTeamId("");
      }
    }

    resolve();
    return () => {
      alive = false;
    };
  }, [user?.uid, scope, teamIdFromQuery]);

  // Load catalog (widgets + bundles)
  useEffect(() => {
    let alive = true;

    async function loadCatalog() {
      if (!user?.uid) return;

      setErr(null);

      try {
        const wq = query(collection(db, "widgets"), orderBy("sort", "asc"));
        const ws = await getDocs(wq);
        const wrows: WidgetDoc[] = ws.docs
          .map((d) => ({ id: d.id, ...(d.data() as any) }))
          .filter((x) => x.active !== false);

        const bq = query(collection(db, "bundles"), orderBy("sort", "asc"));
        const bs = await getDocs(bq);
        const brows: BundleDoc[] = bs.docs
          .map((d) => ({ id: d.id, ...(d.data() as any) }))
          .filter((x) => x.active !== false);

        if (!alive) return;
        setWidgets(wrows);
        setBundles(brows);
      } catch (e: any) {
        if (!alive) return;
        setErr(e?.message || "Failed to load widgets/bundles.");
      }
    }

    loadCatalog();
    return () => {
      alive = false;
    };
  }, [user?.uid]);

  // Load entitlements + enabled from chosen scope doc
  useEffect(() => {
    let alive = true;

    async function loadEntitlements() {
      if (!user?.uid) return;

      setErr(null);
      setMsg(null);

      try {
        let snap;
        if (scope === "user") {
          snap = await getDoc(doc(db, "users", user.uid));
        } else {
          if (!resolvedTeamId) {
            // team scope but team not resolved
            if (!alive) return;
            setOwnedWidgetIds([]);
            setOwnedBundleIds([]);
            setEnabledWidgetIds([]);
            return;
          }
          snap = await getDoc(doc(db, "teams", resolvedTeamId));
        }

        const d: EntitlementsShape = snap.exists() ? ((snap.data() as any) ?? {}) : {};

        const ow = asIdList(d?.entitlements?.widgets);
        const ob = asIdList(d?.entitlements?.bundles);
        const en = asIdList(d?.settings?.enabledWidgets);

        if (!alive) return;

        setOwnedWidgetIds(ow);
        setOwnedBundleIds(ob);

        // Only allow enabled widgets that are owned
        setEnabledWidgetIds(en.filter((x) => ow.includes(x)));
      } catch (e: any) {
        if (!alive) return;
        setErr(e?.message || "Failed to load entitlements.");
      }
    }

    loadEntitlements();
    return () => {
      alive = false;
    };
  }, [user?.uid, scope, resolvedTeamId]);

  const scopeLabel = useMemo(() => {
    if (scope === "user") return "Personal";
    if (!resolvedTeamId) return "Team";
    return "Team";
  }, [scope, resolvedTeamId]);

  const headerSubtitle = useMemo(() => {
    if (!user?.uid) return "Please sign in.";
    if (scope === "user") return "Manage widgets for your personal account.";
    if (!resolvedTeamId)
      return "Select a team first (or open from Teams/Workspace so teamId is included).";
    return `Manage widgets for Team: ${resolvedTeamId}`;
  }, [user?.uid, scope, resolvedTeamId]);

  const pricingHrefForWidget = (widgetId: string) =>
    `/admin/settings/pricing?intent=widget&id=${encodeURIComponent(widgetId)}&scope=${scope}`;

  const pricingHrefForBundle = (bundleId: string) =>
    `/admin/settings/pricing?intent=bundle&id=${encodeURIComponent(bundleId)}&scope=${scope}`;

  async function writeEnabled(nextEnabled: string[]) {
    if (!user?.uid) return;

    const clean = uniq(nextEnabled);

    if (scope === "user") {
      await setDoc(
        doc(db, "users", user.uid),
        { settings: { enabledWidgets: clean }, updatedAt: serverTimestamp() },
        { merge: true }
      );
      return;
    }

    if (!resolvedTeamId) throw new Error("Missing teamId.");
    await setDoc(
      doc(db, "teams", resolvedTeamId),
      { settings: { enabledWidgets: clean }, updatedAt: serverTimestamp() },
      { merge: true }
    );
  }

  async function toggleEnabled(widgetId: string) {
    setErr(null);
    setMsg(null);

    if (!ownedWidgetIds.includes(widgetId)) {
      setErr("This widget is locked. Please purchase it (or a bundle) first.");
      return;
    }

    const isOn = enabledWidgetIds.includes(widgetId);
    const next = isOn
      ? enabledWidgetIds.filter((x) => x !== widgetId)
      : uniq([...enabledWidgetIds, widgetId]);

    // Optimistic
    setEnabledWidgetIds(next);

    setBusy(true);
    try {
      await writeEnabled(next);
      setMsg("Saved.");
    } catch (e: any) {
      // revert
      setEnabledWidgetIds(isOn ? uniq([...enabledWidgetIds, widgetId]) : enabledWidgetIds.filter((x) => x !== widgetId));
      setErr(e?.message || "Could not save.");
    } finally {
      setBusy(false);
    }
  }

  const enabledWidgets = useMemo(() => {
    const map = new Map(widgets.map((w) => [w.id, w]));
    return enabledWidgetIds
      .map((id) => map.get(id))
      .filter(Boolean) as WidgetDoc[];
  }, [widgets, enabledWidgetIds]);

  const bundleContainsOwnedAll = (b: BundleDoc) => {
    const ids = b.widgetIds || [];
    if (!ids.length) return false;
    return ids.every((x) => ownedWidgetIds.includes(x));
  };

  const bundleIncludesAnyEnabled = (b: BundleDoc) => {
    const ids = b.widgetIds || [];
    if (!ids.length) return false;
    return ids.some((x) => enabledWidgetIds.includes(x));
  };

  return (
    <AppPageTemplate title="Widgets">
      <EntityHeroCard
        symbol="🧩"
        title={`Widgets & Bundles (${scopeLabel})`}
        subtitle={headerSubtitle}
        chips={[
          { label: "Workspace", href: "/admin/workspace", icon: "🧩", desc: "Workspace hub" },
          { label: "Teams", href: "/admin/workspace/teams", icon: "👥", desc: "Team hub" },
          { label: "Pricing", href: "/admin/settings/pricing", icon: "💳", desc: "Plans & checkout" },
          { label: "Bundles", href: "#bundles", icon: "🎁", desc: "Bundle packs" },
        ]}
        rightSlot={
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap", justifyContent: "flex-end" }}>
            <Link className="ui-btn" href="/admin/settings/pricing">
              💳 Upgrade
            </Link>

            <Link className="ui-btn ui-btn-secondary" href={scope === "user" ? "/admin/preferences/profile" : "/admin/workspace/teams"}>
              {scope === "user" ? "Account" : "Teams"}
            </Link>
          </div>
        }
      />

      {(msg || err) ? (
        <div
          className="ui-card"
          style={{
            padding: 14,
            borderRadius: 16,
            borderColor: err ? "rgba(220,38,38,.35)" : "rgba(16,185,129,.35)",
            background: err ? "rgba(220,38,38,.08)" : "rgba(16,185,129,.10)",
          }}
        >
          <div style={{ fontWeight: 950 }}>{err ? "Something went wrong" : "Done"}</div>
          <div className="ui-muted" style={{ marginTop: 6, fontSize: 13 }}>
            {err || msg}
          </div>
        </div>
      ) : null}

      {scope === "team" && !resolvedTeamId ? (
        <SectionCard
          title="Select a team"
          subtitle="Widgets for teams require a teamId. Open this page from Teams or Workspace."
        >
          <div className="ui-muted" style={{ fontSize: 13, lineHeight: 1.5 }}>
            Tip: Go to <b>Teams</b> or <b>Workspace</b> and click <b>Widgets</b>.
          </div>
          <div style={{ marginTop: 12, display: "flex", gap: 10, flexWrap: "wrap" }}>
            <Link className="ui-btn ui-btn-primary" href="/admin/workspace/teams">
              👥 Open Teams
            </Link>
            <Link className="ui-btn" href="/admin/workspace">
              🧩 Open Workspace
            </Link>
            <Link className="ui-btn ui-btn-secondary" href="/admin/settings/widgets?scope=user">
              👤 Use Personal scope instead
            </Link>
          </div>
        </SectionCard>
      ) : null}

      {/* Active widgets */}
      <SectionCard
        title="Active widgets"
        subtitle="These widgets are currently enabled in your app."
        right={
          <span style={pillStyle("color-mix(in srgb, var(--surface2) 55%, transparent 45%)")}>
            ✅ Enabled: {enabledWidgetIds.length}
          </span>
        }
      >
        {enabledWidgets.length === 0 ? (
          <div className="ui-muted" style={{ fontSize: 13 }}>
            No widgets enabled yet. Enable one below to unlock new pages and tools.
          </div>
        ) : (
          <div style={{ display: "grid", gap: 10 }}>
            {enabledWidgets.map((w) => (
              <div key={w.id} className="ui-card" style={{ padding: 12, borderRadius: 16 }}>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12 }}>
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontWeight: 950, display: "flex", gap: 8, alignItems: "center" }}>
                      <span aria-hidden>{w.icon || "🧩"}</span>
                      <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                        {w.name}
                      </span>
                      <span style={pillStyle("rgba(16,185,129,.12)")}>Enabled</span>
                    </div>
                    {w.description ? (
                      <div className="ui-muted" style={{ marginTop: 6, fontSize: 13, lineHeight: 1.4 }}>
                        {w.description}
                      </div>
                    ) : null}
                  </div>

                  <div style={{ display: "flex", gap: 10, flexWrap: "wrap", justifyContent: "flex-end" }}>
                    {Array.isArray(w.routes) && w.routes[0] ? (
                      <Link className="ui-btn ui-btn-secondary" href={w.routes[0]}>
                        Open
                      </Link>
                    ) : null}
                    <button className="ui-btn" type="button" disabled={disabled} onClick={() => toggleEnabled(w.id)}>
                      Disable
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </SectionCard>

      {/* Widgets */}
      <SectionCard
        title="All widgets"
        subtitle="Enable widgets you own. Locked widgets can be purchased individually or via bundles."
        right={
          <span style={pillStyle("color-mix(in srgb, var(--surface2) 55%, transparent 45%)")}>
            🔒 Owned: {ownedWidgetIds.length}
          </span>
        }
      >
        {widgets.length === 0 ? (
          <div className="ui-muted" style={{ fontSize: 13 }}>
            No widgets found. (Make sure the widgets collection is seeded.)
          </div>
        ) : (
          <div style={{ display: "grid", gap: 10 }}>
            {widgets.map((w) => {
              const owned = ownedWidgetIds.includes(w.id);
              const enabled = enabledWidgetIds.includes(w.id);

              return (
                <div key={w.id} className="ui-card" style={cardStyle(enabled)}>
                  <div style={{ display: "flex", alignItems: "start", justifyContent: "space-between", gap: 12 }}>
                    <div style={{ minWidth: 0 }}>
                      <div style={{ fontWeight: 950, display: "flex", gap: 8, alignItems: "center" }}>
                        <span aria-hidden>{w.icon || "🧩"}</span>
                        <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                          {w.name}
                        </span>

                        {owned ? (
                          <span style={pillStyle("rgba(16,185,129,.12)")}>Owned</span>
                        ) : (
                          <span style={pillStyle("rgba(245,158,11,.14)")}>Locked</span>
                        )}

                        {enabled ? <span style={pillStyle("rgba(14,97,203,.12)")}>Enabled</span> : null}
                      </div>

                      {w.description ? (
                        <div className="ui-muted" style={{ marginTop: 6, fontSize: 13, lineHeight: 1.4 }}>
                          {w.description}
                        </div>
                      ) : null}

                      {Array.isArray(w.tags) && w.tags.length ? (
                        <div style={{ marginTop: 8, display: "flex", gap: 8, flexWrap: "wrap" }}>
                          {w.tags.slice(0, 6).map((t) => (
                            <span
                              key={t}
                              style={{
                                fontSize: 12,
                                padding: "4px 10px",
                                borderRadius: 999,
                                border: "1px solid var(--border)",
                                background: "color-mix(in srgb, var(--surface2) 45%, transparent 55%)",
                                opacity: 0.9,
                              }}
                            >
                              {t}
                            </span>
                          ))}
                        </div>
                      ) : null}
                    </div>

                    <div style={{ display: "flex", gap: 10, flexWrap: "wrap", justifyContent: "flex-end" }}>
                      {Array.isArray(w.routes) && w.routes[0] ? (
                        <Link className="ui-btn ui-btn-secondary" href={w.routes[0]}>
                          Open
                        </Link>
                      ) : null}

                      {owned ? (
                        <button
                          className="ui-btn ui-btn-primary"
                          type="button"
                          disabled={disabled}
                          onClick={() => toggleEnabled(w.id)}
                        >
                          {enabled ? "Disable" : "Enable"}
                        </button>
                      ) : (
                        <Link className="ui-btn ui-btn-primary" href={pricingHrefForWidget(w.id)}>
                          Buy widget
                        </Link>
                      )}
                    </div>
                  </div>

                  <div className="ui-muted" style={{ fontSize: 12 }}>
                    ID: <b>{w.id}</b>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </SectionCard>

      {/* Bundles */}
      <div id="bundles" />
      <SectionCard
        title="Bundles"
        subtitle="Bundles unlock multiple widgets at a discount. Best value for teams."
        right={
          <span style={pillStyle("color-mix(in srgb, var(--surface2) 55%, transparent 45%)")}>
            🎁 Bundles: {bundles.length}
          </span>
        }
      >
        {bundles.length === 0 ? (
          <div className="ui-muted" style={{ fontSize: 13 }}>
            No bundles found. (Make sure the bundles collection is seeded.)
          </div>
        ) : (
          <div style={{ display: "grid", gap: 10 }}>
            {bundles.map((b) => {
              const allOwned = bundleContainsOwnedAll(b);
              const anyEnabled = bundleIncludesAnyEnabled(b);
              const ownedViaBundleTag = ownedBundleIds.includes(b.id);

              return (
                <div key={b.id} className="ui-card" style={cardStyle(anyEnabled)}>
                  <div style={{ display: "flex", alignItems: "start", justifyContent: "space-between", gap: 12 }}>
                    <div style={{ minWidth: 0 }}>
                      <div style={{ fontWeight: 950, display: "flex", gap: 8, alignItems: "center" }}>
                        <span aria-hidden>{b.icon || "🎁"}</span>
                        <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                          {b.name}
                        </span>

                        {allOwned ? (
                          <span style={pillStyle("rgba(16,185,129,.12)")}>All widgets owned</span>
                        ) : (
                          <span style={pillStyle("rgba(245,158,11,.14)")}>Unlocks widgets</span>
                        )}

                        {ownedViaBundleTag ? <span style={pillStyle("rgba(14,97,203,.12)")}>Bundle owned</span> : null}

                        {typeof b.size === "number" ? (
                          <span style={pillStyle("color-mix(in srgb, var(--surface2) 55%, transparent 45%)")}>
                            {b.size}-pack
                          </span>
                        ) : null}
                      </div>

                      {b.description ? (
                        <div className="ui-muted" style={{ marginTop: 6, fontSize: 13, lineHeight: 1.4 }}>
                          {b.description}
                        </div>
                      ) : null}

                      <div style={{ marginTop: 10, display: "flex", gap: 8, flexWrap: "wrap" }}>
                        {(b.widgetIds || []).map((wid) => {
                          const w = widgets.find((x) => x.id === wid);
                          const owned = ownedWidgetIds.includes(wid);
                          const enabled = enabledWidgetIds.includes(wid);

                          return (
                            <span
                              key={wid}
                              style={{
                                fontSize: 12,
                                padding: "4px 10px",
                                borderRadius: 999,
                                border: "1px solid var(--border)",
                                background: owned ? "rgba(16,185,129,.10)" : "rgba(245,158,11,.10)",
                              }}
                              title={w?.name || wid}
                            >
                              {owned ? "✅" : "🔒"} {w?.name || wid}
                              {enabled ? " • on" : ""}
                            </span>
                          );
                        })}
                      </div>
                    </div>

                    <div style={{ display: "flex", gap: 10, flexWrap: "wrap", justifyContent: "flex-end" }}>
                      {allOwned ? (
                        <Link className="ui-btn ui-btn-secondary" href="/admin/settings/widgets">
                          Manage widgets
                        </Link>
                      ) : (
                        <Link className="ui-btn ui-btn-primary" href={pricingHrefForBundle(b.id)}>
                          Buy bundle
                        </Link>
                      )}
                    </div>
                  </div>

                  <div className="ui-muted" style={{ fontSize: 12 }}>
                    Bundle ID: <b>{b.id}</b>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </SectionCard>

      {/* Help */}
      <SectionCard title="How buying & enabling works" subtitle="Simple rules so the app feels like plugins.">
        <div className="ui-muted" style={{ fontSize: 13, lineHeight: 1.6 }}>
          <div style={{ marginBottom: 10 }}>
            <b>Owned</b> means you paid for the widget (or got it from a bundle). Owned widgets can be enabled/disabled.
          </div>
          <div style={{ marginBottom: 10 }}>
            <b>Enabled</b> means the widget is active and shown in your workflow.
          </div>
          <div>
            After Stripe checkout, your webhook should add widget IDs into <b>entitlements.widgets</b> for the selected
            <b> team</b> (or user, in personal scope).
          </div>
        </div>
      </SectionCard>
    </AppPageTemplate>
  );
}
