"use client";

export default function MenuTabs({
  mode,
  setMode,
  showAdminTab,
}: {
  mode: "app" | "admin";
  setMode: (m: "app" | "admin") => void;
  showAdminTab: boolean;
}) {
  const style = (active: boolean) => ({
    flex: 1,
    padding: 8,
    borderRadius: 10,
    background: active
      ? "rgba(14,97,203,0.22)"
      : "rgba(255,255,255,0.03)",
    border: "1px solid rgba(255,255,255,0.1)",
    color: "#f5f0dd",
    fontWeight: 900,
    cursor: "pointer",
  });

  return (
    <div style={{ display: "flex", gap: 8, marginBottom: 12 }}>
      <button onClick={() => setMode("app")} style={style(mode === "app")}>
        App
      </button>

      {showAdminTab && (
        <button onClick={() => setMode("admin")} style={style(mode === "admin")}>
          Admin
        </button>
      )}
    </div>
  );
}
