/**
 * SaaS Menu System Types
 * Type-safe menu configuration, filtering, and rendering
 */

export type UserRole = "user" | "admin" | "superadmin";
export type UserTier = "free" | "pro";

export interface MenuItem {
  id: string;
  label: string;
  route: string;
  icon: string;
  roles: UserRole[];
  tiers: UserTier[];
  lockable: boolean;
  description?: string;
}

export interface MenuSection {
  section: string;
  label: string;
  order: number;
  minRole: UserRole;
  items: MenuItem[];
}

export interface SaaSMenuConfig {
  version: string;
  description: string;
  menus: MenuSection[];
}

export interface UserContext {
  role: UserRole;
  tier: UserTier;
}

export interface FilteredMenuItem extends MenuItem {
  isVisible: boolean;
  isLocked: boolean;
  lockReason?: "role" | "tier";
}

export interface FilteredMenuSection extends MenuSection {
  items: FilteredMenuItem[];
  visibleCount: number;
}

/**
 * Filtering Result
 * What the user can see vs what's locked
 */
export interface MenuFilterResult {
  sections: FilteredMenuSection[];
  lockedFeatures: string[];
  availableTiers: UserTier[];
}
