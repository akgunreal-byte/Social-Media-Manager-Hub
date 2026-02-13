/**
 * Menu Permissions Helper
 * Filters menu items based on user role and tier
 * Handles visibility and locking logic
 */

import {
  UserRole,
  UserTier,
  MenuItem,
  MenuSection,
  UserContext,
  FilteredMenuItem,
  FilteredMenuSection,
  MenuFilterResult,
} from "./menu.types";
import saasMenu from "./menu.config.saas.json";

/**
 * Check if user's role allows access to menu item
 */
export function hasRoleAccess(
  itemRoles: UserRole[],
  userRole: UserRole
): boolean {
  return itemRoles.includes(userRole);
}

/**
 * Check if user's tier allows access to menu item
 */
export function hasTierAccess(itemTiers: UserTier[], userTier: UserTier): boolean {
  return itemTiers.includes(userTier);
}

/**
 * Filter a single menu item based on user context
 */
export function filterMenuItem(
  item: MenuItem,
  user: UserContext
): FilteredMenuItem {
  const roleAllowed = hasRoleAccess(item.roles, user.role);
  const tierAllowed = hasTierAccess(item.tiers, user.tier);

  // Item is visible if BOTH role and tier requirements are met
  const isVisible = roleAllowed && tierAllowed;

  // Item is locked if:
  // - It's marked as lockable
  // - User role allows it but tier doesn't (show but lock it)
  const isLocked = item.lockable && !tierAllowed && roleAllowed;

  let lockReason: "role" | "tier" | undefined;
  if (!roleAllowed) lockReason = "role";
  if (!tierAllowed && isLocked) lockReason = "tier";

  return {
    ...item,
    isVisible,
    isLocked,
    lockReason,
  };
}

/**
 * Filter a menu section and its items
 */
export function filterMenuSection(
  section: MenuSection,
  user: UserContext
): FilteredMenuSection {
  // Check if user has minimum role for this section
  const sectionAccessible =
    section.minRole === "user" ||
    (section.minRole === "admin" && (user.role === "admin" || user.role === "superadmin")) ||
    (section.minRole === "superadmin" && user.role === "superadmin");

  if (!sectionAccessible) {
    return {
      ...section,
      items: [],
      visibleCount: 0,
    };
  }

  const filteredItems = section.items.map((item) =>
    filterMenuItem(item, user)
  );

  const visibleItems = filteredItems.filter((item) => item.isVisible);

  return {
    ...section,
    items: filteredItems,
    visibleCount: visibleItems.length,
  };
}

/**
 * Filter entire menu based on user context
 * Returns visible items, locked items, and metadata
 */
export function filterMenuByRoleAndTier(user: UserContext): MenuFilterResult {
  const config = saasMenu as any;

  const sections: FilteredMenuSection[] = config.menus.map((section: MenuSection) =>
    filterMenuSection(section, user)
  );

  // Collect locked features for upsell/messaging
  const lockedFeatures: string[] = [];
  sections.forEach((section) => {
    section.items.forEach((item) => {
      if (item.isLocked) {
        lockedFeatures.push(item.id);
      }
    });
  });

  return {
    sections,
    lockedFeatures,
    availableTiers: ["free", "pro"],
  };
}

/**
 * Get next available tier that would unlock a feature
 */
export function getUnlockTier(item: MenuItem, userTier: UserTier): UserTier | null {
  if (userTier === "pro") return null; // Already on highest tier

  // If free tier doesn't have it, pro tier might
  if (userTier === "free" && item.tiers.includes("pro")) {
    return "pro";
  }

  return null;
}

/**
 * Check if a specific feature is locked for user
 */
export function isFeatureLocked(
  featureId: string,
  user: UserContext
): boolean {
  const config = saasMenu as any;

  for (const section of config.menus) {
    for (const item of section.items) {
      if (item.id === featureId) {
        const filtered = filterMenuItem(item, user);
        return filtered.isLocked;
      }
    }
  }

  return false;
}

/**
 * Get filtered menu visible for sidebar rendering
 * Only returns visible items, no locked items shown
 */
export function getVisibleMenu(user: UserContext): MenuSection[] {
  const filtered = filterMenuByRoleAndTier(user);

  return filtered.sections
    .filter((section) => section.visibleCount > 0)
    .map((section) => ({
      ...section,
      items: section.items.filter((item) => item.isVisible),
    })) as MenuSection[];
}

/**
 * Get menu with locked items shown but disabled
 * Useful for premium feature teasing
 */
export function getMenuWithLockedItems(user: UserContext): FilteredMenuSection[] {
  const filtered = filterMenuByRoleAndTier(user);
  return filtered.sections.filter((section) => section.items.length > 0);
}
