"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

/**
 * DISTRIBUTOR / BRIDGE PAGE ONLY
 * - Exists so `src/components/pages/index.ts` can export `Tiers`
 * - Real tiers page is: /admin/settings/tiers  (in app/ folder)
 */

const ROUTES = {
  tiers: "/admin/settings/tiers",
  pricing: "/admin/settings/pricing",
};

const DOCS = {
  home: "https://github.com/MutluRenegado/Social-Media-Manager-Docs/wiki/",
  pricingTiers: "https://github.com/MutluRenegado/Social-Media-Manager-Docs/wiki/Pricing-&-Tiers",
};

export default function Tiers() {
  const router = useRouter();

  useEffect(() => {
    router.replace(ROUTES.tiers);
  }, [router]);

  return (
    <section className="ui-card">
      <header className="ui-card-header">
        <div>
          <div style={{ fontWeight: 950 }}>Redirecting…</div>
          <div className="ui-muted" style={{ fontSize: 13, marginTop: 4 }}>
            This is a distributor file. The real page is in <code>app/</code>.
          </div>
        </div>

        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <Link className="ui-btn ui-btn-primary" href={ROUTES.tiers}>
            Open Tiers →
          </Link>
          <Link className="ui-btn" href={ROUTES.pricing}>
            Pricing →
          </Link>
          <a className="ui-btn" href={DOCS.home} target="_blank" rel="noreferrer">
            Wiki →
          </a>
        </div>
      </header>

      <div className="ui-card-body" style={{ display: "grid", gap: 8 }}>
        <a href={DOCS.pricingTiers} target="_blank" rel="noreferrer" style={{ fontSize: 13, wordBreak: "break-all" }}>
          {DOCS.pricingTiers}
        </a>
      </div>
    </section>
  );
}
