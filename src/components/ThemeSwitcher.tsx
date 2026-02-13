"use client";

import { useState } from "react";
import { setTheme } from "@/lib/themes";

const themes = [
  "sunset",
  "midnight",
  "rose",
  "desert",
  "lavender",
  "mint",
  "charcoal",
  "sky",
  "neon"
];

export default function ThemeSwitcher() {
  const [mode, setMode] = useState<"light" | "dark">("light");

  const applyTheme = async (theme: string) => {
    const full = `${theme}-${mode}`;
    await setTheme(full);
    localStorage.setItem("theme", full);
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>

      {/* Light / Dark toggle */}
      <div className="ui-row">
        <button
          className={`ui-btn ${mode === "light" ? "ui-btn-primary" : ""}`}
          onClick={() => setMode("light")}
        >
          Light
        </button>

        <button
          className={`ui-btn ${mode === "dark" ? "ui-btn-primary" : ""}`}
          onClick={() => setMode("dark")}
        >
          Dark
        </button>
      </div>

      {/* Theme buttons */}
      <div className="ui-row">
        {themes.map(theme => (
          <button
            key={theme}
            className="ui-btn"
            onClick={() => applyTheme(theme)}
          >
            {theme.charAt(0).toUpperCase() + theme.slice(1)}
          </button>
        ))}
      </div>

    </div>
  );
}
