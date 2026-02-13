"use client";

import React from "react";

type ThemeName = "ark"; // only default theme now (since you removed dark themes)
type ModeType = "light" | "dark";

export default function ThemePicker() {

  const applyTheme = (theme: ThemeName, mode: ModeType) => {
    document.documentElement.className = `theme-${theme} ${mode}`;
    localStorage.setItem("theme", theme);
    localStorage.setItem("mode", mode);
  };

  return (
    <div className="flex gap-3">
      <button
        onClick={() => applyTheme("ark", "light")}
        className="px-4 py-2 rounded-lg bg-gray-200 hover:bg-gray-300"
      >
        Default Light
      </button>

      <button
        onClick={() => applyTheme("ark", "dark")}
        className="px-4 py-2 rounded-lg bg-gray-800 text-white hover:bg-gray-700"
      >
        Default Dark
      </button>
    </div>
  );
}
