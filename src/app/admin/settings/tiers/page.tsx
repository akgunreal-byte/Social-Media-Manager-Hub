"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";

import AppPageTemplate from '@/components/ui/AppPageTemplate';
import SectionCard from '@/components/ui/SectionCard';
import { useAuthContext } from '@/contexts/AuthContext';
import { auth, db } from '@/lib/firebase/firebase-config';

import {
  collection,
  doc,
  getDoc,
  getDocs,
  orderBy,
  query,
} from "firebase/firestore";

type BillingCycle = "monthly" | "yearly";

type TierDoc = {
  id: string; // free | starter | pro | team | business
  name: string;
  active: boolean;
  currency: string; // GBP
  features?: string;

  priceMonthly?: number;
  priceYearly?: number;

  summarizePerDay?: number; // -1 = Unlimited
  rewritesPerDay?: number; // -1 = Unlimited
  hashtagsPerDay?: number; // -1 = Unlimited
  maxTextLength?: number; // chars

  // Differentiators
  workspacesLimit?: number; // -1 unlimited
  teamsLimit?: number; // -1 unlimited
  teamMembersLimit?: number; // -1 unlimited
  prioritySupport?: boolean;
  hashtagsPerRequest?: number;

  stripeProductId?: string;
  stripePrices?: {
    monthly?: string; // price_...
    yearly?: string; // price_...
  };

  highlight?: boolean;
};

type WidgetDoc = {
  id: string;
  name: string;
  description?: string;
  active?: boolean;
  icon?: string;
  tags?: string[];
  stripe?: { priceId?: string };
};

type BundleDoc = {
  id: string;
  name: string;
  description?: string;
  active?: boolean;
  icon?: string;
  widgetIds?: string[];
  stripe?: { priceIdMonthly?: string; priceIdYearly?: string };
};

const ROUTES = {
  pricing: "/admin/settings/pricing",
  roles: "/admin/settings/roles",
  users: "/admin/settings/users",
  profile: "/admin/preferences/profile",
  notifications: "/admin/preferences/notifications",
};

/* ───────────────── helpers ───────────────── */

function money(v?: number, currency = "GBP") {
  if (v == null || Number.isNaN(v)) return "—";
  return new Intl.NumberFormat(undefined, { style: "currency", currency }).format(v);
}

function asNumber(v: any): number | undefined {
  if (v == null) return undefined;
  if (typeof v === "number") return Number.isFinite(v) ? v : undefined;
  if (typeof v === "string") {
    const cleaned = v.replace(",", ".").replace(/[^0-9.]/g, "");
    const n = parseFloat(cleaned);
    return Number.isFinite(n) ? n : undefined;
  }
  return undefined;
}

function cleanText(s: any): string {
  const t = String(s ?? "").trim();
  return t.replace(/^"+|"+$/g, "");
}

function pretty(v: any, label?: string) {
  if (v == null || v === "") return "—";
  const n = typeof v === "number" ? v : asNumber(v);
  if (n === -1) return "Unlimited";

  const isChars = label ? /max|length|text|chars/i.test(label) : false;
  if (Number.isFinite(n as number) && isChars) {
    return `${new Intl.NumberFormat().format(n as number)} chars`;
  }
  return String(v);
}

async function startCheckout(args: { tierId: string; plan: BillingCycle }) {
  const u = auth.currentUser;
  if (!u) throw new Error("Please sign in to upgrade.");

  const token = await u.getIdToken();
  const res = await fetch("/api/stripe/checkout", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ tier: args.tierId, plan: args.plan }),
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(String(data?.error ?? "Checkout failed"));
  if (!data?.url) throw new Error("Checkout URL missing. Check server response.");

  window.location.href = data.url;
}

export default function Page() {
  const { user } = useAuthContext();

  const [cycle, setCycle] = useState<BillingCycle>("monthly");
  const [tiers, setTiers] = useState<TierDoc[]>([]);
  const [currentTierId, setCurrentTierId] = useState("free");
  const [loading, setLoading] = useState(true);
  const [busyTierId, setBusyTierId] = useState("");
  const [error, setError] = useState("");

  // per-tier "show more" (keeps page compact)
  const [openLimits, setOpenLimits] = useState<Record<string, boolean>>({});

  // Widgets + Bundles (below tiers)
  const [widgets, setWidgets] = useState<WidgetDoc[]>([]);
  const [bundles, setBundles] = useState<BundleDoc[]>([]);

  useEffect(() => {
    (async () => {
      setLoading(true);
      setError("");

      try {
        const u = auth.currentUser || user;
        if (!u) throw new Error("Please sign in to view plans.");

        // current user tier
        try {
          const uSnap = await getDoc(doc(db, "users", u.uid));
          const uData = uSnap.exists() ? (uSnap.data() as any) : {};
          setCurrentTierId(String(uData.tierId ?? uData.tier ?? "free"));
        } catch {
          setCurrentTierId("free");
        }

        // tiers
        const tiersSnap = await getDocs(collection(db, "tiers"));
        const list: TierDoc[] = tiersSnap.docs
          .map((d) => {
            const x = d.data() as any;
            const id = String(x.id ?? d.id);

            const stripePrices =
              x.stripePrices && typeof x.stripePrices === "object"
                ? {
                    monthly:
                      typeof x.stripePrices.monthly === "string"
                        ? x.stripePrices.monthly
                        : undefined,
                    yearly:
                      typeof x.stripePrices.yearly === "string"
                        ? x.stripePrices.yearly
                        : undefined,
                  }
                : undefined;

            return {
              id,
              name: String(x.name ?? id),
              active: Boolean(x.active ?? true),
              currency: String(x.currency ?? "GBP"),
              features: cleanText(x.features),

              priceMonthly: asNumber(x.priceMonthly),
              priceYearly: asNumber(x.priceYearly),

              summarizePerDay: asNumber(x.summarizePerDay),
              rewritesPerDay: asNumber(x.rewritesPerDay),
              hashtagsPerDay: asNumber(x.hashtagsPerDay),
              maxTextLength: asNumber(x.maxTextLength),

              workspacesLimit: asNumber(x.workspacesLimit),
              teamsLimit: asNumber(x.teamsLimit),
              teamMembersLimit: asNumber(x.teamMembersLimit),
              prioritySupport: Boolean(x.prioritySupport ?? false),
              hashtagsPerRequest: asNumber(x.hashtagsPerRequest),

              stripeProductId:
                typeof x.stripeProductId === "string" ? x.stripeProductId : undefined,
              stripePrices,

              // default highlight pro if not explicitly set
              highlight: Boolean(x.highlight ?? id === "pro"),
            } satisfies TierDoc;
          })
          .filter((t) => t.active);

        // ✅ requested order: free + starter + pro + team + business
        const order = ["free", "starter", "pro", "team", "business"];
        list.sort((a, b) => {
          const ai = order.indexOf(a.id);
          const bi = order.indexOf(b.id);
          return (ai === -1 ? 999 : ai) - (bi === -1 ? 999 : bi);
        });

        setTiers(list);

        // widgets
        try {
          const wq = query(collection(db, "widgets"), orderBy("name"));
          const wSnap = await getDocs(wq);
          const wList: WidgetDoc[] = wSnap.docs
            .map((d) => {
              const x = d.data() as any;
              const id = String(x.id ?? d.id);
              return {
                id,
                name: String(x.name ?? id),
                description: typeof x.description === "string" ? x.description : "",
                active: x.active !== false,
                icon: typeof x.icon === "string" ? x.icon : "🧩",
                tags: Array.isArray(x.tags) ? x.tags.map(String) : [],
                stripe:
                  x.stripe && typeof x.stripe === "object"
                    ? { priceId: typeof x.stripe.priceId === "string" ? x.stripe.priceId : "" }
                    : undefined,
              } satisfies WidgetDoc;
            })
            .filter((x) => x.active !== false);

          setWidgets(wList);
        } catch {
          setWidgets([]);
        }

        // bundles
        try {
          const bq = query(collection(db, "bundles"), orderBy("name"));
          const bSnap = await getDocs(bq);
          const bList: BundleDoc[] = bSnap.docs
            .map((d) => {
              const x = d.data() as any;
              const id = String(x.id ?? d.id);
              return {
                id,
                name: String(x.name ?? id),
                description: typeof x.description === "string" ? x.description : "",
                active: x.active !== false,
                icon: typeof x.icon === "string" ? x.icon : "📦",
                widgetIds: Array.isArray(x.widgetIds) ? x.widgetIds.map(String) : [],
                stripe:
                  x.stripe && typeof x.stripe === "object"
                    ? {
                        priceIdMonthly:
                          typeof x.stripe.priceIdMonthly === "string"
                            ? x.stripe.priceIdMonthly
                            : "",
                        priceIdYearly:
                          typeof x.stripe.priceIdYearly === "string"
                            ? x.stripe.priceIdYearly
                            : "",
                      }
                    : undefined,
              } satisfies BundleDoc;
            })
            .filter((x) => x.active !== false);

          setBundles(bList);
        } catch {
          setBundles([]);
        }
      } catch (e: any) {
        setError(e?.message ?? "Failed to load tiers.");
      } finally {
        setLoading(false);
      }
    })();
  }, [user]);

  const badges = useMemo(
    () => [
      { label: "Secure checkout", icon: "🔒" },
      { label: "Cancel anytime", icon: "↩️" },
      { label: "Instant access", icon: "⚡" },
    ],
    []
  );

  const hasYearly = useMemo(() => {
    return tiers.some((t) => (t.stripePrices?.yearly ?? "").trim().startsWith("price_"));
  }, [tiers]);

  const rightAction = (
    <div style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
      <div className="ui-card tiers-mini-toggle">
        <div style={{ display: "flex", gap: 8 }}>
          <button
            type="button"
            className={"ui-btn " + (cycle === "monthly" ? "" : "ui-btn-secondary")}
            onClick={() => setCycle("monthly")}
          >
            Monthly
          </button>
          <button
            type="button"
            className={"ui-btn " + (cycle === "yearly" ? "" : "ui-btn-secondary")}
            onClick={() => setCycle("yearly")}
            disabled={!hasYearly}
            title={!hasYearly ? "Yearly price IDs not configured yet" : ""}
            style={!hasYearly ? { opacity: 0.6, cursor: "not-allowed" } : undefined}
          >
            Yearly <span style={{ opacity: 0.8 }}>(Save)</span>
          </button>
        </div>
      </div>
    </div>
  );

  function priceIdFor(t: TierDoc) {
    if (t.id === "free") return "";
    return cycle === "monthly" ? (t.stripePrices?.monthly ?? "") : (t.stripePrices?.yearly ?? "");
  }

  function priceLabel(t: TierDoc) {
    const suffix = cycle === "monthly" ? "/mo" : "/yr";
    if (t.id === "free") return `${money(0, t.currency)} ${suffix}`;

    const p = cycle === "monthly" ? t.priceMonthly : t.priceYearly;
    if (p != null) return `${money(p, t.currency)} ${suffix}`;

    const pid = priceIdFor(t).trim();
    return pid.startsWith("price_") ? `Checkout ${suffix}` : `Price not set ${suffix}`;
  }

  async function onUpgrade(t: TierDoc) {
    try {
      setError("");
      setBusyTierId(t.id);

      const pid = priceIdFor(t).trim();
      if (!pid || !pid.startsWith("price_")) {
        throw new Error("Stripe price ID missing for this billing cycle in tiers/{id}.stripePrices.");
      }

      await startCheckout({ tierId: t.id, plan: cycle });
    } catch (e: any) {
      setError(e?.message ?? "Upgrade failed.");
    } finally {
      setBusyTierId("");
    }
  }

  function bestForText(id: string) {
    switch (id) {
      case "free":
        return "Try the workflow";
      case "starter":
        return "Solo creators starting out";
      case "pro":
        return "Serious creators & growth";
      case "team":
        return "Collaboration for teams";
      case "business":
        return "Agencies & multi-team ops";
      default:
        return "Upgrade your workflow";
    }
  }

  return (
    <AppPageTemplate
      title="Tiers & Limits"
      subtitle="Choose a plan that fits your workflow — then upgrade securely via Stripe. Widgets & bundles are listed below."
      iconRight="💳"
      badges={badges}
      rightAction={rightAction}
    >
      <div className="tiers-scope">
        <style jsx>{`
          .tiers-scope {
            transform: scale(0.8);
            transform-origin: top left;
            width: 125%;
          }

          .tiers-mini-toggle {
            padding: 8px;
            box-shadow: none;
            border-radius: 16px;
          }

          .tiers-header-row {
            display: flex;
            justify-content: space-between;
            gap: 12px;
            flex-wrap: wrap;
            align-items: center;
          }

          .tiers-current {
            padding: 14px;
            box-shadow: none;
            border-radius: 18px;
          }

          .tier-card {
            padding: 14px;
            border-radius: 18px;
            transition: transform 140ms ease, box-shadow 140ms ease, border-color 140ms ease;
            position: relative;
            overflow: hidden;
          }

          .tier-card:hover {
            transform: translateY(-2px);
            box-shadow: var(--shadow);
          }

          .tier-top {
            display: flex;
            align-items: flex-start;
            justify-content: space-between;
            gap: 10px;
          }

          .tier-name {
            font-weight: 950;
            font-size: 16px;
            letter-spacing: -0.02em;
            text-transform: capitalize;
          }

          .tier-bestfor {
            margin-top: 6px;
            font-size: 13px;
            opacity: 0.8;
          }

          .tier-features {
            margin-top: 8px;
            opacity: 0.88;
            line-height: 1.35;
          }

          .tier-price {
            margin-top: 12px;
            font-size: 22px;
            font-weight: 950;
            letter-spacing: -0.02em;
          }

          .ribbon {
            position: absolute;
            top: 12px;
            right: 12px;
            font-weight: 900;
            font-size: 12px;
            padding: 6px 10px;
            border-radius: 999px;
            border: 1px solid var(--border);
            background: color-mix(in srgb, var(--surface) 92%, var(--primary) 8%);
          }

          .limits-title {
            font-weight: 950;
            font-size: 13px;
            margin-top: 12px;
            margin-bottom: 8px;
          }

          .limit-row {
            display: flex;
            justify-content: space-between;
            gap: 10px;
            padding: 8px 10px;
            border-radius: 14px;
            border: 1px solid var(--border);
            background: var(--surface2);
          }

          .limit-label,
          .limit-value {
            font-weight: 900;
          }

          .tier-cta {
            margin-top: 12px;
          }

          .tier-footnote {
            margin-top: 8px;
            font-size: 12px;
            opacity: 0.8;
          }

          .moreBtn {
            margin-top: 10px;
            width: 100%;
            border-radius: 14px;
          }

          /* ✅ One-line tiers strip */
          .tiers-row {
            display: flex;
            gap: 12px;
            flex-wrap: nowrap;
            overflow-x: auto;
            padding-bottom: 10px;
            scroll-snap-type: x mandatory;
          }

          .tiers-row::-webkit-scrollbar {
            height: 10px;
          }

          .tiers-row-card {
            flex: 0 0 280px;
            scroll-snap-align: start;
          }

          /* widgets/bundles */
          .chips {
            display: flex;
            flex-wrap: wrap;
            gap: 6px;
            margin-top: 10px;
          }

          .chip {
            font-size: 12px;
            font-weight: 900;
            padding: 5px 8px;
            border-radius: 999px;
            border: 1px solid var(--border);
            background: var(--surface2);
          }

          .addon-grid {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
            gap: 10px;
          }
        `}</style>

        {loading ? (
          <div className="ui-card" style={{ padding: 12 }}>
            Loading plans…
          </div>
        ) : error ? (
          <div
            className="ui-card"
            style={{
              padding: 12,
              borderColor: "color-mix(in srgb, var(--danger) 35%, var(--border) 65%)",
            }}
          >
            <div style={{ fontWeight: 950 }}>Something went wrong</div>
            <div style={{ marginTop: 6 }}>{error}</div>
          </div>
        ) : (
          <div style={{ display: "grid", gap: 14 }}>
            {/* Current plan */}
            <div className="ui-card tiers-current">
              <div className="tiers-header-row">
                <div>
                  <div style={{ fontWeight: 950, fontSize: 14 }}>Your current plan</div>
                  <div style={{ marginTop: 4 }}>
                    <span style={{ fontWeight: 900, textTransform: "capitalize" }}>
                      {currentTierId}
                    </span>{" "}
                    <span style={{ opacity: 0.8 }}>— active for this account</span>
                  </div>
                </div>
                <div style={{ opacity: 0.85 }}>
                  ✅ After payment you return to <b>/billing/success</b>
                </div>
              </div>
            </div>

            {/* ✅ Tiers ONE LINE */}
            <div className="tiers-row">
              {tiers.map((t) => {
                const isCurrent = t.id === currentTierId;
                const isBusy = busyTierId === t.id;

                const pid = priceIdFor(t).trim();
                const canUpgrade = t.id !== "free" && pid.startsWith("price_");

                const limitsAll = [
                  { label: "Summaries/day", value: pretty(t.summarizePerDay) },
                  { label: "Rewrites/day", value: pretty(t.rewritesPerDay) },
                  { label: "Hashtags/day", value: pretty(t.hashtagsPerDay) },
                  { label: "Max text length", value: pretty(t.maxTextLength, "chars") },
                  { label: "Workspaces", value: pretty(t.workspacesLimit) },
                  { label: "Teams", value: pretty(t.teamsLimit) },
                  { label: "Team members", value: pretty(t.teamMembersLimit) },
                  { label: "Priority support", value: t.prioritySupport ? "Yes" : "No" },
                  ...(t.hashtagsPerRequest != null
                    ? [{ label: "Hashtags/request", value: pretty(t.hashtagsPerRequest) }]
                    : []),
                ];

                const expanded = !!openLimits[t.id];
                const limitsShown = expanded ? limitsAll : limitsAll.slice(0, 4);

                return (
                  <div
                    key={t.id}
                    className="ui-card tier-card tiers-row-card"
                    style={{
                      borderWidth: t.highlight ? 2 : 1,
                      borderColor: t.highlight
                        ? "color-mix(in srgb, var(--primary) 35%, var(--border) 65%)"
                        : "var(--border)",
                      boxShadow: t.highlight ? "var(--shadow)" : "none",
                    }}
                  >
                    {t.highlight ? <div className="ribbon">⭐ Recommended</div> : null}

                    <div className="tier-top">
                      <div>
                        <div className="tier-name">{t.name}</div>
                        <div className="tier-bestfor">{bestForText(t.id)}</div>
                        <div className="tier-features">
                          {t.features?.trim() ? t.features : "Upgrade your workflow"}
                        </div>
                      </div>
                    </div>

                    <div className="tier-price">{priceLabel(t)}</div>

                    <div className="limits-title">Limits & access</div>

                    <div style={{ display: "grid", gap: 6 }}>
                      {limitsShown.map((x, idx) => (
                        <div key={idx} className="limit-row">
                          <span className="limit-label">{x.label}</span>
                          <span className="limit-value">{x.value}</span>
                        </div>
                      ))}
                    </div>

                    {limitsAll.length > 4 ? (
                      <button
                        type="button"
                        className="ui-btn ui-btn-secondary moreBtn"
                        onClick={() => setOpenLimits((p) => ({ ...p, [t.id]: !expanded }))}
                      >
                        {expanded ? "Show fewer limits" : "Show all limits"}
                      </button>
                    ) : null}

                    <div className="tier-cta">
                      {t.id === "free" ? (
                        <button
                          type="button"
                          className="ui-btn ui-btn-secondary"
                          disabled
                          style={{ width: "100%", opacity: 0.7 }}
                        >
                          Current plan
                        </button>
                      ) : (
                        <button
                          type="button"
                          className="ui-btn"
                          onClick={() => onUpgrade(t)}
                          disabled={isCurrent || busyTierId !== "" || !canUpgrade}
                          title={!canUpgrade ? "Stripe price ID missing for this billing cycle" : ""}
                          style={{
                            background: t.highlight ? "var(--primary)" : "var(--surface)",
                            color: t.highlight ? "white" : "var(--foreground)",
                            borderColor: t.highlight ? "transparent" : "var(--border)",
                            width: "100%",
                            opacity: !canUpgrade ? 0.7 : 1,
                          }}
                        >
                          {isCurrent ? "Current plan" : isBusy ? "Redirecting…" : "Upgrade now →"}
                        </button>
                      )}
                    </div>

                    <div className="tier-footnote">
                      Payments handled by Stripe. You’ll return to the app after checkout.
                    </div>
                  </div>
                );
              })}
            </div>

            {/* ✅ Widgets BELOW tiers */}
            <SectionCard
              title="Widgets"
              subtitle="Individual add-ons you can unlock."
              iconRight="🧩"
            >
              {widgets.length === 0 ? (
                <div className="ui-muted">No widgets available yet.</div>
              ) : (
                <div className="addon-grid">
                  {widgets.map((w) => {
                    const pid = String(w.stripe?.priceId ?? "");
                    return (
                      <div key={w.id} className="ui-card" style={{ padding: 14, borderRadius: 18 }}>
                        <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
                          <div style={{ fontSize: 22 }}>{w.icon ?? "🧩"}</div>
                          <div style={{ fontWeight: 950 }}>{w.name}</div>
                        </div>

                        <div className="ui-muted" style={{ fontSize: 13, marginTop: 6 }}>
                          {w.description?.trim() ? w.description : "Add-on widget"}
                        </div>

                        {w.tags?.length ? (
                          <div className="chips">
                            {w.tags.slice(0, 6).map((t) => (
                              <span key={t} className="chip">
                                {t}
                              </span>
                            ))}
                            {w.tags.length > 6 ? (
                              <span className="chip">+{w.tags.length - 6}</span>
                            ) : null}
                          </div>
                        ) : null}

                        <div style={{ marginTop: 10, fontSize: 12, opacity: 0.85 }}>
                          {pid.startsWith("price_") ? "✅ Purchasable via Stripe" : "⚠️ Stripe price not set"}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </SectionCard>

            {/* ✅ Bundles BELOW widgets */}
            <SectionCard
              title="Bundles"
              subtitle="Best value packs — unlock multiple widgets together."
              iconRight="📦"
            >
              {bundles.length === 0 ? (
                <div className="ui-muted">No bundles available yet.</div>
              ) : (
                <div className="addon-grid">
                  {bundles.map((b) => {
                    const pm = String(b.stripe?.priceIdMonthly ?? "");
                    const py = String(b.stripe?.priceIdYearly ?? "");
                    const purchasable = pm.startsWith("price_") || py.startsWith("price_");

                    return (
                      <div key={b.id} className="ui-card" style={{ padding: 14, borderRadius: 18 }}>
                        <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
                          <div style={{ fontSize: 22 }}>{b.icon ?? "📦"}</div>
                          <div style={{ fontWeight: 950 }}>{b.name}</div>
                        </div>

                        <div className="ui-muted" style={{ fontSize: 13, marginTop: 6 }}>
                          {b.description?.trim() ? b.description : "Bundle pack"}
                        </div>

                        {b.widgetIds?.length ? (
                          <div className="chips">
                            {b.widgetIds.slice(0, 8).map((id) => (
                              <span key={id} className="chip">
                                {id}
                              </span>
                            ))}
                            {b.widgetIds.length > 8 ? (
                              <span className="chip">+{b.widgetIds.length - 8}</span>
                            ) : null}
                          </div>
                        ) : null}

                        <div style={{ marginTop: 10, fontSize: 12, opacity: 0.85 }}>
                          {purchasable ? "✅ Purchasable via Stripe" : "⚠️ Stripe price not set"}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </SectionCard>

            {/* Docs / CTA */}
            <SectionCard title="Need details?" iconRight="📘">
              <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                <Link className="ui-btn ui-btn-primary" href={ROUTES.pricing}>
                  Compare plans inside the app →
                </Link>
              </div>
            </SectionCard>

            {/* Related */}
            <section className="ui-card">
              <header className="ui-card-header">
                <div>
                  <div style={{ fontWeight: 950 }}>Related</div>
                  <div className="ui-muted" style={{ fontSize: 13, marginTop: 4 }}>
                    Plan details, access control, and account settings.
                  </div>
                </div>
              </header>

              <div className="ui-card-body" style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
                <Link className="ui-btn" href={ROUTES.pricing}>
                  Pricing
                </Link>
                <Link className="ui-btn" href={ROUTES.roles}>
                  Roles &amp; Permissions
                </Link>
                <Link className="ui-btn" href={ROUTES.users}>
                  Users
                </Link>
                <Link className="ui-btn" href={ROUTES.profile}>
                  Profile
                </Link>
                <Link className="ui-btn" href={ROUTES.notifications}>
                  Notifications
                </Link>
              </div>
            </section>
          </div>
        )}
      </div>
    </AppPageTemplate>
  );
}
