export function toggleMode() {
  const root = document.documentElement;

  const current = root.getAttribute("data-mode") || "light";
  const next = current === "light" ? "dark" : "light";

  root.setAttribute("data-mode", next);
  localStorage.setItem("mode", next);
}
