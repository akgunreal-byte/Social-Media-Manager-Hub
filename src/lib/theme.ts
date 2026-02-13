export function setTheme(theme: string) {
  const root = document.documentElement;

  // apply theme
  root.setAttribute("data-theme", theme);

  // save as default
  localStorage.setItem("anm-theme", theme);
}

export function loadTheme() {
  if (typeof window === "undefined") return;

  const savedTheme = localStorage.getItem("anm-theme");

  if (savedTheme) {
    document.documentElement.setAttribute("data-theme", savedTheme);
  } else {
    // fallback default (choose one)
    document.documentElement.setAttribute("data-theme", "ocean-light");
  }
}
