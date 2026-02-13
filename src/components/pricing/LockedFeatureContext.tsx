/**
 * Locked Feature Context Component
 * Displays which feature was locked when user tried to access it
 * Helps with upsell messaging
 */

import { useSearchParams } from "next/navigation";

export function useLockedFeature() {
  const searchParams = useSearchParams();

  const featureId = searchParams.get("feature");
  const requiredTier = searchParams.get("tier");

  return {
    featureId,
    requiredTier,
    isFromLockedAccess: !!featureId,
  };
}

/**
 * Feature Lock Card Component
 * Shows on pricing page when user comes from locked feature
 */
export function LockedFeatureCard({
  featureId,
  featureName,
  description,
}: {
  featureId: string;
  featureName: string;
  description?: string;
}) {
  return (
    <div
      style={{
        padding: "16px",
        marginBottom: "24px",
        borderLeft: "4px solid #ffc107",
        backgroundColor: "rgba(255, 193, 7, 0.05)",
        borderRadius: "8px",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "8px" }}>
        <span style={{ fontSize: "18px" }}>🔒</span>
        <div>
          <div style={{ fontWeight: "bold", color: "#ffc107" }}>
            Feature Locked: {featureName}
          </div>
          {description && (
            <div style={{ fontSize: "13px", opacity: 0.7, marginTop: "4px" }}>
              {description}
            </div>
          )}
        </div>
      </div>
      <div style={{ fontSize: "12px", opacity: 0.6 }}>
        Upgrade to PRO to unlock this feature and access all premium tools.
      </div>
    </div>
  );
}

/**
 * Feature Comparison Component
 * Shows what's available in each tier
 */
export function FeatureComparison({
  features,
}: {
  features: Array<{
    name: string;
    id: string;
    free: boolean;
    pro: boolean;
    description?: string;
  }>;
}) {
  return (
    <div
      style={{
        marginTop: "32px",
        borderCollapse: "collapse",
        width: "100%",
      }}
    >
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "2fr 1fr 1fr",
          gap: "0",
          marginBottom: "0",
        }}
      >
        <div
          style={{
            padding: "12px",
            fontWeight: "bold",
            borderBottom: "2px solid var(--border)",
            background: "var(--surface)",
          }}
        >
          Feature
        </div>
        <div
          style={{
            padding: "12px",
            fontWeight: "bold",
            borderBottom: "2px solid var(--border)",
            background: "var(--surface)",
            textAlign: "center",
          }}
        >
          Free
        </div>
        <div
          style={{
            padding: "12px",
            fontWeight: "bold",
            borderBottom: "2px solid var(--border)",
            background: "var(--surface)",
            textAlign: "center",
          }}
        >
          Pro
        </div>

        {features.map((feature, idx) => (
          <div key={feature.id}>
            <div
              style={{
                padding: "12px",
                borderBottom: "1px solid var(--border)",
                gridColumn: idx % 3 === 0 ? "1 / 2" : undefined,
              }}
            >
              <div style={{ fontWeight: "500" }}>{feature.name}</div>
              {feature.description && (
                <div style={{ fontSize: "12px", opacity: 0.6, marginTop: "4px" }}>
                  {feature.description}
                </div>
              )}
            </div>
            <div
              style={{
                padding: "12px",
                textAlign: "center",
                borderBottom: "1px solid var(--border)",
              }}
            >
              {feature.free ? "✅" : "❌"}
            </div>
            <div
              style={{
                padding: "12px",
                textAlign: "center",
                borderBottom: "1px solid var(--border)",
                fontWeight: feature.pro ? "bold" : undefined,
              }}
            >
              {feature.pro ? "✅" : "❌"}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
