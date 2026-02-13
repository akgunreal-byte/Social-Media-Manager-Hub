"use client";

import React from "react";

type Props = {
  id?: string; // anchor target
  title: React.ReactNode;   // ✅ FIX: allow JSX or string
  subtitle?: React.ReactNode; // (optional but useful)
  right?: React.ReactNode;
  children: React.ReactNode;
  className?: string;

  /** legacy */
  iconRight?: string;
};

export default function SectionCard({
  id,
  title,
  subtitle,
  right,
  children,
  className,
  iconRight,
}: Props) {
  return (
    <section
      id={id}
      className={`ui-card ui-section-card ${className || ""}`}
      style={id ? { scrollMarginTop: 90 } : undefined}
    >
      <header className="ui-card-header" style={{ alignItems: "flex-start" }}>
        <div style={{ minWidth: 0 }}>
          <div className="ui-section-title" style={{ fontWeight: 950 }}>
            {title}
          </div>

          {subtitle ? (
            <div className="ui-muted" style={{ fontSize: 13, marginTop: 6 }}>
              {subtitle}
            </div>
          ) : null}
        </div>

        {right ? (
          <div
            style={{
              display: "flex",
              gap: 8,
              flexWrap: "wrap",
              justifyContent: "flex-end",
            }}
          >
            {right}
          </div>
        ) : iconRight ? (
          <div className="ui-section-icon" aria-hidden>
            {iconRight}
          </div>
        ) : null}
      </header>

      <div className="ui-card-body ui-section-body">{children}</div>
    </section>
  );
}
