"use client";

import React from "react";
import Link from "next/link";

const ROUTES = {
  profile: "/admin/preferences/profile",
  users: "/admin/settings/users",
};

export default function Notifications() {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
      <section className="ui-card">
        <header className="ui-card-header">
          <div>
            <h2 style={{ margin: 0, fontSize: 18, fontWeight: 950 }}>Notifications</h2>
            <p className="ui-muted" style={{ margin: "6px 0 0", fontSize: 13 }}>
              Control publish reminders and workflow updates.
            </p>
          </div>

          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <Link className="ui-btn" href={ROUTES.profile}>
              Profile
            </Link>
            <Link className="ui-btn" href={ROUTES.users}>
              Users
            </Link>
          </div>
        </header>

        <div className="ui-card-body" style={{ display: "grid", gap: 14 }}>
          <div className="ui-grid">
            <div className="ui-card" style={{ boxShadow: "none" }}>
              <div className="ui-card-body" style={{ padding: 14, display: "grid", gap: 8 }}>
                <div style={{ fontWeight: 950 }}>Publish reminders</div>
                <div className="ui-muted" style={{ fontSize: 13 }}>
                  Get reminders before scheduled publishing times.
                </div>
                <span className="ui-pill">Email / in-app</span>
              </div>
            </div>

            <div className="ui-card" style={{ boxShadow: "none" }}>
              <div className="ui-card-body" style={{ padding: 14, display: "grid", gap: 8 }}>
                <div style={{ fontWeight: 950 }}>Workflow updates</div>
                <div className="ui-muted" style={{ fontSize: 13 }}>
                  Stay informed about task status changes and completions.
                </div>
                <span className="ui-pill">In-app notifications</span>
              </div>
            </div>
          </div>

          <div className="ui-card" style={{ boxShadow: "none" }}>
            <div className="ui-card-body" style={{ padding: 14, display: "grid", gap: 8 }}>
              <div style={{ fontWeight: 950 }}>Tip</div>
              <div className="ui-muted" style={{ fontSize: 13 }}>
                For timezone-related scheduling, update your settings in <Link href={ROUTES.profile}>Profile</Link>.
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
