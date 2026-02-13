"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { collection, doc, getDoc, getDocs, orderBy, query, serverTimestamp, updateDoc } from "firebase/firestore";

import AppPageTemplate from '@/components/ui/AppPageTemplate';
import SectionCard from '@/components/ui/SectionCard';
import { useAuthContext } from '@/contexts/AuthContext';
import { db } from '@/lib/firebase/firebase-config';

type WidgetDoc = {
  id: string;
  name: string;
  description?: string;
  icon?: string;
  category?: string;
  active?: boolean;
  tags?: string[];
};

type BundleDoc = {
  id: string;
  name: string;
  description?: string;
  icon?: string;
  active?: boolean;
  widgetIds?: string[];
  tags?: string[];
};

type UserDoc = {
  settings?: {
    enabledWidgets?: string[];
  };
};

async function fetchCollection<T>(colName: "widgets" | "bundles") {
  const q = query(collection(db, colName), orderBy("name"));
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...(d.data() as any) })) as T[];
}

export default function Page() {
  const { user, loading: authLoading } = useAuthContext();
  const [widgets, setWidgets] = useState<WidgetDoc[]>([]);
  const [bundles, setBundles] = useState<BundleDoc[]>([]);
  const [enabled, setEnabled] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      if (!user) return;
      try {
        const [w, b] = await Promise.all([
          fetchCollection<WidgetDoc>("widgets"),
          fetchCollection<BundleDoc>("bundles"),
        ]);
        const uSnap = await getDoc(doc(db, "users", user.uid));
        const u = (uSnap.exists() ? (uSnap.data() as UserDoc) : {}) as UserDoc;
        const cur = u.settings?.enabledWidgets || [];
        if (!cancelled) {
          setWidgets((w || []).filter((x) => x.active !== false));
          setBundles((b || []).filter((x) => x.active !== false));
          setEnabled(cur);
        }
      } catch (e: any) {
        if (!cancelled) setErr(e?.message || "Failed to load add-ons.");
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [user]);

  const enabledSet = useMemo(() => new Set(enabled), [enabled]);

  async function save(next: string[]) {
    if (!user) return;
    setSaving(true);
    setErr(null);
    try {
      await updateDoc(doc(db, "users", user.uid), {
        "settings.enabledWidgets": next,
        updatedAt: serverTimestamp(),
      });
      setEnabled(next);
    } catch (e: any) {
      setErr(e?.message || "Save failed");
    } finally {
      setSaving(false);
    }
  }

  function toggle(id: string) {
    const set = new Set(enabled);
    set.has(id) ? set.delete(id) : set.add(id);
    void save(Array.from(set));
  }

  function enableBundle(bundle: BundleDoc) {
    const set = new Set(enabled);
    (bundle.widgetIds || []).forEach((id) => set.add(id));
    void save(Array.from(set));
  }

  function disableAll() {
    void save([]);
  }

  if (authLoading) {
    return (
      <AppPageTemplate title="Add-ons" subtitle="Loading…" crumbs={[{ label: "Admin", href: "/admin/dashboard" }, { label: "Add-ons" }]}>
        <div>Loading...</div>
      </AppPageTemplate>
    );
  }

  if (!user) {
    return (
      <AppPageTemplate
        title="Add-ons"
        subtitle="Log in to manage your add-ons."
        crumbs={[{ label: "Home", href: "/" }, { label: "Add-ons" }]}
        actions={<Link className="ui-btn ui-btn-primary" href="/login">Log in</Link>}
      >
        <></>
      </AppPageTemplate>
    );
  }

  return (
    <AppPageTemplate
      title="Add-ons"
      subtitle="Enable the widgets you’ve purchased. (Admin can later enforce purchase rules.)"
      crumbs={[{ label: "Admin", href: "/admin/dashboard" }, { label: "Settings", href: "/admin/settings/system" }, { label: "Add-ons" }]}
      actions={
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
          <Link className="ui-btn ui-btn-secondary" href="/addons">Open marketplace</Link>
          <button className="ui-btn ui-btn-ghost" onClick={disableAll} disabled={saving}>Disable all</button>
        </div>
      }
    >
      <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
        {err ? (
          <SectionCard title="Notice">
            <div className="ui-muted">{err}</div>
          </SectionCard>
        ) : null}

        <SectionCard title="Bundles" subtitle="Quick-enable multiple widgets at once.">
          {bundles.length === 0 ? (
            <div className="ui-muted">No bundles found.</div>
          ) : (
            <div className="ui-grid" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: 12 }}>
              {bundles.map((b) => (
                <div key={b.id} className="ui-card" style={{ padding: 14 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <div className="ui-badge" style={{ fontSize: 18 }}>{b.icon || "📦"}</div>
                    <div>
                      <div style={{ fontWeight: 950 }}>{b.name}</div>
                      <div className="ui-muted" style={{ fontSize: 13, marginTop: 3 }}>{b.description || ""}</div>
                    </div>
                  </div>

                  <div style={{ display: "flex", gap: 10, marginTop: 12, alignItems: "center" }}>
                    <button className="ui-btn ui-btn-primary" onClick={() => enableBundle(b)} disabled={saving || !(b.widgetIds || []).length}>
                      Enable bundle
                    </button>
                    <span className="ui-muted" style={{ fontSize: 13 }}>{(b.widgetIds || []).length} widgets</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </SectionCard>

        <SectionCard title="Widgets" subtitle="Toggle individual widgets.">
          {widgets.length === 0 ? (
            <div className="ui-muted">No widgets found.</div>
          ) : (
            <div className="ui-grid" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: 12 }}>
              {widgets.map((w) => {
                const on = enabledSet.has(w.id);
                return (
                  <div key={w.id} className="ui-card" style={{ padding: 14 }}>
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10 }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                        <div className="ui-badge" style={{ fontSize: 18 }}>{w.icon || "🧩"}</div>
                        <div>
                          <div style={{ fontWeight: 950 }}>{w.name}</div>
                          <div className="ui-muted" style={{ fontSize: 13, marginTop: 3 }}>{w.description || ""}</div>
                        </div>
                      </div>
                      <button
                        className={on ? "ui-btn ui-btn-primary" : "ui-btn ui-btn-secondary"}
                        onClick={() => toggle(w.id)}
                        disabled={saving}
                        aria-pressed={on}
                      >
                        {on ? "Enabled" : "Enable"}
                      </button>
                    </div>

                    <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: 10 }}>
                      {(w.tags || []).slice(0, 5).map((t) => (
                        <span key={t} className="ui-pill">{t}</span>
                      ))}
                      {w.category ? <span className="ui-pill">{w.category}</span> : null}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </SectionCard>
      </div>
    </AppPageTemplate>
  );
}
