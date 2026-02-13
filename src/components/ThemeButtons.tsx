"use client";

import { setTheme } from "@/lib/themes";

import { useState } from "react";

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

export default function ThemeButtons() {
  const [mode, setMode] = useState<"light" | "dark">("light");

  return (
    <div className="ui-row">

      {/* Mode toggle */}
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
            onClick={() => setTheme(`${theme}-${mode}`)}
          >
            {theme.charAt(0).toUpperCase() + theme.slice(1)}
          </button>
        ))}
      </div>

    </div>
  );
}
