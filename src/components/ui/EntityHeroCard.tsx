"use client";

import React from "react";
import Link from "next/link";

type Chip = { label: string; href: string; icon?: string; desc?: string };

export default function EntityHeroCard({
  title,
  subtitle,
  symbol = "◆",
  chips = [],
  rightSlot,
}: {
  title: string;
  subtitle?: string;
  symbol?: string; // single character / emoji
  chips?: Chip[];
  rightSlot?: React.ReactNode;
}) {
  return (
    <section className="ui-card ui-hero">
      <header className="ui-hero-header">
        <div className="ui-hero-left">
          <div className="ui-hero-icon" aria-hidden="true">
            <span className="ui-hero-symbol">{symbol}</span>
          </div>

          <div className="ui-hero-text">
            <div className="ui-hero-title">{title}</div>
            {subtitle ? <div className="ui-muted ui-hero-sub">{subtitle}</div> : null}
          </div>
        </div>

        {rightSlot ? <div className="ui-hero-right">{rightSlot}</div> : null}
      </header>

      {chips.length ? (
        <div className="ui-hero-grid" role="list">
          {chips.map((c) => (
            <Link key={c.href} href={c.href} className="ui-hero-chip" role="listitem">
              <div className="ui-hero-chip-top">
                <span className="ui-hero-chip-icon" aria-hidden="true">
                  {c.icon ?? "→"}
                </span>
                <span className="ui-hero-chip-label">{c.label}</span>
              </div>
              {c.desc ? <div className="ui-muted ui-hero-chip-desc">{c.desc}</div> : null}
            </Link>
          ))}
        </div>
      ) : null}
    </section>
  );
}
