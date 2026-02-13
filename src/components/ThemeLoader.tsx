"use client";

import { useEffect } from "react";
import { getSavedTheme } from "@/lib/themes";
import "@/lib/themes.css"; // <-- IMPORTANT (your theme library)

export default function ThemeLoader() {
  useEffect(() => {
    const saved = getSavedTheme();

    if (saved) {
      document.documentElement.dataset.theme = saved;
    } else {
      // fallback (your default theme)
      document.documentElement.dataset.theme = "default-light";
    }
  }, []);

  return null;
}
