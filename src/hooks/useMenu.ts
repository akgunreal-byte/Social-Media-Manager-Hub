/**
 * useMenu Hook
 * Convenient way to access menu filtering and permissions
 */

import { useMemo } from "react";
import { useAuthContext } from "@/contexts/AuthContext";
import {
  filterMenuByRoleAndTier,
  getVisibleMenu,
  getMenuWithLockedItems,
  isFeatureLocked,
  getUnlockTier,
} from "@/config/menu.permissions";
import { UserRole, UserTier, MenuItem } from "@/config/menu.types";

export function useMenu() {
  const { user } = useAuthContext();

  const userContext = useMemo(() => {
    if (!user) {
      return {
        role: "user" as UserRole,
        tier: "free" as UserTier,
      };
    }

    return {
      role: ((user as any)?.role || "user") as UserRole,
      tier: ((user as any)?.tier || (user as any)?.plan || "free") as UserTier,
    };
  }, [user]);

  const fullMenu = useMemo(
    () => filterMenuByRoleAndTier(userContext),
    [userContext]
  );

  const visibleMenu = useMemo(
    () => getVisibleMenu(userContext),
    [userContext]
  );

  const menuWithLocked = useMemo(
    () => getMenuWithLockedItems(userContext),
    [userContext]
  );

  const checkFeatureLocked = (featureId: string): boolean => {
    return isFeatureLocked(featureId, userContext);
  };

  const getUnlockInfo = (item: MenuItem) => {
    const nextTier = getUnlockTier(item, userContext.tier);
    return {
      isLocked: item.lockable && !item.tiers.includes(userContext.tier),
      nextTier,
      message: nextTier
        ? `Upgrade to ${nextTier.toUpperCase()} to unlock this feature`
        : "This feature is not available for your plan",
    };
  };

  return {
    user: userContext,
    // All menu data with filtering
    menu: fullMenu,
    // Only visible items (no locked items)
    visibleMenu,
    // Menu with locked items visible but disabled
    menuWithLocked,
    // Utilities
    checkFeatureLocked,
    getUnlockInfo,
    lockedFeatures: fullMenu.lockedFeatures,
  };
}
