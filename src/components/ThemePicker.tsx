"use client";

export default function ThemePicker() {

  const applyTheme = (theme: string, mode: string) => {
    document.documentElement.className = `theme-${theme} ${mode}`;
    localStorage.setItem("theme", theme);
    localStorage.setItem("mode", mode);
  };

  return (
    <div style={{ display: "flex", gap: "10px" }}>
      <button onClick={() => applyTheme("ark", "light")}>
        Default Light
      </button>

      <button onClick={() => applyTheme("ark", "dark")}>
        Default Dark
      </button>
    </div>
  );
}
