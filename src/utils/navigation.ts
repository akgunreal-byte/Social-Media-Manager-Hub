export function isActivePath(pathname: string | null, href: string) {
  if (!pathname) return false;

  const p = pathname.split("?")[0];
  const h = href.split("?")[0];

  return p === h || p.startsWith(h + "/");
}
