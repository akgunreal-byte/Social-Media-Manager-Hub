export function setTheme(theme: string) {
  document.documentElement.dataset.theme = theme;
  localStorage.setItem("theme", theme);
}

export function getSavedTheme() {
  return localStorage.getItem("theme");
}
