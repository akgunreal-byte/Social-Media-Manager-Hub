import config from "./menu.config.json";

export type MenuItem = {
  title: string;
  href: string;
  icon: string;
};

export type MenuGroup = {
  label: string;
  items: MenuItem[];
};

export const menuGroups = config.groups as MenuGroup[];
