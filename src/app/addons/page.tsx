"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { collection, getDocs, orderBy, query } from "firebase/firestore";

import AppPageTemplate from "@/components/ui/AppPageTemplate";
import SectionCard from "@/components/ui/SectionCard";
import { db } from "@/lib/firebase/firebase-config";
import { useAuthContext } from "@/contexts/AuthContext";

type StripeInfo = {
  mode?: "payment" | "subscription";
  priceId?: string;
  priceIdMonthly?: string;
  priceIdYearly?: string;
};

type WidgetDoc = {
  id: string;
  name: string;
  description?: string;
  icon?: string;
  category?: string;
  active?: boolean;
  tags?: string[];
  routes?: string[];
  stripe?: StripeInfo;
};

type BundleDoc = {
  id: string;
  name: string;
  description?: string;
  icon?: string;
  active?: boolean;
  widgetIds?: string[];
  tags?: string[];
  stripe?: StripeInfo;
};

async function fetchCollection<T>(colName: "widgets" | "bundles") {
  const q = query(collection(db, colName), orderBy("name"));
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...(d.data() as any) })) as T[];
}

async function startAddonCheckout(args: { kind: "bundle" | "widget"; id: string; cycle?: "monthly" | "yearly" }) {
  const res = await fetch("/api/stripe/checkout-addon", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(args),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data?.error || "Checkout failed");
  if (data?.url) window.location.href = data.url;
}

export default function Page() {
  const { user } = useAuthContext();
  const [widgets, setWidgets] = useState<WidgetDoc[]>([]);
  const [bundles, setBundles] = useState<BundleDoc[]>([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        setLoading(true);
        const [w, b] = await Promise.all([
          fetchCollection<WidgetDoc>("widgets"),
          fetchCollection<BundleDoc>("bundles"),
        ]);
        if (!cancelled) {
          setWidgets((w || []).filter((x) => x.active !== false));
          setBundles((b || []).filter((x) => x.active !== false));
          setErr(null);
        }
      } catch (e: any) {
        if (!cancelled) setErr(e?.message || "Failed to load add-ons.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const bundlesSorted = useMemo(() => bundles.slice().sort((a, b) => (a.name || "").localeCompare(b.name || "")), [bundles]);
  const widgetsSorted = useMemo(() => widgets.slice().sort((a, b) => (a.name || "").localeCompare(b.name || "")), [widgets]);

  return (
    <AppPageTemplate
      title="Add-ons Marketplace"
      subtitle="Unlock extra power-ups (widgets) or grab value bundles. Browse freely — buy when you’re ready."
      crumbs={[{ label: "Home", href: "/" }, { label: "Add-ons" }]}
      actions={
        user ? (
          <Link className="ui-btn ui-btn-secondary" href="/admin/settings/addons">
            Manage my add-ons
          </Link>
        ) : (
          <Link className="ui-btn ui-btn-primary" href="/login">
            Log in to purchase
          </Link>
        )
      }
    >
      <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
        <SectionCard
          title="Bundles"
          subtitle="Best value packs — perfect for teams, creators, and agencies."
          right={
            <span className="ui-muted" style={{ fontSize: 13 }}>
              {loading ? "Loading…" : `${bundlesSorted.length} bundles`}
            </span>
          }
        >
          {err ? <div className="ui-muted">{err}</div> : null}
          {loading ? (
            <div className="ui-muted">Loading bundles…</div>
          ) : bundlesSorted.length === 0 ? (
            <div className="ui-muted">No bundles available yet.</div>
          ) : (
            <div className="ui-grid" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: 12 }}>
              {bundlesSorted.map((b) => {
                const hasStripe = !!(b.stripe?.priceIdMonthly || b.stripe?.priceIdYearly || b.stripe?.priceId);
                return (
                  <div key={b.id} className="ui-card" style={{ padding: 14 }}>
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10 }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                        <div className="ui-badge" style={{ fontSize: 18 }}>{b.icon || "📦"}</div>
                        <div>
                          <div style={{ fontWeight: 950 }}>{b.name}</div>
                          <div className="ui-muted" style={{ fontSize: 13, marginTop: 3 }}>{b.description || ""}</div>
                        </div>
                      </div>
                    </div>

                    <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: 10 }}>
                      {(b.tags || []).slice(0, 4).map((t) => (
                        <span key={t} className="ui-pill">{t}</span>
                      ))}
                      {Array.isArray(b.widgetIds) && b.widgetIds.length ? (
                        <span className="ui-pill">{b.widgetIds.length} widgets</span>
                      ) : null}
                    </div>

                    <div style={{ display: "flex", gap: 10, marginTop: 12, alignItems: "center" }}>
                      {!user ? (
                        <Link className="ui-btn ui-btn-primary" href="/login">Log in to buy</Link>
                      ) : !hasStripe ? (
                        <span className="ui-muted" style={{ fontSize: 13 }}>
                          Stripe price not set (admin needs to add bundle.stripe.priceIdMonthly/Yearly)
                        </span>
                      ) : (
                        <>
                          {b.stripe?.priceIdMonthly ? (
                            <button
                              className="ui-btn ui-btn-primary"
                              onClick={() => startAddonCheckout({ kind: "bundle", id: b.id, cycle: "monthly" })}
                            >
                              Buy monthly
                            </button>
                          ) : null}
                          {b.stripe?.priceIdYearly ? (
                            <button
                              className="ui-btn ui-btn-secondary"
                              onClick={() => startAddonCheckout({ kind: "bundle", id: b.id, cycle: "yearly" })}
                            >
                              Buy yearly
                            </button>
                          ) : null}
                          {!b.stripe?.priceIdMonthly && !b.stripe?.priceIdYearly && b.stripe?.priceId ? (
                            <button
                              className="ui-btn ui-btn-primary"
                              onClick={() => startAddonCheckout({ kind: "bundle", id: b.id })}
                            >
                              Buy
                            </button>
                          ) : null}
                        </>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </SectionCard>

        <SectionCard
          title="Widgets"
          subtitle="Pick-and-choose features you can toggle on per user/team."
          right={
            <span className="ui-muted" style={{ fontSize: 13 }}>
              {loading ? "Loading…" : `${widgetsSorted.length} widgets`}
            </span>
          }
        >
          {loading ? (
            <div className="ui-muted">Loading widgets…</div>
          ) : widgetsSorted.length === 0 ? (
            <div className="ui-muted">No widgets available yet.</div>
          ) : (
            <div className="ui-grid" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: 12 }}>
              {widgetsSorted.map((w) => {
                const hasStripe = !!(w.stripe?.priceId);
                return (
                  <div key={w.id} className="ui-card" style={{ padding: 14 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                      <div className="ui-badge" style={{ fontSize: 18 }}>{w.icon || "🧩"}</div>
                      <div>
                        <div style={{ fontWeight: 950 }}>{w.name}</div>
                        <div className="ui-muted" style={{ fontSize: 13, marginTop: 3 }}>{w.description || ""}</div>
                      </div>
                    </div>

                    <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: 10 }}>
                      {(w.tags || []).slice(0, 5).map((t) => (
                        <span key={t} className="ui-pill">{t}</span>
                      ))}
                      {w.category ? <span className="ui-pill">{w.category}</span> : null}
                    </div>

                    <div style={{ display: "flex", gap: 10, marginTop: 12, alignItems: "center" }}>
                      {!user ? (
                        <Link className="ui-btn ui-btn-primary" href="/login">Log in to buy</Link>
                      ) : !hasStripe ? (
                        <span className="ui-muted" style={{ fontSize: 13 }}>
                          Stripe price not set (admin needs to add widget.stripe.priceId)
                        </span>
                      ) : (
                        <button
                          className="ui-btn ui-btn-primary"
                          onClick={() => startAddonCheckout({ kind: "widget", id: w.id })}
                        >
                          Buy
                        </button>
                      )}

                      {Array.isArray(w.routes) && w.routes.length ? (
                        <Link className="ui-btn ui-btn-ghost" href={w.routes[0]}>
                          Preview
                        </Link>
                      ) : null}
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
