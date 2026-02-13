import { MenuRow } from "./menu.schema";

export function buildMenuTree(rows: MenuRow[]) {
  const map = new Map<string, any>();
  const roots: any[] = [];

  rows
    .filter((r) => r.is_active)
    .sort((a, b) => a.order_index - b.order_index)
    .forEach((row) => {
      map.set(row.id, { ...row, children: [] });
    });

  map.forEach((node) => {
    if (node.parent_id) {
      const parent = map.get(node.parent_id);
      if (parent) parent.children.push(node);
    } else {
      roots.push(node);
    }
  });

  return roots;
}

export function filterMenuByRole(menu: any[], role: string) {
  return menu
    .map((group) => {
      if (!group.roles.includes(role)) return null;

      const children = group.children.filter((it: any) =>
        it.roles.includes(role)
      );

      return { ...group, children };
    })
    .filter(Boolean);
}
