"use client";

import { useState } from "react";
import { useAuthContext } from '@/contexts/AuthContext';

type Plan = "monthly" | "yearly";

export default function Page() {
  const { user } = useAuthContext();
  const [plan, setPlan] = useState<Plan>("monthly");
  const [loading, setLoading] = useState<string | null>(null);

  const startCheckout = async (tier: "standard" | "premium") => {
    if (!user) {
      alert("Please log in first");
      return;
    }

    setLoading(tier);

    const token = await user.getIdToken();

    const res = await fetch("/api/stripe/checkout", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ tier, plan }),
    });

    const data = await res.json();
    setLoading(null);

    if (data.url) {
      window.location.href = data.url;
    } else {
      alert("Checkout failed");
    }
  };

  return (
    <div style={{ padding: 40, maxWidth: 1000, margin: "0 auto" }}>
      <h1>Pricing</h1>
      <p>Choose the plan that fits your needs</p>

      {/* Billing toggle */}
      <div style={{ margin: "20px 0" }}>
        <button
          onClick={() => setPlan("monthly")}
          style={{
            marginRight: 10,
            fontWeight: plan === "monthly" ? "bold" : "normal",
          }}
        >
          Monthly
        </button>

        <button
          onClick={() => setPlan("yearly")}
          style={{
            fontWeight: plan === "yearly" ? "bold" : "normal",
          }}
        >
          Yearly (Save more)
        </button>
      </div>

      {/* Plans */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))",
          gap: 20,
        }}
      >
        {/* FREE */}
        <div style={{ border: "1px solid #ddd", padding: 20 }}>
          <h2>Free</h2>
          <p><strong>£0</strong></p>
          <ul>
            <li>1 summary / day</li>
            <li>3 hashtags / day</li>
            <li>500 characters</li>
          </ul>
          <button disabled>Current plan</button>
        </div>

        {/* STANDARD */}
        <div style={{ border: "1px solid #ddd", padding: 20 }}>
          <h2>Standard</h2>
          <p>
            <strong>
              {plan === "monthly" ? "£9 / month" : "£99 / year"}
            </strong>
          </p>
          <ul>
            <li>Unlimited summaries</li>
            <li>Unlimited hashtags</li>
            <li>Unlimited rewrites</li>
            <li>5,000 characters</li>
          </ul>
          <button onClick={() => startCheckout("standard")}>
            {loading === "standard" ? "Redirecting..." : "Upgrade to Standard"}
          </button>
        </div>

        {/* PREMIUM */}
        <div
          style={{
            border: "2px solid black",
            padding: 20,
            background: "#fafafa",
          }}
        >
          <h2>Premium</h2>
          <p>
            <strong>
              {plan === "monthly" ? "£19 / month" : "£209 / year"}
            </strong>
          </p>
          <ul>
            <li>Everything in Standard</li>
            <li>Priority processing</li>
            <li>10,000 characters</li>
          </ul>
          <button onClick={() => startCheckout("premium")}>
            {loading === "premium" ? "Redirecting..." : "Upgrade to Premium"}
          </button>
        </div>
      </div>
    </div>
  );
}
