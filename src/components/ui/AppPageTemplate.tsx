"use client";

import React from "react";
import Link from "next/link";

type BadgeItem = { label: string; icon?: string };

type CrumbItem = { label: string; href?: string };

type HeroAction = {
  label: string;
  href: string; // "/admin/..." OR "#sectionId"
  variant?: "primary" | "secondary" | "default";
  iconLeft?: React.ReactNode;
};

export type AppPageTemplateProps = {
  title: string;
  icon?: React.ReactNode; // e.g. "📝"

  /** legacy alias */
  iconRight?: React.ReactNode;
  subtitle?: string; // e.g. "Dashboard > Functions"
  badges?: BadgeItem[];

  /** Optional breadcrumbs */
  crumbs?: CrumbItem[];

  /** legacy alias */
  rightAction?: React.ReactNode;

  /** Backwards-compat: old pages pass `actions` */
  actions?: React.ReactNode;

  /**
   * ✅ NEW: 3 hero buttons (like in Workspace page)
   * Use href "#id" to jump to sections, or "/admin/..." to navigate
   */
  heroActions?: HeroAction[]; // recommended: 3 items

  /** Right side of header (extra buttons etc.) */
  headerActions?: React.ReactNode;

  /** Main content (left column in 2-col layout) */
  children: React.ReactNode;

  /** Optional right column */
  aside?: React.ReactNode;

  /** Default true if aside exists */
  twoColumn?: boolean;

  /** Optional: customize the right column width (default 380) */
  asideWidth?: number;
};

/* ───────────────── styles extracted from your page ───────────────── */

const pageBg: React.CSSProperties = {
  borderRadius: 18,
  padding: 14,
  background:
    "radial-gradient(800px 220px at 20% 0%, color-mix(in srgb, var(--primary) 14%, transparent 86%), transparent 55%)," +
    "radial-gradient(700px 240px at 80% 20%, color-mix(in srgb, var(--info) 12%, transparent 88%), transparent 55%)," +
    "linear-gradient(180deg, color-mix(in srgb, var(--surface2) 30%, transparent 70%), transparent)",
  border: "1px solid var(--border)",
};

const dotsBg: React.CSSProperties = {
  position: "absolute",
  inset: 0,
  pointerEvents: "none",
  opacity: 0.08,
  backgroundImage:
    "radial-gradient(circle at 12% 18%, color-mix(in srgb, var(--primary) 60%, transparent 40%) 0 2px, transparent 3px)," +
    "radial-gradient(circle at 88% 28%, color-mix(in srgb, var(--info) 60%, transparent 40%) 0 2px, transparent 3px)," +
    "radial-gradient(circle at 22% 78%, color-mix(in srgb, var(--primary) 60%, transparent 40%) 0 2px, transparent 3px)," +
    "radial-gradient(circle at 78% 82%, color-mix(in srgb, var(--info) 60%, transparent 40%) 0 2px, transparent 3px)",
};

const badgeStyle: React.CSSProperties = {
  display: "inline-flex",
  alignItems: "center",
  gap: 8,
  padding: "6px 10px",
  borderRadius: 999,
  border: "1px solid var(--border)",
  background: "color-mix(in srgb, var(--surface2) 55%, transparent 45%)",
  fontWeight: 900,
  fontSize: 12,
  color: "var(--foreground)",
};

const styles = {
  grid2: (asideWidth: number): React.CSSProperties => ({
    display: "grid",
    gridTemplateColumns: `1fr ${asideWidth}px`,
    gap: 12,
    alignItems: "start",
  }),

  grid1: {
    display: "grid",
    gridTemplateColumns: "1fr",
    gap: 12,
    alignItems: "start",
  } as const,

  headerRow: {
    display: "flex",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: 10,
  } as const,

  title: {
    margin: 0,
    fontWeight: 950,
    letterSpacing: 0.2,
    fontSize: 18,
    display: "flex",
    alignItems: "center",
    gap: 10,
  } as const,

  subtitle: { fontSize: 13, marginTop: -2 } as const,

  badgesRow: { display: "flex", gap: 10, flexWrap: "wrap" as const } as const,

  heroActionsRow: {
    display: "flex",
    gap: 10,
    flexWrap: "wrap" as const,
    justifyContent: "flex-end",
    marginTop: 10,
  } as const,
};

function heroBtnClass(variant?: HeroAction["variant"]) {
  if (variant === "primary") return "ui-btn ui-btn-primary";
  if (variant === "secondary") return "ui-btn ui-btn-secondary";
  return "ui-btn";
}

// Smooth scroll for #anchors (works with your sticky topbar)
function scrollToAnchor(id: string) {
  const el = document.getElementById(id);
  if (!el) return;
  el.scrollIntoView({ behavior: "smooth", block: "start" });
}


function Breadcrumbs({ crumbs }: { crumbs: CrumbItem[] }) {
  if (!crumbs?.length) return null;
  return (
    <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
      {crumbs.map((c, idx) => {
        const last = idx === crumbs.length - 1;
        const node = c.href ? (
          <Link href={c.href} className="ui-link" style={{ fontSize: 12, textDecoration: "none" }}>
            {c.label}
          </Link>
        ) : (
          <span style={{ fontSize: 12, fontWeight: 900, color: "var(--foreground)" }}>{c.label}</span>
        );

        return (
          <React.Fragment key={c.label + idx}>
            {node}
            {!last ? <span className="ui-muted" style={{ fontSize: 12 }}>›</span> : null}
          </React.Fragment>
        );
      })}
    </div>
  );
}

function HeroActions({ actions }: { actions: HeroAction[] }) {
  if (!actions?.length) return null;

  return (
    <div style={styles.heroActionsRow}>
      {actions.map((a) => {
        const isHash = a.href.startsWith("#");
        const id = isHash ? a.href.slice(1) : "";

        if (isHash) {
          return (
            <button
              key={a.label + a.href}
              type="button"
              className={heroBtnClass(a.variant)}
              onClick={() => scrollToAnchor(id)}
              style={{ display: "inline-flex", alignItems: "center", gap: 8 }}
            >
              {a.iconLeft ? <span aria-hidden>{a.iconLeft}</span> : null}
              {a.label}
            </button>
          );
        }

        return (
          <Link
            key={a.label + a.href}
            href={a.href}
            className={heroBtnClass(a.variant)}
            prefetch
            style={{ display: "inline-flex", alignItems: "center", gap: 8, textDecoration: "none" }}
          >
            {a.iconLeft ? <span aria-hidden>{a.iconLeft}</span> : null}
            {a.label}
          </Link>
        );
      })}
    </div>
  );
}

/* ───────────────── Card wrapper so all pages look consistent ───────────────── */

export function AppCard({
  title,
  icon,
  iconRight,
  description,
  actions,
  children,
}: {
  title?: string;
  icon?: React.ReactNode;
  iconRight?: React.ReactNode;
  description?: string;
  actions?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <section
      className="ui-card"
      style={{
        border: "1px solid var(--border)",
        borderRadius: 16,
        background: "#fff",
        boxShadow: "var(--shadow)",
        position: "relative",
        overflow: "hidden",
      }}
    >
      <div aria-hidden style={dotsBg} />
      <div style={{ padding: 12, position: "relative" }}>
        {(title || actions) && (
          <div style={{ display: "flex", justifyContent: "space-between", gap: 10, alignItems: "baseline" }}>
            <div style={{ display: "grid", gap: 4 }}>
              {title && (
                <div style={{ fontWeight: 950, display: "flex", gap: 8, alignItems: "center" }}>
                  <span>{title}</span>
                  {icon ? <span aria-hidden>{icon}</span> : null}
                </div>
              )}
              {description ? <div className="ui-muted" style={{ fontSize: 13 }}>{description}</div> : null}
            </div>
            {actions ? (
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap", justifyContent: "flex-end" }}>
                {actions}
              </div>
            ) : null}
          </div>
        )}

        <div style={{ marginTop: title || actions ? 12 : 0 }}>{children}</div>
      </div>
    </section>
  );
}

/* ───────────────── Page Template ───────────────── */

export default function AppPageTemplate({
  title,
  icon,
  iconRight,
  subtitle = "Dashboard >",
  badges = [],
  crumbs = [],
  rightAction,
  actions,
  heroActions,
  headerActions,
  children,
  aside,
  twoColumn,
  asideWidth = 380,
}: AppPageTemplateProps) {
  const use2Col = typeof twoColumn === "boolean" ? twoColumn : !!aside;
  const resolvedIcon = icon ?? iconRight;
  const headerRight = headerActions ?? rightAction ?? actions;

  return (
    <div style={pageBg}>
      {/* Header */}
      <div style={{ ...styles.headerRow, marginBottom: 12 }}>
        <div style={{ display: "grid", gap: 8 }}>
          {crumbs?.length ? <Breadcrumbs crumbs={crumbs} /> : null}
          <h2 style={styles.title}>
            <span>{title}</span>
            {resolvedIcon ? <span aria-hidden style={{ fontSize: 18, lineHeight: 1 }}>{resolvedIcon}</span> : null}
          </h2>

          {subtitle ? <div className="ui-muted" style={styles.subtitle}>{subtitle}</div> : null}

          {badges.length > 0 && (
            <div style={styles.badgesRow}>
              {badges.map((b) => (
                <span key={b.label} style={badgeStyle}>
                  {b.icon ? <span aria-hidden>{b.icon}</span> : null}
                  {b.label}
                </span>
              ))}
            </div>
          )}

          {/* ✅ NEW: Standard hero buttons row */}
          {heroActions?.length ? <HeroActions actions={heroActions} /> : null}
        </div>

        {headerRight ? (
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", justifyContent: "flex-end" }}>
            {headerRight}
          </div>
        ) : null}
      </div>

      {/* Content layout */}
      <div
        className={use2Col ? "app-template-collapse" : undefined}
        style={use2Col ? styles.grid2(asideWidth) : styles.grid1}
      >
        <div style={{ display: "grid", gap: 12 }}>{children}</div>
        {use2Col ? <aside style={{ display: "grid", gap: 12 }}>{aside}</aside> : null}
      </div>

      {/* Responsive: collapse to 1 column on small screens */}
      <style>{`
        @media (max-width: 1100px) {
          .app-template-collapse {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>
    </div>
  );
}
